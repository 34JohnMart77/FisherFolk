<?php

namespace App\Http\Controllers;

use App\Models\RentalLocation;
use App\Models\RentalOrder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class RentalLocationController extends Controller
{
    public function toggleSharing(Request $request, RentalOrder $rentalOrder): RedirectResponse
    {
        abort_unless($rentalOrder->user_id === $request->user()->id, 403);
        abort_unless($rentalOrder->status === RentalOrder::STATUS_ACTIVE, 403);

        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
        ]);

        $enabled = (bool) $validated['enabled'];
        $rentalOrder->update(['location_sharing_enabled' => $enabled]);

        if (! $enabled) {
            $rentalOrder->location()->delete();
        }

        return redirect()->route('dashboard')
            ->with('success', $enabled
                ? 'Location sharing enabled for this active rental.'
                : 'Location sharing stopped and the last location was cleared.');
    }

    public function store(Request $request, RentalOrder $rentalOrder): RedirectResponse
    {
        abort_unless(
            $rentalOrder->user_id === $request->user()->id
                && $rentalOrder->status === RentalOrder::STATUS_ACTIVE
                && $rentalOrder->location_sharing_enabled,
            403,
        );

        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'accuracy' => ['nullable', 'numeric', 'min:0', 'max:100000'],
        ]);

        RentalLocation::query()->updateOrCreate(
            ['rental_order_id' => $rentalOrder->id],
            [
                'latitude' => $validated['latitude'],
                'longitude' => $validated['longitude'],
                'accuracy' => $validated['accuracy'] ?? null,
                'recorded_at' => now(),
            ],
        );

        return redirect()->back();
    }
}
