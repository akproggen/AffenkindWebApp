import { ConfirmButton } from '@/components/confirm-button';
import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { MetricDef } from '@/features/review/types';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';

type Metric = MetricDef & { values_count: number };

function MetricRow({ metric, first, last }: { metric: Metric; first: boolean; last: boolean }) {
    const [label, setLabel] = useState(metric.label);
    const [unit, setUnit] = useState(metric.unit ?? '');
    const dirty = label !== metric.label || unit !== (metric.unit ?? '');
    const move = (direction: 'up' | 'down') => router.post(`/admin/metrics/${metric.id}/move`, { direction }, { preserveScroll: true });

    return (
        <li className="bg-card flex flex-wrap items-end gap-2 rounded-xl border p-3">
            <div className="grid min-w-40 flex-1 gap-1">
                <Label htmlFor={`label-${metric.id}`}>Bezeichnung</Label>
                <Input id={`label-${metric.id}`} value={label} maxLength={60} onChange={(e) => setLabel(e.target.value)} />
            </div>
            <div className="grid w-28 gap-1">
                <Label htmlFor={`unit-${metric.id}`}>Einheit</Label>
                <Input id={`unit-${metric.id}`} value={unit} maxLength={20} onChange={(e) => setUnit(e.target.value)} />
            </div>
            <Button
                variant="secondary"
                disabled={!dirty || label.trim() === ''}
                onClick={() => router.put(`/admin/metrics/${metric.id}`, { label, unit }, { preserveScroll: true })}
            >
                <Save /> Speichern
            </Button>
            <div className="flex">
                <Button variant="ghost" size="icon" aria-label={`${metric.label} nach oben`} disabled={first} onClick={() => move('up')}>
                    <ArrowUp />
                </Button>
                <Button variant="ghost" size="icon" aria-label={`${metric.label} nach unten`} disabled={last} onClick={() => move('down')}>
                    <ArrowDown />
                </Button>
                {metric.is_default ? (
                    <span className="w-9" />
                ) : (
                    <ConfirmButton
                        variant="ghost"
                        size="icon"
                        aria-label={`${metric.label} löschen`}
                        title={`„${metric.label}“ löschen?`}
                        description={metric.values_count > 0 ? `Die ${metric.values_count} eingetragenen Werte gehen dabei verloren.` : undefined}
                        onConfirm={() => router.delete(`/admin/metrics/${metric.id}`, { preserveScroll: true })}
                    >
                        <Trash2 />
                    </ConfirmButton>
                )}
            </div>
            <p className="text-muted-foreground w-full text-xs">
                Schlüssel für den CSV-Import: <code>{metric.key}</code>
                {metric.is_default && ' · Standard-Kennzahl, kann nicht gelöscht werden'}
            </p>
        </li>
    );
}

export default function AdminMetrics({ metrics }: { metrics: Metric[] }) {
    const form = useForm({ label: '', unit: '' });
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin' },
                { title: 'Kennzahlen', href: '/admin/metrics' },
            ]}
        >
            <Head title="Kennzahlen verwalten" />
            <div className="max-w-3xl space-y-6">
                <PageHeader
                    title="Kennzahlen"
                    description="Diese Felder erscheinen auf der Auswertungsseite jeder Veranstaltung und im Jahresvergleich."
                />
                <ul className="space-y-3">
                    {metrics.map((m, i) => (
                        <MetricRow key={`${m.id}-${m.label}-${m.unit}`} metric={m} first={i === 0} last={i === metrics.length - 1} />
                    ))}
                </ul>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/admin/metrics', { preserveScroll: true, onSuccess: () => form.reset() });
                    }}
                    className="bg-card flex flex-wrap items-end gap-2 rounded-xl border border-dashed p-3"
                >
                    <div className="grid min-w-40 flex-1 gap-1">
                        <Label htmlFor="new-label">Neue Kennzahl</Label>
                        <Input
                            id="new-label"
                            required
                            maxLength={60}
                            placeholder="z. B. Verkaufte Getränke"
                            value={form.data.label}
                            onChange={(e) => form.setData('label', e.target.value)}
                        />
                        <InputError message={form.errors.label} />
                    </div>
                    <div className="grid w-28 gap-1">
                        <Label htmlFor="new-unit">Einheit</Label>
                        <Input id="new-unit" maxLength={20} value={form.data.unit} onChange={(e) => form.setData('unit', e.target.value)} />
                    </div>
                    <Button type="submit" disabled={form.processing}>
                        <Plus /> Anlegen
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
