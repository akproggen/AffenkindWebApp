<?php

namespace Database\Factories;

use App\Models\Event;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Event> */
class EventFactory extends Factory
{
    public function definition(): array
    {
        $start = fake()->dateTimeBetween('+1 month', '+8 months');

        return [
            'year' => (int) $start->format('Y'),
            'type' => fake()->randomElement(['party', 'festival']),
            'title' => 'WAO '.fake()->word(),
            'starts_on' => $start->format('Y-m-d'),
            'ends_on' => null,
            'location' => fake()->city(),
        ];
    }

    public function on(string $date): static
    {
        return $this->state(fn () => ['starts_on' => $date, 'year' => (int) substr($date, 0, 4)]);
    }
}
