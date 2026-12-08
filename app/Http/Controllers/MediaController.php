<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Media;
use App\Presenters\MediaPresenter;
use App\Support\ImageProcessor;
use App\Support\Uploads;
use App\Support\YouTube;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class MediaController extends Controller
{
    private const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    private const VIDEO_MIMES = ['video/mp4', 'video/quicktime', 'video/webm'];

    /** Ein Foto oder Video pro Anfrage (Shared-Hosting-Limits); Antwort als JSON. */
    public function store(Request $request, Event $event): JsonResponse
    {
        $data = $request->validate([
            'file' => ['required'],
            'album' => ['nullable', 'string', 'max:60'],
            'caption' => ['nullable', 'string', 'max:255'],
        ], ['file.required' => 'Es wurde keine Datei übertragen.']);
        $file = $request->file('file');

        if (! $file || ! $file->isValid()) {
            throw ValidationException::withMessages(['file' => 'Die Datei konnte nicht hochgeladen werden. Vermutlich ist sie für den Server zu groß.']);
        }

        $mime = strtolower((string) $file->getMimeType());
        $ext = strtolower($file->getClientOriginalExtension());
        $kb = (int) ceil($file->getSize() / 1024);

        if (in_array($mime, ['image/heic', 'image/heif'], true) || in_array($ext, ['heic', 'heif'], true)) {
            throw ValidationException::withMessages(['file' => 'HEIC-Fotos werden nicht unterstützt. Exportiere das Foto bitte als JPEG (iPhone: Einstellungen > Kamera > Formate > „Maximale Kompatibilität“).']);
        }

        $meta = [
            'event_id' => $event->id,
            'user_id' => $request->user()->id,
            'album' => $this->cleanAlbum($data['album'] ?? null),
            'caption' => $data['caption'] ?? null,
            'original_name' => mb_substr($file->getClientOriginalName(), 0, 255),
            'mime' => $mime,
            'size' => $file->getSize(),
        ];

        if (in_array($mime, self::IMAGE_MIMES, true)) {
            $max = (int) config('wao.max_image_kb');
            if ($kb > $max) {
                throw ValidationException::withMessages(['file' => 'Das Foto ist zu groß (maximal '.round($max / 1024).' MB).']);
            }
            try {
                $processed = ImageProcessor::process($file, "media/{$event->id}");
            } catch (\Throwable $e) {
                report($e);
                throw ValidationException::withMessages(['file' => 'Das Bild konnte nicht gelesen werden.']);
            }
            $media = Media::query()->create($meta + $processed + ['type' => 'image']);
        } elseif (in_array($mime, self::VIDEO_MIMES, true)) {
            $max = (int) config('wao.max_video_kb');
            if ($kb > $max) {
                throw ValidationException::withMessages(['file' => 'Das Video ist zu groß (maximal '.round($max / 1024).' MB). Lade längere Videos besser bei YouTube hoch und füge den Link hinzu.']);
            }
            $path = Uploads::store($file, "media/{$event->id}");
            $media = Media::query()->create($meta + ['type' => 'video', 'path' => $path]);
        } else {
            throw ValidationException::withMessages(['file' => 'Dieses Dateiformat wird nicht unterstützt. Erlaubt sind JPEG, PNG, WebP, GIF sowie MP4, MOV und WebM.']);
        }

        return response()->json(MediaPresenter::item($media->load('uploader')), 201);
    }

    public function youtube(Request $request, Event $event): RedirectResponse
    {
        $data = $request->validate([
            'url' => ['required', 'string', 'max:500'],
            'caption' => ['nullable', 'string', 'max:255'],
            'album' => ['nullable', 'string', 'max:60'],
        ], ['url.required' => 'Bitte füge einen YouTube-Link ein.']);

        $id = YouTube::parseId($data['url']);
        if (! $id) {
            throw ValidationException::withMessages(['url' => 'Das sieht nicht nach einem YouTube-Link aus.']);
        }

        $event->media()->create([
            'user_id' => $request->user()->id,
            'type' => 'youtube',
            'youtube_id' => $id,
            'album' => $this->cleanAlbum($data['album'] ?? null),
            'caption' => $data['caption'] ?? null,
        ]);

        return back()->with('success', 'YouTube-Video hinzugefügt.');
    }

    public function update(Request $request, Media $media): RedirectResponse
    {
        $this->ensureOwnerOrAdmin($media->user_id);
        $data = $request->validate([
            'caption' => ['nullable', 'string', 'max:255'],
            'album' => ['nullable', 'string', 'max:60'],
        ]);
        $media->update(['caption' => $data['caption'] ?? null, 'album' => $this->cleanAlbum($data['album'] ?? null)]);

        return back()->with('success', 'Gespeichert.');
    }

    public function destroy(Media $media): RedirectResponse
    {
        $this->ensureOwnerOrAdmin($media->user_id);
        Storage::disk('local')->delete(array_filter([$media->path, $media->display_path, $media->thumb_path]));
        $media->delete();

        return back()->with('success', 'Gelöscht.');
    }

    /** Dateien nur angemeldet; Videos mit Range-Unterstützung (BinaryFileResponse). */
    public function file(Request $request, Media $media, string $variant): BinaryFileResponse
    {
        $relative = match ($variant) {
            'thumb' => $media->thumb_path,
            'display' => $media->display_path,
            'original' => $media->path,
            default => null,
        };
        $disk = Storage::disk('local');
        abort_unless($relative && $disk->exists($relative), 404);

        $isDerived = $variant !== 'original' && $media->type === 'image';
        $response = response()->file($disk->path($relative), [
            'Content-Type' => $isDerived ? 'image/jpeg' : ($media->mime ?: 'application/octet-stream'),
            'Cache-Control' => 'private, max-age=604800',
            'X-Content-Type-Options' => 'nosniff',
        ]);
        if ($variant === 'original' && $request->boolean('download')) {
            $response->setContentDisposition('attachment', $media->original_name ?: basename($relative));
        }

        return $response;
    }

    private function cleanAlbum(?string $album): ?string
    {
        $album = trim((string) $album);

        return $album === '' ? null : $album;
    }
}
