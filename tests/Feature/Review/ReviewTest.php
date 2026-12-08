<?php

namespace Tests\Feature\Review;

use App\Models\Area;
use App\Models\Event;
use App\Models\EventMetric;
use App\Models\MetricDefinition;
use App\Models\RetroItem;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    private function seedMetrics(): void
    {
        foreach (MetricDefinition::DEFAULTS as $i => $d) {
            MetricDefinition::query()->create($d + ['position' => $i]);
        }
    }

    public function test_metrics_save_and_delete(): void
    {
        $this->seedMetrics();
        $event = Event::factory()->create();
        $this->person();
        $ids = MetricDefinition::pluck('id', 'key');

        $this->put("/events/{$event->id}/metrics", ['values' => [$ids['besucher'] => '250', $ids['einnahmen'] => '1.234,50', $ids['ausgaben'] => '']])->assertRedirect();
        $this->assertSame(2, EventMetric::count());
        $this->assertEquals(1234.5, EventMetric::where('metric_definition_id', $ids['einnahmen'])->value('value'));

        $this->put("/events/{$event->id}/metrics", ['values' => [$ids['besucher'] => '', $ids['einnahmen'] => '1.234,50']])->assertRedirect();
        $this->assertSame(1, EventMetric::count());

        $this->put("/events/{$event->id}/metrics", ['values' => [$ids['besucher'] => 'abc']])->assertSessionHasErrors("values.{$ids['besucher']}");
        $this->get("/events/{$event->id}/review")->assertOk()->assertInertia(fn ($p) => $p->component('events/review')->has('metrics', 3));
    }

    public function test_retro_add_delete_permissions(): void
    {
        $event = Event::factory()->create();
        $area = Area::factory()->create(['event_id' => $event->id]);
        $me = $this->person();
        $this->post("/events/{$event->id}/retro", ['kind' => 'good', 'body' => 'Bar war top', 'area_id' => $area->id])->assertRedirect();
        $this->post("/events/{$event->id}/retro", ['kind' => 'nope', 'body' => 'x'])->assertSessionHasErrors('kind');
        $item = RetroItem::firstOrFail();
        $this->assertSame($me->id, $item->user_id);

        $this->person(User::factory()->create());
        $this->delete("/retro/{$item->id}")->assertForbidden();
        $this->person($me);
        $this->delete("/retro/{$item->id}")->assertRedirect();
        $this->assertSame(0, RetroItem::count());
    }

    public function test_adopt_creates_task_once(): void
    {
        $old = Event::factory()->on('2026-07-17')->create(['title' => 'Festival 2026']);
        $new = Event::factory()->on('2027-07-16')->create();
        $newArea = Area::factory()->create(['event_id' => $new->id]);
        $oldArea = Area::factory()->create(['event_id' => $old->id]);
        $item = RetroItem::create(['event_id' => $old->id, 'kind' => 'change', 'body' => "Mehr   Eis\nbesorgen"]);
        $me = $this->person();

        $this->post("/retro/{$item->id}/adopt", ['area_id' => $oldArea->id])->assertSessionHas('error');
        $this->assertSame(0, Task::count());

        $this->post("/retro/{$item->id}/adopt", ['area_id' => $newArea->id])->assertSessionHas('success');
        $task = Task::firstOrFail();
        $this->assertSame('Mehr Eis besorgen', $task->title);
        $this->assertSame($newArea->id, $task->area_id);
        $this->assertSame($new->id, $task->event_id);
        $this->assertSame($me->id, $task->created_by);
        $this->assertStringContainsString('Aus dem Rückblick von Festival 2026.', $task->description);
        $this->assertSame($task->id, $item->fresh()->adopted_task_id);

        $this->post("/retro/{$item->id}/adopt", ['area_id' => $newArea->id])->assertSessionHas('error');
        $this->assertSame(1, Task::count());
    }

    public function test_stats_page_renders(): void
    {
        $this->seedMetrics();
        $event = Event::factory()->create();
        EventMetric::create(['event_id' => $event->id, 'metric_definition_id' => MetricDefinition::first()->id, 'value' => 120]);
        $this->person();
        $this->get('/stats')->assertOk()->assertInertia(fn ($p) => $p->component('stats/index')->has('events', 1)->has('metrics', 3));
    }

    public function test_csv_import_german_numbers_and_semicolons(): void
    {
        $this->seedMetrics();
        $this->admin();
        $csv = "\xEF\xBB\xBFjahr;typ;titel;datum;bis;ort;besucher;einnahmen;ausgaben;unbekannt\n"
            ."2019;Festival;WAO 2019;19.07.2019;21.07.2019;Wiese;250;1.234,50;900;5\n"
            ."2018;party;;2018-05-01;;;80;;;\n"
            ."2017;disco;X;2017-01-01;;;1;;;\n"
            ."2016;party;Y;kaputt;;;1;;;\n"
            ."2015;party;Z;2015-03-03;;;viele;;;\n";

        $this->post('/admin/import', ['file' => UploadedFile::fake()->createWithContent('i.csv', $csv)])->assertRedirect('/admin/import');
        $this->assertSame(2, Event::count());
        $e = Event::where('type', 'festival')->firstOrFail();
        $this->assertSame('2019-07-21', $e->ends_on->format('Y-m-d'));
        $this->assertEquals(1234.5, $e->metrics()->whereHas('definition', fn ($q) => $q->where('key', 'einnahmen'))->first()->value);

    }

    public function test_csv_import_report_comma_separator_update_and_dry_run(): void
    {
        $this->seedMetrics();
        $existing = Event::factory()->on('2019-07-19')->create(['type' => 'festival', 'location' => null]);
        $this->admin();
        $csv = "jahr,typ,titel,datum,ort,besucher\n2019,festival,Neu,2019-07-19,Wiese,300\n";

        $this->post('/admin/import', ['file' => UploadedFile::fake()->createWithContent('i.csv', $csv), 'dry_run' => '1'])
            ->assertSessionHas('import_report', fn ($r) => $r['dry_run'] && $r['updated'] === 1 && $r['created'] === 0);
        $this->assertSame(0, EventMetric::count());

        $this->post('/admin/import', ['file' => UploadedFile::fake()->createWithContent('i.csv', $csv)])
            ->assertSessionHas('import_report', fn ($r) => $r['updated'] === 1);
        $this->assertSame(1, Event::count());
        $this->assertSame('Wiese', $existing->fresh()->location);
        $this->assertNotSame('Neu', $existing->fresh()->title);
        $this->assertSame(1, EventMetric::count());
    }

    public function test_admin_pages_require_admin(): void
    {
        $this->person();
        $this->get('/admin/metrics')->assertRedirect();
        $this->get('/admin/import')->assertRedirect();
        $this->get('/admin/import/template')->assertRedirect();
    }

    public function test_metric_admin(): void
    {
        $this->seedMetrics();
        $this->admin();
        $this->get('/admin/metrics')->assertOk();
        $this->post('/admin/metrics', ['label' => 'Gäste Bar', 'unit' => 'Stück'])->assertRedirect();
        $this->post('/admin/metrics', ['label' => 'Gäste Bar'])->assertRedirect();
        $this->assertSame(['gaeste_bar', 'gaeste_bar_2'], MetricDefinition::whereIn('key', ['gaeste_bar', 'gaeste_bar_2'])->orderBy('id')->pluck('key')->all());

        $default = MetricDefinition::where('key', 'besucher')->first();
        $this->delete("/admin/metrics/{$default->id}")->assertSessionHas('error');
        $this->put("/admin/metrics/{$default->id}", ['label' => 'Gäste'])->assertRedirect();
        $this->assertSame('besucher', $default->fresh()->key);

        $custom = MetricDefinition::where('key', 'gaeste_bar')->first();
        $this->post("/admin/metrics/{$custom->id}/move", ['direction' => 'up'])->assertRedirect();
        $this->delete("/admin/metrics/{$custom->id}")->assertSessionHas('success');
        $this->get('/admin/import/template')->assertOk();
    }
}
