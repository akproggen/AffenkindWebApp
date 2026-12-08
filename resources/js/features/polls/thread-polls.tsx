import { Button } from '@/components/ui/button';
import type { AreaSummary } from '@/types';
import { Link } from '@inertiajs/react';
import { Vote } from 'lucide-react';
import { PollCard } from './poll-card';
import type { PollSummary } from './types';

/** Abstimmungen innerhalb eines Threads inkl. "Abstimmung starten". */
export function ThreadPolls({ threadId, area, polls }: { threadId: number; area: AreaSummary; polls: PollSummary[] }) {
    return (
        <section className="space-y-3" aria-label="Abstimmungen in diesem Thread">
            {polls.map((p) => (
                <PollCard key={p.id} poll={p} showArea={false} />
            ))}
            <Button variant="outline" size="sm" asChild className="min-h-11 sm:min-h-8">
                <Link href={`/areas/${area.id}/polls/create?thread=${threadId}`}>
                    <Vote /> Abstimmung starten
                </Link>
            </Button>
        </section>
    );
}
