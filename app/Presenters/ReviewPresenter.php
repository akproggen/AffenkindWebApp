<?php

namespace App\Presenters;

use App\Models\Event;
use App\Models\MetricDefinition;
use App\Models\RetroItem;
use App\Support\Access;

class ReviewPresenter
{
    public static function definitions(): array
    {
        return MetricDefinition::query()->orderBy('position')->orderBy('id')->get()
            ->map(fn (MetricDefinition $d) => ['id' => $d->id, 'key' => $d->key, 'label' => $d->label, 'unit' => $d->unit, 'is_default' => self::isDefault($d->key)])->all();
    }

    public static function isDefault(string $key): bool
    {
        return in_array($key, array_column(MetricDefinition::DEFAULTS, 'key'), true);
    }

    /** Werte einer Veranstaltung als key => Zahl. */
    public static function values(Event $event): array
    {
        $values = [];
        foreach ($event->metrics()->with('definition')->get() as $m) {
            if ($m->definition) {
                $values[$m->definition->key] = (float) $m->value;
            }
        }

        return $values;
    }

    public static function retroItem(RetroItem $item): array
    {
        return [
            'id' => $item->id,
            'kind' => $item->kind,
            'body' => $item->body,
            'area_id' => $item->area_id,
            'author' => PersonPresenter::one($item->author),
            'adopted' => $item->adopted_task_id !== null,
            'can_delete' => Access::isAdmin() || ($item->user_id !== null && $item->user_id === auth()->id()),
            'created_at' => $item->created_at?->toIso8601String(),
        ];
    }
}
