<?php

namespace App\Presenters;

use App\Models\Area;
use App\Models\Event;
use App\Models\User;

/**
 * Datenform der Aufgaben/Meilensteine fürs Frontend (siehe resources/js/features/tasks).
 * STUB – wird vom Aufgaben-Feature ausgebaut.
 */
class TaskPresenter
{
    public static function forArea(Area $area): array
    {
        return [];
    }

    /** Nächste offene Aufgaben und Meilensteine einer Veranstaltung (Übersichtsseite). */
    public static function upcomingForEvent(Event $event, int $limit = 6): array
    {
        return [];
    }

    /** Offene Aufgaben von $user, nach Fälligkeit (Startseite). */
    public static function mine(User $user, int $limit = 5): array
    {
        return [];
    }
}
