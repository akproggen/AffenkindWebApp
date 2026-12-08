<?php

namespace App\Console\Commands;

use App\Http\Controllers\PollController;
use App\Models\Poll;
use App\Models\User;
use App\Support\Notifier;
use Illuminate\Console\Command;

class WaoPolls extends Command
{
    protected $signature = 'wao:polls';

    protected $description = 'Schließt abgelaufene Abstimmungen und erinnert 24 Stunden vor Ende an fehlende Stimmen.';

    public function handle(): int
    {
        $closed = 0;
        Poll::query()->whereNull('closed_at')->whereNotNull('closes_at')->where('closes_at', '<=', now())
            ->get()->each(function (Poll $poll) use (&$closed) {
                PollController::closeAndNotify($poll, null);
                $closed++;
            });

        $reminded = 0;
        Poll::query()->with('area')->whereNull('closed_at')->whereNull('reminded_at')
            ->whereNotNull('closes_at')->where('closes_at', '>', now())->where('closes_at', '<=', now()->addDay())
            ->get()->each(function (Poll $poll) use (&$reminded) {
                $voted = $poll->votes()->pluck('user_id');
                $missing = User::query()->where('is_active', true)->whereNotIn('id', $voted)->get();
                $poll->update(['reminded_at' => now()]);
                if ($missing->isNotEmpty()) {
                    Notifier::send(
                        'poll_reminder',
                        'Abstimmung endet bald',
                        "{$poll->title} – du hast noch nicht abgestimmt.",
                        route('polls.show', $poll),
                        $poll->area,
                        null,
                        $missing,
                        broadcast: false,
                    );
                    $reminded++;
                }
            });

        $this->info("{$closed} geschlossen, {$reminded} Erinnerungen.");

        return self::SUCCESS;
    }
}
