<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use NotificationChannels\WebPush\HasPushSubscriptions;

/**
 * Eine Person der Gruppe. Kein eigenes Passwort: Zugang über das gemeinsame Gruppenpasswort,
 * danach Auswahl des Spitznamens (siehe docs/KONZEPT.md).
 */
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasPushSubscriptions, Notifiable;

    public const COLORS = ['orange', 'amber', 'lime', 'emerald', 'teal', 'sky', 'blue', 'indigo', 'violet', 'fuchsia', 'rose', 'stone'];

    public const NOTIFY_LEVELS = ['all', 'areas', 'mentions'];

    protected $fillable = ['name', 'color', 'is_active', 'notify_level', 'last_seen_at'];

    protected $hidden = ['remember_token'];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'last_seen_at' => 'datetime',
        ];
    }

    public function areas(): BelongsToMany
    {
        return $this->belongsToMany(Area::class);
    }

    public function tasks(): BelongsToMany
    {
        return $this->belongsToMany(Task::class);
    }

    public function posts(): HasMany
    {
        return $this->hasMany(Post::class);
    }

    public static function findByNameInsensitive(string $name): ?self
    {
        return static::query()->whereRaw('LOWER(name) = ?', [mb_strtolower(trim($name))])->first();
    }

    /** Kompakte Darstellung für das Frontend. */
    public function toPerson(): array
    {
        return ['id' => $this->id, 'name' => $this->name, 'color' => $this->color];
    }
}
