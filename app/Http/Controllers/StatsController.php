<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Presenters\ReviewPresenter;
use Inertia\Inertia;
use Inertia\Response;

class StatsController extends Controller
{
    public function index(): Response
    {
        $events = Event::query()->with('metrics.definition')->orderByDesc('starts_on')->get()
            ->map(fn (Event $e) => $e->toSummary() + ['values' => (object) ReviewPresenter::values($e)])->all();

        return Inertia::render('stats/index', [
            'metrics' => ReviewPresenter::definitions(),
            'events' => $events,
        ]);
    }
}
