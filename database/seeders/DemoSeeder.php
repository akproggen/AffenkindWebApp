<?php

namespace Database\Seeders;

use App\Models\Area;
use App\Models\Event;
use App\Models\EventMetric;
use App\Models\MetricDefinition;
use App\Models\Poll;
use App\Models\Post;
use App\Models\RetroItem;
use App\Models\Task;
use App\Models\Thread;
use App\Models\User;
use App\Support\EventCopier;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Artisan;

/**
 * Beispieldaten: 12 Jahre Historie mit Kennzahlen, ein vergangenes Festival mit Rückblick,
 * eine anstehende Party mitten in der Planung und das nächste Festival aus der Vorlage.
 * Alle Namen und Inhalte sind ausgedacht.
 */
class DemoSeeder extends Seeder
{
    /** @var Collection<string, User> */
    private Collection $people;

    public function run(): void
    {
        Model::unguard();
        Artisan::call('wao:setup');

        $this->people = collect([
            'Jonas', 'Mia', 'Kalle', 'Lotte', 'Bene', 'Fritzi', 'Ole', 'Paula', 'Hannes', 'Ronja',
            'Matze', 'Nele', 'Tobi', 'Jule', 'Basti', 'Kiki', 'Momo', 'Leni',
        ])->mapWithKeys(fn (string $name, int $i) => [$name => User::query()->firstOrCreate(['name' => $name], [
            'color' => User::COLORS[$i % count(User::COLORS)],
            'created_at' => now()->subMonths(3),
            'last_seen_at' => now()->subHours(random_int(1, 300)),
        ])]);

        $this->history();
        $festival2026 = $this->pastFestival();
        $party = $this->upcomingParty();
        $this->nextFestival($festival2026);

        Model::reguard();
        $this->command?->info("Demodaten angelegt. Nächste Veranstaltung: {$party->title}");
    }

    private function p(string $name): User
    {
        return $this->people[$name];
    }

    /** @return array<int, int> */
    private function ids(string ...$names): array
    {
        return collect($names)->map(fn ($n) => $this->p($n)->id)->all();
    }

    /** 2015–2025: nur Eckdaten und Kennzahlen, wie nach einem CSV-Import. */
    private function history(): void
    {
        $defs = MetricDefinition::query()->pluck('id', 'key');
        $bier = MetricDefinition::query()->firstOrCreate(['key' => 'faesser_bier'], ['label' => 'Fässer Bier', 'unit' => 'Fässer', 'position' => 3]);

        foreach (range(2015, 2025) as $i => $year) {
            $growth = $i / 10;
            foreach (['party' => [3, 7], 'festival' => [7, 18]] as $type => [$month, $day]) {
                $start = Carbon::create($year, $month, $day)->next(Carbon::SATURDAY);
                $event = Event::query()->firstOrCreate(['type' => $type, 'starts_on' => $start->toDateString()], [
                    'year' => $year,
                    'title' => $type === 'festival' ? "WAO Festival {$year}" : "WAO Frühlingsparty {$year}",
                    'ends_on' => $type === 'festival' ? $start->copy()->addDays(2)->toDateString() : null,
                    'location' => $type === 'festival' ? 'Wiese am Mühlenbach' : 'Kulturhalle Nord',
                ]);
                $guests = (int) round(($type === 'festival' ? 160 : 110) + 120 * $growth + random_int(-15, 15));
                $income = $guests * ($type === 'festival' ? 38 : 16) + random_int(-400, 400);
                $costs = $income - random_int(-300, 900);
                foreach (['besucher' => $guests, 'einnahmen' => $income, 'ausgaben' => $costs] as $key => $value) {
                    EventMetric::query()->updateOrCreate(['event_id' => $event->id, 'metric_definition_id' => $defs[$key]], ['value' => $value]);
                }
                EventMetric::query()->updateOrCreate(['event_id' => $event->id, 'metric_definition_id' => $bier->id], ['value' => (int) round($guests / ($type === 'festival' ? 9 : 14))]);
            }
        }
    }

    private function pastFestival(): Event
    {
        $start = Carbon::create(2026, 7, 17);
        $event = Event::query()->firstOrCreate(['type' => 'festival', 'starts_on' => $start->toDateString()], [
            'year' => 2026,
            'title' => 'WAO Festival 2026',
            'ends_on' => $start->copy()->addDays(2)->toDateString(),
            'location' => 'Wiese am Mühlenbach',
            'description' => "Drei Tage, zwei Bühnen, ein Bach.\n\nMotto: **Orientierung im Nebel**.",
        ]);
        if ($event->areas()->exists()) {
            return $event;
        }

        $defs = MetricDefinition::query()->pluck('id', 'key');
        foreach (['besucher' => 287, 'einnahmen' => 11240, 'ausgaben' => 10385, 'faesser_bier' => 31] as $key => $value) {
            EventMetric::query()->updateOrCreate(['event_id' => $event->id, 'metric_definition_id' => $defs[$key]], ['value' => $value]);
        }

        $areas = $this->createAreas($event, [
            'Planung' => ['Jonas', 'Mia', 'Paula'],
            'Barteam' => ['Kalle', 'Bene', 'Tobi', 'Kiki'],
            'Dekoration' => ['Lotte', 'Fritzi', 'Leni'],
            'Finanzen' => ['Paula', 'Hannes'],
            'Musik & Lineup' => ['Ole', 'Ronja', 'Momo'],
            'Technik' => ['Matze', 'Basti', 'Ole'],
            'Behörden' => ['Mia', 'Hannes'],
        ]);

        $areas['Technik']->update(['notes' => "## Lager\nAlles in **Jonas' Scheune**, Schlüssel bei Matze.\n\n## Strom\n- Festival braucht **32A CEE** am Bauernhof-Verteiler\n- 2 Kabeltrommeln 50 m liegen im roten Regal\n\n## Verleih\nPA & Licht: *Klangwerk Verleih*, Tel. 0000 / 000 000 (Herr Beispiel)\n\n- [x] Funkgeräte zurück\n- [ ] Nebelmaschine reparieren", 'notes_updated_by' => $this->p('Matze')->id, 'notes_updated_at' => now()->subMonths(4)]);
        $areas['Barteam']->update(['notes' => "## Getränke\nLieferant: Getränke Beispiel, Bestellung **bis Montag vor dem Fest**.\n\n| Sorte | Menge 2026 |\n|---|---|\n| Pils (Fass) | 31 |\n| Mate | 14 Kisten |\n| Wasser | 20 Kisten |\n\nPfand: 2 € pro Becher.", 'notes_updated_by' => $this->p('Kalle')->id, 'notes_updated_at' => now()->subMonths(5)]);
        $areas['Behörden']->update(['notes' => "- Ordnungsamt: Antrag **10 Wochen** vorher\n- GEMA: Anmeldung **6 Wochen** vorher, Setlisten danach\n- Brandschutz: Feuerlöscher-Prüfung im Mai", 'notes_updated_by' => $this->p('Mia')->id, 'notes_updated_at' => now()->subMonths(6)]);

        $this->tasks($event, $areas, [
            ['Behörden', 'Antrag Ordnungsamt abgeben', -70, true, []],
            ['Behörden', 'GEMA-Anmeldung', -42, true, ['Mia']],
            ['Technik', 'PA beim Verleih reservieren', -60, false, ['Matze']],
            ['Barteam', 'Getränke bestellen', -10, false, ['Kalle']],
            ['Musik & Lineup', 'Lineup fix', -35, true, []],
            ['Dekoration', 'Deko-Wochenende', -14, false, ['Lotte', 'Fritzi']],
            ['Planung', 'Aufbau-Schichtplan', -7, false, ['Jonas']],
            ['Finanzen', 'Abrechnung', 14, false, ['Paula']],
        ], done: true);

        $this->thread($areas['Barteam'], 'Mehrweg- oder Pfandbecher?', 'Kalle', [
            ['Kalle', 'Letztes Jahr war der Müllberg riesig. Vorschlag: eigene Mehrwegbecher mit 2 € Pfand.'],
            ['Kiki', 'Bin dafür. Ich kenne jemanden, der Becher bedrucken kann.'],
            ['Paula', 'Kosten wären ca. 600 € einmalig, rechnet sich nach zwei Jahren.'],
        ], start: Carbon::create(2026, 4, 2), decision: ['Paula', 'Wir kaufen 500 Mehrwegbecher mit WAO-Logo, Pfand 2 €.']);

        foreach ([
            ['Technik', 'good', 'Strom lief stabil, kein einziger Ausfall.', 'Matze'],
            ['Technik', 'change', 'Nebelmaschine vorher testen – die ist am Samstag ausgefallen.', 'Basti'],
            ['Barteam', 'bad', 'Samstag gegen 23 Uhr war das Bier fast alle.', 'Bene'],
            ['Barteam', 'change', 'Mindestens 4 Fässer mehr bestellen und Nachlieferung absprechen.', 'Kalle'],
            ['Behörden', 'change', 'GEMA-Setliste direkt nach dem Fest einreichen, nicht erst im September.', 'Mia'],
            ['Dekoration', 'good', 'Die Lichterketten im Wald waren der Hit.', 'Lotte'],
            ['Planung', 'bad', 'Zu wenige Leute beim Abbau am Montag.', 'Jonas'],
            ['Planung', 'change', 'Abbau-Schichten genauso fest einteilen wie den Aufbau.', 'Jonas'],
            [null, 'good', 'Bestes Wetter seit Jahren und eine großartige Stimmung.', 'Ronja'],
        ] as [$area, $kind, $body, $who]) {
            RetroItem::query()->create(['event_id' => $event->id, 'area_id' => $area ? $areas[$area]->id : null, 'user_id' => $this->p($who)->id, 'kind' => $kind, 'body' => $body, 'created_at' => Carbon::create(2026, 7, 28)]);
        }

        return $event;
    }

    private function upcomingParty(): Event
    {
        $start = now()->addDays(95)->next(Carbon::SATURDAY);
        $event = Event::query()->firstOrCreate(['type' => 'party', 'year' => $start->year, 'title' => "WAO Frühlingsparty {$start->year}"], [
            'starts_on' => $start->toDateString(),
            'location' => 'Kulturhalle Nord',
            'description' => 'Die Frühlingsparty zum Saisonstart. Einlass 20 Uhr, Ende offen.',
        ]);
        if ($event->areas()->exists()) {
            return $event;
        }

        $areas = $this->createAreas($event, [
            'Planung' => ['Jonas', 'Mia'],
            'Barteam' => ['Kalle', 'Bene', 'Kiki'],
            'Dekoration' => ['Lotte', 'Leni'],
            'Finanzen' => ['Paula'],
            'Musik & Lineup' => ['Ole', 'Ronja', 'Momo'],
            'Technik' => ['Matze', 'Basti'],
            'Behörden' => ['Mia'],
        ]);

        $this->tasks($event, $areas, [
            ['Planung', 'Halle schriftlich bestätigen lassen', -80, true, ['Jonas']],
            ['Behörden', 'GEMA-Anmeldung', -42, true, ['Mia']],
            ['Musik & Lineup', 'Lineup fix', -50, true, []],
            ['Musik & Lineup', 'Zusagen der DJs einsammeln', -60, false, ['Ole', 'Ronja']],
            ['Dekoration', 'Motto-Ideen sammeln', -70, false, ['Lotte']],
            ['Dekoration', 'Flyer fertig', -35, true, ['Leni']],
            ['Barteam', 'Angebote Getränkelieferanten einholen', -45, false, ['Kalle']],
            ['Technik', 'Lichtanlage testen', -7, false, ['Matze', 'Basti']],
            ['Finanzen', 'Eintrittspreis festlegen', -55, false, ['Paula']],
            ['Planung', 'Helferliste verschicken', -14, false, ['Jonas', 'Mia']],
        ]);
        // ein paar Aufgaben sind schon erledigt bzw. überfällig, damit es realistisch aussieht
        $event->tasks()->where('title', 'Motto-Ideen sammeln')->update(['done_at' => now()->subDays(3), 'done_by' => $this->p('Lotte')->id]);
        $event->tasks()->where('title', 'Eintrittspreis festlegen')->update(['due_on' => now()->subDays(2)->toDateString()]);
        $event->tasks()->where('title', 'Zusagen der DJs einsammeln')->update(['due_on' => now()->addDays(4)->toDateString(), 'starts_on' => now()->subDays(10)->toDateString()]);

        $t1 = $this->thread($areas['Musik & Lineup'], 'Wer legt auf? Lineup-Ideen', 'Ole', [
            ['Ole', "Ich fang mal an. Ideen für den Abend:\n\n- 20–22 Uhr: entspannt, Funk & Disco\n- 22–01 Uhr: House\n- ab 01 Uhr: Techno\n\n@Ronja kannst du die Mitternachtsschicht?"],
            ['Ronja', 'Ja, gerne! Ich frag noch bei meiner Kollegin, ob sie ein B2B mit mir macht.'],
            ['Momo', 'Ich hätte Lust auf den Anfang mit Funk. Brauche dafür aber zwei Plattenspieler.'],
            ['Matze', 'Plattenspieler sind im Lager, ich nehm sie mit.'],
        ], start: now()->subDays(12));

        $this->thread($areas['Barteam'], 'Getränkelieferant für die Party', 'Kalle', [
            ['Kalle', "Ich habe zwei Angebote:\n\n1. Getränke Beispiel – wie immer, 85 € pro Fass\n2. Hofbrauerei Muster – regional, 92 € pro Fass, liefert aber auch Mate\n\nMeinungen?"],
            ['Bene', 'Regional fänd ich schön, die 7 € pro Fass sind es wert.'],
            ['Paula', 'Bei 12 Fässern sind das 84 € mehr. Passt ins Budget.'],
        ], start: now()->subDays(6));

        $this->thread($areas['Dekoration'], 'Motto der Frühlingsparty', 'Lotte', [
            ['Lotte', 'Vorschläge bisher: „Frühjahrsputz“, „Neon-Wald“, „Orientierungslauf“. Ich starte eine Abstimmung.'],
            ['Leni', '„Orientierungslauf“ passt so gut zu WAO 😄'],
        ], start: now()->subDays(9));

        $this->thread($areas['Planung'], 'Helfer:innen für Auf- und Abbau', 'Jonas', [
            ['Jonas', 'Wir brauchen pro Schicht 6 Leute. Ich mach eine Terminumfrage für den Aufbautag.'],
        ], start: now()->subDays(2));

        $this->thread($areas['Finanzen'], 'Eintrittspreis', 'Paula', [
            ['Paula', 'Vorschlag: 10 € Abendkasse, 8 € Vorverkauf. Letztes Jahr waren es 8/7.'],
            ['Hannes', 'Klingt fair, Kosten sind ja auch gestiegen.'],
            ['Jonas', 'Einverstanden.'],
        ], start: now()->subDays(20), decision: ['Paula', '10 € Abendkasse, 8 € Vorverkauf.']);

        $this->thread($areas['Technik'], 'Nebelmaschine reparieren oder neu?', 'Basti', [
            ['Basti', 'Die alte Nebelmaschine ist beim Festival ausgefallen (siehe Rückblick). Reparatur ca. 80 €, neu ca. 250 €.'],
        ], start: now()->subDays(1));

        // Abstimmungen
        $motto = Poll::query()->create(['area_id' => $areas['Dekoration']->id, 'thread_id' => Thread::query()->where('title', 'Motto der Frühlingsparty')->value('id'), 'user_id' => $this->p('Lotte')->id, 'title' => 'Welches Motto nehmen wir?', 'type' => 'single', 'closes_at' => now()->addDays(3)->setTime(20, 0), 'created_at' => now()->subDays(8)]);
        $opts = collect(['Frühjahrsputz', 'Neon-Wald', 'Orientierungslauf'])->map(fn ($l, $i) => $motto->options()->create(['label' => $l, 'position' => $i]));
        foreach (['Leni' => 2, 'Lotte' => 1, 'Jonas' => 2, 'Mia' => 2, 'Kiki' => 1, 'Ole' => 0, 'Ronja' => 2] as $who => $i) {
            $motto->votes()->create(['poll_option_id' => $opts[$i]->id, 'user_id' => $this->p($who)->id, 'value' => 'yes']);
        }

        $lieferant = Poll::query()->create(['area_id' => $areas['Barteam']->id, 'thread_id' => Thread::query()->where('title', 'Getränkelieferant für die Party')->value('id'), 'user_id' => $this->p('Kalle')->id, 'title' => 'Bier von der Hofbrauerei Muster?', 'type' => 'yes_no', 'closes_at' => now()->addHours(30), 'created_at' => now()->subDays(5)]);
        $yn = collect(['Ja', 'Nein', 'Enthaltung'])->map(fn ($l, $i) => $lieferant->options()->create(['label' => $l, 'position' => $i]));
        foreach (['Bene' => 0, 'Paula' => 0, 'Kiki' => 0, 'Tobi' => 1, 'Kalle' => 0] as $who => $i) {
            $lieferant->votes()->create(['poll_option_id' => $yn[$i]->id, 'user_id' => $this->p($who)->id, 'value' => 'yes']);
        }

        $aufbau = Poll::query()->create(['area_id' => $areas['Planung']->id, 'thread_id' => Thread::query()->where('title', 'Helfer:innen für Auf- und Abbau')->value('id'), 'user_id' => $this->p('Jonas')->id, 'title' => 'Wann bauen wir auf?', 'type' => 'date', 'created_at' => now()->subDays(2)]);
        $dates = collect([[-1, 10], [-1, 16], [0, 10]])->map(fn ($d, $i) => $aufbau->options()->create([
            'label' => $start->copy()->addDays($d[0])->setTime($d[1], 0)->locale('de')->isoFormat('dd, D. MMM, HH:mm'),
            'starts_at' => $start->copy()->addDays($d[0])->setTime($d[1], 0),
            'position' => $i,
        ]));
        foreach (['Jonas' => ['yes', 'yes', 'no'], 'Mia' => ['maybe', 'yes', 'yes'], 'Matze' => ['no', 'yes', 'yes'], 'Basti' => ['yes', 'yes', 'maybe']] as $who => $answers) {
            foreach ($answers as $i => $value) {
                $aufbau->votes()->create(['poll_option_id' => $dates[$i]->id, 'user_id' => $this->p($who)->id, 'value' => $value]);
            }
        }

        $preis = Poll::query()->create(['area_id' => $areas['Finanzen']->id, 'thread_id' => Thread::query()->where('title', 'Eintrittspreis')->value('id'), 'user_id' => $this->p('Paula')->id, 'title' => 'Eintritt 10 € / 8 € VVK?', 'type' => 'yes_no', 'closed_at' => now()->subDays(15), 'created_at' => now()->subDays(19)]);
        $pyn = collect(['Ja', 'Nein', 'Enthaltung'])->map(fn ($l, $i) => $preis->options()->create(['label' => $l, 'position' => $i]));
        foreach (['Paula' => 0, 'Hannes' => 0, 'Jonas' => 0, 'Mia' => 0, 'Kalle' => 0, 'Ole' => 1, 'Leni' => 2, 'Tobi' => 0, 'Ronja' => 0] as $who => $i) {
            $preis->votes()->create(['poll_option_id' => $pyn[$i]->id, 'user_id' => $this->p($who)->id, 'value' => 'yes']);
        }

        $t1->update(['is_pinned' => true]);

        return $event;
    }

    /** Nächstes Festival, angelegt mit "Struktur aus Vorlage" – so wie die Admins es tun würden. */
    private function nextFestival(Event $template): void
    {
        $start = Carbon::create(2027, 7, 16);
        if (Event::query()->where('type', 'festival')->whereDate('starts_on', $start)->exists()) {
            return;
        }
        $event = Event::query()->create([
            'year' => 2027,
            'type' => 'festival',
            'title' => 'WAO Festival 2027',
            'starts_on' => $start->toDateString(),
            'ends_on' => $start->copy()->addDays(2)->toDateString(),
            'location' => 'Wiese am Mühlenbach',
        ]);
        EventCopier::copy($template, $event);
    }

    /**
     * @param  array<string, array<int, string>>  $areas  Name => Mitglieder
     * @return array<string, Area>
     */
    private function createAreas(Event $event, array $areas): array
    {
        $defaults = collect(Area::DEFAULTS)->keyBy('name');
        $result = [];
        $i = 0;
        foreach ($areas as $name => $members) {
            $def = $defaults[$name] ?? ['icon' => 'folder', 'color' => 'slate'];
            $area = $event->areas()->create(['name' => $name, 'icon' => $def['icon'], 'color' => $def['color'], 'position' => $i++]);
            $area->members()->sync($this->ids(...$members));
            $result[$name] = $area;
        }

        return $result;
    }

    /**
     * @param  array<string, Area>  $areas
     * @param  array<int, array{0:string,1:string,2:int,3:bool,4:array<int,string>}>  $tasks  [Bereich, Titel, Tage relativ zum Start, Meilenstein?, Verantwortliche]
     */
    private function tasks(Event $event, array $areas, array $tasks, bool $done = false): void
    {
        foreach ($tasks as [$area, $title, $offset, $milestone, $who]) {
            $due = $event->starts_on->copy()->addDays($offset);
            $task = $event->tasks()->create([
                'area_id' => $areas[$area]->id,
                'title' => $title,
                'is_milestone' => $milestone,
                'starts_on' => $milestone ? null : $due->copy()->subDays(14)->toDateString(),
                'due_on' => $due->toDateString(),
                'done_at' => $done ? $due : null,
                'created_by' => $this->p('Jonas')->id,
            ]);
            $task->assignees()->sync($this->ids(...$who));
        }
    }

    /**
     * @param  array<int, array{0:string,1:string}>  $posts
     * @param  array{0:string,1:string}|null  $decision
     */
    private function thread(Area $area, string $title, string $author, array $posts, Carbon $start, ?array $decision = null): Thread
    {
        $thread = $area->threads()->create(['user_id' => $this->p($author)->id, 'title' => $title, 'created_at' => $start, 'updated_at' => $start]);
        $time = $start->copy();
        foreach ($posts as [$who, $body]) {
            Post::query()->create(['thread_id' => $thread->id, 'user_id' => $this->p($who)->id, 'body' => $body, 'created_at' => $time, 'updated_at' => $time]);
            $time = $time->copy()->addHours(random_int(2, 30));
            if ($time->isFuture()) {
                $time = now()->subMinutes(random_int(5, 90));
            }
        }
        $thread->update(['last_activity_at' => $time]);
        if ($decision) {
            $thread->update(['status' => 'decided', 'decision' => $decision[1], 'decided_by' => $this->p($decision[0])->id, 'decided_at' => $time]);
        }

        return $thread;
    }
}
