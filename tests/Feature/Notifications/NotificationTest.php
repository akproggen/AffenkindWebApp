<?php

namespace Tests\Feature\Notifications;

use App\Models\User;
use App\Notifications\WaoNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NotificationTest extends TestCase
{
    use RefreshDatabase;

    private function notify(User $user, string $url = '/threads/1'): string
    {
        $user->notify(new WaoNotification('post', 'Titel', 'Text', $url));

        return $user->notifications()->latest()->firstOrFail()->id;
    }

    public function test_index_lists_own_notifications_only(): void
    {
        $me = $this->person();
        $this->notify($me);
        $this->notify(User::factory()->create());

        $this->get('/notifications')->assertInertia(fn (Assert $page) => $page
            ->component('notifications/index')
            ->has('notifications.data', 1)
            ->where('notifications.data.0.title', 'Titel')
            ->where('notifications.data.0.read', false));
    }

    public function test_read_marks_and_redirects(): void
    {
        $me = $this->person();
        $id = $this->notify($me);

        $this->post("/notifications/{$id}/read")->assertRedirect('/threads/1');
        $this->assertNotNull($me->notifications()->first()->read_at);
    }

    public function test_read_refuses_external_urls(): void
    {
        $me = $this->person();
        $this->post('/notifications/'.$this->notify($me, 'https://evil.example/x').'/read')->assertRedirect('/start');
        $this->post('/notifications/'.$this->notify($me, '//evil.example/x').'/read')->assertRedirect('/start');
    }

    public function test_cannot_read_foreign_notification(): void
    {
        $this->person();
        $id = $this->notify(User::factory()->create());

        $this->post("/notifications/{$id}/read")->assertNotFound();
    }

    public function test_read_all(): void
    {
        $me = $this->person();
        $this->notify($me);
        $this->notify($me);

        $this->post('/notifications/read-all')->assertRedirect();
        $this->assertSame(0, $me->unreadNotifications()->count());
    }

    public function test_guests_are_redirected(): void
    {
        $this->get('/notifications')->assertRedirect();
    }

    public function test_push_subscribe_and_unsubscribe(): void
    {
        $me = $this->person();
        $payload = ['endpoint' => 'https://push.example/abc', 'keys' => ['p256dh' => 'key', 'auth' => 'auth']];

        $this->postJson('/push/subscribe', $payload)->assertOk();
        $this->assertSame(1, $me->pushSubscriptions()->count());

        $this->deleteJson('/push/subscribe', ['endpoint' => 'https://push.example/abc'])->assertOk();
        $this->assertSame(0, $me->pushSubscriptions()->count());
    }

    public function test_push_subscribe_validates_input(): void
    {
        $this->person();
        $this->postJson('/push/subscribe', ['endpoint' => 'kein-url'])->assertUnprocessable();
    }

    public function test_push_test_notifies_only_current_user(): void
    {
        Notification::fake();
        $me = $this->person();
        $other = User::factory()->create();

        $this->postJson('/push/test')->assertOk();

        Notification::assertSentTo($me, WaoNotification::class, fn ($n) => $n->kind === 'test');
        Notification::assertNotSentTo($other, WaoNotification::class);
    }

    public function test_manifest_and_icons_exist(): void
    {
        $manifest = json_decode(file_get_contents(public_path('manifest.webmanifest')), true);
        $this->assertSame('/start', $manifest['start_url']);
        foreach ($manifest['icons'] as $icon) {
            $this->assertFileExists(public_path($icon['src']));
        }
        $this->assertFileExists(public_path('icons/badge-72.png'));
    }
}
