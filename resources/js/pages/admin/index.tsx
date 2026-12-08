import { PageHeader, Section } from '@/components/page-header';
import { EventStatusBadge, EventTypeBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatEventDates, formatNumber } from '@/lib/format';
import type { EventSummary } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { BarChart3, CalendarPlus, History, KeyRound, type LucideIcon, Pencil, ShieldOff, Users } from 'lucide-react';

interface Props {
    stats: { people: number; events: number; posts: number; media: number };
    events: EventSummary[];
}

const tiles: { href: string; title: string; description: string; icon: LucideIcon }[] = [
    { href: '/admin/events/create', title: 'Veranstaltung anlegen', description: 'Neue Party oder neues Festival starten.', icon: CalendarPlus },
    { href: '/admin/people', title: 'Personen', description: 'Namen ändern, Duplikate zusammenführen.', icon: Users },
    { href: '/admin/passwords', title: 'Passwörter', description: 'Gruppen- und Admin-Passwort ändern.', icon: KeyRound },
    { href: '/admin/metrics', title: 'Kennzahlen', description: 'Aktivität und Speicherplatz.', icon: BarChart3 },
    { href: '/admin/import', title: 'Import alter Jahre', description: 'Fotos und Videos früherer Jahre übernehmen.', icon: History },
];

export default function AdminIndex({ stats, events }: Props) {
    const statItems = [
        { label: 'Personen', value: stats.people },
        { label: 'Veranstaltungen', value: stats.events },
        { label: 'Beiträge', value: stats.posts },
        { label: 'Medien', value: stats.media },
    ];

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin' }]}>
            <Head title="Admin" />
            <div className="space-y-8">
                <PageHeader
                    title="Admin"
                    description="Du bist im Admin-Modus."
                    actions={
                        <Button variant="outline" onClick={() => router.post('/admin/lock')}>
                            <ShieldOff /> Admin-Modus beenden
                        </Button>
                    }
                />

                <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {statItems.map((s) => (
                        <div key={s.label} className="bg-card rounded-xl border p-4">
                            <dt className="text-muted-foreground text-sm">{s.label}</dt>
                            <dd className="font-display text-3xl font-bold tabular-nums">{formatNumber(s.value)}</dd>
                        </div>
                    ))}
                </dl>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {tiles.map((t) => (
                        <Link key={t.href} href={t.href} className="bg-card hover:bg-accent/50 flex min-h-11 items-start gap-3 rounded-xl border p-4">
                            <t.icon className="text-primary mt-0.5 size-5 shrink-0" aria-hidden="true" />
                            <span>
                                <span className="block font-medium">{t.title}</span>
                                <span className="text-muted-foreground block text-sm">{t.description}</span>
                            </span>
                        </Link>
                    ))}
                </div>

                <Section title="Veranstaltungen">
                    <ul className="divide-y rounded-xl border">
                        {events.map((e) => (
                            <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                                <div className="min-w-0 space-y-1">
                                    <Link href={`/events/${e.id}`} className="font-medium hover:underline">
                                        {e.title}
                                    </Link>
                                    <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                                        <EventTypeBadge type={e.type} />
                                        <EventStatusBadge status={e.status} />
                                        <span>{formatEventDates(e)}</span>
                                    </div>
                                </div>
                                <Button asChild variant="outline" size="sm">
                                    <Link href={`/admin/events/${e.id}/edit`}>
                                        <Pencil /> Bearbeiten
                                    </Link>
                                </Button>
                            </li>
                        ))}
                        {events.length === 0 && <li className="text-muted-foreground p-4 text-sm">Noch keine Veranstaltung.</li>}
                    </ul>
                </Section>
            </div>
        </AppLayout>
    );
}
