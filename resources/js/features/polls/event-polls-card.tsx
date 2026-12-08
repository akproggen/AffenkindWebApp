import { AreaIcon } from '@/components/area-icon';
import { Section } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import type { EventSummary } from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { deadlineLabel } from './poll-card';
import type { PollSummary } from './types';

/** Veranstaltungsübersicht: laufende Abstimmungen. */
export function EventPollsCard({ event, polls }: { event: EventSummary; polls: PollSummary[] }) {
    return (
        <Section
            title="Laufende Abstimmungen"
            actions={
                <Button variant="ghost" size="sm" asChild>
                    <Link href={`/events/${event.id}/polls`}>
                        Alle <ArrowRight />
                    </Link>
                </Button>
            }
        >
            {polls.length === 0 ? (
                <p className="text-muted-foreground bg-card rounded-xl border p-4 text-sm">Gerade läuft keine Abstimmung.</p>
            ) : (
                <ul className="bg-card divide-y rounded-xl border">
                    {polls.map((p) => (
                        <li key={p.id}>
                            <Link
                                href={`/polls/${p.id}`}
                                className="hover:bg-accent flex min-h-14 items-center gap-3 px-4 py-3 first:rounded-t-xl last:rounded-b-xl"
                            >
                                <AreaIcon area={p.area} />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate font-medium">{p.title}</span>
                                    <span className="text-muted-foreground block text-xs">
                                        {p.voters_count} von {p.eligible_count} · {deadlineLabel(p)}
                                    </span>
                                </span>
                                {!p.has_voted && (
                                    <span className="bg-primary text-primary-foreground rounded-full px-2 text-[11px] leading-5 font-semibold">
                                        offen für dich
                                    </span>
                                )}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </Section>
    );
}
