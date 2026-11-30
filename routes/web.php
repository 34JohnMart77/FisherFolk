<?php

use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\AssistanceRequestController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MarketplaceController;
use App\Http\Controllers\OfficeSettingController;
use App\Http\Controllers\RentalLocationController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthController::class, 'showClientLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:6,1')
        ->name('login.store');
    Route::get('/auth/{provider}/redirect', [AuthController::class, 'redirectToProvider'])
        ->whereIn('provider', ['google', 'facebook'])
        ->name('social.redirect');
    Route::get('/auth/{provider}/callback', [AuthController::class, 'handleProviderCallback'])
        ->whereIn('provider', ['google', 'facebook'])
        ->name('social.callback');
    Route::get('/admin/login', [AuthController::class, 'showAdminLogin'])->name('admin.login');
    Route::post('/admin/login', [AuthController::class, 'login'])
        ->middleware('throttle:6,1')
        ->name('admin.login.store');
    Route::get('/register', [AuthController::class, 'showRegistration'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])
        ->middleware('throttle:3,1')
        ->name('register.store');
});

Route::middleware('auth')->post('/logout', [AuthController::class, 'logout'])->name('logout');

Route::middleware(['auth', 'role:client'])->group(function (): void {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');
    Route::post('/assistance-requests', [AssistanceRequestController::class, 'store'])
        ->middleware('throttle:5,1')
        ->name('assistance-requests.store');
    Route::post('/marketplace/purchases', [MarketplaceController::class, 'purchase'])
        ->middleware('throttle:5,1')
        ->name('marketplace.purchases.store');
    Route::post('/marketplace/rentals', [MarketplaceController::class, 'rent'])
        ->middleware('throttle:5,1')
        ->name('marketplace.rentals.store');
    Route::put('/rentals/{rentalOrder}/location-sharing', [RentalLocationController::class, 'toggleSharing'])
        ->middleware('throttle:10,1')
        ->name('rentals.location-sharing.update');
    Route::post('/rentals/{rentalOrder}/location', [RentalLocationController::class, 'store'])
        ->middleware('throttle:6,1')
        ->name('rentals.location.store');
});

Route::prefix('admin')
    ->middleware(['auth', 'role:admin'])
    ->name('admin.')
    ->group(function (): void {
        Route::get('/', AdminDashboardController::class)->name('dashboard');
        Route::patch('/assistance-requests/{assistanceRequest}', [AdminDashboardController::class, 'update'])
            ->name('assistance-requests.update');
        Route::post('/marketplace/listings', [MarketplaceController::class, 'storeListing'])
            ->name('marketplace.listings.store');
        Route::patch('/marketplace/listings/{marketplaceListing}', [MarketplaceController::class, 'updateListing'])
            ->name('marketplace.listings.update');
        Route::patch('/purchase-orders/{purchaseOrder}', [MarketplaceController::class, 'updatePurchase'])
            ->name('purchase-orders.update');
        Route::patch('/rental-orders/{rentalOrder}', [MarketplaceController::class, 'updateRental'])
            ->name('rental-orders.update');
        Route::put('/office-settings', [OfficeSettingController::class, 'update'])
            ->name('office-settings.update');
    });
