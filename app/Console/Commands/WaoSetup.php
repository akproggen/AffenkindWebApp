<?php

namespace App\Console\Commands;

use App\Models\MetricDefinition;
use App\Support\Access;
use Illuminate\Console\Command;

/** Idempotente Ersteinrichtung: Standard-Kennzahlen und Startpasswörter. Läuft bei jedem Deployment. */
class WaoSetup extends Command
{
    protected $signature = 'wao:setup';

    protected $description = 'Richtet Standard-Kennzahlen und (falls noch nicht vorhanden) die Startpasswörter ein';

    public function handle(): int
    {
        foreach (MetricDefinition::DEFAULTS as $i => $def) {
            MetricDefinition::query()->firstOrCreate(['key' => $def['key']], $def + ['position' => $i]);
        }

        if (! Access::isConfigured()) {
            $group = config('wao.initial_group_password');
            $admin = config('wao.initial_admin_password');
            if (! $group || ! $admin) {
                $this->warn('Noch keine Passwörter gesetzt. Setze WAO_GROUP_PASSWORD und WAO_ADMIN_PASSWORD in .env oder nutze: php artisan wao:passwords');

                return self::SUCCESS;
            }
            Access::setGroupPassword($group, logoutEverybody: false);
            Access::setAdminPassword($admin);
            $this->info('Startpasswörter aus .env übernommen.');
        }

        if (! config('webpush.vapid.public_key')) {
            $this->warn('Keine VAPID-Schlüssel für Push gesetzt: php artisan webpush:vapid --show und in .env eintragen.');
        }

        $this->info('WAO ist eingerichtet.');

        return self::SUCCESS;
    }
}
