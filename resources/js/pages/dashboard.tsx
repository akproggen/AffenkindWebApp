import { AreaIcon } from '@/components/area-icon';
import { EmptyState } from '@/components/empty-state';
import { InstallHint } from '@/components/install-hint';
import { Markdown } from '@/components/markdown';
import { Section } from '@/components/page-header';
import { PersonChip } from '@/components/person-avatar';
import { EventStatusBadge, EventTypeBadge } from '@/components/status-badge';
import { ThreadList } from '@/components/thread-list';
import { Button } from '@/components/ui/button';
import { OpenPollsCard } from '@/features/polls/open-polls-card';
import type { PollSummary } from '@/features/polls/types';
import { MyTasksCard } from '@/features/tasks/my-tasks-card';
import type { TaskItem } from '@/features/tasks/types';
import AppLayout from '@/layouts/app-layout';
import { countdownLabel, formatEventDates, timeAgo } from '@/lib/format';
import type { AreaSummary, EventSummary, Person, SharedData, ThreadListItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, CalendarPlus, CheckCircle2, MapPin, MessagesSquare } from 'lucide-react';

interface Decision {
    id: number;
    title: string;
    decision: string;
    decided_at: string;
    decider: Person | null;
    area: AreaSummary;
    event: EventSummary;
}

interface Props {
    event: (EventSummary & { days_until: number; description: string | null }) | null;
    myAreas: AreaSummary[];
    myTasks: TaskItem[];
    openPolls: PollSummary[];
    recentThreads: ThreadListItem[];
    decisions: Decision[];
}

function greeting(): string {
    const h = new Date().getHours();
    if (h < 5) return 'Noch wach';
    if (h < 11) return 'Moin';
    if (h < 17) return 'Hallo';
    return 'Guten Abend';
}

export default function Dashboard({ event, myAreas, myTasks, openPolls, recentThreads, decisions }: Props) {
    const { auth } = usePage<SharedData>().props;

    return (
        <AppLayout>
            <Head title="Start" />
            <div className="space-y-8">
                <InstallHint />
                <p className="text-muted-foreground">
                    {greeting()}, <span className="text-foreground font-medium">{auth.user.name}</span>.
                </p>

                {event ? (
                    <Link
                        href={`/events/${event.id}`}
                        className="group bg-primary text-primary-foreground relative block overflow-hidden rounded-2xl p-6 shadow-sm md:p-8"
                    >
                        <div className="pointer-events-none absolute -top-16 -right-10 size-64 rounded-full bg-white/10" aria-hidden="true" />
                        <div className="pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-full bg-white/5" aria-hidden="true" />
                        <div className="relative flex flex-wrap items-end justify-between gap-6">
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2 text-sm opacity-90">
                                    <span className="font-display font-semibold tracking-wider uppercase">
                                        {event.type === 'festival' ? 'Festival' : 'Party'}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{formatEventDates(event)}</span>
                                    {event.location && (
                                        <span className="inline-flex items-center gap-1">
                                            <MapPin className="size-3.5" aria-hidden="true" />
                                            {event.location}
                                        </span>
                                    )}
                                </div>
                                <h1 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">{event.title}</h1>
                            </div>
                            <div className="text-right">
                                {event.days_until > 0 ? (
                                    <>
                                        <div className="font-display text-5xl leading-none font-bold tabular-nums md:text-6xl">
                                            {event.days_until}
                                        </div>
                                        <div className="text-sm opacity-90">{event.days_until === 1 ? 'Tag noch' : 'Tage noch'}</div>
                                    </>
                                ) : (
                                    <div className="font-display text-2xl font-bold">{countdownLabel(event.days_until)}</div>
                                )}
                            </div>
                        </div>
                        <span className="relative mt-5 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 group-hover:underline">
                            Zur Planung <ArrowRight className="size-4" aria-hidden="true" />
                        </span>
                    </Link>
                ) : (
                    <EmptyState icon={CalendarPlus} title="Noch keine Veranstaltung angelegt">
                        Im Admin-Modus kannst du die erste Party oder das erste Festival anlegen.
                        <div className="mt-3">
                            <Button asChild size="sm">
                                <Link href="/admin/events/create">Veranstaltung anlegen</Link>
                            </Button>
                        </div>
                    </EmptyState>
                )}

                {myAreas.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        <span className="text-muted-foreground self-center text-sm">Deine Bereiche:</span>
                        {myAreas.map((a) => (
                            <Link
                                key={a.id}
                                href={`/areas/${a.id}`}
                                className="bg-card hover:bg-accent inline-flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm font-medium"
                            >
                                <AreaIcon area={a} size="sm" className="rounded-full" />
                                {a.name}
                            </Link>
                        ))}
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-2">
                    <OpenPollsCard polls={openPolls} />
                    <MyTasksCard tasks={myTasks} />
                </div>

                <div className="grid gap-8 lg:grid-cols-5">
                    <Section title="Zuletzt diskutiert" className="lg:col-span-3">
                        {recentThreads.length > 0 ? (
                            <ThreadList threads={recentThreads} showArea />
                        ) : (
                            <EmptyState icon={MessagesSquare} title="Noch keine Diskussionen">
                                Starte einen Thread in einem Bereich deiner Veranstaltung.
                            </EmptyState>
                        )}
                    </Section>

                    <Section title="Letzte Beschlüsse" className="lg:col-span-2">
                        {decisions.length > 0 ? (
                            <ul className="space-y-3">
                                {decisions.map((d) => (
                                    <li key={d.id}>
                                        <Link href={`/threads/${d.id}`} className="bg-card hover:bg-accent/60 block rounded-xl border p-4 transition">
                                            <div className="text-muted-foreground flex items-center gap-2 text-xs">
                                                <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                                                {d.area.name} · {timeAgo(d.decided_at)}
                                            </div>
                                            <div className="mt-1 font-medium">{d.title}</div>
                                            <Markdown className="text-muted-foreground mt-1 line-clamp-3 text-sm">{d.decision}</Markdown>
                                            {d.decider && (
                                                <div className="text-muted-foreground mt-2 text-xs">
                                                    festgehalten von <PersonChip person={d.decider} />
                                                </div>
                                            )}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-muted-foreground text-sm">Noch nichts entschieden.</p>
                        )}
                    </Section>
                </div>

                {event && (
                    <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                        <EventTypeBadge type={event.type} />
                        <EventStatusBadge status={event.status} />
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
