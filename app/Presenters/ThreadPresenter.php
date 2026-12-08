<?php

namespace App\Presenters;

use App\Models\Thread;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ThreadPresenter
{
    /**
     * Listendarstellung inkl. "ungelesen" für $viewer.
     * Erwartet geladene Relationen area(.event) und author sowie posts_count.
     *
     * @param  Collection<int, Thread>  $threads
     */
    public static function list(Collection $threads, User $viewer): array
    {
        $reads = DB::table('thread_reads')
            ->where('user_id', $viewer->id)
            ->whereIn('thread_id', $threads->pluck('id'))
            ->pluck('read_at', 'thread_id');

        return $threads->map(function (Thread $t) use ($reads, $viewer) {
            $readAt = isset($reads[$t->id]) ? Carbon::parse($reads[$t->id]) : null;

            return [
                'id' => $t->id,
                'title' => $t->title,
                'status' => $t->status,
                'is_pinned' => $t->is_pinned,
                'posts_count' => $t->posts_count ?? null,
                'last_activity_at' => $t->last_activity_at?->toIso8601String(),
                'author' => $t->author?->toPerson(),
                'unread' => $t->isUnreadFor($viewer, $readAt),
                'area' => $t->relationLoaded('area') ? $t->area->toSummary() : null,
                'event' => $t->relationLoaded('area') && $t->area->relationLoaded('event') ? $t->area->event->toSummary() : null,
            ];
        })->values()->all();
    }
}
