<?php

namespace App\Presenters;

use App\Models\Event;

/**
 * Datenform der Galerie fürs Frontend (siehe resources/js/features/gallery).
 * STUB – wird vom Galerie-Feature ausgebaut.
 */
class MediaPresenter
{
    /** Die neuesten Medien einer Veranstaltung (Übersichtsseite). */
    public static function latestForEvent(Event $event, int $limit = 8): array
    {
        return [];
    }
}
