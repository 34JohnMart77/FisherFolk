<?php

use App\Models\AssistanceRequest;
use App\Models\FisherfolkProfile;
use App\Models\User;
use Database\Seeders\AdminUserSeeder;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

test('sign in and registration pages are available for the correct portals', function () {
    $this->get('/login')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/login')
            ->where('portal', 'client'));

    $this->get('/admin/login')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/login')
            ->where('portal', 'admin'));

    $this->get('/register')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/register'));
});

test('a fisherfolk can register a client account and profile', function () {
    $response = $this->post('/register', [
        'name' => 'Maria Santos',
        'email' => 'maria@example.com',
        'phone' => '09123456789',
        'barangay' => 'San Isidro',
        'municipality' => 'Dumaguete',
        'fishing_gear' => 'Gill net',
        'vessel_name' => 'Sea Breeze',
        'password' => 'StrongPassword123!',
        'password_confirmation' => 'StrongPassword123!',
        'role' => User::ROLE_ADMIN,
    ]);

    $response->assertRedirect(route('dashboard'));
    $this->assertAuthenticated();
    $this->assertDatabaseHas('users', [
        'email' => 'maria@example.com',
        'role' => User::ROLE_CLIENT,
    ]);
    $this->assertDatabaseHas('fisherfolk_profiles', [
        'phone' => '09123456789',
        'barangay' => 'San Isidro',
        'municipality' => 'Dumaguete',
        'fishing_gear' => 'Gill net',
        'vessel_name' => 'Sea Breeze',
    ]);

    expect(Hash::check('StrongPassword123!', User::query()->firstOrFail()->password))->toBeTrue();
    expect(FisherfolkProfile::query()->firstOrFail()->registration_number)->toStartWith('FF-');
});

test('login portals accept email credentials only for their own account role', function () {
    $client = User::factory()->create([
        'email' => 'client@example.com',
        'username' => 'client-user',
        'password' => 'ClientPassword123!',
    ]);
    $admin = User::factory()->create([
        'email' => 'admin@example.com',
        'username' => 'harbor-admin',
        'password' => 'AdminPassword123!',
    ]);
    $admin->forceFill(['role' => User::ROLE_ADMIN])->save();

    $this->post('/admin/login', [
        'email' => $client->email,
        'password' => 'ClientPassword123!',
    ])->assertSessionHasErrors('email');
    $this->assertGuest();

    $this->post('/login', [
        'email' => $admin->email,
        'password' => 'AdminPassword123!',
    ])->assertSessionHasErrors('email');
    $this->assertGuest();

    $this->post('/login', [
        'email' => $client->email,
        'password' => 'ClientPassword123!',
    ])->assertRedirect(route('dashboard'));
    $this->assertAuthenticatedAs($client);

    $this->post('/logout')->assertRedirect(route('home'));
    $this->assertGuest();

    $this->post('/admin/login', [
        'email' => $admin->email,
        'password' => 'AdminPassword123!',
    ])->assertRedirect(route('admin.dashboard'));
    $this->assertAuthenticatedAs($admin);
});

test('admin accounts are provisioned from configured environment values', function () {
    config([
        'admin.name' => null,
        'admin.email' => 'admin@example.com',
        'admin.password' => 'AdminPassword123!',
    ]);

    $this->seed(AdminUserSeeder::class);
    $this->seed(AdminUserSeeder::class);

    $admin = User::query()->where('email', 'admin@example.com')->firstOrFail();

    expect($admin->name)->toBe('Administrator')
        ->and($admin->role)->toBe(User::ROLE_ADMIN)
        ->and(Hash::check('AdminPassword123!', $admin->password))->toBeTrue();

    $this->assertDatabaseCount('users', 1);
});

test('clients can submit and only see their own assistance requests', function () {
    $client = User::factory()->create();
    $otherClient = User::factory()->create();
    $this->actingAs($client);

    $this->post('/assistance-requests', [
        'type' => 'gear',
        'details' => 'I need replacement nets after recent storm damage.',
    ])->assertRedirect(route('dashboard'));

    $request = AssistanceRequest::query()->firstOrFail();
    expect($request->user_id)->toBe($client->id)
        ->and($request->status)->toBe('pending');

    $this->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->has('requests', 1)
            ->where('requests.0.id', $request->id));

    $this->actingAs($otherClient)
        ->get('/dashboard')
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->has('requests', 0));
});

test('only administrators can review assistance requests', function () {
    $client = User::factory()->create();
    $request = AssistanceRequest::factory()->create([
        'user_id' => $client->id,
    ]);

    $this->actingAs($client)
        ->get('/admin')
        ->assertForbidden();

    $this->actingAs($client)
        ->patch("/admin/assistance-requests/{$request->id}", [
            'status' => 'approved',
            'admin_note' => 'Approved',
        ])
        ->assertForbidden();

    $admin = User::factory()->create();
    $admin->forceFill(['role' => User::ROLE_ADMIN])->save();

    $this->actingAs($admin)
        ->get('/admin')
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->has('fisherfolk', 1)
            ->where('fisherfolk.0.email', $client->email));

    $this->actingAs($admin)
        ->patch("/admin/assistance-requests/{$request->id}", [
            'status' => 'approved',
            'admin_note' => 'Approved for the next distribution.',
        ])
        ->assertRedirect(route('admin.dashboard'));

    $this->assertDatabaseHas('assistance_requests', [
        'id' => $request->id,
        'status' => 'approved',
        'admin_note' => 'Approved for the next distribution.',
    ]);
});

test('assistance requests reject invalid status and weak registration passwords', function () {
    $this->post('/register', [
        'name' => 'Maria Santos',
        'email' => 'maria@example.com',
        'phone' => '09123456789',
        'barangay' => 'San Isidro',
        'municipality' => 'Dumaguete',
        'fishing_gear' => 'Gill net',
        'password' => 'short',
        'password_confirmation' => 'short',
    ])->assertSessionHasErrors('password');

    $client = User::factory()->create();
    $request = AssistanceRequest::factory()->create([
        'user_id' => $client->id,
    ]);
    $admin = User::factory()->create();
    $admin->forceFill(['role' => User::ROLE_ADMIN])->save();

    $this->actingAs($admin)
        ->patch("/admin/assistance-requests/{$request->id}", [
            'status' => 'secretly_approved',
            'admin_note' => 'Invalid status',
        ])
        ->assertSessionHasErrors('status');

    expect($request->fresh()->status)->toBe('pending');
});
