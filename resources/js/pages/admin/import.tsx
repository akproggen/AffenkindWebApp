import InputError from '@/components/input-error';
import { PageHeader, Section } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, useForm } from '@inertiajs/react';
import { Download, Upload } from 'lucide-react';

interface Report {
    rows: { line: number; status: 'created' | 'updated' | 'skipped'; title: string; message: string }[];
    unknown_columns: string[];
    created: number;
    updated: number;
    skipped: number;
    dry_run: boolean;
    fatal: string | null;
}

const statusLabel = { created: 'angelegt', updated: 'aktualisiert', skipped: 'übersprungen' };

export default function AdminImport({ report }: { report: Report | null }) {
    const form = useForm<{ file: File | null; dry_run: boolean }>({ file: null, dry_run: true });

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin' },
                { title: 'CSV-Import', href: '/admin/import' },
            ]}
        >
            <Head title="CSV-Import" />
            <div className="max-w-3xl space-y-8">
                <PageHeader title="CSV-Import" description="Trage die Kennzahlen früherer Jahre auf einen Schlag ein." />

                <div className="text-muted-foreground space-y-2 text-sm">
                    <p>
                        UTF-8-Datei mit Kopfzeile, getrennt durch Semikolon oder Komma. Pflichtspalten: <code>typ</code> (party oder festival) und{' '}
                        <code>datum</code> (2019-07-19 oder 19.07.2019). Optional: <code>jahr</code>, <code>titel</code>, <code>bis</code>,{' '}
                        <code>ort</code> sowie je eine Spalte pro Kennzahl (z. B. <code>besucher</code>, <code>einnahmen</code>). Zahlen dürfen
                        deutsch geschrieben sein (1.234,50).
                    </p>
                    <p>Bestehende Veranstaltungen (gleicher Typ und Starttag) werden ergänzt, alle anderen neu angelegt.</p>
                    <Button variant="outline" size="sm" asChild>
                        <a href="/admin/import/template">
                            <Download /> Vorlage herunterladen
                        </a>
                    </Button>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/admin/import', { forceFormData: true, preserveScroll: true });
                    }}
                    className="bg-card space-y-4 rounded-xl border p-4"
                >
                    <div className="grid gap-2">
                        <Label htmlFor="csv">CSV-Datei</Label>
                        <Input
                            id="csv"
                            type="file"
                            accept=".csv,.txt,text/csv"
                            required
                            onChange={(e) => form.setData('file', e.target.files?.[0] ?? null)}
                        />
                        <InputError message={form.errors.file} />
                    </div>
                    <div className="flex items-center gap-2">
                        <Checkbox id="dry" checked={form.data.dry_run} onCheckedChange={(v) => form.setData('dry_run', v === true)} />
                        <Label htmlFor="dry">Probelauf (nichts speichern)</Label>
                    </div>
                    <Button type="submit" disabled={form.processing || !form.data.file}>
                        <Upload /> {form.data.dry_run ? 'Probelauf starten' : 'Importieren'}
                    </Button>
                </form>

                {report && (
                    <Section title={report.dry_run ? 'Ergebnis des Probelaufs (nichts gespeichert)' : 'Ergebnis'}>
                        {report.fatal ? (
                            <p className="text-destructive text-sm">{report.fatal}</p>
                        ) : (
                            <div className="space-y-3">
                                <p className="text-sm">
                                    {report.created} angelegt · {report.updated} aktualisiert · {report.skipped} übersprungen
                                </p>
                                {report.unknown_columns.length > 0 && (
                                    <p className="rounded-lg bg-amber-500/10 p-3 text-sm">
                                        Unbekannte Spalten (ignoriert): <code>{report.unknown_columns.join(', ')}</code>. Lege die Kennzahl vorher
                                        unter „Kennzahlen“ an.
                                    </p>
                                )}
                                <ul className="divide-y rounded-xl border text-sm">
                                    {report.rows.map((r) => (
                                        <li key={r.line} className="flex flex-wrap gap-x-3 gap-y-1 px-3 py-2">
                                            <span className="text-muted-foreground w-14 shrink-0">Zeile {r.line}</span>
                                            <span
                                                className={cn(
                                                    'w-28 shrink-0 font-medium',
                                                    r.status === 'skipped' ? 'text-destructive' : 'text-emerald-600 dark:text-emerald-400',
                                                )}
                                            >
                                                {statusLabel[r.status]}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                {r.title && <strong>{r.title}: </strong>}
                                                {r.message}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </Section>
                )}
            </div>
        </AppLayout>
    );
}
