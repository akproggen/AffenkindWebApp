<?php

namespace App\Presenters;

use App\Models\User;

class PersonPresenter
{
    /** Alle aktiven Personen, z. B. für Auswahllisten und @-Erwähnungen. */
    public static function all(): array
    {
        return User::query()->where('is_active', true)->orderBy('name')->get()
            ->map(fn (User $u) => $u->toPerson())->all();
    }

    public static function one(?User $user): ?array
    {
        return $user?->toPerson();
    }
}
