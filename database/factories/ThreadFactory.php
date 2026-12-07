<?php

namespace Database\Factories;

use App\Models\Area;
use App\Models\Thread;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Thread> */
class ThreadFactory extends Factory
{
    public function definition(): array
    {
        return [
            'area_id' => Area::factory(),
            'user_id' => User::factory(),
            'title' => rtrim(fake()->sentence(4), '.').'?',
            'status' => 'open',
            'last_activity_at' => now(),
        ];
    }
}
