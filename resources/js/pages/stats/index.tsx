import { EmptyState } from '@/components/empty-state';
import { PageHeader, Section } from '@/components/page-header';
import { EventTypeBadge } from '@/components/status-badge';
import { formatMetric, result } from '@/features/review/numbers';
import type { MetricDef, MetricValues } from '@/features/review/types';
import AppLayout from '@/layouts/app-layout';
import { formatDateShort, formatNumber } from '@/lib/format';
import type { EventSummary } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ChartLine } from 'lucide-react';
import { useMemo } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type StatEvent = EventSummary & { values: MetricValues };

interface Series {
    key: string;
    label: string;
    unit: string | null;
    get: (v: MetricValues) => number | null;
}

function ChartCard({ series, events }: { series: Series; events: StatEvent[] }) {
    const data = useMemo(() => {
        const years = events.map((e) => e.year);
        if (years.length === 0) return [];
        const rows: { year: number; party: number | null; festival: number | null }[] = [];
        for (let y = Math.min(...years); y <= Math.max(...years); y++) {
            const sum = (type: string) => {
                const vals = events.filter((e) => e.year === y && e.type === type).map((e) => series.get(e.values));
                const present = vals.filter((v): v is number => v !== null);
                return present.length ? present.reduce((a, b) => a + b, 0) : null;
            };
            rows.push({ year: y, party: sum('party'), festival: sum('festival') });
        }
        return rows;
    }, [events, series]);

    const hasData = data.some((r) => r.party !== null || r.festival !== null);
    return (
        <div className="bg-card space-y-2 rounded-xl border p-4">
            <h3 className="font-semibold">
                {series.label}
                {series.unit && <span className="text-muted-foreground text-sm font-normal"> ({series.unit})</span>}
            </h3>
            {hasData ? (
                <div className="h-56 w-full" role="img" aria-label={`Liniendiagramm ${series.label} pro Jahr`}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                            <XAxis dataKey="year" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} stroke="var(--border)" />
                            <YAxis
                                width={56}
                                tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                                stroke="var(--border)"
                                tickFormatter={(v: number) => formatNumber(v)}
                            />
                            <Tooltip
                                formatter={(v) => formatMetric(Number(v), series.unit)}
                                labelFormatter={(l) => `Jahr ${l}`}
                                contentStyle={{
                                    background: 'var(--popover)',
                                    color: 'var(--popover-foreground)',
                                    border: '1px solid var(--border)',
                                    borderRadius: 8,
                                }}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="party" name="Party" stroke="var(--chart-1)" strokeWidth={2} dot={{ r: 3 }} connectNulls />
                            <Line
                                type="monotone"
                                dataKey="festival"
                                name="Festival"
                                stroke="var(--chart-2)"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                                connectNulls
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <p className="text-muted-foreground py-8 text-center text-sm">Noch keine Werte eingetragen.</p>
            )}
        </div>
    );
}

export default function StatsIndex({ metrics, events }: { metrics: MetricDef[]; events: StatEvent[] }) {
    const series: Series[] = [
        ...metrics.map((m) => ({
            key: m.key,
            label: m.label,
            unit: m.unit,
            get: (v: MetricValues) => (typeof v[m.key] === 'number' ? v[m.key] : null),
        })),
        { key: '__ergebnis', label: 'Ergebnis', unit: '€', get: (v: MetricValues) => result(v) },
    ];
    const anyData = events.some((e) => Object.keys(e.values).length > 0);

    return (
        <AppLayout breadcrumbs={[{ title: 'Auswertung', href: '/stats' }]}>
            <Head title="Auswertung" />
            <div className="space-y-8">
                <PageHeader title="Auswertung" description="Kennzahlen im Jahresvergleich, getrennt nach Party und Festival." />

                {!anyData ? (
                    <EmptyState icon={ChartLine} title="Noch keine Kennzahlen">
                        Trage sie auf der Auswertungsseite einer Veranstaltung ein. Frühere Jahre kann ein Admin per CSV importieren.
                    </EmptyState>
                ) : (
                    <>
                        <div className="grid gap-4 lg:grid-cols-2">
                            {series.map((s) => (
                                <ChartCard key={s.key} series={s} events={events} />
                            ))}
                        </div>

                        <Section title="Alle Veranstaltungen">
                            <div className="overflow-x-auto rounded-xl border">
                                <table className="w-full min-w-max text-sm">
                                    <thead className="bg-muted/50 text-left">
                                        <tr>
                                            <th className="px-3 py-2 font-medium">Veranstaltung</th>
                                            {series.map((s) => (
                                                <th key={s.key} className="px-3 py-2 text-right font-medium">
                                                    {s.label}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {events.map((e) => (
                                            <tr key={e.id} className="border-t">
                                                <td className="px-3 py-2">
                                                    <Link href={`/events/${e.id}/review`} className="font-medium hover:underline">
                                                        {e.title}
                                                    </Link>
                                                    <span className="text-muted-foreground ml-2 inline-flex items-center gap-2 text-xs">
                                                        <EventTypeBadge type={e.type} />
                                                        {formatDateShort(e.starts_on)}
                                                    </span>
                                                </td>
                                                {series.map((s) => {
                                                    const v = s.get(e.values);
                                                    return (
                                                        <td key={s.key} className="px-3 py-2 text-right tabular-nums">
                                                            {v === null ? <span className="text-muted-foreground">–</span> : formatMetric(v, s.unit)}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Section>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
