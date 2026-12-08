<?php

namespace Database\Factories;

use App\Models\Event;
use App\Models\Task;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Task> */
class TaskFactory extends Factory
{
    public function definition(): array
    {
        return [
            'event_id' => Event::factory(),
            'title' => rtrim(fake()->sentence(3), '.'),
            'is_milestone' => false,
            'due_on' => now()->addDays(fake()->numberBetween(1, 60))->format('Y-m-d'),
        ];
    }

    public function milestone(): static
    {
        return $this->state(fn () => ['is_milestone' => true]);
    }

    public function done(): static
    {
        return $this->state(fn () => ['done_at' => now()]);
    }

    public function due(?string $date): static
    {
        return $this->state(fn () => ['due_on' => $date]);
    }
}
