<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Attachment;
use App\Models\Post;
use App\Models\Thread;
use App\Models\User;
use App\Presenters\PersonPresenter;
use App\Presenters\PollPresenter;
use App\Support\Access;
use App\Support\Notifier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ThreadController extends Controller
{
    public function create(Area $area): Response
    {
        $area->load('event');

        return Inertia::render('threads/create', [
            'event' => $area->event->toSummary(),
            'area' => $area->toSummary(),
            'people' => PersonPresenter::all(),
        ]);
    }

    public function store(Request $request, Area $area): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'body' => ['required', 'string', 'max:20000'],
            'attachments' => ['array', 'max:10'],
            'attachments.*' => ['file', 'max:'.config('wao.max_attachment_kb')],
        ]);
        $user = $request->user();

        [$thread, $post] = DB::transaction(function () use ($area, $data, $user, $request) {
            $thread = $area->threads()->create([
                'user_id' => $user->id,
                'title' => $data['title'],
                'last_activity_at' => now(),
            ]);
            $post = $thread->posts()->create(['user_id' => $user->id, 'body' => $data['body']]);
            PostController::storeAttachments($post, $request->file('attachments', []));

            return [$thread, $post];
        });
        $thread->markReadBy($user);

        $url = route('threads.show', $thread);
        Notifier::send('thread', "Neuer Thread in {$area->name}", "{$user->name}: {$thread->title}", $url, $area, $user);
        $mentioned = $post->mentionedUsers();
        if ($mentioned->isNotEmpty()) {
            Notifier::send('mention', "{$user->name} hat dich erwähnt", $thread->title, $url, null, $user, $mentioned, broadcast: false);
        }

        return redirect()->route('threads.show', $thread)->with('success', 'Thread erstellt.');
    }

    public function show(Request $request, Thread $thread): Response
    {
        $user = $request->user();
        $thread->load(['area.event', 'author', 'decider', 'posts.author', 'posts.attachments']);
        $thread->markReadBy($user);

        return Inertia::render('threads/show', [
            'event' => $thread->area->event->toSummary(),
            'area' => $thread->area->toSummary(),
            'thread' => [
                'id' => $thread->id,
                'title' => $thread->title,
                'status' => $thread->status,
                'decision' => $thread->decision,
                'decided_at' => $thread->decided_at?->toIso8601String(),
                'decider' => $thread->decider?->toPerson(),
                'is_pinned' => $thread->is_pinned,
                'author' => $thread->author?->toPerson(),
                'created_at' => $thread->created_at->toIso8601String(),
                'can_edit' => $this->canEdit($thread->user_id),
            ],
            'posts' => $thread->posts->map(fn (Post $p, int $i) => [
                'id' => $p->id,
                'body' => $p->body,
                'author' => $p->author?->toPerson(),
                'created_at' => $p->created_at->toIso8601String(),
                'edited_at' => $p->edited_at?->toIso8601String(),
                'is_first' => $i === 0,
                'can_edit' => $this->canEdit($p->user_id),
                'attachments' => $p->attachments->map(fn (Attachment $a) => [
                    'id' => $a->id,
                    'name' => $a->original_name,
                    'size' => $a->size,
                    'is_image' => $a->isImage(),
                    'url' => route('attachments.show', $a),
                ])->values(),
            ])->values(),
            'polls' => PollPresenter::forThread($thread, $user),
            'people' => PersonPresenter::all(),
        ]);
    }

    public function update(Request $request, Thread $thread): RedirectResponse
    {
        $this->ensureOwnerOrAdmin($thread->user_id);
        $thread->update($request->validate(['title' => ['required', 'string', 'max:160']]));

        return back()->with('success', 'Titel geändert.');
    }

    /** Beschluss festhalten und Thread als entschieden markieren. */
    public function decide(Request $request, Thread $thread): RedirectResponse
    {
        $data = $request->validate(['decision' => ['required', 'string', 'max:5000']]);
        $user = $request->user();

        $thread->update([
            'status' => 'decided',
            'decision' => $data['decision'],
            'decided_by' => $user->id,
            'decided_at' => now(),
            'last_activity_at' => now(),
        ]);
        $thread->markReadBy($user);

        $thread->load('area');
        Notifier::send(
            'decision',
            "Beschluss in {$thread->area->name}",
            "{$thread->title}: ".str($data['decision'])->limit(120),
            route('threads.show', $thread),
            $thread->area,
            $user,
            participants: $this->participants($thread),
        );

        return back()->with('success', 'Beschluss festgehalten.');
    }

    public function reopen(Thread $thread): RedirectResponse
    {
        $thread->update(['status' => 'open']);

        return back()->with('success', 'Thread wieder geöffnet. Der bisherige Beschluss bleibt sichtbar, bis ein neuer gefasst wird.');
    }

    public function pin(Thread $thread): RedirectResponse
    {
        $thread->update(['is_pinned' => ! $thread->is_pinned]);

        return back();
    }

    public function destroy(Thread $thread): RedirectResponse
    {
        $this->ensureOwnerOrAdmin($thread->user_id);
        $area = $thread->area;
        $thread->delete();

        return redirect()->route('areas.show', $area)->with('success', 'Thread gelöscht.');
    }

    /** @return Collection<int, User> */
    public function participants(Thread $thread): Collection
    {
        return User::query()
            ->whereIn('id', $thread->posts()->select('user_id'))
            ->get();
    }

    private function canEdit(?int $ownerId): bool
    {
        return Access::isAdmin() || ($ownerId !== null && $ownerId === auth()->id());
    }
}
