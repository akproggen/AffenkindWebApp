import { Section } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import type { EventSummary } from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { TaskRow } from './task-row';
import type { TaskItem } from './types';

/** Veranstaltungsübersicht: nächste Aufgaben und Meilensteine + Link zur Timeline. */
export function UpcomingCard({ event, items }: { event: EventSummary; items: TaskItem[] }) {
    return (
        <Section
            title="Als Nächstes"
            actions={
                <Button variant="ghost" size="sm" asChild>
                    <Link href={`/events/${event.id}/timeline`}>
                        Timeline <ArrowRight />
                    </Link>
                </Button>
            }
        >
            {items.length === 0 ? (
                <p className="text-muted-foreground bg-card rounded-xl border p-4 text-sm">Keine offenen Aufgaben oder Meilensteine.</p>
            ) : (
                <ul className="bg-card divide-y rounded-xl border">
                    {items.map((t) => (
                        <li key={t.id}>
                            <TaskRow task={t} />
                        </li>
                    ))}
                </ul>
            )}
        </Section>
    );
}
