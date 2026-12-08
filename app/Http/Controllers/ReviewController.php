<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\EventMetric;
use App\Models\MetricDefinition;
use App\Models\RetroItem;
use App\Presenters\ReviewPresenter;
use App\Support\MetricsImporter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    public function show(Event $event): Response
    {
        return Inertia::render('events/review', [
            'event' => $event->toSummary(),
            'metrics' => ReviewPresenter::definitions(),
            'values' => (object) ReviewPresenter::values($event),
            'areas' => $event->areas->map->toSummary()->values()->all(),
            'retro' => $event->retroItems()->with('author')->orderBy('id')->get()->map(fn (RetroItem $i) => ReviewPresenter::retroItem($i))->all(),
            'kinds' => RetroItem::KINDS,
        ]);
    }

    /** Leeres Feld löscht den Wert. Eingabe: values[<definition-id>] = "1.234,50". */
    public function saveMetrics(Request $request, Event $event): RedirectResponse
    {
        $data = $request->validate(['values' => ['present', 'array'], 'values.*' => ['nullable', 'string', 'max:30']]);
        $definitions = MetricDefinition::query()->pluck('id')->all();

        $parsed = [];
        $errors = [];
        foreach ($data['values'] as $id => $raw) {
            if (! in_array((int) $id, $definitions, true)) {
                continue;
            }
            $raw = trim((string) $raw);
            if ($raw === '') {
                $parsed[(int) $id] = null;

                continue;
            }
            $number = MetricsImporter::parseNumber($raw);
            if ($number === null || abs($number) >= 1.0E+12) {
                $errors["values.$id"] = 'Bitte eine Zahl eingeben.';

                continue;
            }
            $parsed[(int) $id] = $number;
        }
        if ($errors) {
            throw ValidationException::withMessages($errors);
        }

        foreach ($parsed as $id => $value) {
            if ($value === null) {
                EventMetric::query()->where('event_id', $event->id)->where('metric_definition_id', $id)->delete();
            } else {
                EventMetric::query()->updateOrCreate(['event_id' => $event->id, 'metric_definition_id' => $id], ['value' => $value]);
            }
        }

        return back()->with('success', 'Kennzahlen gespeichert.');
    }
}
