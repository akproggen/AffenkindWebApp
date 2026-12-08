<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RetroItem extends Model
{
    public const KINDS = ['good' => 'Lief gut', 'bad' => 'Lief schlecht', 'change' => 'Nächstes Mal anders'];

    protected $fillable = ['event_id', 'area_id', 'user_id', 'kind', 'body', 'adopted_task_id'];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function adoptedTask(): BelongsTo
    {
        return $this->belongsTo(Task::class, 'adopted_task_id');
    }
}
