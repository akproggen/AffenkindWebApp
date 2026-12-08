<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\Thread;
use App\Support\Notifier;
use App\Support\Uploads;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class PostController extends Controller
{
    public function store(Request $request, Thread $thread): RedirectResponse
    {
        $data = $request->validate([
            'body' => ['required', 'string', 'max:20000'],
            'attachments' => ['array', 'max:10'],
            'attachments.*' => ['file', 'max:'.config('wao.max_attachment_kb')],
        ]);
        $user = $request->user();

        $participants = (new ThreadController)->participants($thread);
        $post = $thread->posts()->create(['user_id' => $user->id, 'body' => $data['body']]);
        self::storeAttachments($post, $request->file('attachments', []));
        $thread->update(['last_activity_at' => now()]);
        $thread->markReadBy($user);

        $thread->load('area');
        $url = route('threads.show', $thread).'#post-'.$post->id;
        $mentioned = $post->mentionedUsers();
        if ($mentioned->isNotEmpty()) {
            Notifier::send('mention', "{$user->name} hat dich erwähnt", $thread->title, $url, null, $user, $mentioned, broadcast: false);
        }
        Notifier::send(
            'post',
            "Neue Antwort: {$thread->title}",
            "{$user->name}: ".str($data['body'])->squish()->limit(120),
            $url,
            $thread->area,
            $user,
            participants: $participants->reject(fn ($p) => $mentioned->contains('id', $p->id)),
        );

        return back()->with('success', 'Antwort gespeichert.');
    }

    public function update(Request $request, Post $post): RedirectResponse
    {
        abort_unless($post->user_id === $request->user()->id, 403, 'Nur eigene Beiträge können bearbeitet werden.');
        $data = $request->validate(['body' => ['required', 'string', 'max:20000']]);
        $post->update(['body' => $data['body'], 'edited_at' => now()]);

        return back()->with('success', 'Beitrag geändert.');
    }

    public function destroy(Post $post): RedirectResponse
    {
        $this->ensureOwnerOrAdmin($post->user_id);
        $thread = $post->thread;
        if ($thread->posts()->first()?->id === $post->id) {
            return back()->with('error', 'Der erste Beitrag gehört zum Thread. Lösche stattdessen den ganzen Thread.');
        }
        foreach ($post->attachments as $attachment) {
            Storage::disk('local')->delete($attachment->path);
        }
        $post->attachments()->delete();
        $post->delete();

        return back()->with('success', 'Beitrag gelöscht.');
    }

    /** @param  array<int, UploadedFile>  $files */
    public static function storeAttachments(Post $post, array $files): void
    {
        foreach ($files as $file) {
            $post->attachments()->create([
                'user_id' => $post->user_id,
                'path' => Uploads::store($file, 'attachments'),
                'original_name' => mb_substr($file->getClientOriginalName(), 0, 250),
                'mime' => $file->getMimeType(),
                'size' => $file->getSize(),
            ]);
        }
    }
}
