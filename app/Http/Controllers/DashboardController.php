<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\MarketplaceListing;
use App\Models\OfficeSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        return Inertia::render('dashboard', [
            'profile' => $user->fisherfolkProfile,
            'requests' => $user->assistanceRequests()->latest()->get(),
            'listings' => MarketplaceListing::query()
                ->where('is_active', true)
                ->orderBy('kind')
                ->orderBy('name')
                ->get(),
            'office' => OfficeSetting::query()->first(),
            'purchaseOrders' => $user->purchaseOrders()
                ->with('listing:id,name')
                ->latest()
                ->get(),
            'rentalOrders' => $user->rentalOrders()
                ->with(['listing:id,name', 'location'])
                ->latest()
                ->get(),
            'success' => $request->session()->get('success'),
        ]);
    }
}
