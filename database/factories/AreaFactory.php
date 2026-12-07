<?php

namespace Database\Factories;

use App\Models\Area;
use App\Models\Event;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Area> */
class AreaFactory extends Factory
{
    public function definition(): array
    {
        $def = fake()->randomElement(Area::DEFAULTS);

        return [
            'event_id' => Event::factory(),
            'name' => $def['name'],
            'icon' => $def['icon'],
            'color' => $def['color'],
            'position' => 0,
        ];
    }
}
