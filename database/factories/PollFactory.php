<?php

namespace Database\Factories;

use App\Models\Area;
use App\Models\Poll;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Poll> */
class PollFactory extends Factory
{
    public function definition(): array
    {
        return [
            'area_id' => Area::factory(),
            'user_id' => User::factory(),
            'title' => rtrim(fake()->sentence(4), '.').'?',
            'type' => 'single',
        ];
    }

    /** Legt nach dem Erstellen die Optionen an. */
    public function withOptions(array $labels = ['A', 'B', 'C']): static
    {
        return $this->afterCreating(function (Poll $poll) use ($labels) {
            foreach (array_values($labels) as $i => $label) {
                $poll->options()->create(['label' => $label, 'position' => $i]);
            }
        });
    }

    public function closed(): static
    {
        return $this->state(fn () => ['closed_at' => now()->subHour()]);
    }
}
