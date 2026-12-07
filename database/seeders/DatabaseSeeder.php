<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Produktion braucht keine Seeds (Ersteinrichtung: php artisan wao:setup).
     * Lokal füllt DemoSeeder die App mit Beispieldaten zum Ausprobieren.
     */
    public function run(): void
    {
        if (app()->environment('production')) {
            $this->command->warn('In Produktion werden keine Demodaten angelegt.');

            return;
        }

        $this->call(DemoSeeder::class);
    }
}
