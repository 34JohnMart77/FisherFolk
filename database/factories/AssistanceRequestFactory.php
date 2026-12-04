<?php

namespace Database\Factories;

use App\Models\AssistanceRequest;
use App\Models\User;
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
            'user_id' => User::factory(),
            'type' => fake()->randomElement(AssistanceRequest::TYPES),
            'details' => fake()->paragraph(),
            'status' => 'pending',
        ];
    }
}
