<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

/** Erzeugt aus einem Upload Original, Anzeige-Version (1920 px) und Vorschaubild (480 px). */
class ImageProcessor
{
    public const DISPLAY_SIZE = 1920;

    public const THUMB_SIZE = 480;

    /**
     * @return array{path: string, display_path: string, thumb_path: string, width: int, height: int, taken_at: ?Carbon}
     */
    public static function process(UploadedFile $file, string $folder): array
    {
        @ini_set('memory_limit', '512M');
        $disk = Storage::disk('local');
        $path = Uploads::store($file, $folder);
        $base = preg_replace('/\.[^.\/]+$/', '', $path);

        $manager = new ImageManager(new Driver);
        $image = $manager->read($disk->path($path));

        $takenAt = null;
        try {
            $raw = $image->exif('EXIF.DateTimeOriginal') ?? $image->exif('IFD0.DateTime');
            if (is_string($raw) && preg_match('/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})$/', $raw, $m) && (int) $m[1] > 1990) {
                $takenAt = Carbon::create((int) $m[1], (int) $m[2], (int) $m[3], (int) $m[4], (int) $m[5], (int) $m[6]);
            }
        } catch (\Throwable) {
            // EXIF ist optional
        }

        $image->orient();
        $width = $image->width();
        $height = $image->height();

        $displayPath = $base.'_display.jpg';
        $thumbPath = $base.'_thumb.jpg';
        $disk->put($displayPath, (string) $image->scaleDown(self::DISPLAY_SIZE, self::DISPLAY_SIZE)->toJpeg(82));
        $disk->put($thumbPath, (string) $image->scaleDown(self::THUMB_SIZE, self::THUMB_SIZE)->toJpeg(78));

        return [
            'path' => $path,
            'display_path' => $displayPath,
            'thumb_path' => $thumbPath,
            'width' => $width,
            'height' => $height,
            'taken_at' => $takenAt,
        ];
    }
}
