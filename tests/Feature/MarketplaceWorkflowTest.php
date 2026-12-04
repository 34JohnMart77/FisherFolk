<?php

use App\Models\MarketplaceListing;
use App\Models\PurchaseOrder;
use App\Models\RentalLocation;
use App\Models\RentalOrder;
use App\Models\User;
use Illuminate\Support\Carbon;

function marketplaceListing(array $attributes = []): MarketplaceListing
{
    return MarketplaceListing::query()->create([
        'kind' => MarketplaceListing::KIND_PRODUCT,
        'name' => 'Fishing net',
        'description' => 'A durable fishing net for local coastal use.',
        'sale_price' => '100.00',
        'daily_rate' => '15.00',
        'stock' => 5,
        'rating' => 0,
        'is_active' => true,
        ...$attributes,
    ]);
}

test('clients can request a purchase and only approval reserves stock', function () {
    $client = User::factory()->create();
    $admin = User::factory()->create();
    $admin->forceFill(['role' => User::ROLE_ADMIN])->save();
    $listing = marketplaceListing();

    $this->actingAs($client)
        ->post('/marketplace/purchases', [
            'marketplace_listing_id' => $listing->id,
            'quantity' => 2,
        ])
        ->assertRedirect(route('dashboard'));

    $order = PurchaseOrder::query()->firstOrFail();
    expect($order->status)->toBe(PurchaseOrder::STATUS_PENDING)
        ->and((float) $order->total_price)->toBe(200.0)
        ->and($listing->fresh()->stock)->toBe(5);

    $this->actingAs($admin)
        ->patch("/admin/purchase-orders/{$order->id}", [
            'status' => PurchaseOrder::STATUS_COMPLETED,
        ])
        ->assertSessionHasErrors('status');

    $this->actingAs($admin)
        ->patch("/admin/purchase-orders/{$order->id}", [
            'status' => PurchaseOrder::STATUS_APPROVED,
            'admin_note' => 'Ready for pickup.',
        ])
        ->assertRedirect(route('admin.dashboard'));

    expect($listing->fresh()->stock)->toBe(3);

    $this->actingAs($admin)
        ->patch("/admin/purchase-orders/{$order->id}", [
            'status' => PurchaseOrder::STATUS_COMPLETED,
            'admin_note' => 'Handed over.',
        ])
        ->assertRedirect(route('admin.dashboard'));

    expect($order->fresh()->status)->toBe(PurchaseOrder::STATUS_COMPLETED)
        ->and($listing->fresh()->stock)->toBe(3);
});

test('rental handover enables consent-based location and return clears it', function () {
    $client = User::factory()->create();
    $otherClient = User::factory()->create();
    $admin = User::factory()->create();
    $admin->forceFill(['role' => User::ROLE_ADMIN])->save();
    $listing = marketplaceListing(['stock' => 2]);
    $startDate = Carbon::today()->addDay();
    $returnDate = $startDate->copy()->addDays(3);

    $this->actingAs($client)
        ->post('/marketplace/rentals', [
            'marketplace_listing_id' => $listing->id,
            'quantity' => 1,
            'start_date' => $startDate->toDateString(),
            'return_date' => $returnDate->toDateString(),
        ])
        ->assertRedirect(route('dashboard'));

    $rental = RentalOrder::query()->firstOrFail();
    expect($rental->status)->toBe(RentalOrder::STATUS_PENDING)
        ->and((float) $rental->total_price)->toBe(45.0);

    $this->actingAs($admin)
        ->patch("/admin/rental-orders/{$rental->id}", [
            'status' => RentalOrder::STATUS_ACTIVE,
        ])
        ->assertSessionHasErrors('status');

    $this->actingAs($admin)
        ->patch("/admin/rental-orders/{$rental->id}", [
            'status' => RentalOrder::STATUS_APPROVED,
        ])
        ->assertRedirect(route('admin.dashboard'));

    expect($listing->fresh()->stock)->toBe(1);

    $this->actingAs($admin)
        ->patch("/admin/rental-orders/{$rental->id}", [
            'status' => RentalOrder::STATUS_ACTIVE,
        ])
        ->assertRedirect(route('admin.dashboard'));

    $this->actingAs($otherClient)
        ->put("/rentals/{$rental->id}/location-sharing", ['enabled' => true])
        ->assertForbidden();

    $this->actingAs($client)
        ->put("/rentals/{$rental->id}/location-sharing", ['enabled' => true])
        ->assertRedirect(route('dashboard'));

    $this->post("/rentals/{$rental->id}/location", [
        'latitude' => 10.3157,
        'longitude' => 123.8854,
        'accuracy' => 12.5,
    ])->assertRedirect();

    expect(RentalLocation::query()
        ->where('rental_order_id', $rental->id)
        ->exists())->toBeTrue();

    $this->actingAs($admin)
        ->patch("/admin/rental-orders/{$rental->id}", [
            'status' => RentalOrder::STATUS_RETURNED,
        ])
        ->assertRedirect(route('admin.dashboard'));

    expect($listing->fresh()->stock)->toBe(2)
        ->and($rental->fresh()->location_sharing_enabled)->toBeFalse()
        ->and(RentalLocation::query()
            ->where('rental_order_id', $rental->id)
            ->exists())->toBeFalse();

    $this->actingAs($client)
        ->post("/rentals/{$rental->id}/location", [
            'latitude' => 10.3157,
            'longitude' => 123.8854,
        ])
        ->assertForbidden();
});

test('clients cannot manage listings and admins can save public office details', function () {
    $client = User::factory()->create();
    $admin = User::factory()->create();
    $admin->forceFill(['role' => User::ROLE_ADMIN])->save();

    $this->actingAs($client)
        ->post('/admin/marketplace/listings', [
            'kind' => MarketplaceListing::KIND_PRODUCT,
            'name' => 'Unauthorized item',
            'description' => 'This listing must not be created.',
            'sale_price' => '10.00',
            'stock' => 1,
        ])
        ->assertForbidden();

    $this->actingAs($admin)
        ->put('/admin/office-settings', [
            'office_name' => 'Coastal Fisheries Office',
            'phone' => '09123456789',
            'email' => 'office@example.test',
            'address' => 'Public office address',
            'latitude' => 10.3157,
            'longitude' => 123.8854,
        ])
        ->assertRedirect(route('admin.dashboard'));

    $this->assertDatabaseHas('office_settings', [
        'id' => 1,
        'office_name' => 'Coastal Fisheries Office',
        'email' => 'office@example.test',
    ]);

    $this->actingAs($client)
        ->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('office.office_name', 'Coastal Fisheries Office')
            ->where('office.latitude', '10.3157000'));
});

test('admins can add and edit a product rating', function () {
    $admin = User::factory()->create();
    $admin->forceFill(['role' => User::ROLE_ADMIN])->save();

    $this->actingAs($admin)
        ->post('/admin/marketplace/listings', [
            'kind' => MarketplaceListing::KIND_PRODUCT,
            'name' => 'HarborSafe Life Vest',
            'description' => 'A bright safety vest for fishing trips.',
            'sale_price' => '850.00',
            'stock' => 10,
            'rating' => 4,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.dashboard'));

    $listing = MarketplaceListing::query()->where('name', 'HarborSafe Life Vest')->firstOrFail();

    expect($listing->rating)->toBe(4);

    $this->actingAs($admin)
        ->patch("/admin/marketplace/listings/{$listing->id}", [
            'name' => $listing->name,
            'description' => $listing->description,
            'sale_price' => $listing->sale_price,
            'daily_rate' => $listing->daily_rate,
            'stock' => $listing->stock,
            'rating' => 5,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.dashboard'));

    expect($listing->fresh()->rating)->toBe(5);
});
