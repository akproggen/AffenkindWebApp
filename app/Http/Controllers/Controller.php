<?php

namespace App\Http\Controllers;

use App\Support\Access;

abstract class Controller
{
    /** Bearbeiten/Löschen dürfen die Urheberin bzw. der Urheber und Admins. */
    protected function ensureOwnerOrAdmin(?int $ownerId): void
    {
        abort_unless(Access::isAdmin() || ($ownerId !== null && $ownerId === auth()->id()), 403, 'Das darfst nur du selbst oder ein Admin.');
    }
}
