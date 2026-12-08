<?php

namespace Tests\Feature\Gallery;

use App\Models\Event;
use App\Models\Media;
use App\Models\User;
use App\Support\YouTube;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class GalleryTest extends TestCase
{
    use RefreshDatabase;

    public function test_image_upload_creates_three_files_with_max_sizes(): void
    {
        Storage::fake('local');
        $event = Event::factory()->create();
        $user = $this->person();

        $response = $this->postJson("/events/{$event->id}/media", [
            'file' => UploadedFile::fake()->image('a.jpg', 3000, 2000),
            'album' => 'Party',
        ])->assertCreated()->assertJsonPath('type', 'image')->assertJsonPath('album', 'Party');

        $media = Media::firstOrFail();
        $this->assertSame($user->id, $media->user_id);
        $this->assertSame(3000, $media->width);
        $this->assertSame(2000, $media->height);
        foreach ([$media->path, $media->display_path, $media->thumb_path] as $p) {
            Storage::disk('local')->assertExists($p);
        }
        [$w] = getimagesize(Storage::disk('local')->path($media->display_path));
        $this->assertSame(1920, $w);
        [$w] = getimagesize(Storage::disk('local')->path($media->thumb_path));
        $this->assertSame(480, $w);
        $response->assertJsonPath('urls.original', "/media/{$media->id}/original");
        $this->assertTrue($response->json('can_delete'));
    }

    public function test_video_upload(): void
    {
        Storage::fake('local');
        $event = Event::factory()->create();
        $this->person();

        $this->postJson("/events/{$event->id}/media", [
            'file' => UploadedFile::fake()->create('clip.mp4', 2000, 'video/mp4'),
        ])->assertCreated()->assertJsonPath('type', 'video')->assertJsonPath('urls.thumb', null);

        Storage::disk('local')->assertExists(Media::firstOrFail()->path);
    }

    public function test_heic_and_oversize_and_unknown_are_rejected(): void
    {
        Storage::fake('local');
        config(['wao.max_image_kb' => 100]);
        $event = Event::factory()->create();
        $this->person();

        $this->postJson("/events/{$event->id}/media", ['file' => UploadedFile::fake()->create('a.heic', 10, 'image/heic')])
            ->assertStatus(422)->assertJsonValidationErrors('file');
        $this->postJson("/events/{$event->id}/media", ['file' => UploadedFile::fake()->image('big.jpg', 800, 800)->size(500)])
            ->assertStatus(422)->assertJsonValidationErrors('file');
        $this->postJson("/events/{$event->id}/media", ['file' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf')])
            ->assertStatus(422)->assertJsonValidationErrors('file');
        $this->assertSame(0, Media::count());
    }

    public function test_youtube_parsing(): void
    {
        $id = 'dQw4w9WgXcQ';
        foreach ([
            "https://youtu.be/$id?t=3", "https://www.youtube.com/watch?v=$id&list=x", "youtube.com/shorts/$id",
            "https://www.youtube.com/embed/$id", "https://m.youtube.com/live/$id", "https://www.youtube-nocookie.com/embed/$id",
        ] as $url) {
            $this->assertSame($id, YouTube::parseId($url), $url);
        }
        $this->assertNull(YouTube::parseId('https://example.com/watch?v='.$id));
        $this->assertNull(YouTube::parseId('https://youtu.be/kurz'));
        $this->assertNull(YouTube::parseId('hallo'));
    }

    public function test_add_youtube_and_invalid_url(): void
    {
        $event = Event::factory()->create();
        $this->person();

        $this->post("/events/{$event->id}/media/youtube", ['url' => 'https://youtu.be/dQw4w9WgXcQ', 'caption' => 'Aftermovie'])->assertRedirect();
        $media = Media::firstOrFail();
        $this->assertSame('youtube', $media->type);
        $this->assertSame('dQw4w9WgXcQ', $media->youtube_id);

        $this->post("/events/{$event->id}/media/youtube", ['url' => 'https://example.com'])->assertSessionHasErrors('url');
    }

    public function test_file_route_serves_only_existing_variants_and_requires_auth(): void
    {
        Storage::fake('local');
        $event = Event::factory()->create();
        $this->person();
        $this->postJson("/events/{$event->id}/media", ['file' => UploadedFile::fake()->image('a.jpg', 800, 600)])->assertCreated();
        $media = Media::firstOrFail();

        $this->get("/media/{$media->id}/thumb")->assertOk()->assertHeader('Content-Type', 'image/jpeg');
        $this->get("/media/{$media->id}/original?download=1")->assertOk()->assertHeader('Content-Disposition');
        $this->get("/media/{$media->id}/huge")->assertNotFound();

        $yt = Media::factory()->youtube()->create(['event_id' => $event->id]);
        $this->get("/media/{$yt->id}/thumb")->assertNotFound();

        auth()->logout();
        $this->flushSession();
        $this->get("/media/{$media->id}/thumb")->assertRedirect();
    }

    public function test_delete_permissions(): void
    {
        Storage::fake('local');
        $event = Event::factory()->create();
        $owner = $this->person();
        $this->postJson("/events/{$event->id}/media", ['file' => UploadedFile::fake()->image('a.jpg', 400, 300)])->assertCreated();
        $media = Media::firstOrFail();
        $paths = [$media->path, $media->display_path, $media->thumb_path];

        $this->person(User::factory()->create());
        $this->delete("/media/{$media->id}")->assertForbidden();
        $this->put("/media/{$media->id}", ['caption' => 'x'])->assertForbidden();

        $this->person($owner);
        $this->put("/media/{$media->id}", ['caption' => 'Hallo', 'album' => 'Aufbau'])->assertRedirect();
        $this->assertSame('Aufbau', $media->fresh()->album);
        $this->delete("/media/{$media->id}")->assertRedirect();
        $this->assertSame(0, Media::count());
        foreach ($paths as $p) {
            Storage::disk('local')->assertMissing($p);
        }
    }

    public function test_admin_can_delete_foreign_media(): void
    {
        $media = Media::factory()->youtube()->create(['user_id' => User::factory()->create()->id]);
        $this->admin();
        $this->delete("/media/{$media->id}")->assertRedirect();
        $this->assertSame(0, Media::count());
    }

    public function test_gallery_pages_render(): void
    {
        $event = Event::factory()->create();
        Media::factory()->youtube()->create(['event_id' => $event->id]);
        $this->person();

        $this->get('/gallery')->assertOk()->assertInertia(fn ($p) => $p->component('gallery/index')->has('years', 1));
        $this->get("/events/{$event->id}/gallery")->assertOk()
            ->assertInertia(fn ($p) => $p->component('events/gallery')->has('media', 1));
    }
}
