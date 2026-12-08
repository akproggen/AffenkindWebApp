import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { EventTypeBadge } from '@/components/status-badge';
import AppLayout from '@/layouts/app-layout';
import { formatEventDates } from '@/lib/format';
import type { EventSummary } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Images } from 'lucide-react';

interface GalleryEvent extends EventSummary {
    media_count: number;
    cover: string | null;
}

export default function GalleryIndex({ years }: { years: { year: number; events: GalleryEvent[] }[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Galerie', href: '/gallery' }]}>
            <Head title="Galerie" />
            <div className="space-y-8">
                <PageHeader title="Galerie" description="Fotos und Videos aus allen Jahren." />
                {years.length === 0 && <EmptyState icon={Images} title="Noch keine Veranstaltungen" />}
                {years.map((y) => (
                    <section key={y.year} className="space-y-3">
                        <h2 className="text-lg font-semibold">{y.year}</h2>
                        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {y.events.map((e) => (
                                <li key={e.id}>
                                    <Link
                                        href={`/events/${e.id}/gallery`}
                                        className="bg-card hover:border-primary/50 flex items-center gap-3 rounded-xl border p-3 transition hover:shadow-sm"
                                        prefetch
                                    >
                                        <span className="bg-muted flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg">
                                            {e.cover ? (
                                                <img src={e.cover} alt="" loading="lazy" className="size-full object-cover" />
                                            ) : (
                                                <Images className="text-muted-foreground/60 size-6" aria-hidden="true" />
                                            )}
                                        </span>
                                        <span className="min-w-0 space-y-1">
                                            <span className="block truncate font-semibold">{e.title}</span>
                                            <span className="text-muted-foreground block text-xs">{formatEventDates(e)}</span>
                                            <span className="flex items-center gap-2 text-xs">
                                                <EventTypeBadge type={e.type} />
                                                {e.media_count === 1 ? '1 Eintrag' : `${e.media_count} Einträge`}
                                            </span>
                                        </span>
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
