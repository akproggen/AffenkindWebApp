<?php

namespace Tests\Feature\Core;

use App\Models\Area;
use App\Models\Attachment;
use App\Models\Post;
use App\Models\Thread;
use App\Models\User;
use App\Notifications\WaoNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ThreadTest extends TestCase
{
    use RefreshDatabase;

    public function test_area_page_renders(): void
    {
        $area = Area::factory()->create();
        $this->person();
        $this->get("/areas/{$area->id}")->assertOk()->assertInertia(fn ($page) => $page->component('areas/show'));
        $this->get("/events/{$area->event_id}")->assertOk();
        $this->get('/events')->assertOk();
    }

    public function test_creating_a_thread_with_attachment_notifies_area_members(): void
    {
        Storage::fake('local');
        Notification::fake();
        $area = Area::factory()->create();
        $member = User::factory()->create();
        $outsider = User::factory()->create();
        $area->members()->attach($member);
        $me = $this->person();

        $this->post("/areas/{$area->id}/threads", [
            'title' => 'Welcher Lieferant?',
            'body' => 'Wir brauchen Angebote.',
            'attachments' => [UploadedFile::fake()->create('angebot.pdf', 100, 'application/pdf')],
        ])->assertRedirect();

        $thread = Thread::firstOrFail();
        $this->assertSame('Welcher Lieferant?', $thread->title);
        $this->assertCount(1, $thread->posts);
        $attachment = $thread->posts->first()->attachments->first();
        Storage::disk('local')->assertExists($attachment->path);

        Notification::assertSentTo($member, WaoNotification::class);
        Notification::assertNotSentTo($outsider, WaoNotification::class);
        Notification::assertNotSentTo($me, WaoNotification::class);

        $this->get("/attachments/{$attachment->id}")->assertOk();
        $this->get("/threads/{$thread->id}")->assertOk()->assertInertia(fn ($page) => $page->component('threads/show')->has('posts', 1));
    }

    public function test_mentions_notify_even_with_minimal_settings(): void
    {
        Notification::fake();
        $thread = Thread::factory()->create();
        Post::factory()->create(['thread_id' => $thread->id]);
        $mia = User::factory()->create(['name' => 'Mia Sommer', 'notify_level' => 'mentions']);
        $this->person();

        $this->post("/threads/{$thread->id}/posts", ['body' => 'Was meinst du, @Mia Sommer?'])->assertRedirect();

        Notification::assertSentTo($mia, WaoNotification::class, fn ($n) => $n->kind === 'mention');
    }

    public function test_deciding_a_thread_records_the_decision(): void
    {
        $thread = Thread::factory()->create();
        $me = $this->person();

        $this->post("/threads/{$thread->id}/decide", ['decision' => 'Wir nehmen Müller.'])->assertRedirect();

        $thread->refresh();
        $this->assertSame('decided', $thread->status);
        $this->assertSame('Wir nehmen Müller.', $thread->decision);
        $this->assertSame($me->id, $thread->decided_by);

        $this->post("/threads/{$thread->id}/reopen");
        $this->assertSame('open', $thread->fresh()->status);
    }

    public function test_only_author_can_edit_post_and_admin_can_delete(): void
    {
        $thread = Thread::factory()->create();
        Post::factory()->create(['thread_id' => $thread->id]);
        $post = Post::factory()->create(['thread_id' => $thread->id]);

        $this->person();
        $this->put("/posts/{$post->id}", ['body' => 'gehackt'])->assertForbidden();
        $this->delete("/posts/{$post->id}")->assertForbidden();

        $this->admin();
        $this->delete("/posts/{$post->id}")->assertRedirect();
        $this->assertSoftDeleted($post);
    }

    public function test_unread_marker(): void
    {
        $me = User::factory()->create(['created_at' => now()->subDay()]);
        $thread = Thread::factory()->create(['last_activity_at' => now()]);
        $this->person($me);

        $this->get("/areas/{$thread->area_id}")->assertInertia(fn ($page) => $page->where('threads.0.unread', true));
        $this->get("/threads/{$thread->id}");
        $this->get("/areas/{$thread->area_id}")->assertInertia(fn ($page) => $page->where('threads.0.unread', false));
    }

    public function test_svg_attachments_are_never_served_inline(): void
    {
        Storage::fake('local');
        $thread = Thread::factory()->create();
        $this->person();
        $this->post("/threads/{$thread->id}/posts", [
            'body' => 'Logo',
            'attachments' => [UploadedFile::fake()->createWithContent('logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')],
        ]);
        $attachment = Attachment::firstOrFail();

        $response = $this->get("/attachments/{$attachment->id}")->assertOk();
        $this->assertStringContainsString('attachment', (string) $response->headers->get('Content-Disposition'));
        $this->assertSame('application/octet-stream', $response->headers->get('Content-Type'));
    }

    public function test_notes_can_be_edited_by_anyone(): void
    {
        $area = Area::factory()->create();
        $me = $this->person();
        $this->put("/areas/{$area->id}/notes", ['notes' => '# Lager bei Jonas'])->assertRedirect();
        $this->assertSame('# Lager bei Jonas', $area->fresh()->notes);
        $this->assertSame($me->id, $area->fresh()->notes_updated_by);
    }
}
