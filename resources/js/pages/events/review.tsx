import { PageHeader, Section } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { MetricsForm } from '@/features/review/metrics-form';
import { RetroBoard } from '@/features/review/retro-board';
import type { MetricDef, MetricValues, RetroEntry, RetroKind } from '@/features/review/types';
import AppLayout from '@/layouts/app-layout';
import { formatEventDates } from '@/lib/format';
import type { AreaSummary, EventSummary } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ChartLine, Info } from 'lucide-react';

interface Props {
    event: EventSummary;
    metrics: MetricDef[];
    values: MetricValues;
    areas: AreaSummary[];
    retro: RetroEntry[];
    kinds: Record<RetroKind, string>;
}

export default function EventReview({ event, metrics, values, areas, retro, kinds }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Veranstaltungen', href: '/events' },
                { title: event.title, href: `/events/${event.id}` },
                { title: 'Auswertung', href: `/events/${event.id}/review` },
            ]}
        >
            <Head title={`Auswertung · ${event.title}`} />
            <div className="space-y-8">
                <PageHeader
                    title={`Auswertung · ${event.title}`}
                    description={formatEventDates(event)}
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/stats">
                                <ChartLine /> Jahresvergleich
                            </Link>
                        </Button>
                    }
                />

                <Section title="Kennzahlen">
                    <MetricsForm key={JSON.stringify(values)} eventId={event.id} metrics={metrics} values={values} />
                </Section>

                <Section title="Rückblick">
                    <p className="text-muted-foreground flex items-start gap-2 text-sm">
                        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        Punkte unter „Nächstes Mal anders“ erscheinen im Folgejahr im passenden Bereich als Hinweis.
                    </p>
                    <RetroBoard eventId={event.id} items={retro} areas={areas} kinds={kinds} />
                </Section>
            </div>
        </AppLayout>
    );
}
