import { AreaIcon } from '@/components/area-icon';
import { EmptyState } from '@/components/empty-state';
import { Markdown } from '@/components/markdown';
import { PageHeader, Section } from '@/components/page-header';
import { AvatarStack } from '@/components/person-avatar';
import { ShareButton } from '@/components/share-button';
import { EventStatusBadge, EventTypeBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { MediaStrip } from '@/features/gallery/media-strip';
import type { MediaItem } from '@/features/gallery/types';
import { EventPollsCard } from '@/features/polls/event-polls-card';
import type { PollSummary } from '@/features/polls/types';
import type { TaskItem } from '@/features/tasks/types';
import { UpcomingCard } from '@/features/tasks/upcoming-card';
import AppLayout from '@/layouts/app-layout';
import { countdownLabel, formatEventDates } from '@/lib/format';
import type { AreaSummary, EventSummary, Person, SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ChartLine, FolderPlus, GanttChart, Images, ListChecks, MapPin, MessagesSquare, Pencil, Vote } from 'lucide-react';

type AreaCard = AreaSummary & {
    members: Person[];
    is_member: boolean;
    threads_count: number;
    open_tasks_count: number;
    unread_count: number;
};

interface Props {
    event: EventSummary & { description: string | null; days_until: number; template: EventSummary | null };
    areas: AreaCard[];
    upcoming: TaskItem[];
    polls: PollSummary[];
    media: MediaItem[];
}

export default function EventShow({ event, areas, upcoming, polls, media }: Props) {
    const { auth } = usePage<SharedData>().props;
    const base = `/events/${event.id}`;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Veranstaltungen', href: '/events' },
                { title: event.title, href: base },
            ]}
        >
            <Head title={event.title} />
            <div className="space-y-8">
                <PageHeader
                    eyebrow={
                        <span className="flex flex-wrap items-center gap-2">
                            <EventTypeBadge type={event.type} />
                            <EventStatusBadge status={event.status} />
                            {event.status === 'planning' && <span>{countdownLabel(event.days_until)}</span>}
                        </span>
                    }
                    title={event.title}
                    description={
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span>{formatEventDates(event)}</span>
                            {event.location && (
                                <span className="inline-flex items-center gap-1">
                                    <MapPin className="size-4" aria-hidden="true" />
                                    {event.location}
                                </span>
                            )}
                        </span>
                    }
                    actions={
                        <>
                            <ShareButton text={`WAO: ${event.title} (${formatEventDates(event)})`} path={base} label="Teilen" />
                            {auth.isAdmin && (
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={`/admin/events/${event.id}/edit`}>
                                        <Pencil /> Bearbeiten
                                    </Link>
                                </Button>
                            )}
                        </>
                    }
                />

                <nav className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="Bereiche der Veranstaltung">
                    {[
                        { href: `${base}/timeline`, label: 'Timeline', icon: GanttChart },
                        { href: `${base}/polls`, label: 'Abstimmungen', icon: Vote },
                        { href: `${base}/gallery`, label: 'Galerie', icon: Images },
                        { href: `${base}/review`, label: 'Auswertung', icon: ChartLine },
                    ].map((l) => (
                        <Button key={l.href} variant="secondary" size="sm" asChild className="shrink-0">
                            <Link href={l.href} prefetch>
                                <l.icon /> {l.label}
                            </Link>
                        </Button>
                    ))}
                </nav>

                {event.description && <Markdown className="max-w-3xl">{event.description}</Markdown>}

                <Section title="Bereiche">
                    {areas.length > 0 ? (
                        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {areas.map((a) => (
                                <li key={a.id}>
                                    <Link
                                        href={`/areas/${a.id}`}
                                        className="bg-card hover:border-primary/50 flex h-full flex-col gap-3 rounded-xl border p-4 transition hover:shadow-sm"
                                        prefetch
                                    >
                                        <div className="flex items-start gap-3">
                                            <AreaIcon area={a} />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="truncate font-semibold">{a.name}</span>
                                                    {a.unread_count > 0 && (
                                                        <span className="bg-primary text-primary-foreground rounded-full px-1.5 text-[11px] leading-5 font-semibold">
                                                            {a.unread_count} neu
                                                        </span>
                                                    )}
                                                </div>
                                                {a.is_member && <div className="text-primary text-xs">Du bist dabei</div>}
                                            </div>
                                        </div>
                                        <div className="mt-auto flex items-center justify-between gap-2">
                                            <div className="text-muted-foreground flex gap-3 text-xs">
                                                <span className="inline-flex items-center gap-1">
                                                    <MessagesSquare className="size-3.5" aria-hidden="true" />
                                                    {a.threads_count}
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <ListChecks className="size-3.5" aria-hidden="true" />
                                                    {a.open_tasks_count} offen
                                                </span>
                                            </div>
                                            <AvatarStack people={a.members} max={4} size="xs" />
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <EmptyState icon={FolderPlus} title="Noch keine Bereiche">
                            {auth.isAdmin
                                ? 'Lege unter „Bearbeiten“ Bereiche wie Barteam oder Technik an.'
                                : 'Ein Admin kann Bereiche wie Barteam oder Technik anlegen.'}
                        </EmptyState>
                    )}
                </Section>

                <div className="grid gap-6 lg:grid-cols-2">
                    <UpcomingCard event={event} items={upcoming} />
                    <EventPollsCard event={event} polls={polls} />
                </div>

                <MediaStrip event={event} media={media} />

                {event.template && (
                    <p className="text-muted-foreground text-xs">
                        Struktur übernommen von{' '}
                        <Link href={`/events/${event.template.id}`} className="underline underline-offset-2">
                            {event.template.title}
                        </Link>
                        .
                    </p>
                )}
            </div>
        </AppLayout>
    );
}
