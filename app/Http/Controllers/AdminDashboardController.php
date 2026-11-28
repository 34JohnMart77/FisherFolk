<?php

namespace App\Http\Controllers;

use App\Models\AssistanceRequest;
use App\Models\MarketplaceListing;
use App\Models\OfficeSetting;
use App\Models\PurchaseOrder;
use App\Models\RentalOrder;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        return Inertia::render('admin/dashboard', [
            'stats' => [
                'fisherfolk' => User::query()->where('role', User::ROLE_CLIENT)->count(),
                'pending' => AssistanceRequest::query()->where('status', 'pending')->count(),
                'approved' => AssistanceRequest::query()->where('status', 'approved')->count(),
            ],
            'fisherfolk' => User::query()
                ->where('role', User::ROLE_CLIENT)
                ->with('fisherfolkProfile')
                ->latest()
                ->limit(50)
                ->get(['id', 'name', 'email', 'username', 'created_at']),
            'requests' => AssistanceRequest::query()
                ->with(['user.fisherfolkProfile'])
                ->latest()
                ->limit(50)
                ->get(),
            'listings' => MarketplaceListing::query()->orderBy('kind')->orderBy('name')->get(),
            'purchaseOrders' => PurchaseOrder::query()
                ->with(['user:id,name,email', 'listing:id,name'])
                ->latest()
                ->limit(100)
                ->get(),
            'rentalOrders' => RentalOrder::query()
                ->with(['user:id,name,email', 'listing:id,name', 'location'])
                ->latest()
                ->limit(100)
                ->get(),
            'office' => OfficeSetting::query()->first(),
            'success' => $request->session()->get('success'),
        ]);
    }

    public function update(Request $request, AssistanceRequest $assistanceRequest): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', Rule::in(AssistanceRequest::STATUSES)],
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $assistanceRequest->update([
            ...$validated,
            'reviewed_at' => $validated['status'] === 'pending' ? null : now(),
        ]);

        return redirect()->route('admin.dashboard')->with('success', 'Assistance request updated.');
    }
}
