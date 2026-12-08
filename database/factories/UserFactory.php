<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<User> */
class UserFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->firstName().' '.fake()->unique()->numberBetween(1, 99999),
            'color' => fake()->randomElement(User::COLORS),
            'is_active' => true,
            'notify_level' => 'areas',
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['is_active' => false]);
    }
}
