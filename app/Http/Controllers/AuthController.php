<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\InvalidStateException;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Throwable;

class AuthController extends Controller
{
    private const SOCIAL_PROVIDER_COLUMNS = [
        'google' => 'google_id',
        'facebook' => 'facebook_id',
    ];

    public function showClientLogin(Request $request): Response
    {
        return Inertia::render('auth/login', [
            'portal' => 'client',
            'socialError' => $request->session()->get('social_error'),
        ]);
    }

    public function showAdminLogin(): Response
    {
        return Inertia::render('auth/login', ['portal' => 'admin']);
    }

    public function showRegistration(): Response
    {
        return Inertia::render('auth/register');
    }

    public function redirectToProvider(string $provider): RedirectResponse
    {
        $this->providerColumn($provider);

        if (! $this->isSocialProviderConfigured($provider)) {
            return redirect()->route('login')->with(
                'social_error',
                ucfirst($provider).' sign-in is not configured yet. Please use your email and password.',
            );
        }

        try {
            $driver = Socialite::driver($provider);

            if ($provider === 'facebook') {
                $driver->scopes(['email']);
            }

            return $driver->redirect();
        } catch (Throwable) {
            return redirect()->route('login')->with(
                'social_error',
                ucfirst($provider).' sign-in could not be started. Please check the provider configuration or use your email and password.',
            );
        }
    }

    public function handleProviderCallback(Request $request, string $provider): RedirectResponse
    {
        $providerColumn = $this->providerColumn($provider);

        if ($request->query('error') !== null || $request->query('error_reason') !== null) {
            return redirect()->route('login')->with(
                'social_error',
                'Sign-in was cancelled. You can try again or use your email and password.',
            );
        }

        try {
            $socialAccount = Socialite::driver($provider)->user();
        } catch (InvalidStateException) {
            return redirect()->route('login')->with(
                'social_error',
                'Your sign-in session expired. Please try again.',
            );
        } catch (Throwable) {
            return redirect()->route('login')->with(
                'social_error',
                ucfirst($provider).' sign-in could not be completed. Please try again or use your email and password.',
            );
        }

        if (! filled($socialAccount->getId())) {
            return redirect()->route('login')->with(
                'social_error',
                'The provider did not return an account identifier. Please use your email and password.',
            );
        }

        $user = User::query()
            ->where($providerColumn, $socialAccount->getId())
            ->first();

        if (! $user) {
            if (! filled($socialAccount->getEmail())) {
                return redirect()->route('login')->with(
                    'social_error',
                    'The provider did not return an account email. Please use your email and password.',
                );
            }

            $email = strtolower(trim((string) $socialAccount->getEmail()));

            $user = User::query()
                ->whereRaw('LOWER(email) = ?', [$email])
                ->where('role', User::ROLE_CLIENT)
                ->first();

            if (! $user) {
                return redirect()->route('login')->with(
                    'social_error',
                    'No client account is linked to this social email. Register first or use your existing account details.',
                );
            }

            $user->forceFill([$providerColumn => $socialAccount->getId()])->save();
        }

        if ($user->isAdmin()) {
            return redirect()->route('login')->with(
                'social_error',
                'Social sign-in is available for client accounts only.',
            );
        }

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('dashboard');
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

    private function providerColumn(string $provider): string
    {
        return self::SOCIAL_PROVIDER_COLUMNS[$provider] ?? abort(404);
    }

    private function isSocialProviderConfigured(string $provider): bool
    {
        $configuration = config("services.{$provider}");

        if (! is_array($configuration)) {
            return false;
        }

        foreach (['client_id', 'client_secret', 'redirect'] as $key) {
            $value = $configuration[$key] ?? null;

            if (! is_string($value) || ! filled($value) || str_contains($value, 'your-')) {
                return false;
            }
        }

        return true;
    }
}
