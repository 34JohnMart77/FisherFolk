<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use RuntimeException;

class AdminUserSeeder extends Seeder
{
    /**
     * Seed the application's administrator account.
     */
    public function run(): void
    {
        $validator = Validator::make([
            'name' => config('admin.name') ?: 'Administrator',
            'email' => config('admin.email'),
            'password' => config('admin.password'),
        ], [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', Password::min(12)],
        ]);

        if ($validator->fails()) {
            throw new RuntimeException(
                'Configure ADMIN_EMAIL and a strong ADMIN_PASSWORD before seeding.',
            );
        }

        $admin = $validator->validated();

        $user = User::query()->firstOrNew(['email' => $admin['email']]);
        $user->forceFill([
            'name' => $admin['name'],
            'password' => $admin['password'],
            'role' => User::ROLE_ADMIN,
        ])->save();
    }
}
