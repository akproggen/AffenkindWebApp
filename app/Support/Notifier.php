<?php

namespace App\Support;

use App\Models\Area;
use App\Models\User;
use App\Notifications\WaoNotification;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Notification;

/**
 * Entscheidet, wer worüber benachrichtigt wird, abhängig von der persönlichen Stufe:
 *  - all:      alles
 *  - areas:    Neues aus den eigenen Bereichen und aus Threads, in denen man mitschreibt
 *  - mentions: nur Erwähnungen, Zuweisungen und Abstimmungen
 * Direkte Empfänger ($direct, z. B. Erwähnte) bekommen die Nachricht immer.
 * Wer die Aktion ausgelöst hat ($actor), bekommt nie etwas.
 */
class Notifier
{
    /** Arten, die bei Stufe "mentions" trotzdem durchkommen. */
    private const POLL_KINDS = ['poll', 'poll_reminder', 'poll_closed'];

    /**
     * @param  iterable<User>  $direct  bekommen die Nachricht immer
     * @param  iterable<User>  $participants  zählen bei Stufe "areas" wie Bereichsmitglieder
     */
    public static function send(
        string $kind,
        string $title,
        string $body,
        string $url,
        ?Area $area = null,
        ?User $actor = null,
        iterable $direct = [],
        iterable $participants = [],
        bool $broadcast = true,
    ): void {
        $directIds = collect($direct)->pluck('id')->all();
        $participantIds = collect($participants)->pluck('id')->all();
        $memberIds = $area ? $area->members()->pluck('users.id')->all() : [];

        /** @var Collection<int, User> $recipients */
        $recipients = User::query()->where('is_active', true)->get()->filter(
            function (User $user) use ($kind, $directIds, $participantIds, $memberIds, $actor, $broadcast) {
                if ($actor && $user->id === $actor->id) {
                    return false;
                }
                if (in_array($user->id, $directIds, true)) {
                    return true;
                }
                if (! $broadcast) {
                    return false;
                }

                return match ($user->notify_level) {
                    'all' => true,
                    'mentions' => in_array($kind, self::POLL_KINDS, true),
                    default => in_array($user->id, $memberIds, true) || in_array($user->id, $participantIds, true),
                };
            }
        );

        if ($recipients->isNotEmpty()) {
            Notification::send($recipients, new WaoNotification($kind, $title, $body, $url));
        }
    }
}
