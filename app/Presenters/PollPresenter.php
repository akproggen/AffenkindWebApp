<?php

namespace App\Presenters;

use App\Models\Area;
use App\Models\Event;
use App\Models\Thread;
use App\Models\User;

/**
 * Datenform der Abstimmungen fürs Frontend (siehe resources/js/features/polls).
 * STUB – wird vom Abstimmungs-Feature ausgebaut.
 */
class PollPresenter
{
    public static function forArea(Area $area, User $viewer): array
    {
        return [];
    }

    public static function forThread(Thread $thread, User $viewer): array
    {
        return [];
    }

    /** Offene Abstimmungen, bei denen $viewer noch nicht abgestimmt hat (Startseite). */
    public static function openForUser(User $viewer): array
    {
        return [];
    }

    public static function forEvent(Event $event, User $viewer): array
    {
        return [];
    }
}
