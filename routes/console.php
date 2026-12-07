<?php

use Illuminate\Support\Facades\Schedule;

/*
| Alles hier läuft über EINEN Cronjob auf dem Server:
|   * * * * * cd /pfad/zur/app && php artisan schedule:run >> /dev/null 2>&1
*/

// Warteschlange abarbeiten (Web-Push). Kein Dauerprozess nötig, passt zu Shared Hosting.
Schedule::command('queue:work --stop-when-empty --max-time=50 --tries=3')
    ->everyMinute()
    ->withoutOverlapping();

// Abstimmungen: abgelaufene schließen, 24 h vor Ende erinnern
Schedule::command('wao:polls')->everyFiveMinutes()->withoutOverlapping();

// Alte gelesene Benachrichtigungen aufräumen
Schedule::command('wao:prune-notifications')->daily();
