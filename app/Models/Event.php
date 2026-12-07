<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Support\Carbon;

class Event extends Model
{
    use HasFactory;

    public const TYPES = ['party' => 'Party', 'festival' => 'Festival'];

    protected $fillable = ['year', 'type', 'title', 'starts_on', 'ends_on', 'location', 'description', 'template_event_id'];

    protected $appends = ['status'];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'starts_on' => 'date:Y-m-d',
            'ends_on' => 'date:Y-m-d',
        ];
    }

    public function areas(): HasMany
    {
        return $this->hasMany(Area::class)->orderBy('position')->orderBy('id');
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    public function threads(): HasManyThrough
    {
        return $this->hasManyThrough(Thread::class, Area::class);
    }

    public function polls(): HasManyThrough
    {
        return $this->hasManyThrough(Poll::class, Area::class);
    }

    public function media(): HasMany
    {
        return $this->hasMany(Media::class);
    }

    public function metrics(): HasMany
    {
        return $this->hasMany(EventMetric::class);
    }

    public function retroItems(): HasMany
    {
        return $this->hasMany(RetroItem::class);
    }

    public function template(): BelongsTo
    {
        return $this->belongsTo(Event::class, 'template_event_id');
    }

    public function endDate(): Carbon
    {
        return ($this->ends_on ?? $this->starts_on)->copy();
    }

    /** Abgeleiteter Status, muss niemand pflegen: planning | running | done */
    public function getStatusAttribute(): string
    {
        $today = Carbon::today();
        if ($this->starts_on === null || $today->lt($this->starts_on)) {
            return 'planning';
        }

        return $today->lte($this->endDate()) ? 'running' : 'done';
    }

    /** Nächste anstehende (oder gerade laufende) Veranstaltung. */
    public static function upcoming(): ?self
    {
        return static::query()
            ->whereDate('starts_on', '>=', Carbon::today())
            ->orWhereDate('ends_on', '>=', Carbon::today())
            ->orderBy('starts_on')
            ->first();
    }

    public function toSummary(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'year' => $this->year,
            'starts_on' => $this->starts_on?->format('Y-m-d'),
            'ends_on' => $this->ends_on?->format('Y-m-d'),
            'location' => $this->location,
            'status' => $this->status,
        ];
    }
}
