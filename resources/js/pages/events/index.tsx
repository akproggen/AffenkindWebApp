import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { EventStatusBadge, EventTypeBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatEventDates } from '@/lib/format';
import type { EventSummary, SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { CalendarDays, Images, MapPin, MessagesSquare, Plus } from 'lucide-react';

type EventRow = EventSummary & { areas_count: number; threads_count: number; media_count: number };

export default function EventsIndex({ years }: { years: { year: number; events: EventRow[] }[] }) {
    const { auth } = usePage<SharedData>().props;

    return (
        <AppLayout breadcrumbs={[{ title: 'Veranstaltungen', href: '/events' }]}>
            <Head title="Veranstaltungen" />
            <div className="space-y-8">
                <PageHeader
                    title="Veranstaltungen"
                    description="Alle Partys und Festivals, nach Jahren sortiert."
                    actions={
                        auth.isAdmin && (
                            <Button asChild>
                                <Link href="/admin/events/create">
                                    <Plus /> Neue Veranstaltung
                                </Link>
                            </Button>
                        )
                    }
                />

                {years.length === 0 && (
                    <EmptyState icon={CalendarDays} title="Noch keine Veranstaltungen">
                        Lege im Admin-Modus die erste Veranstaltung an.
                    </EmptyState>
                )}

                {years.map(({ year, events }) => (
                    <section key={year} className="grid gap-4 md:grid-cols-[6rem_1fr]">
                        <h2 className="font-display text-muted-foreground/70 text-3xl font-bold tabular-nums md:sticky md:top-4 md:self-start">
                            {year}
                        </h2>
                        <ul className="grid gap-3 sm:grid-cols-2">
                            {events.map((e) => (
                                <li key={e.id}>
                                    <Link
                                        href={`/events/${e.id}`}
                                        className="bg-card hover:border-primary/50 flex h-full flex-col gap-3 rounded-xl border p-4 transition hover:shadow-sm"
                                        prefetch
                                    >
                                        <div className="flex flex-wrap items-center gap-2">
                                            <EventTypeBadge type={e.type} />
                                            <EventStatusBadge status={e.status} />
                                        </div>
                                        <div>
                                            <div className="text-lg font-semibold">{e.title}</div>
                                            <div className="text-muted-foreground text-sm">{formatEventDates(e)}</div>
                                            {e.location && (
                                                <div className="text-muted-foreground mt-0.5 inline-flex items-center gap-1 text-sm">
                                                    <MapPin className="size-3.5" aria-hidden="true" />
                                                    {e.location}
                                                </div>
                                            )}
                                        </div>
                                        <div className="text-muted-foreground mt-auto flex gap-4 text-xs">
                                            <span className="inline-flex items-center gap-1">
                                                <MessagesSquare className="size-3.5" aria-hidden="true" /> {e.threads_count} Threads
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Images className="size-3.5" aria-hidden="true" /> {e.media_count} Medien
                                            </span>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </AppLayout>
    );
}
