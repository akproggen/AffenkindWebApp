<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Poll extends Model
{
    use HasFactory;

    public const TYPES = [
        'yes_no' => 'Ja / Nein / Enthaltung',
        'single' => 'Auswahl (eine Antwort)',
        'multiple' => 'Auswahl (mehrere Antworten)',
        'date' => 'Terminumfrage',
    ];

    protected $fillable = ['area_id', 'thread_id', 'user_id', 'title', 'description', 'type', 'closes_at', 'closed_at', 'reminded_at'];

    protected function casts(): array
    {
        return [
            'closes_at' => 'datetime',
            'closed_at' => 'datetime',
            'reminded_at' => 'datetime',
        ];
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class);
    }

    public function thread(): BelongsTo
    {
        return $this->belongsTo(Thread::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function options(): HasMany
    {
        return $this->hasMany(PollOption::class)->orderBy('position')->orderBy('id');
    }

    public function votes(): HasMany
    {
        return $this->hasMany(PollVote::class);
    }

    public function isOpen(): bool
    {
        return $this->closed_at === null && ($this->closes_at === null || $this->closes_at->isFuture());
    }

    public function hasVoted(User $user): bool
    {
        return $this->votes()->where('user_id', $user->id)->exists();
    }
}
