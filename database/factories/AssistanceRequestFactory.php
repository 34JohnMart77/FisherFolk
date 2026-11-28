<?php

namespace Database\Factories;

use App\Models\AssistanceRequest;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AssistanceRequest>
 */
class AssistanceRequestFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => \App\Models\User::factory(),
            'type' => fake()->randomElement(\App\Models\AssistanceRequest::TYPES),
            'details' => fake()->paragraph(),
            'status' => 'pending',
        ];
    }
}
