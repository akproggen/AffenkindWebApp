<?php

namespace App\Console\Commands;

use App\Support\Access;
use Illuminate\Console\Command;

class WaoPasswords extends Command
{
    protected $signature = 'wao:passwords {--group= : Neues Gruppenpasswort} {--admin= : Neues Admin-Passwort}';

    protected $description = 'Setzt Gruppen- und/oder Admin-Passwort (Gruppenpasswort-Wechsel meldet alle Geräte ab)';

    public function handle(): int
    {
        $group = $this->option('group') ?? $this->secret('Neues Gruppenpasswort (leer = unverändert)');
        $admin = $this->option('admin') ?? $this->secret('Neues Admin-Passwort (leer = unverändert)');

        if ($group) {
            Access::setGroupPassword($group);
            $this->info('Gruppenpasswort gesetzt, alle Geräte abgemeldet.');
        }
        if ($admin) {
            Access::setAdminPassword($admin);
            $this->info('Admin-Passwort gesetzt.');
        }

        return self::SUCCESS;
    }
}
