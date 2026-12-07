<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attachment extends Model
{
    protected $fillable = ['post_id', 'user_id', 'path', 'original_name', 'mime', 'size'];

    public function post(): BelongsTo
    {
        return $this->belongsTo(Post::class);
    }

    /** Nur Rasterbilder werden direkt angezeigt; SVG kann Skripte enthalten und wird heruntergeladen. */
    public function isImage(): bool
    {
        return in_array($this->mime, ['image/jpeg', 'image/png', 'image/gif', 'image/webp'], true);
    }
}
