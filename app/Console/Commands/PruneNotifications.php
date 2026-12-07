<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class PruneNotifications extends Command
{
    protected $signature = 'wao:prune-notifications';

    protected $description = 'Löscht gelesene Benachrichtigungen, die älter als 60 Tage sind';

    public function handle(): int
    {
        $count = DB::table('notifications')->whereNotNull('read_at')->where('created_at', '<', now()->subDays(60))->delete();
        $this->info("{$count} alte Benachrichtigungen gelöscht.");

        return self::SUCCESS;
    }
}
