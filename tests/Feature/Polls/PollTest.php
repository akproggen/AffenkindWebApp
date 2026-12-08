<?php

namespace Tests\Feature\Polls;

use App\Models\Area;
use App\Models\Poll;
use App\Models\User;
use App\Notifications\WaoNotification;
use App\Presenters\PollPresenter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PollTest extends TestCase
{
    use RefreshDatabase;

    public function test_creating_each_poll_type(): void
    {
        Notification::fake();
        $area = Area::factory()->create();
        $other = User::factory()->create(['notify_level' => 'all']);
        $me = $this->person();

        $this->post("/areas/{$area->id}/polls", ['type' => 'yes_no', 'title' => 'Bar im Hof?'])->assertRedirect();
        $this->post("/areas/{$area->id}/polls", ['type' => 'single', 'title' => 'Welche Band?', 'options' => ['A', 'B']])->assertRedirect();
        $this->post("/areas/{$area->id}/polls", ['type' => 'multiple', 'title' => 'Was bringst du mit?', 'options' => ['Bier', 'Wein', 'Saft']])->assertRedirect();
        $this->post("/areas/{$area->id}/polls", [
            'type' => 'date', 'title' => 'Wann treffen wir uns?', 'options' => ['2027-06-14T18:00', '2027-06-12T10:30'],
        ])->assertRedirect();

        $polls = Poll::with('options')->orderBy('id')->get();
        $this->assertCount(4, $polls);
        $this->assertSame(['Ja', 'Nein', 'Enthaltung'], $polls[0]->options->pluck('label')->all());
        $this->assertCount(3, $polls[2]->options);
        $this->assertSame(['Sa, 12. Juni, 10:30', 'Mo, 14. Juni, 18:00'], $polls[3]->options->pluck('label')->all());
        $this->assertSame($me->id, $polls[0]->user_id);
        Notification::assertSentTo($other, WaoNotification::class, fn ($n) => $n->kind === 'poll');
        Notification::assertNotSentTo($me, WaoNotification::class);
    }

    public function test_validation_requires_two_options(): void
    {
        $area = Area::factory()->create();
        $this->person();
        $this->post("/areas/{$area->id}/polls", ['type' => 'single', 'title' => 'X', 'options' => ['nur eine']])->assertSessionHasErrors('options');
        $this->post("/areas/{$area->id}/polls", ['type' => 'single', 'title' => 'X'])->assertSessionHasErrors('options');
        $this->assertSame(0, Poll::count());
    }

    public function test_voting_and_changing_vote_and_hidden_results(): void
    {
        $poll = Poll::factory()->withOptions(['A', 'B'])->create();
        [$a, $b] = $poll->options;
        $other = User::factory()->create();
        $poll->votes()->create(['user_id' => $other->id, 'poll_option_id' => $a->id, 'value' => 'yes']);
        $me = $this->person();

        $before = PollPresenter::one($poll, $me);
        $this->assertFalse($before['can_see_results']);
        $this->assertNull($before['options'][0]['counts']);
        $this->assertNull($before['missing']);

        $this->post("/polls/{$poll->id}/vote", ['option_id' => $b->id])->assertRedirect();
        $after = PollPresenter::one($poll->fresh(), $me);
        $this->assertTrue($after['can_see_results']);
        $this->assertSame(1, $after['options'][0]['counts']['yes']);
        $this->assertSame(1, $after['options'][1]['counts']['yes']);
        $this->assertSame('yes', $after['options'][1]['my_value']);
        $this->assertSame(2, $after['voters_count']);

        $this->post("/polls/{$poll->id}/vote", ['option_id' => $a->id])->assertRedirect();
        $this->assertSame(1, $poll->votes()->where('user_id', $me->id)->count());
        $this->assertSame($a->id, $poll->votes()->where('user_id', $me->id)->value('poll_option_id'));

        $this->get("/polls/{$poll->id}")->assertOk()->assertInertia(fn ($p) => $p->component('polls/show')->where('poll.has_voted', true));
    }

    public function test_multiple_and_date_votes_and_foreign_options_rejected(): void
    {
        $multi = Poll::factory()->withOptions(['A', 'B', 'C'])->create(['type' => 'multiple']);
        $foreign = Poll::factory()->withOptions(['X', 'Y'])->create();
        $me = $this->person();

        $ids = $multi->options->pluck('id');
        $this->post("/polls/{$multi->id}/vote", ['option_ids' => [$ids[0], $ids[2]]])->assertRedirect();
        $this->assertSame(2, $multi->votes()->count());
        $this->post("/polls/{$multi->id}/vote", ['option_ids' => [$foreign->options[0]->id]])->assertSessionHasErrors('option_ids.0');
        $this->assertSame(2, $multi->votes()->count());

        $date = Poll::factory()->withOptions(['d1', 'd2'])->create(['type' => 'date']);
        [$d1, $d2] = $date->options;
        $this->post("/polls/{$date->id}/vote", ['answers' => [$d1->id => 'yes', $d2->id => 'maybe']])->assertRedirect();
        $this->post("/polls/{$date->id}/vote", ['answers' => [$d1->id => 'no', $d2->id => 'yes']])->assertRedirect();
        $this->assertSame('no', $date->votes()->where('poll_option_id', $d1->id)->value('value'));
        $this->assertSame(2, $date->votes()->where('user_id', $me->id)->count());
        $this->post("/polls/{$date->id}/vote", ['answers' => [$d1->id => 'bogus']])->assertSessionHasErrors();
    }

    public function test_closed_poll_rejects_votes_and_shows_results(): void
    {
        $poll = Poll::factory()->closed()->withOptions(['A', 'B'])->create();
        $voter = User::factory()->create();
        $poll->votes()->create(['user_id' => $voter->id, 'poll_option_id' => $poll->options[1]->id, 'value' => 'yes']);
        $me = $this->person();

        $this->post("/polls/{$poll->id}/vote", ['option_id' => $poll->options[0]->id])->assertSessionHas('error');
        $this->assertSame(0, $poll->votes()->where('user_id', $me->id)->count());
        $shape = PollPresenter::one($poll, $me);
        $this->assertTrue($shape['can_see_results']);
        $this->assertSame([$poll->options[1]->id], $shape['leaders']);
        $this->assertSame('Ergebnis: B', PollPresenter::resultText($poll));
    }

    public function test_only_creator_or_admin_can_close_and_delete(): void
    {
        Notification::fake();
        $poll = Poll::factory()->withOptions()->create();
        $watcher = User::factory()->create(['notify_level' => 'all']);
        $this->person();
        $this->post("/polls/{$poll->id}/close")->assertForbidden();
        $this->delete("/polls/{$poll->id}")->assertForbidden();

        $this->admin();
        $this->post("/polls/{$poll->id}/close")->assertRedirect();
        $this->assertNotNull($poll->fresh()->closed_at);
        Notification::assertSentTo($watcher, WaoNotification::class, fn ($n) => $n->kind === 'poll_closed');

        $own = Poll::factory()->withOptions()->create(['user_id' => auth()->id()]);
        $this->delete("/polls/{$own->id}")->assertRedirect();
        $this->assertNull(Poll::find($own->id));
    }

    public function test_creator_can_close_own_poll(): void
    {
        Notification::fake();
        $me = $this->person();
        $poll = Poll::factory()->withOptions()->create(['user_id' => $me->id]);
        $this->post("/polls/{$poll->id}/close")->assertRedirect();
        $this->assertNotNull($poll->fresh()->closed_at);
    }

    public function test_command_closes_expired_polls_idempotently(): void
    {
        Notification::fake();
        $user = User::factory()->create(['notify_level' => 'all']);
        $expired = Poll::factory()->withOptions()->create(['closes_at' => now()->subMinute()]);
        $open = Poll::factory()->withOptions()->create(['closes_at' => now()->addDays(5)]);

        $this->artisan('wao:polls')->assertSuccessful();
        $this->artisan('wao:polls')->assertSuccessful();

        $this->assertNotNull($expired->fresh()->closed_at);
        $this->assertNull($open->fresh()->closed_at);
        Notification::assertSentToTimes($user, WaoNotification::class, 1);
    }

    public function test_reminder_goes_once_to_non_voters(): void
    {
        Notification::fake();
        $voter = User::factory()->create(['notify_level' => 'mentions']);
        $lazy = User::factory()->create(['notify_level' => 'mentions']);
        $gone = User::factory()->create(['is_active' => false]);
        $poll = Poll::factory()->withOptions()->create(['closes_at' => now()->addHours(20)]);
        $far = Poll::factory()->withOptions()->create(['closes_at' => now()->addDays(4)]);
        $poll->votes()->create(['user_id' => $voter->id, 'poll_option_id' => $poll->options[0]->id, 'value' => 'yes']);

        $this->artisan('wao:polls');
        $this->artisan('wao:polls');

        Notification::assertSentToTimes($lazy, WaoNotification::class, 1);
        Notification::assertSentTo($lazy, WaoNotification::class, fn ($n) => $n->kind === 'poll_reminder');
        Notification::assertNotSentTo($voter, WaoNotification::class);
        Notification::assertNotSentTo($gone, WaoNotification::class);
        $this->assertNotNull($poll->fresh()->reminded_at);
        $this->assertNull($far->fresh()->reminded_at);
    }

    public function test_pages_render_and_open_polls_list(): void
    {
        $area = Area::factory()->create();
        $poll = Poll::factory()->withOptions()->create(['area_id' => $area->id]);
        $me = $this->person();

        $this->get("/events/{$area->event_id}/polls")->assertOk()->assertInertia(fn ($p) => $p->component('events/polls')->has('polls', 1));
        $this->get("/areas/{$area->id}/polls/create")->assertOk()->assertInertia(fn ($p) => $p->component('polls/create'));
        $this->get("/areas/{$area->id}")->assertOk();
        $this->assertCount(1, PollPresenter::openForUser($me));
        $poll->votes()->create(['user_id' => $me->id, 'poll_option_id' => $poll->options[0]->id, 'value' => 'yes']);
        $this->assertCount(0, PollPresenter::openForUser($me));
        $this->assertCount(1, PollPresenter::forEvent($area->event, $me));
    }
}
