<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Collection;

class Post extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = ['thread_id', 'user_id', 'body', 'edited_at'];

    protected function casts(): array
    {
        return ['edited_at' => 'datetime'];
    }

    public function thread(): BelongsTo
    {
        return $this->belongsTo(Thread::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(Attachment::class);
    }

    /**
     * Findet @Erwähnungen. Spitznamen dürfen Leerzeichen enthalten, deshalb wird
     * gegen die bekannten Namen geprüft statt per Regex zu raten.
     *
     * @return Collection<int, User>
     */
    public function mentionedUsers(): Collection
    {
        $body = mb_strtolower($this->body);
        if (! str_contains($body, '@')) {
            return collect();
        }

        return User::query()->where('is_active', true)->get()
            ->filter(fn (User $u) => str_contains($body, '@'.mb_strtolower($u->name)))
            ->values();
    }
}
