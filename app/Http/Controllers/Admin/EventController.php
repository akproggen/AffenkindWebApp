<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Area;
use App\Models\Event;
use App\Support\EventCopier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function create(Request $request): Response
    {
        return Inertia::render('admin/events/form', [
            'event' => null,
            'templates' => Event::query()->orderByDesc('starts_on')->get()->map->toSummary(),
            'defaultTemplateId' => Event::query()->where('type', $request->query('type', 'festival'))->orderByDesc('starts_on')->value('id'),
            'defaultAreas' => collect(Area::DEFAULTS)->pluck('name'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request) + $request->validate([
            'template_event_id' => ['nullable', 'exists:events,id'],
            'with_default_areas' => ['boolean'],
        ]);

        $event = DB::transaction(function () use ($data) {
            $event = Event::create(collect($data)->except(['template_event_id', 'with_default_areas'])->all());
            if (! empty($data['template_event_id'])) {
                EventCopier::copy(Event::findOrFail($data['template_event_id']), $event);
            } elseif ($data['with_default_areas'] ?? false) {
                foreach (Area::DEFAULTS as $i => $area) {
                    $event->areas()->create($area + ['position' => $i]);
                }
            }

            return $event;
        });

        return redirect()->route('events.show', $event)->with('success', 'Veranstaltung angelegt.');
    }

    public function edit(Event $event): Response
    {
        return Inertia::render('admin/events/form', [
            'event' => $event->toSummary() + ['description' => $event->description],
            'areas' => $event->areas()->withCount(['threads', 'tasks'])->get()->map(fn (Area $a) => $a->toSummary() + [
                'threads_count' => $a->threads_count,
                'tasks_count' => $a->tasks_count,
            ]),
            'icons' => Area::ICONS,
            'colors' => Area::COLORS,
        ]);
    }

    public function update(Request $request, Event $event): RedirectResponse
    {
        $event->update($this->validated($request));

        return redirect()->route('events.show', $event)->with('success', 'Veranstaltung gespeichert.');
    }

    public function destroy(Request $request, Event $event): RedirectResponse
    {
        $request->validate(['confirm' => ['required', Rule::in([$event->title])]], [
            'confirm.in' => 'Bitte tippe den Titel genau so ab, wie er angezeigt wird.',
        ]);
        $event->delete();

        return redirect()->route('events.index')->with('success', 'Veranstaltung gelöscht.');
    }

    private function validated(Request $request): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'type' => ['required', Rule::in(array_keys(Event::TYPES))],
            'starts_on' => ['required', 'date'],
            'ends_on' => ['nullable', 'date', 'after_or_equal:starts_on'],
            'location' => ['nullable', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:5000'],
        ]);
        $data['year'] = Carbon::parse($data['starts_on'])->year;

        return $data;
    }
}
