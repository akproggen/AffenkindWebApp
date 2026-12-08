<?php

namespace App\Support;

/** Erkennt YouTube-Video-IDs in den üblichen Link-Formen. */
class YouTube
{
    public static function parseId(string $url): ?string
    {
        $url = trim($url);
        if ($url === '') {
            return null;
        }
        if (! preg_match('#^https?://#i', $url)) {
            $url = 'https://'.$url;
        }
        $parts = parse_url($url);
        if (! $parts || empty($parts['host'])) {
            return null;
        }
        $host = strtolower(preg_replace('/^(www|m|music)\./i', '', $parts['host']));
        $path = trim($parts['path'] ?? '', '/');
        $id = null;

        if ($host === 'youtu.be') {
            $id = explode('/', $path)[0] ?? null;
        } elseif (in_array($host, ['youtube.com', 'youtube-nocookie.com'], true)) {
            $segments = explode('/', $path);
            if ($segments[0] === 'watch') {
                parse_str($parts['query'] ?? '', $query);
                $id = is_string($query['v'] ?? null) ? $query['v'] : null;
            } elseif (in_array($segments[0], ['shorts', 'embed', 'live', 'v'], true)) {
                $id = $segments[1] ?? null;
            }
        }

        return is_string($id) && preg_match('/^[A-Za-z0-9_-]{11}$/', $id) ? $id : null;
    }
}
