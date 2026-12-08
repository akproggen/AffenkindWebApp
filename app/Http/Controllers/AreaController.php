<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\RetroItem;
use App\Presenters\PersonPresenter;
use App\Presenters\PollPresenter;
use App\Presenters\TaskPresenter;
use App\Presenters\ThreadPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AreaController extends Controller
{
    public const TABS = ['threads', 'tasks', 'polls', 'notes', 'members'];

    public function show(Request $request, Area $area): Response
    {
        $user = $request->user();
        $area->load(['event', 'members', 'notesEditor']);

        $threads = $area->threads()
            ->with('author')
            ->withCount('posts')
            ->orderByDesc('is_pinned')
            ->orderByDesc('last_activity_at')
            ->get();

        // Hinweise aus dem Rückblick der Vorlage ("nächstes Mal anders")
        $hints = [];
        if ($area->source_area_id) {
            $hints = RetroItem::query()
                ->with(['author', 'adoptedTask'])
                ->where('area_id', $area->source_area_id)
                ->where('kind', 'change')
                ->orderBy('created_at')
                ->get()
                ->map(fn (RetroItem $r) => [
                    'id' => $r->id,
                    'body' => $r->body,
                    'author' => $r->author?->toPerson(),
                    'adopted' => $r->adopted_task_id !== null,
                ])->all();
        }

        $tab = in_array($request->query('tab'), self::TABS, true) ? $request->query('tab') : 'threads';

        return Inertia::render('areas/show', [
            'tab' => $tab,
            'event' => $area->event->toSummary(),
            'area' => $area->toSummary() + [
                'notes' => $area->notes,
                'notes_updated_at' => $area->notes_updated_at?->toIso8601String(),
                'notes_editor' => $area->notesEditor?->toPerson(),
                'members' => $area->members->map->toPerson()->values(),
                'is_member' => $area->members->contains('id', $user->id),
            ],
            'siblings' => $area->event->areas->map->toSummary()->values(),
            'threads' => ThreadPresenter::list($threads, $user),
            'polls' => PollPresenter::forArea($area, $user),
            'tasks' => TaskPresenter::forArea($area),
            'hints' => $hints,
            'people' => PersonPresenter::all(),
        ]);
    }

    public function updateNotes(Request $request, Area $area): RedirectResponse
    {
        $data = $request->validate(['notes' => ['nullable', 'string', 'max:100000']]);

        $area->update([
            'notes' => $data['notes'],
            'notes_updated_by' => $request->user()->id,
            'notes_updated_at' => now(),
        ]);

        return back()->with('success', 'Notizen gespeichert.');
    }

    public function join(Request $request, Area $area): RedirectResponse
    {
        $area->members()->syncWithoutDetaching([$request->user()->id]);

        return back()->with('success', "Du bist jetzt im Bereich {$area->name}.");
    }

    public function leave(Request $request, Area $area): RedirectResponse
    {
        $area->members()->detach($request->user()->id);

        return back()->with('success', "Du hast den Bereich {$area->name} verlassen.");
    }
}
