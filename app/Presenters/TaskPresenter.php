<?php

namespace App\Presenters;

use App\Models\Area;
use App\Models\Event;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Collection;

/** Datenform der Aufgaben/Meilensteine fürs Frontend (siehe resources/js/features/tasks/types.ts). */
class TaskPresenter
{
    private const RELATIONS = ['area', 'event', 'thread', 'assignees'];

    /** Offene zuerst (nach Fälligkeit, ohne Datum zuletzt), danach erledigte. */
    public static function forArea(Area $area): array
    {
        $tasks = $area->tasks()->with(self::RELATIONS)->get();

        return self::present(self::sorted($tasks)->sortBy(fn (Task $t) => $t->done_at ? 1 : 0)->values());
    }

    /** Alle Aufgaben einer Veranstaltung (Timeline). */
    public static function allForEvent(Event $event): array
    {
        return self::present(self::sorted($event->tasks()->with(self::RELATIONS)->get()));
    }

    /** Nächste offene Aufgaben und Meilensteine einer Veranstaltung (Übersichtsseite). */
    public static function upcomingForEvent(Event $event, int $limit = 6): array
    {
        $tasks = self::dueOrder($event->tasks()->whereNull('done_at')->with(self::RELATIONS))->limit($limit)->get();

        return self::present($tasks);
    }

    /** Offene Aufgaben von $user, überfällige zuerst (Startseite). */
    public static function mine(User $user, int $limit = 5): array
    {
        $tasks = self::dueOrder(self::assignedTo($user)->whereNull('done_at')->with(self::RELATIONS))->limit($limit)->get();

        return self::present($tasks);
    }

    /** Alle offenen Aufgaben von $user plus die in den letzten 30 Tagen erledigten (Seite "Meine Aufgaben"). */
    public static function mineAll(User $user): array
    {
        $tasks = self::dueOrder(
            self::assignedTo($user)
                ->where(fn ($q) => $q->whereNull('done_at')->orWhere('done_at', '>=', now()->subDays(30)))
                ->with(self::RELATIONS)
        )->get();

        return self::present($tasks);
    }

    public static function one(Task $task): array
    {
        return self::present(collect([$task->load(self::RELATIONS)]))[0];
    }

    private static function assignedTo(User $user): Builder
    {
        return Task::query()->whereHas('assignees', fn ($q) => $q->where('users.id', $user->id));
    }

    private static function dueOrder(Builder|Relation $query): Builder|Relation
    {
        return $query->orderByRaw('due_on is null')->orderBy('due_on')->orderBy('id');
    }

    /** @param Collection<int, Task> $tasks */
    private static function sorted(Collection $tasks): Collection
    {
        return $tasks->sortBy([
            fn (Task $a, Task $b) => ($a->due_on === null) <=> ($b->due_on === null),
            fn (Task $a, Task $b) => $a->due_on <=> $b->due_on,
            fn (Task $a, Task $b) => $a->id <=> $b->id,
        ])->values();
    }

    /** @param Collection<int, Task> $tasks */
    private static function present(Collection $tasks): array
    {
        return $tasks->map(fn (Task $t) => [
            'id' => $t->id,
            'title' => $t->title,
            'description' => $t->description,
            'is_milestone' => $t->is_milestone,
            'starts_on' => $t->starts_on?->format('Y-m-d'),
            'due_on' => $t->due_on?->format('Y-m-d'),
            'done_at' => $t->done_at?->toIso8601String(),
            'is_overdue' => $t->isOverdue(),
            'area' => $t->area?->toSummary(),
            'event' => $t->event->toSummary(),
            'assignees' => $t->assignees->map->toPerson()->values()->all(),
            'thread' => $t->thread ? ['id' => $t->thread->id, 'title' => $t->thread->title] : null,
        ])->values()->all();
    }
}
