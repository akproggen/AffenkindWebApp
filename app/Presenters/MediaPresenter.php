<?php

namespace App\Presenters;

use App\Models\Event;
use App\Models\Media;
use App\Support\Access;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Datenform der Galerie fürs Frontend (siehe resources/js/features/gallery/types.ts). */
class MediaPresenter
{
    /** Die neuesten Medien einer Veranstaltung (Übersichtsseite). */
    public static function latestForEvent(Event $event, int $limit = 8): array
    {
        return static::collection(static::ordered($event)->with('uploader')->limit($limit)->get());
    }

    /** Alle Medien einer Veranstaltung, chronologisch. */
    public static function allForEvent(Event $event): array
    {
        return static::collection(static::ordered($event)->with('uploader')->get());
    }

    private static function ordered(Event $event): Builder|HasMany
    {
        return $event->media()->orderByRaw('COALESCE(taken_at, created_at) desc')->orderByDesc('id');
    }

    public static function collection(iterable $media): array
    {
        $out = [];
        foreach ($media as $item) {
            $out[] = static::item($item);
        }

        return $out;
    }

    public static function item(Media $m): array
    {
        $url = fn (string $variant) => route('media.file', ['media' => $m->id, 'variant' => $variant], false);

        return [
            'id' => $m->id,
            'type' => $m->type,
            'album' => $m->album,
            'caption' => $m->caption,
            'width' => $m->width,
            'height' => $m->height,
            'taken_at' => $m->taken_at?->toIso8601String(),
            'created_at' => $m->created_at?->toIso8601String(),
            'uploader' => PersonPresenter::one($m->uploader),
            'youtube_id' => $m->youtube_id,
            'urls' => [
                'thumb' => $m->thumb_path ? $url('thumb') : null,
                'display' => $m->display_path ? $url('display') : null,
                'original' => $m->path ? $url('original') : null,
            ],
            'can_delete' => Access::isAdmin() || ($m->user_id !== null && $m->user_id === auth()->id()),
        ];
    }
}
