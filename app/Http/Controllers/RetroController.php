<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Event;
use App\Models\RetroItem;
use App\Models\Task;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class RetroController extends Controller
{
    public function store(Request $request, Event $event): RedirectResponse
    {
        $data = $request->validate([
            'kind' => ['required', Rule::in(array_keys(RetroItem::KINDS))],
            'body' => ['required', 'string', 'max:2000'],
            'area_id' => ['nullable', 'integer', Rule::exists('areas', 'id')->where('event_id', $event->id)],
        ], ['body.required' => 'Bitte schreib kurz etwas auf.']);

        $event->retroItems()->create($data + ['user_id' => $request->user()->id]);

        return back()->with('success', 'Eingetragen.');
    }

    public function destroy(RetroItem $item): RedirectResponse
    {
        $this->ensureOwnerOrAdmin($item->user_id);
        $item->delete();

        return back()->with('success', 'Gelöscht.');
    }

    /** Einen „Nächstes Mal anders“-Punkt als Aufgabe in einen Bereich einer späteren Veranstaltung übernehmen. */
    public function adopt(Request $request, RetroItem $item): RedirectResponse
    {
        $data = $request->validate(['area_id' => ['required', 'integer', 'exists:areas,id']]);
        if ($item->adopted_task_id !== null) {
            return back()->with('error', 'Dieser Punkt wurde schon als Aufgabe übernommen.');
        }

        $area = Area::query()->with('event')->findOrFail($data['area_id']);
        $old = $item->event;
        if (! $area->event->starts_on->gt($old->starts_on)) {
            return back()->with('error', 'Der Bereich muss zu einer späteren Veranstaltung gehören.');
        }

        $task = Task::query()->create([
            'event_id' => $area->event_id,
            'area_id' => $area->id,
            'title' => rtrim(mb_substr(Str::squish($item->body), 0, 160)),
            'description' => $item->body."\n\nAus dem Rückblick von {$old->title}.",
            'created_by' => $request->user()->id,
        ]);
        $item->update(['adopted_task_id' => $task->id]);

        return back()->with('success', 'Als Aufgabe übernommen.');
    }
}
