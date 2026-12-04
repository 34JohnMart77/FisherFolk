<?php

namespace App\Http\Controllers;

use App\Models\MarketplaceListing;
use App\Models\PurchaseOrder;
use App\Models\RentalOrder;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class MarketplaceController extends Controller
{
    public function storeListing(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'kind' => ['required', Rule::in([
                MarketplaceListing::KIND_PRODUCT,
                MarketplaceListing::KIND_SERVICE,
            ])],
            'name' => ['required', 'string', 'max:160'],
            'description' => ['required', 'string', 'max:5000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'sale_price' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'daily_rate' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'stock' => ['required_if:kind,product', 'nullable', 'integer', 'min:0', 'max:1000000'],
            'rating' => ['nullable', 'integer', 'min:0', 'max:5'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $this->ensureListingHasOffer($validated);
        $validated['is_active'] = $request->boolean('is_active', true);
        $validated['image_path'] = $request->file('image')?->store('marketplace', 'public');
        unset($validated['image']);

        if ($validated['kind'] === MarketplaceListing::KIND_SERVICE) {
            $validated['sale_price'] = null;
            $validated['daily_rate'] = null;
            $validated['stock'] = 0;
        }

        $validated['rating'] = (int) ($validated['rating'] ?? 0);

        MarketplaceListing::query()->create($validated);

        return redirect()->route('admin.dashboard')
            ->with('success', 'Listing created.');
    }

    public function updateListing(Request $request, MarketplaceListing $marketplaceListing): RedirectResponse
    {
        $stockRules = $marketplaceListing->kind === MarketplaceListing::KIND_PRODUCT
            ? ['required', 'integer', 'min:0', 'max:1000000']
            : ['nullable', 'integer', 'min:0', 'max:1000000'];

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'description' => ['required', 'string', 'max:5000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'sale_price' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'daily_rate' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'stock' => $stockRules,
            'is_active' => ['required', 'boolean'],
            'rating' => ['required', 'integer', 'min:0', 'max:5'],
        ]);

        $this->ensureListingHasOffer([
            ...$validated,
            'kind' => $marketplaceListing->kind,
        ]);

        if ($marketplaceListing->kind === MarketplaceListing::KIND_SERVICE) {
            $validated['sale_price'] = null;
            $validated['daily_rate'] = null;
            $validated['stock'] = 0;
            $validated['rating'] = 0;
        }

        if ($request->hasFile('image')) {
            if ($marketplaceListing->image_path !== null) {
                Storage::disk('public')->delete($marketplaceListing->image_path);
            }

            $validated['image_path'] = $request->file('image')->store('marketplace', 'public');
        }

        unset($validated['image']);

        $marketplaceListing->update($validated);

        return redirect()->route('admin.dashboard')
            ->with('success', 'Listing updated.');
    }

    public function purchase(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'marketplace_listing_id' => ['required', 'integer', 'exists:marketplace_listings,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:100'],
        ]);
        $listingId = (int) $validated['marketplace_listing_id'];
        $quantity = (int) $validated['quantity'];

        DB::transaction(function () use ($request, $listingId, $quantity): void {
            $listing = MarketplaceListing::query()
                ->lockForUpdate()
                ->findOrFail($listingId);

            if (! $listing->is_active
                || $listing->kind !== MarketplaceListing::KIND_PRODUCT
                || $listing->sale_price === null) {
                throw ValidationException::withMessages([
                    'marketplace_listing_id' => 'This item is not available for purchase.',
                ]);
            }

            if ($listing->stock < $quantity) {
                throw ValidationException::withMessages([
                    'quantity' => 'There is not enough stock for this quantity.',
                ]);
            }

            $unitPrice = (float) $listing->sale_price;

            PurchaseOrder::query()->create([
                'user_id' => $request->user()->id,
                'marketplace_listing_id' => $listing->id,
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'total_price' => round($unitPrice * $quantity, 2),
                'status' => PurchaseOrder::STATUS_PENDING,
            ]);
        });

        return redirect()->route('dashboard')
            ->with('success', 'Purchase request sent for administrator review.');
    }

    public function rent(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'marketplace_listing_id' => ['required', 'integer', 'exists:marketplace_listings,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:100'],
            'start_date' => ['required', 'date', 'after_or_equal:today'],
            'return_date' => ['required', 'date', 'after:start_date'],
        ]);
        $listingId = (int) $validated['marketplace_listing_id'];
        $quantity = (int) $validated['quantity'];

        DB::transaction(function () use ($request, $validated, $listingId, $quantity): void {
            $listing = MarketplaceListing::query()
                ->lockForUpdate()
                ->findOrFail($listingId);

            if (! $listing->is_active
                || $listing->kind !== MarketplaceListing::KIND_PRODUCT
                || $listing->daily_rate === null) {
                throw ValidationException::withMessages([
                    'marketplace_listing_id' => 'This item is not available for rent.',
                ]);
            }

            if ($listing->stock < $quantity) {
                throw ValidationException::withMessages([
                    'quantity' => 'There is not enough stock for this quantity.',
                ]);
            }

            $startDate = CarbonImmutable::parse($validated['start_date']);
            $returnDate = CarbonImmutable::parse($validated['return_date']);
            $days = $startDate->diffInDays($returnDate);
            $dailyRate = (float) $listing->daily_rate;

            RentalOrder::query()->create([
                'user_id' => $request->user()->id,
                'marketplace_listing_id' => $listing->id,
                'quantity' => $quantity,
                'start_date' => $startDate->toDateString(),
                'return_date' => $returnDate->toDateString(),
                'daily_rate' => $dailyRate,
                'total_price' => round($dailyRate * $quantity * $days, 2),
                'status' => RentalOrder::STATUS_PENDING,
            ]);
        });

        return redirect()->route('dashboard')
            ->with('success', 'Rental request sent for administrator review.');
    }

    public function updatePurchase(Request $request, PurchaseOrder $purchaseOrder): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in([
                PurchaseOrder::STATUS_APPROVED,
                PurchaseOrder::STATUS_REJECTED,
                PurchaseOrder::STATUS_COMPLETED,
            ])],
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($purchaseOrder, $validated): void {
            $order = PurchaseOrder::query()
                ->lockForUpdate()
                ->findOrFail($purchaseOrder->id);

            $allowedStatuses = match ($order->status) {
                PurchaseOrder::STATUS_PENDING => [
                    PurchaseOrder::STATUS_APPROVED,
                    PurchaseOrder::STATUS_REJECTED,
                ],
                PurchaseOrder::STATUS_APPROVED => [
                    PurchaseOrder::STATUS_COMPLETED,
                ],
                default => [],
            };

            if (! in_array($validated['status'], $allowedStatuses, true)) {
                throw ValidationException::withMessages([
                    'status' => 'This purchase request can no longer be changed.',
                ]);
            }

            if ($validated['status'] === PurchaseOrder::STATUS_APPROVED) {
                $listing = MarketplaceListing::query()
                    ->lockForUpdate()
                    ->findOrFail($order->marketplace_listing_id);

                if ($listing->stock < $order->quantity) {
                    throw ValidationException::withMessages([
                        'status' => 'There is not enough stock to approve this request.',
                    ]);
                }

                $listing->decrement('stock', $order->quantity);
                $order->approved_at = now();
            }

            if ($validated['status'] === PurchaseOrder::STATUS_COMPLETED) {
                $order->completed_at = now();
            }

            $order->status = $validated['status'];
            $order->admin_note = $validated['admin_note'] ?? null;
            $order->save();
        });

        return redirect()->route('admin.dashboard')
            ->with('success', 'Purchase request updated.');
    }

    public function updateRental(Request $request, RentalOrder $rentalOrder): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in([
                RentalOrder::STATUS_APPROVED,
                RentalOrder::STATUS_REJECTED,
                RentalOrder::STATUS_ACTIVE,
                RentalOrder::STATUS_RETURNED,
            ])],
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($rentalOrder, $validated): void {
            $order = RentalOrder::query()
                ->lockForUpdate()
                ->findOrFail($rentalOrder->id);

            $allowedStatuses = match ($order->status) {
                RentalOrder::STATUS_PENDING => [
                    RentalOrder::STATUS_APPROVED,
                    RentalOrder::STATUS_REJECTED,
                ],
                RentalOrder::STATUS_APPROVED => [
                    RentalOrder::STATUS_ACTIVE,
                ],
                RentalOrder::STATUS_ACTIVE => [
                    RentalOrder::STATUS_RETURNED,
                ],
                default => [],
            };

            if (! in_array($validated['status'], $allowedStatuses, true)) {
                throw ValidationException::withMessages([
                    'status' => 'This rental request can no longer be changed.',
                ]);
            }

            if ($validated['status'] === RentalOrder::STATUS_APPROVED) {
                $listing = MarketplaceListing::query()
                    ->lockForUpdate()
                    ->findOrFail($order->marketplace_listing_id);

                if ($listing->stock < $order->quantity) {
                    throw ValidationException::withMessages([
                        'status' => 'There is not enough stock to approve this rental.',
                    ]);
                }

                $listing->decrement('stock', $order->quantity);
                $order->approved_at = now();
            }

            if ($validated['status'] === RentalOrder::STATUS_ACTIVE) {
                $order->handed_over_at = now();
            }

            if ($validated['status'] === RentalOrder::STATUS_RETURNED) {
                $listing = MarketplaceListing::query()
                    ->lockForUpdate()
                    ->findOrFail($order->marketplace_listing_id);
                $listing->increment('stock', $order->quantity);
                $order->returned_at = now();
                $order->location_sharing_enabled = false;
                $order->location()->delete();
            }

            $order->status = $validated['status'];
            $order->admin_note = $validated['admin_note'] ?? null;
            $order->save();
        });

        return redirect()->route('admin.dashboard')
            ->with('success', 'Rental request updated.');
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function ensureListingHasOffer(array $validated): void
    {
        if ($validated['kind'] === MarketplaceListing::KIND_PRODUCT
            && ($validated['sale_price'] ?? null) === null
            && ($validated['daily_rate'] ?? null) === null) {
            throw ValidationException::withMessages([
                'sale_price' => 'Add a purchase price, a daily rental rate, or both.',
            ]);
        }
    }
}
