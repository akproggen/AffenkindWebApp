<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

/** Ablage hochgeladener Dateien auf der privaten Disk "local" (storage/app/private). */
class Uploads
{
    public static function store(UploadedFile $file, string $folder): string
    {
        $ext = strtolower($file->getClientOriginalExtension() ?: $file->guessExtension() ?: 'bin');
        $ext = preg_replace('/[^a-z0-9]/', '', $ext) ?: 'bin';

        return $file->storeAs($folder.'/'.now()->format('Y/m'), Str::uuid().'.'.$ext, 'local');
    }
}
