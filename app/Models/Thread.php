<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;

/** Diskussion in einem Bereich. Der erste Post ist der Eröffnungsbeitrag. */
class Thread extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = ['area_id', 'user_id', 'title', 'status', 'decision', 'decided_by', 'decided_at', 'is_pinned', 'last_activity_at'];

    protected function casts(): array
    {
        return [
            'is_pinned' => 'boolean',
            'decided_at' => 'datetime',
            'last_activity_at' => 'datetime',
        ];
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function decider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'decided_by');
    }

    public function posts(): HasMany
    {
        return $this->hasMany(Post::class)->orderBy('created_at')->orderBy('id');
    }

    public function polls(): HasMany
    {
        return $this->hasMany(Poll::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    /** Ungelesen = Aktivität nach dem letzten Lesen. Alles vor dem ersten Login einer Person gilt als gelesen. */
    public function isUnreadFor(User $user, ?\DateTimeInterface $readAt): bool
    {
        if ($this->last_activity_at === null) {
            return false;
        }

        return $this->last_activity_at->gt($readAt ?? $user->created_at);
    }

    public function markReadBy(User $user): void
    {
        DB::table('thread_reads')->upsert(
            [['thread_id' => $this->id, 'user_id' => $user->id, 'read_at' => now()]],
            ['thread_id', 'user_id'],
            ['read_at'],
        );
    }
}
