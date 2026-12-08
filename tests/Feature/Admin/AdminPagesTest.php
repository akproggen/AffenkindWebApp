<?php

namespace Tests\Feature\Admin;

use App\Models\Area;
use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_pages_require_admin_mode(): void
    {
        $this->person();
        foreach (['/admin', '/admin/events/create', '/admin/people', '/admin/passwords'] as $url) {
            $this->get($url)->assertRedirect('/admin/unlock');
        }
    }

    public function test_index_renders_stats_and_events(): void
    {
        $this->admin();
        Event::factory()->create();

        $this->get('/admin')->assertInertia(fn (Assert $page) => $page
            ->component('admin/index')
            ->has('stats.people')
            ->has('events', 1));
    }

    public function test_create_form_renders(): void
    {
        $this->admin();
        $this->get('/admin/events/create')->assertInertia(fn (Assert $page) => $page
            ->component('admin/events/form')
            ->where('event', null)
            ->has('templates')
            ->has('defaultAreas'));
    }

    public function test_edit_form_renders_with_areas(): void
    {
        $this->admin();
        $event = Event::factory()->create();
        Area::factory()->create(['event_id' => $event->id]);

        $this->get("/admin/events/{$event->id}/edit")->assertInertia(fn (Assert $page) => $page
            ->component('admin/events/form')
            ->where('event.id', $event->id)
            ->has('areas', 1)
            ->has('icons')
            ->has('colors'));
    }

    public function test_people_page_renders(): void
    {
        $this->admin();
        User::factory()->count(2)->create();

        $this->get('/admin/people')->assertInertia(fn (Assert $page) => $page
            ->component('admin/people')
            ->has('people', 3)
            ->has('colors'));
    }

    public function test_passwords_page_renders(): void
    {
        $this->admin();
        $this->get('/admin/passwords')->assertInertia(fn (Assert $page) => $page->component('admin/passwords'));
    }
}
