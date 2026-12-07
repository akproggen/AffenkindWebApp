<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Presenters\MediaPresenter;
use App\Presenters\PollPresenter;
use App\Presenters\TaskPresenter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function index(): Response
    {
        $events = Event::query()
            ->withCount(['areas', 'threads', 'media'])
            ->orderByDesc('starts_on')
            ->get();

        return Inertia::render('events/index', [
            'years' => $events->groupBy('year')->map(fn ($list, $year) => [
                'year' => (int) $year,
                'events' => $list->map(fn (Event $e) => $e->toSummary() + [
                    'areas_count' => $e->areas_count,
                    'threads_count' => $e->threads_count,
                    'media_count' => $e->media_count,
                ])->values(),
            ])->values(),
        ]);
    }

    public function show(Request $request, Event $event): Response
    {
        $user = $request->user();

        $areas = $event->areas()
            ->with('members')
            ->withCount(['threads', 'tasks as open_tasks_count' => fn ($q) => $q->whereNull('done_at')->where('is_milestone', false)])
            ->get();

        // ungelesene Threads je Bereich
        $unread = DB::table('threads')
            ->leftJoin('thread_reads', fn ($j) => $j->on('thread_reads.thread_id', '=', 'threads.id')->where('thread_reads.user_id', $user->id))
            ->whereIn('threads.area_id', $areas->pluck('id'))
            ->whereNull('threads.deleted_at')
            ->where('threads.last_activity_at', '>', $user->created_at)
            ->where(fn ($q) => $q->whereNull('thread_reads.read_at')->orWhereColumn('threads.last_activity_at', '>', 'thread_reads.read_at'))
            ->groupBy('threads.area_id')
            ->select('threads.area_id', DB::raw('count(*) as c'))
            ->pluck('c', 'area_id');

        return Inertia::render('events/show', [
            'event' => $event->toSummary() + [
                'description' => $event->description,
                'days_until' => (int) today()->diffInDays($event->starts_on, false),
                'template' => $event->template?->toSummary(),
            ],
            'areas' => $areas->map(fn ($a) => $a->toSummary() + [
                'members' => $a->members->map->toPerson()->values(),
                'is_member' => $a->members->contains('id', $user->id),
                'threads_count' => $a->threads_count,
                'open_tasks_count' => $a->open_tasks_count,
                'unread_count' => (int) ($unread[$a->id] ?? 0),
            ]),
            'upcoming' => TaskPresenter::upcomingForEvent($event),
            'polls' => PollPresenter::forEvent($event, $user),
            'media' => MediaPresenter::latestForEvent($event),
        ]);
    }
}
