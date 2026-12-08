<?php

namespace App\Support;

use App\Models\Event;
use App\Models\EventMetric;
use App\Models\MetricDefinition;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/** CSV-Import der Kennzahlen früherer Jahre. */
class MetricsImporter
{
    private const BASE_COLUMNS = ['jahr', 'typ', 'titel', 'datum', 'bis', 'ort'];

    /** Zahl in deutscher oder englischer Schreibweise; null bei ungültig, false-y Eingabe wird vorher abgefangen. */
    public static function parseNumber(string $raw): ?float
    {
        $s = trim(str_replace(["\u{00A0}", ' ', '€'], '', $raw));
        if ($s === '' || ! preg_match('/^-?[\d.,]+$/', $s)) {
            return null;
        }
        if (str_contains($s, ',')) {
            $s = str_replace(',', '.', str_replace('.', '', $s));
        } elseif (preg_match('/^-?\d{1,3}(\.\d{3})+$/', $s)) {
            $s = str_replace('.', '', $s);
        }

        return is_numeric($s) ? (float) $s : null;
    }

    public static function parseDate(string $raw): ?Carbon
    {
        $raw = trim($raw);
        try {
            if (preg_match('/^(\d{4})-(\d{1,2})-(\d{1,2})$/', $raw, $m)) {
                return Carbon::createStrict((int) $m[1], (int) $m[2], (int) $m[3])->startOfDay();
            }
            if (preg_match('/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/', $raw, $m)) {
                return Carbon::createStrict((int) $m[3], (int) $m[2], (int) $m[1])->startOfDay();
            }
        } catch (\Throwable) {
            return null;
        }

        return null;
    }

    public static function template(): string
    {
        $keys = MetricDefinition::query()->orderBy('position')->orderBy('id')->pluck('key')->all();

        return "\u{FEFF}".implode(';', [...self::BASE_COLUMNS, ...$keys])."\r\n"
            .implode(';', ['2019', 'festival', 'WAO Festival 2019', '2019-07-19', '2019-07-21', 'Waldwiese', ...array_map(fn ($k) => $k === 'besucher' ? '250' : ($k === 'einnahmen' ? '4.200,50' : ($k === 'ausgaben' ? '3.900' : '')), $keys)])."\r\n";
    }

    /**
     * @return array{rows: list<array{line: int, status: string, title: string, message: string}>, unknown_columns: list<string>, created: int, updated: int, skipped: int, dry_run: bool, fatal: ?string}
     */
    public static function run(string $content, bool $dryRun): array
    {
        $report = ['rows' => [], 'unknown_columns' => [], 'created' => 0, 'updated' => 0, 'skipped' => 0, 'dry_run' => $dryRun, 'fatal' => null];

        $content = preg_replace('/^\xEF\xBB\xBF/', '', $content) ?? $content;
        if (! mb_check_encoding($content, 'UTF-8')) {
            $content = mb_convert_encoding($content, 'UTF-8', 'Windows-1252');
        }
        $firstLine = strtok($content, "\n") ?: '';
        $delimiter = substr_count($firstLine, ';') >= substr_count($firstLine, ',') ? ';' : ',';

        $stream = fopen('php://temp', 'r+');
        fwrite($stream, $content);
        rewind($stream);
        $header = fgetcsv($stream, 0, $delimiter, '"', '');
        if (! $header) {
            $report['fatal'] = 'Die Datei ist leer.';

            return $report;
        }
        $header = array_map(fn ($h) => strtolower(trim((string) $h)), $header);
        foreach (['typ', 'datum'] as $required) {
            if (! in_array($required, $header, true)) {
                $report['fatal'] = "In der Kopfzeile fehlt die Spalte „{$required}“.";

                return $report;
            }
        }

        $definitions = MetricDefinition::query()->get()->keyBy('key');
        $metricCols = [];
        foreach ($header as $i => $col) {
            if ($col === '' || in_array($col, self::BASE_COLUMNS, true)) {
                continue;
            }
            if ($definitions->has($col)) {
                $metricCols[$i] = $definitions[$col];
            } else {
                $report['unknown_columns'][] = $col;
            }
        }

        DB::beginTransaction();
        try {
            $line = 1;
            while (($row = fgetcsv($stream, 0, $delimiter, '"', '')) !== false) {
                $line++;
                if (count($row) === 1 && trim((string) $row[0]) === '') {
                    continue;
                }
                $cell = fn (string $name): string => trim((string) ($row[array_search($name, $header, true)] ?? ''));
                $result = self::importRow($cell, $row, $metricCols, in_array('bis', $header, true), in_array('ort', $header, true), in_array('titel', $header, true));
                $report[$result['status']]++;
                $report['rows'][] = ['line' => $line] + $result;
                unset($result);
            }
            $dryRun ? DB::rollBack() : DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            throw $e;
        }
        fclose($stream);

        return $report;
    }

    /** @return array{status: string, title: string, message: string} */
    private static function importRow(\Closure $cell, array $row, array $metricCols, bool $hasEnd, bool $hasLocation, bool $hasTitle): array
    {
        $title = $hasTitle ? $cell('titel') : '';
        $skip = fn (string $msg) => ['status' => 'skipped', 'title' => $title, 'message' => $msg];

        $type = strtolower($cell('typ'));
        if (! isset(Event::TYPES[$type])) {
            return $skip('Typ muss „party“ oder „festival“ sein.');
        }
        $start = self::parseDate($cell('datum'));
        if (! $start) {
            return $skip('Datum fehlt oder ist ungültig (erwartet 2019-07-19 oder 19.07.2019).');
        }
        $end = null;
        if ($hasEnd && $cell('bis') !== '') {
            $end = self::parseDate($cell('bis'));
            if (! $end) {
                return $skip('„bis“ ist kein gültiges Datum.');
            }
        }
        $values = [];
        foreach ($metricCols as $i => $definition) {
            $raw = trim((string) ($row[$i] ?? ''));
            if ($raw === '') {
                continue;
            }
            $number = self::parseNumber($raw);
            if ($number === null || abs($number) >= 1.0E+12) {
                return $skip("„{$raw}“ in Spalte {$definition->key} ist keine gültige Zahl.");
            }
            $values[$definition->id] = $number;
        }
        $title = $title !== '' ? mb_substr($title, 0, 160) : 'WAO '.Event::TYPES[$type].' '.$start->year;
        $location = $hasLocation && $cell('ort') !== '' ? mb_substr($cell('ort'), 0, 120) : null;

        $event = Event::query()->where('type', $type)->whereDate('starts_on', $start->toDateString())->first();
        $status = 'updated';
        $notes = [];
        if ($event) {
            $fill = [];
            if ($end && $event->ends_on === null) {
                $fill['ends_on'] = $end->toDateString();
            }
            if ($location && ! $event->location) {
                $fill['location'] = $location;
            }
            if ($fill) {
                $event->update($fill);
                $notes[] = 'Lücken ergänzt';
            }
        } else {
            $event = Event::query()->create([
                'year' => $start->year, 'type' => $type, 'title' => $title,
                'starts_on' => $start->toDateString(), 'ends_on' => $end?->toDateString(), 'location' => $location,
            ]);
            $status = 'created';
        }
        foreach ($values as $definitionId => $value) {
            EventMetric::query()->updateOrCreate(['event_id' => $event->id, 'metric_definition_id' => $definitionId], ['value' => $value]);
        }
        $notes[] = count($values).' Kennzahl(en)';

        return ['status' => $status, 'title' => $event->title, 'message' => implode(', ', $notes)];
    }
}
