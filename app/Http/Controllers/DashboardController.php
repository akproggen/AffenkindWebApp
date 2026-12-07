<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Thread;
use App\Presenters\PollPresenter;
use App\Presenters\TaskPresenter;
use App\Presenters\ThreadPresenter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $event = Event::upcoming() ?? Event::query()->orderByDesc('starts_on')->first();

        $myAreas = [];
        if ($event) {
            $myAreas = $event->areas()->whereHas('members', fn ($q) => $q->where('users.id', $user->id))
                ->get()->map->toSummary()->all();
        }

        $recentThreads = Thread::query()
            ->with(['area.event', 'author'])
            ->withCount('posts')
            ->orderByDesc('last_activity_at')
            ->limit(8)
            ->get();

        $decisions = Thread::query()
            ->with(['area.event', 'decider'])
            ->where('status', 'decided')
            ->orderByDesc('decided_at')
            ->limit(4)
            ->get();

        return Inertia::render('dashboard', [
            'event' => $event ? $event->toSummary() + [
                'days_until' => (int) today()->diffInDays($event->starts_on, false),
                'description' => $event->description,
            ] : null,
            'myAreas' => $myAreas,
            'myTasks' => TaskPresenter::mine($user),
            'openPolls' => PollPresenter::openForUser($user),
            'recentThreads' => ThreadPresenter::list($recentThreads, $user),
            'decisions' => $decisions->map(fn (Thread $t) => [
                'id' => $t->id,
                'title' => $t->title,
                'decision' => $t->decision,
                'decided_at' => $t->decided_at?->toIso8601String(),
                'decider' => $t->decider?->toPerson(),
                'area' => $t->area->toSummary(),
                'event' => $t->area->event->toSummary(),
            ]),
        ]);
    }
}
