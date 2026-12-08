<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Media;
use App\Presenters\MediaPresenter;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    public const SUGGESTED_ALBUMS = ['Aufbau', 'Party', 'Abbau'];

    public function index(): Response
    {
        $events = Event::query()->withCount('media')->orderByDesc('starts_on')->get();
        $covers = Media::query()->where('type', 'image')->whereNotNull('thumb_path')
            ->selectRaw('event_id, min(id) as id')->groupBy('event_id')->pluck('id', 'event_id');

        $years = $events->groupBy('year')->map(fn ($group, $year) => [
            'year' => (int) $year,
            'events' => $group->map(fn (Event $e) => $e->toSummary() + [
                'media_count' => $e->media_count,
                'cover' => isset($covers[$e->id]) ? route('media.file', ['media' => $covers[$e->id], 'variant' => 'thumb'], false) : null,
            ])->values()->all(),
        ])->sortByDesc('year')->values()->all();

        return Inertia::render('gallery/index', ['years' => $years]);
    }

    public function show(Event $event): Response
    {
        return Inertia::render('events/gallery', [
            'event' => $event->toSummary(),
            'media' => fn () => MediaPresenter::allForEvent($event),
            'suggested_albums' => self::SUGGESTED_ALBUMS,
            'limits' => ['image_kb' => config('wao.max_image_kb'), 'video_kb' => config('wao.max_video_kb')],
        ]);
    }
}
