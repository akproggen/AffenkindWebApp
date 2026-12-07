<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Führt zwei Personen zusammen (z. B. "jonas" und "Jonas"): alles von $from geht auf $into über,
 * danach wird $from gelöscht.
 */
class PersonMerger
{
    public static function merge(User $from, User $into): void
    {
        abort_if($from->id === $into->id, 422, 'Eine Person kann nicht mit sich selbst zusammengeführt werden.');

        DB::transaction(function () use ($from, $into) {
            $f = $from->id;
            $i = $into->id;

            foreach ([
                ['threads', 'user_id'], ['threads', 'decided_by'], ['posts', 'user_id'], ['attachments', 'user_id'],
                ['polls', 'user_id'], ['tasks', 'created_by'], ['tasks', 'done_by'], ['media', 'user_id'],
                ['retro_items', 'user_id'], ['areas', 'notes_updated_by'],
            ] as [$table, $column]) {
                DB::table($table)->where($column, $f)->update([$column => $i]);
            }

            // Pivot-Tabellen: Duplikate vermeiden
            foreach ([['area_user', 'area_id'], ['task_user', 'task_id'], ['thread_reads', 'thread_id']] as [$table, $key]) {
                $existing = DB::table($table)->where('user_id', $i)->pluck($key);
                DB::table($table)->where('user_id', $f)->whereIn($key, $existing)->delete();
                DB::table($table)->where('user_id', $f)->update(['user_id' => $i]);
            }

            // Stimmen: hat $into bei einer Abstimmung schon abgestimmt, zählt dessen Stimme
            $votedPolls = DB::table('poll_votes')->where('user_id', $i)->pluck('poll_id');
            DB::table('poll_votes')->where('user_id', $f)->whereIn('poll_id', $votedPolls)->delete();
            DB::table('poll_votes')->where('user_id', $f)->update(['user_id' => $i]);

            DB::table('notifications')->where('notifiable_type', User::class)->where('notifiable_id', $f)->update(['notifiable_id' => $i]);
            DB::table('push_subscriptions')->where('subscribable_type', User::class)->where('subscribable_id', $f)->update(['subscribable_id' => $i]);
            DB::table('sessions')->where('user_id', $f)->delete();

            $from->delete();
        });
    }
}
