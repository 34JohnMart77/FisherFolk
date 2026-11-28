<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('app:make-admin {name} {email}')]
#[Description('Create a separate administrator account')]
class MakeAdmin extends Command
{
    public function handle(): int
    {
        $name = (string) $this->argument('name');
        $email = (string) $this->argument('email');

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->components->error('Enter a valid email address.');

            return self::FAILURE;
        }

        if (User::query()->where('email', $email)->exists()) {
            $this->components->error('An account already uses that email address.');

            return self::FAILURE;
        }

        $password = $this->secret('Administrator password (minimum 12 characters)');
        $confirmation = $this->secret('Confirm administrator password');

        if (strlen($password) < 12 || ! hash_equals($password, $confirmation)) {
            $this->components->error('The password must be at least 12 characters and both entries must match.');

            return self::FAILURE;
        }

        $user = new User([
            'name' => $name,
            'email' => $email,
            'password' => $password,
        ]);
        $user->role = User::ROLE_ADMIN;
        $user->save();

        $this->components->info('Administrator account created.');

        return self::SUCCESS;
    }
}
