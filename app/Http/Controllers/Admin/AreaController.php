<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Area;
use App\Models\Event;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AreaController extends Controller
{
    public function store(Request $request, Event $event): RedirectResponse
    {
        $data = $this->validated($request);
        $event->areas()->create($data + ['position' => (int) $event->areas()->max('position') + 1]);

        return back()->with('success', 'Bereich angelegt.');
    }

    public function update(Request $request, Area $area): RedirectResponse
    {
        $area->update($this->validated($request));

        return back()->with('success', 'Bereich gespeichert.');
    }

    /** Position mit dem Nachbarn tauschen. */
    public function move(Request $request, Area $area): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', Rule::in(['up', 'down'])]])['direction'];
        $areas = $area->event->areas()->get()->values();
        $index = $areas->search(fn ($a) => $a->id === $area->id);
        $swap = $areas->get($direction === 'up' ? $index - 1 : $index + 1);
        if ($swap) {
            $ordered = $areas->all();
            [$ordered[$index], $ordered[$direction === 'up' ? $index - 1 : $index + 1]] = [$swap, $area];
            foreach (array_values($ordered) as $pos => $a) {
                $a->updateQuietly(['position' => $pos]);
            }
        }

        return back();
    }

    public function destroy(Area $area): RedirectResponse
    {
        if ($area->threads()->exists() || $area->polls()->exists()) {
            return back()->with('error', 'Der Bereich enthält Threads oder Abstimmungen und kann nicht gelöscht werden. Benenne ihn stattdessen um.');
        }
        $area->delete();

        return back()->with('success', 'Bereich gelöscht.');
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'icon' => ['required', Rule::in(Area::ICONS)],
            'color' => ['required', Rule::in(Area::COLORS)],
        ]);
    }
}
