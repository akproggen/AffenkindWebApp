<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Themenbereich / Gruppe innerhalb einer Veranstaltung (Barteam, Technik, …). */
class Area extends Model
{
    use HasFactory;

    public const COLORS = ['slate', 'orange', 'amber', 'lime', 'emerald', 'teal', 'sky', 'indigo', 'violet', 'fuchsia', 'rose'];

    /** Vorschläge beim Anlegen einer Veranstaltung ohne Vorlage. */
    public const DEFAULTS = [
        ['name' => 'Planung', 'icon' => 'compass', 'color' => 'slate'],
        ['name' => 'Barteam', 'icon' => 'beer', 'color' => 'amber'],
        ['name' => 'Dekoration', 'icon' => 'sparkles', 'color' => 'fuchsia'],
        ['name' => 'Finanzen', 'icon' => 'wallet', 'color' => 'emerald'],
        ['name' => 'Musik & Lineup', 'icon' => 'music', 'color' => 'violet'],
        ['name' => 'Technik', 'icon' => 'zap', 'color' => 'sky'],
        ['name' => 'Behörden', 'icon' => 'landmark', 'color' => 'rose'],
    ];

    public const ICONS = ['compass', 'beer', 'sparkles', 'wallet', 'music', 'zap', 'landmark', 'tent', 'utensils', 'megaphone', 'shield', 'truck', 'camera', 'heart', 'folder'];

    protected $fillable = ['event_id', 'source_area_id', 'name', 'icon', 'color', 'position', 'notes', 'notes_updated_by', 'notes_updated_at'];

    protected function casts(): array
    {
        return ['notes_updated_at' => 'datetime'];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function sourceArea(): BelongsTo
    {
        return $this->belongsTo(Area::class, 'source_area_id');
    }

    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->orderBy('name');
    }

    public function threads(): HasMany
    {
        return $this->hasMany(Thread::class);
    }

    public function polls(): HasMany
    {
        return $this->hasMany(Poll::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    public function notesEditor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'notes_updated_by');
    }

    public function toSummary(): array
    {
        return [
            'id' => $this->id,
            'event_id' => $this->event_id,
            'name' => $this->name,
            'icon' => $this->icon,
            'color' => $this->color,
        ];
    }
}
