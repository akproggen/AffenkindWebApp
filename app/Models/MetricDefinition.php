<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MetricDefinition extends Model
{
    /** Standardfelder; "ergebnis" wird nicht gespeichert, sondern aus Einnahmen - Ausgaben berechnet. */
    public const DEFAULTS = [
        ['key' => 'besucher', 'label' => 'Besucher', 'unit' => 'Personen'],
        ['key' => 'einnahmen', 'label' => 'Einnahmen', 'unit' => '€'],
        ['key' => 'ausgaben', 'label' => 'Ausgaben', 'unit' => '€'],
    ];

    protected $fillable = ['key', 'label', 'unit', 'position'];

    public function values(): HasMany
    {
        return $this->hasMany(EventMetric::class);
    }
}
