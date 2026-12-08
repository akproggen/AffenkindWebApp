<?php

namespace Database\Factories;

use App\Models\Event;
use App\Models\Media;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Media> */
class MediaFactory extends Factory
{
    public function definition(): array
    {
        return [
            'event_id' => Event::factory(),
            'user_id' => null,
            'type' => 'image',
            'album' => null,
            'caption' => null,
            'size' => 1000,
        ];
    }

    public function youtube(string $id = 'dQw4w9WgXcQ'): static
    {
        return $this->state(fn () => ['type' => 'youtube', 'youtube_id' => $id]);
    }
}
