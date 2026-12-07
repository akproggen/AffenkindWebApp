<?php

namespace App\Support;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Zugangslogik der App: ein gemeinsames Gruppenpasswort plus ein Admin-Passwort.
 * Beide liegen nur als Hash in der Tabelle "settings".
 */
class Access
{
    public const GROUP_KEY = 'group_password_hash';

    public const ADMIN_KEY = 'admin_password_hash';

    /** Session-Schlüssel: Gruppenpasswort wurde in dieser Sitzung korrekt eingegeben. */
    public const SESSION_GROUP = 'wao.group_access';

    /** Session-Schlüssel: Admin-Modus aktiv bis (Unix-Zeit). */
    public const SESSION_ADMIN = 'wao.admin_until';

    public const ADMIN_MINUTES = 12 * 60;

    public static function isConfigured(): bool
    {
        return Setting::get(self::GROUP_KEY) !== null && Setting::get(self::ADMIN_KEY) !== null;
    }

    public static function checkGroupPassword(string $password): bool
    {
        $hash = Setting::get(self::GROUP_KEY);

        return $hash !== null && Hash::check($password, $hash);
    }

    public static function checkAdminPassword(string $password): bool
    {
        $hash = Setting::get(self::ADMIN_KEY);

        return $hash !== null && Hash::check($password, $hash);
    }

    /** Setzt das Gruppenpasswort und meldet alle Geräte ab. */
    public static function setGroupPassword(string $password, bool $logoutEverybody = true): void
    {
        Setting::put(self::GROUP_KEY, Hash::make($password));
        if ($logoutEverybody) {
            self::logoutEverybody();
        }
    }

    public static function setAdminPassword(string $password): void
    {
        Setting::put(self::ADMIN_KEY, Hash::make($password));
    }

    /** Löscht alle Sitzungen und Remember-Tokens: jedes Gerät muss sich neu anmelden. */
    public static function logoutEverybody(): void
    {
        if (config('session.driver') === 'database') {
            DB::table(config('session.table', 'sessions'))->delete();
        }
        User::query()->update(['remember_token' => null]);
    }

    public static function isAdmin(): bool
    {
        return (int) session(self::SESSION_ADMIN, 0) > time();
    }

    public static function unlockAdmin(): void
    {
        session([self::SESSION_ADMIN => time() + self::ADMIN_MINUTES * 60]);
    }

    public static function lockAdmin(): void
    {
        session()->forget(self::SESSION_ADMIN);
    }
}
