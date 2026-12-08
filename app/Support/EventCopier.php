<?php

namespace App\Support;

use App\Models\Event;
use Illuminate\Support\Facades\DB;

/**
 * "Struktur aus Vorlage übernehmen": kopiert Bereiche (mit Mitgliedern und Notizseite) sowie
 * Aufgaben und Meilensteine mit Terminen relativ zum Starttag. Threads, Abstimmungen,
 * Galerie und Auswertung bleiben als Archiv bei der Vorlage.
 */
class EventCopier
{
    public static function copy(Event $from, Event $to): void
    {
        DB::transaction(function () use ($from, $to) {
            $areaMap = [];
            foreach ($from->areas()->with('members')->get() as $area) {
                $copy = $to->areas()->create([
                    'source_area_id' => $area->id,
                    'name' => $area->name,
                    'icon' => $area->icon,
                    'color' => $area->color,
                    'position' => $area->position,
                    'notes' => $area->notes,
                    'notes_updated_by' => $area->notes_updated_by,
                    'notes_updated_at' => $area->notes_updated_at,
                ]);
                $copy->members()->sync($area->members->where('is_active', true)->pluck('id'));
                $areaMap[$area->id] = $copy->id;
            }

            $shift = fn ($date) => $date === null ? null
                : $to->starts_on->copy()->addDays((int) $from->starts_on->diffInDays($date, false));

            foreach ($from->tasks()->with('assignees')->get() as $task) {
                $copy = $to->tasks()->create([
                    'area_id' => $task->area_id ? ($areaMap[$task->area_id] ?? null) : null,
                    'title' => $task->title,
                    'description' => $task->description,
                    'is_milestone' => $task->is_milestone,
                    'starts_on' => $shift($task->starts_on),
                    'due_on' => $shift($task->due_on),
                    'created_by' => $task->created_by,
                ]);
                $copy->assignees()->sync($task->assignees->where('is_active', true)->pluck('id'));
            }

            $to->update(['template_event_id' => $from->id]);
        });
    }
}
