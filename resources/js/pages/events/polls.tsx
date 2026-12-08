import { EmptyState } from '@/components/empty-state';
import { PageHeader, Section } from '@/components/page-header';
import { PollCard } from '@/features/polls/poll-card';
import type { PollSummary } from '@/features/polls/types';
import AppLayout from '@/layouts/app-layout';
import type { AreaSummary, EventSummary } from '@/types';
import { Head } from '@inertiajs/react';
import { Vote } from 'lucide-react';

export default function EventPolls({ event, polls }: { event: EventSummary; polls: PollSummary[]; areas: AreaSummary[] }) {
    const open = polls.filter((p) => p.is_open);
    const closed = polls.filter((p) => !p.is_open);

    return (
        <AppLayout
            breadcrumbs={[
                { title: event.title, href: `/events/${event.id}` },
                { title: 'Abstimmungen', href: `/events/${event.id}/polls` },
            ]}
        >
            <Head title={`Abstimmungen · ${event.title}`} />
            <div className="space-y-8">
                <PageHeader title="Abstimmungen" description="Neue Abstimmungen startest du im jeweiligen Bereich oder direkt in einem Thread." />
                {polls.length === 0 && <EmptyState icon={Vote} title="Noch keine Abstimmungen" />}
                {open.length > 0 && (
                    <Section title={`Offen (${open.length})`}>
                        <div className="grid gap-4 lg:grid-cols-2">
                            {open.map((p) => (
                                <PollCard key={p.id} poll={p} />
                            ))}
                        </div>
                    </Section>
                )}
                {closed.length > 0 && (
                    <Section title={`Beendet (${closed.length})`}>
                        <div className="grid gap-4 lg:grid-cols-2">
                            {closed.map((p) => (
                                <PollCard key={p.id} poll={p} />
                            ))}
                        </div>
                    </Section>
                )}
            </div>
        </AppLayout>
    );
}
