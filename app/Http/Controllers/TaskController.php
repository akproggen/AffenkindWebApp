<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Task;
use App\Models\User;
use App\Presenters\PersonPresenter;
use App\Presenters\TaskPresenter;
use App\Support\Notifier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TaskController extends Controller
{
    public function timeline(Event $event): Response
    {
        return Inertia::render('events/timeline', [
            'event' => $event->toSummary(),
            'areas' => $event->areas->map->toSummary()->values(),
            'tasks' => TaskPresenter::allForEvent($event),
            'people' => PersonPresenter::all(),
        ]);
    }

    public function mine(Request $request): Response
    {
        return Inertia::render('tasks/mine', [
            'tasks' => TaskPresenter::mineAll($request->user()),
        ]);
    }

    public function store(Request $request, Event $event): RedirectResponse
    {
        $data = $this->validated($request, $event);
        $task = $event->tasks()->create($this->attributes($data) + ['created_by' => $request->user()->id]);
        $task->assignees()->sync($data['assignee_ids'] ?? []);
        $this->notifyAssigned($task, $data['assignee_ids'] ?? [], $request->user());

        return back()->with('success', $task->is_milestone ? 'Meilenstein angelegt.' : 'Aufgabe angelegt.');
    }

    public function update(Request $request, Task $task): RedirectResponse
    {
        $data = $this->validated($request, $task->event);
        $task->update($this->attributes($data));
        $changes = $task->assignees()->sync($data['assignee_ids'] ?? []);
        $this->notifyAssigned($task, $changes['attached'], $request->user());

        return back()->with('success', 'Gespeichert.');
    }

    public function toggle(Request $request, Task $task): RedirectResponse
    {
        if ($task->done_at) {
            $task->update(['done_at' => null, 'done_by' => null]);

            return back()->with('success', 'Wieder offen.');
        }
        $task->update(['done_at' => now(), 'done_by' => $request->user()->id]);

        return back()->with('success', $task->is_milestone ? 'Meilenstein erreicht.' : 'Erledigt.');
    }

    public function destroy(Task $task): RedirectResponse
    {
        $task->delete();

        return back()->with('success', 'Gelöscht.');
    }

    private function validated(Request $request, Event $event): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:5000'],
            'is_milestone' => ['boolean'],
            'area_id' => ['nullable', Rule::exists('areas', 'id')->where('event_id', $event->id)],
            'thread_id' => ['nullable', 'integer', 'exists:threads,id'],
            'starts_on' => ['nullable', 'date_format:Y-m-d'],
            'due_on' => ['nullable', 'date_format:Y-m-d', Rule::when($request->filled('starts_on'), 'after_or_equal:starts_on')],
            'assignee_ids' => ['nullable', 'array'],
            'assignee_ids.*' => ['integer', 'exists:users,id'],
        ], [
            'title.required' => 'Bitte gib einen Titel an.',
            'due_on.after_or_equal' => 'Die Frist darf nicht vor dem Start liegen.',
        ]);
    }

    private function attributes(array $data): array
    {
        $milestone = (bool) ($data['is_milestone'] ?? false);
        $attrs = [
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'is_milestone' => $milestone,
            'area_id' => $data['area_id'] ?? null,
            'starts_on' => $milestone ? null : ($data['starts_on'] ?? null),
            'due_on' => $data['due_on'] ?? null,
        ];
        if (array_key_exists('thread_id', $data)) {
            $attrs['thread_id'] = $data['thread_id'];
        }

        return $attrs;
    }

    /** @param array<int, int|string> $ids */
    private function notifyAssigned(Task $task, array $ids, User $actor): void
    {
        $recipients = User::query()->whereIn('id', $ids)->get();
        if ($recipients->isEmpty()) {
            return;
        }
        $task->load(['event', 'area']);
        $due = $task->due_on ? ' (fällig '.$task->due_on->format('d.m.Y').')' : '';
        Notifier::send(
            'task_assigned',
            "{$actor->name} hat dir eine Aufgabe zugewiesen",
            $task->title.$due,
            route('tasks.mine'),
            $task->area,
            $actor,
            $recipients,
            broadcast: false,
        );
    }
}
