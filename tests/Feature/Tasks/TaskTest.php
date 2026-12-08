<?php

namespace Tests\Feature\Tasks;

use App\Models\Area;
use App\Models\Event;
use App\Models\Task;
use App\Models\User;
use App\Notifications\WaoNotification;
use App\Presenters\TaskPresenter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class TaskTest extends TestCase
{
    use RefreshDatabase;

    public function test_crud_and_toggle(): void
    {
        Notification::fake();
        $event = Event::factory()->create();
        $area = Area::factory()->create(['event_id' => $event->id]);
        $me = $this->person();

        $this->post("/events/{$event->id}/tasks", [
            'title' => 'Plakate drucken', 'area_id' => $area->id, 'starts_on' => '2027-05-01', 'due_on' => '2027-05-10', 'assignee_ids' => [$me->id],
        ])->assertRedirect();
        $task = Task::firstOrFail();
        $this->assertSame($area->id, $task->area_id);
        $this->assertSame('2027-05-10', $task->due_on->format('Y-m-d'));
        $this->assertSame([$me->id], $task->assignees->pluck('id')->all());

        $this->put("/tasks/{$task->id}", ['title' => 'Plakate drucken lassen', 'is_milestone' => true, 'due_on' => '2027-05-12', 'starts_on' => '2027-05-01'])->assertRedirect();
        $task->refresh();
        $this->assertTrue($task->is_milestone);
        $this->assertNull($task->starts_on);
        $this->assertCount(0, $task->assignees);

        $this->post("/tasks/{$task->id}/toggle");
        $this->assertNotNull($task->fresh()->done_at);
        $this->assertSame($me->id, $task->fresh()->done_by);
        $this->post("/tasks/{$task->id}/toggle");
        $this->assertNull($task->fresh()->done_at);

        $this->delete("/tasks/{$task->id}")->assertRedirect();
        $this->assertSame(0, Task::count());
    }

    public function test_validation(): void
    {
        $event = Event::factory()->create();
        $foreign = Area::factory()->create();
        $this->person();
        $this->post("/events/{$event->id}/tasks", ['title' => ''])->assertSessionHasErrors('title');
        $this->post("/events/{$event->id}/tasks", ['title' => 'x', 'area_id' => $foreign->id])->assertSessionHasErrors('area_id');
        $this->post("/events/{$event->id}/tasks", ['title' => 'x', 'starts_on' => '2027-05-10', 'due_on' => '2027-05-01'])->assertSessionHasErrors('due_on');
        $this->post("/events/{$event->id}/tasks", ['title' => 'x', 'due_on' => '2027-05-01'])->assertRedirect();
    }

    public function test_only_new_assignees_are_notified(): void
    {
        Notification::fake();
        $event = Event::factory()->create();
        $old = User::factory()->create();
        $new = User::factory()->create();
        $me = $this->person();

        $this->post("/events/{$event->id}/tasks", ['title' => 'Aufgabe', 'assignee_ids' => [$old->id, $me->id]]);
        Notification::assertSentTo($old, WaoNotification::class, fn ($n) => $n->kind === 'task_assigned');
        Notification::assertNotSentTo($me, WaoNotification::class);

        $task = Task::firstOrFail();
        $this->put("/tasks/{$task->id}", ['title' => 'Aufgabe', 'assignee_ids' => [$old->id, $new->id]]);
        Notification::assertSentToTimes($old, WaoNotification::class, 1);
        Notification::assertSentToTimes($new, WaoNotification::class, 1);
    }

    public function test_presenter_orders_overdue_first_and_nulls_last(): void
    {
        $event = Event::factory()->create();
        $me = User::factory()->create();
        $later = Task::factory()->create(['event_id' => $event->id, 'title' => 'später', 'due_on' => today()->addDays(10)]);
        $none = Task::factory()->due(null)->create(['event_id' => $event->id, 'title' => 'ohne']);
        $overdue = Task::factory()->create(['event_id' => $event->id, 'title' => 'überfällig', 'due_on' => today()->subDays(3)]);
        $done = Task::factory()->done()->create(['event_id' => $event->id, 'title' => 'fertig', 'due_on' => today()->subDays(9)]);
        foreach ([$later, $none, $overdue, $done] as $t) {
            $t->assignees()->attach($me);
        }

        $mine = TaskPresenter::mine($me);
        $this->assertSame(['überfällig', 'später', 'ohne'], array_column($mine, 'title'));
        $this->assertTrue($mine[0]['is_overdue']);
        $this->assertFalse($mine[1]['is_overdue']);
        $this->assertSame(['überfällig', 'später', 'ohne'], array_column(TaskPresenter::upcomingForEvent($event), 'title'));

        $area = Area::factory()->create(['event_id' => $event->id]);
        $a = Task::factory()->done()->create(['event_id' => $event->id, 'area_id' => $area->id, 'title' => 'a-fertig']);
        $b = Task::factory()->create(['event_id' => $event->id, 'area_id' => $area->id, 'title' => 'b-offen']);
        $this->assertSame(['b-offen', 'a-fertig'], array_column(TaskPresenter::forArea($area), 'title'));
    }

    public function test_pages_render(): void
    {
        $event = Event::factory()->create();
        $area = Area::factory()->create(['event_id' => $event->id]);
        $me = $this->person();
        $task = Task::factory()->create(['event_id' => $event->id, 'area_id' => $area->id]);
        $task->assignees()->attach($me);

        $this->get("/events/{$event->id}/timeline")->assertOk()->assertInertia(fn ($p) => $p->component('events/timeline')->has('tasks', 1));
        $this->get('/my-tasks')->assertOk()->assertInertia(fn ($p) => $p->component('tasks/mine')->has('tasks', 1));
        $this->get("/areas/{$area->id}?tab=tasks")->assertOk();
        $this->get('/start')->assertOk();
    }
}
