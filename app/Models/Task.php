<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/** Aufgabe oder (mit is_milestone) Meilenstein einer Veranstaltung. */
class Task extends Model
{
    use HasFactory;

    protected $fillable = ['event_id', 'area_id', 'thread_id', 'title', 'description', 'is_milestone', 'starts_on', 'due_on', 'done_at', 'done_by', 'created_by'];

    protected function casts(): array
    {
        return [
            'is_milestone' => 'boolean',
            'starts_on' => 'date:Y-m-d',
            'due_on' => 'date:Y-m-d',
            'done_at' => 'datetime',
        ];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class);
    }

    public function thread(): BelongsTo
    {
        return $this->belongsTo(Thread::class);
    }

    public function assignees(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->orderBy('name');
    }

    public function isOverdue(): bool
    {
        return $this->done_at === null && $this->due_on !== null && $this->due_on->isBefore(today());
    }
}
