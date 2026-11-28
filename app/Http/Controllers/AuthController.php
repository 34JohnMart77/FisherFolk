<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showClientLogin(): Response
    {
        return Inertia::render('auth/login', ['portal' => 'client']);
    }

    public function showAdminLogin(): Response
    {
        return Inertia::render('auth/login', ['portal' => 'admin']);
    }

    public function showRegistration(): Response
    {
        return Inertia::render('auth/register');
    }

    public function login(Request $request): RedirectResponse
    {
        $adminPortal = $request->routeIs('admin.login.store');

        $credentials = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ]);

        if (! Auth::attempt(
            [
                'email' => $credentials['email'],
                'password' => $credentials['password'],
            ],
            $request->boolean('remember'),
        )) {
            throw ValidationException::withMessages([
                'email' => 'These credentials do not match our records.',
            ]);
        }

        /** @var User $user */
        $user = $request->user();

        if (($adminPortal && ! $user->isAdmin()) || (! $adminPortal && $user->isAdmin())) {
            Auth::logout();

            throw ValidationException::withMessages([
                'email' => 'These credentials do not match our records.',
            ]);
        }

        $request->session()->regenerate();

        return redirect()->route($user->isAdmin() ? 'admin.dashboard' : 'dashboard');
    }

    public function register(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:30'],
            'barangay' => ['required', 'string', 'max:120'],
            'municipality' => ['required', 'string', 'max:120'],
            'fishing_gear' => ['required', 'string', 'max:120'],
            'vessel_name' => ['nullable', 'string', 'max:120'],
            'password' => ['required', 'string', Password::min(12), 'confirmed'],
        ]);

        $user = DB::transaction(function () use ($validated): User {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
            ]);

            $user->fisherfolkProfile()->create([
                'registration_number' => 'FF-'.Str::upper((string) Str::uuid()),
                'phone' => $validated['phone'],
                'barangay' => $validated['barangay'],
                'municipality' => $validated['municipality'],
                'fishing_gear' => $validated['fishing_gear'],
                'vessel_name' => $validated['vessel_name'] ?? null,
            ]);

            return $user;
        });

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('dashboard');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }
}
