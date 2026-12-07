<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Galerie-Eintrag: Bild, Video oder YouTube-Link. Dateien liegen privat auf der Disk "local". */
class Media extends Model
{
    use HasFactory;

    protected $table = 'media';

    protected $fillable = ['event_id', 'user_id', 'type', 'album', 'path', 'display_path', 'thumb_path', 'original_name', 'mime', 'size', 'width', 'height', 'youtube_id', 'caption', 'taken_at'];

    protected function casts(): array
    {
        return ['taken_at' => 'datetime'];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
