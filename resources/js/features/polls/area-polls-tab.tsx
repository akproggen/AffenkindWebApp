import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import type { AreaSummary } from '@/types';
import { Link } from '@inertiajs/react';
import { Plus, Vote } from 'lucide-react';
import { PollCard } from './poll-card';
import type { PollSummary } from './types';

/** Abstimmungen eines Bereichs (Tab "Abstimmungen" auf der Bereichsseite). */
export function AreaPollsTab({ area, polls }: { area: AreaSummary; polls: PollSummary[] }) {
    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <Button asChild>
                    <Link href={`/areas/${area.id}/polls/create`}>
                        <Plus /> Neue Abstimmung
                    </Link>
                </Button>
            </div>
            {polls.length === 0 ? (
                <EmptyState icon={Vote} title="Noch keine Abstimmungen">
                    Fragt die Gruppe: Ja/Nein, Auswahl oder eine Terminumfrage.
                </EmptyState>
            ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                    {polls.map((p) => (
                        <PollCard key={p.id} poll={p} showArea={false} />
                    ))}
                </div>
            )}
        </div>
    );
}
