<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MetricDefinition;
use App\Presenters\ReviewPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MetricController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/metrics', [
            'metrics' => array_map(
                fn (array $m) => $m + ['values_count' => MetricDefinition::query()->find($m['id'])->values()->count()],
                ReviewPresenter::definitions(),
            ),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $base = Str::slug($data['label'], '_', 'de') ?: 'kennzahl';
        $base = Str::limit($base, 36, '');
        $key = $base;
        for ($i = 2; MetricDefinition::query()->where('key', $key)->exists(); $i++) {
            $key = $base.'_'.$i;
        }
        MetricDefinition::query()->create($data + ['key' => $key, 'position' => (int) MetricDefinition::query()->max('position') + 1]);

        return back()->with('success', 'Kennzahl angelegt.');
    }

    public function update(Request $request, MetricDefinition $metric): RedirectResponse
    {
        $metric->update($this->validated($request));

        return back()->with('success', 'Gespeichert.');
    }

    public function move(Request $request, MetricDefinition $metric): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', Rule::in(['up', 'down'])]])['direction'];
        $all = MetricDefinition::query()->orderBy('position')->orderBy('id')->get()->values();
        $index = $all->search(fn ($m) => $m->id === $metric->id);
        $swap = $direction === 'up' ? $index - 1 : $index + 1;
        if (isset($all[$swap])) {
            $ordered = $all->all();
            [$ordered[$index], $ordered[$swap]] = [$ordered[$swap], $ordered[$index]];
            foreach (array_values($ordered) as $pos => $m) {
                $m->update(['position' => $pos]);
            }
        }

        return back();
    }

    public function destroy(MetricDefinition $metric): RedirectResponse
    {
        if (ReviewPresenter::isDefault($metric->key)) {
            return back()->with('error', 'Diese Standard-Kennzahl kann nicht gelöscht werden.');
        }
        $metric->delete();

        return back()->with('success', 'Kennzahl gelöscht.');
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'label' => ['required', 'string', 'max:60'],
            'unit' => ['nullable', 'string', 'max:20'],
        ]);
    }
}
