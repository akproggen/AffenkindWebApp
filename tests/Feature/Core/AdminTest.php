<?php

namespace Tests\Feature\Core;

use App\Models\Area;
use App\Models\Event;
use App\Models\Post;
use App\Models\Task;
use App\Models\Thread;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_event_with_default_areas(): void
    {
        $this->admin();
        $this->post('/admin/events', [
            'title' => 'WAO Festival 2027',
            'type' => 'festival',
            'starts_on' => '2027-07-16',
            'ends_on' => '2027-07-18',
            'with_default_areas' => true,
        ])->assertRedirect();

        $event = Event::firstOrFail();
        $this->assertSame(2027, $event->year);
        $this->assertCount(count(Area::DEFAULTS), $event->areas);
    }

    public function test_event_from_template_copies_structure_with_relative_dates(): void
    {
        $old = Event::factory()->on('2026-07-17')->create(['type' => 'festival']);
        $area = Area::factory()->create(['event_id' => $old->id, 'name' => 'Behörden', 'notes' => 'Ordnungsamt: Frau X']);
        $member = User::factory()->create();
        $area->members()->attach($member);
        Thread::factory()->create(['area_id' => $area->id]);
        Task::query()->create([
            'event_id' => $old->id, 'area_id' => $area->id, 'title' => 'GEMA anmelden',
            'due_on' => '2026-06-05', 'done_at' => now(), 'is_milestone' => true,
        ]);

        $this->admin();
        $this->post('/admin/events', [
            'title' => 'WAO Festival 2027',
            'type' => 'festival',
            'starts_on' => '2027-07-16',
            'template_event_id' => $old->id,
        ])->assertRedirect();

        $new = Event::where('title', 'WAO Festival 2027')->firstOrFail();
        $newArea = $new->areas()->first();
        $this->assertSame('Behörden', $newArea->name);
        $this->assertSame('Ordnungsamt: Frau X', $newArea->notes);
        $this->assertSame($area->id, $newArea->source_area_id);
        $this->assertTrue($newArea->members->contains($member));
        $this->assertCount(0, $newArea->threads);

        $task = $new->tasks()->first();
        $this->assertSame('2027-06-04', $task->due_on->format('Y-m-d'), '42 Tage vor dem Start, wie im Vorjahr');
        $this->assertNull($task->done_at);
        $this->assertSame($newArea->id, $task->area_id);
    }

    public function test_people_can_be_merged(): void
    {
        $a = User::factory()->create(['name' => 'jonas']);
        $b = User::factory()->create(['name' => 'Jonas']);
        $post = Post::factory()->create(['user_id' => $a->id]);
        $area = Area::factory()->create();
        $area->members()->attach([$a->id, $b->id]);

        $this->admin();
        $this->post("/admin/people/{$a->id}/merge", ['into_id' => $b->id])->assertRedirect();

        $this->assertModelMissing($a);
        $this->assertSame($b->id, $post->fresh()->user_id);
        $this->assertSame(1, $area->members()->count());
    }

    public function test_area_management(): void
    {
        $event = Event::factory()->create();
        $this->admin();
        $this->post("/admin/events/{$event->id}/areas", ['name' => 'Awareness', 'icon' => 'heart', 'color' => 'rose'])->assertRedirect();
        $area = $event->areas()->firstOrFail();
        $this->put("/admin/areas/{$area->id}", ['name' => 'Awareness-Team', 'icon' => 'shield', 'color' => 'rose'])->assertRedirect();
        $this->assertSame('Awareness-Team', $area->fresh()->name);
        $this->delete("/admin/areas/{$area->id}")->assertRedirect();
        $this->assertModelMissing($area);
    }
}
