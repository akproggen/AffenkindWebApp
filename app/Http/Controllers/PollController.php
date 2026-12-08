<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Event;
use App\Models\Poll;
use App\Models\Thread;
use App\Models\User;
use App\Presenters\PersonPresenter;
use App\Presenters\PollPresenter;
use App\Support\Access;
use App\Support\Notifier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PollController extends Controller
{
    public function event(Request $request, Event $event): Response
    {
        return Inertia::render('events/polls', [
            'event' => $event->toSummary(),
            'polls' => PollPresenter::allForEvent($event, $request->user()),
            'areas' => $event->areas->map->toSummary()->values(),
        ]);
    }

    public function create(Request $request, Area $area): Response
    {
        $area->load('event');
        $thread = null;
        if ($request->filled('thread')) {
            $t = Thread::query()->where('area_id', $area->id)->find($request->integer('thread'));
            $thread = $t ? ['id' => $t->id, 'title' => $t->title] : null;
        }

        return Inertia::render('polls/create', [
            'event' => $area->event->toSummary(),
            'area' => $area->toSummary(),
            'thread' => $thread,
            'people' => PersonPresenter::all(),
            'types' => collect(Poll::TYPES)->map(fn ($label, $key) => ['key' => $key, 'label' => $label])->values(),
        ]);
    }

    public function store(Request $request, Area $area): RedirectResponse
    {
        $type = $request->input('type');
        $data = $request->validate([
            'type' => ['required', Rule::in(array_keys(Poll::TYPES))],
            'title' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:5000'],
            'thread_id' => ['nullable', Rule::exists('threads', 'id')->where('area_id', $area->id)],
            'closes_at' => ['nullable', 'date', 'after:now'],
            'options' => [Rule::requiredIf($type !== 'yes_no'), 'array', 'max:20'],
            'options.*' => $type === 'date' ? ['required', 'date'] : ['required', 'string', 'max:120'],
        ], [
            'closes_at.after' => 'Die Frist muss in der Zukunft liegen.',
            'options.required' => 'Bitte gib mindestens zwei Optionen an.',
            'options.*.required' => 'Eine Option ist leer.',
            'options.*.date' => 'Ein Termin ist ungültig.',
        ]);

        $options = collect($data['options'] ?? [])->map(fn ($o) => trim((string) $o))->filter()->unique()->values();
        if ($data['type'] !== 'yes_no' && $options->count() < 2) {
            throw ValidationException::withMessages(['options' => 'Bitte gib mindestens zwei Optionen an.']);
        }
        $user = $request->user();

        $poll = DB::transaction(function () use ($area, $data, $options, $user) {
            $poll = $area->polls()->create([
                'thread_id' => $data['thread_id'] ?? null,
                'user_id' => $user->id,
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'type' => $data['type'],
                'closes_at' => $data['closes_at'] ?? null,
            ]);
            if ($data['type'] === 'yes_no') {
                foreach (['Ja', 'Nein', 'Enthaltung'] as $i => $label) {
                    $poll->options()->create(['label' => $label, 'position' => $i]);
                }
            } elseif ($data['type'] === 'date') {
                $options->map(fn ($o) => Carbon::parse($o))->sort()->values()->each(
                    fn (Carbon $d, int $i) => $poll->options()->create(['label' => PollPresenter::dateLabel($d), 'starts_at' => $d, 'position' => $i])
                );
            } else {
                $options->each(fn (string $label, int $i) => $poll->options()->create(['label' => $label, 'position' => $i]));
            }

            return $poll;
        });

        $deadline = $poll->closes_at ? ' · bis '.PollPresenter::dateLabel($poll->closes_at) : '';
        Notifier::send('poll', "Neue Abstimmung in {$area->name}", $poll->title.$deadline, route('polls.show', $poll), $area, $user);

        return redirect()->route('polls.show', $poll)->with('success', 'Abstimmung gestartet.');
    }

    public function show(Request $request, Poll $poll): Response
    {
        $poll->load('area.event');

        return Inertia::render('polls/show', [
            'event' => $poll->area->event->toSummary(),
            'poll' => PollPresenter::one($poll, $request->user()),
        ]);
    }

    public function vote(Request $request, Poll $poll): RedirectResponse
    {
        if (! $poll->isOpen()) {
            return back()->with('error', 'Diese Abstimmung ist bereits beendet.');
        }
        $poll->load('options');
        $optionIds = $poll->options->pluck('id')->all();
        $user = $request->user();

        $rows = match ($poll->type) {
            'multiple' => $this->multipleRows($request, $optionIds),
            'date' => $this->dateRows($request, $optionIds),
            default => $this->singleRows($request, $optionIds),
        };

        DB::transaction(function () use ($poll, $user, $rows) {
            $poll->votes()->where('user_id', $user->id)->delete();
            foreach ($rows as $optionId => $value) {
                $poll->votes()->create(['user_id' => $user->id, 'poll_option_id' => $optionId, 'value' => $value]);
            }
        });

        return back()->with('success', 'Deine Stimme ist gezählt.');
    }

    public function close(Request $request, Poll $poll): RedirectResponse
    {
        $this->ensureManager($poll, $request->user());
        if ($poll->closed_at === null) {
            self::closeAndNotify($poll, $request->user());
        }

        return back()->with('success', 'Abstimmung beendet.');
    }

    public function destroy(Request $request, Poll $poll): RedirectResponse
    {
        $this->ensureManager($poll, $request->user());
        $area = $poll->area;
        $thread = $poll->thread;
        $poll->delete();

        return ($thread ? redirect()->route('threads.show', $thread) : redirect()->route('areas.show', ['area' => $area, 'tab' => 'polls']))
            ->with('success', 'Abstimmung gelöscht.');
    }

    /** Schließt die Abstimmung und benachrichtigt über das Ergebnis. */
    public static function closeAndNotify(Poll $poll, ?User $actor): void
    {
        $poll->update(['closed_at' => now()]);
        $poll->load(['area', 'options', 'votes']);
        Notifier::send(
            'poll_closed',
            "Abstimmung beendet: {$poll->title}",
            PollPresenter::resultText($poll),
            route('polls.show', $poll),
            $poll->area,
            $actor,
        );
    }

    private function ensureManager(Poll $poll, User $user): void
    {
        abort_unless(Access::isAdmin() || $poll->user_id === $user->id, 403, 'Nur der Ersteller oder ein Admin darf das.');
    }

    /** @return array<int, string> */
    private function singleRows(Request $request, array $optionIds): array
    {
        $data = $request->validate(['option_id' => ['required', 'integer', Rule::in($optionIds)]], ['option_id.required' => 'Bitte wähle eine Antwort.']);

        return [(int) $data['option_id'] => 'yes'];
    }

    /** @return array<int, string> */
    private function multipleRows(Request $request, array $optionIds): array
    {
        $data = $request->validate([
            'option_ids' => ['required', 'array', 'min:1'],
            'option_ids.*' => ['integer', Rule::in($optionIds)],
        ], ['option_ids.required' => 'Bitte wähle mindestens eine Antwort.', 'option_ids.min' => 'Bitte wähle mindestens eine Antwort.']);

        return collect($data['option_ids'])->unique()->mapWithKeys(fn ($id) => [(int) $id => 'yes'])->all();
    }

    /** @return array<int, string> */
    private function dateRows(Request $request, array $optionIds): array
    {
        $data = $request->validate([
            'answers' => ['required', 'array', 'min:1'],
            'answers.*' => ['in:yes,maybe,no'],
        ], ['answers.required' => 'Bitte beantworte mindestens einen Termin.']);
        $rows = [];
        foreach ($data['answers'] as $id => $value) {
            if (! in_array((int) $id, $optionIds, true)) {
                throw ValidationException::withMessages(['answers' => 'Ungültiger Termin.']);
            }
            $rows[(int) $id] = $value;
        }

        return $rows;
    }
}
