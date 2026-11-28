<?php

namespace Database\Factories;

use App\Models\FisherfolkProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<FisherfolkProfile>
 */
class FisherfolkProfileFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'registration_number' => 'FF-'.fake()->unique()->bothify('##########'),
            'phone' => fake()->numerify('09#########'),
            'barangay' => fake()->citySuffix(),
            'municipality' => fake()->city(),
            'fishing_gear' => fake()->randomElement(['Gill net', 'Hook and line', 'Fish trap']),
            'vessel_name' => fake()->optional()->word(),
        ];
    }
}
