<?php

namespace App\Presenters;

use App\Models\Area;
use App\Models\Event;
use App\Models\Poll;
use App\Models\PollOption;
use App\Models\Thread;
use App\Models\User;
use App\Support\Access;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/** Datenform der Abstimmungen fürs Frontend (siehe resources/js/features/polls/types.ts). */
class PollPresenter
{
    private const RELATIONS = ['area', 'thread', 'creator', 'options', 'votes.user'];

    public static function forArea(Area $area, User $viewer): array
    {
        $polls = $area->polls()->with(self::RELATIONS)->orderByDesc('id')->get();

        return self::present(self::openFirst($polls), $viewer);
    }

    public static function forThread(Thread $thread, User $viewer): array
    {
        $polls = Poll::query()->where('thread_id', $thread->id)->with(self::RELATIONS)->orderByDesc('id')->get();

        return self::present(self::openFirst($polls), $viewer);
    }

    /** Offene Abstimmungen, bei denen $viewer noch nicht abgestimmt hat (Startseite). */
    public static function openForUser(User $viewer, int $limit = 6): array
    {
        $polls = self::openQuery()
            ->whereDoesntHave('votes', fn ($q) => $q->where('user_id', $viewer->id))
            ->with(self::RELATIONS)
            ->orderByRaw('closes_at is null')
            ->orderBy('closes_at')
            ->orderBy('id')
            ->limit($limit)
            ->get();

        return self::present($polls, $viewer);
    }

    public static function forEvent(Event $event, User $viewer, ?int $limit = 6): array
    {
        $query = self::openQuery()
            ->whereIn('area_id', $event->areas()->select('id'))
            ->with(self::RELATIONS)
            ->orderByRaw('closes_at is null')
            ->orderBy('closes_at')
            ->orderBy('id');
        if ($limit !== null) {
            $query->limit($limit);
        }

        return self::present($query->get(), $viewer);
    }

    /** Alle Abstimmungen einer Veranstaltung, offene zuerst. */
    public static function allForEvent(Event $event, User $viewer): array
    {
        $polls = Poll::query()
            ->whereIn('area_id', $event->areas()->select('id'))
            ->with(self::RELATIONS)
            ->orderByDesc('id')
            ->get();

        return self::present(self::openFirst($polls), $viewer);
    }

    public static function one(Poll $poll, User $viewer): array
    {
        $poll->load(self::RELATIONS);

        return self::present(collect([$poll]), $viewer)[0];
    }

    /**
     * Führende Optionen (bei Gleichstand mehrere). Leer, wenn niemand abgestimmt hat.
     *
     * @return Collection<int, PollOption>
     */
    public static function leaders(Poll $poll): Collection
    {
        $poll->loadMissing(['options', 'votes']);
        $scores = [];
        foreach ($poll->options as $option) {
            $yes = $poll->votes->where('poll_option_id', $option->id)->where('value', 'yes')->count();
            $maybe = $poll->votes->where('poll_option_id', $option->id)->where('value', 'maybe')->count();
            $scores[$option->id] = $poll->type === 'date' ? [$yes, $maybe] : [$yes, 0];
        }
        $best = collect($scores)->filter(fn ($s) => $s[0] > 0 || $s[1] > 0)
            ->sortByDesc(fn ($s) => $s[0] * 1000 + $s[1])->first();
        if ($best === null) {
            return collect();
        }

        return $poll->options->filter(fn (PollOption $o) => $scores[$o->id] === $best)->values();
    }

    /** Ergebnis als kurzer Text, z. B. für Benachrichtigungen. */
    public static function resultText(Poll $poll): string
    {
        $leaders = self::leaders($poll);
        if ($leaders->isEmpty()) {
            return 'Es hat niemand abgestimmt.';
        }
        $labels = $leaders->pluck('label')->implode(' / ');

        return $leaders->count() > 1 ? "Gleichstand: {$labels}" : "Ergebnis: {$labels}";
    }

    /** Deutsche Bezeichnung für einen Termin, z. B. "Sa, 14. Juni, 18:00". */
    public static function dateLabel(\DateTimeInterface $date): string
    {
        $c = Carbon::instance($date)->locale('de');
        $days = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

        return $days[$c->dayOfWeek].', '.$c->day.'. '.$c->translatedFormat('F').', '.$c->format('H:i');
    }

    private static function openQuery()
    {
        return Poll::query()
            ->whereNull('closed_at')
            ->where(fn ($q) => $q->whereNull('closes_at')->orWhere('closes_at', '>', now()));
    }

    /** @param Collection<int, Poll> $polls */
    private static function openFirst(Collection $polls): Collection
    {
        return $polls->sortBy(fn (Poll $p) => $p->isOpen() ? 0 : 1)->values();
    }

    /**
     * @param  Collection<int, Poll>  $polls  mit geladenen Relationen
     */
    private static function present(Collection $polls, User $viewer): array
    {
        if ($polls->isEmpty()) {
            return [];
        }
        $active = User::query()->where('is_active', true)->orderBy('name')->get();
        $activeIds = $active->pluck('id')->all();
        $eligible = $active->count();
        $admin = Access::isAdmin();

        return $polls->map(function (Poll $poll) use ($viewer, $active, $activeIds, $eligible, $admin) {
            $votes = $poll->votes->filter(fn ($v) => in_array($v->user_id, $activeIds, true));
            $mine = $poll->votes->where('user_id', $viewer->id);
            $isOpen = $poll->isOpen();
            $hasVoted = $mine->isNotEmpty();
            $see = $hasVoted || ! $isOpen;
            $voterIds = $votes->pluck('user_id')->unique();
            $leaders = $see ? self::leaders($poll)->pluck('id')->all() : [];

            return [
                'id' => $poll->id,
                'title' => $poll->title,
                'description' => $poll->description,
                'type' => $poll->type,
                'created_at' => $poll->created_at?->toIso8601String(),
                'closes_at' => $poll->closes_at?->toIso8601String(),
                'closed_at' => $poll->closed_at?->toIso8601String(),
                'is_open' => $isOpen,
                'has_voted' => $hasVoted,
                'can_see_results' => $see,
                'can_manage' => $admin || ($poll->user_id !== null && $poll->user_id === $viewer->id),
                'voters_count' => $voterIds->count(),
                'eligible_count' => $eligible,
                'creator' => $poll->creator?->toPerson(),
                'area' => $poll->area->toSummary(),
                'thread' => $poll->thread ? ['id' => $poll->thread->id, 'title' => $poll->thread->title] : null,
                'options' => $poll->options->map(function (PollOption $o) use ($votes, $mine, $see) {
                    $ov = $votes->where('poll_option_id', $o->id);
                    $counts = null;
                    $voters = null;
                    if ($see) {
                        $counts = [];
                        $voters = [];
                        foreach (['yes', 'maybe', 'no'] as $value) {
                            $sel = $ov->where('value', $value);
                            $counts[$value] = $sel->count();
                            $voters[$value] = $sel->map(fn ($v) => $v->user->toPerson())->sortBy('name')->values()->all();
                        }
                    }

                    return [
                        'id' => $o->id,
                        'label' => $o->label,
                        'starts_at' => $o->starts_at?->toIso8601String(),
                        'my_value' => $mine->firstWhere('poll_option_id', $o->id)?->value,
                        'counts' => $counts,
                        'voters' => $voters,
                    ];
                })->values()->all(),
                'leaders' => $leaders,
                'missing' => $see
                    ? $active->reject(fn (User $u) => $voterIds->contains($u->id))->map->toPerson()->values()->all()
                    : null,
            ];
        })->values()->all();
    }
}
