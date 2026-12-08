<?php

namespace Tests\Unit;

use App\Support\YouTube;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class YouTubeTest extends TestCase
{
    /** @return array<string, array{string, ?string}> */
    public static function links(): array
    {
        return [
            'watch' => ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
            'watch mit weiteren Parametern' => ['https://youtube.com/watch?t=42&v=dQw4w9WgXcQ&list=x', 'dQw4w9WgXcQ'],
            'Kurzlink' => ['https://youtu.be/dQw4w9WgXcQ?si=abc', 'dQw4w9WgXcQ'],
            'ohne Schema' => ['youtu.be/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
            'mobil' => ['https://m.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
            'Shorts' => ['https://www.youtube.com/shorts/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
            'Embed nocookie' => ['https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
            'falsche Domain' => ['https://evil.example/watch?v=dQw4w9WgXcQ', null],
            'kaputte ID' => ['https://youtu.be/<script>', null],
            'leer' => ['', null],
        ];
    }

    #[DataProvider('links')]
    public function test_parse_id(string $url, ?string $expected): void
    {
        $this->assertSame($expected, YouTube::parseId($url));
    }
}
