import { EmptyState } from '@/components/empty-state';
import { Section } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import type { EventSummary } from '@/types';
import { Link } from '@inertiajs/react';
import { Images, Upload } from 'lucide-react';
import { MediaThumb } from './media-tile';
import type { MediaItem } from './types';

/** Veranstaltungsübersicht: die neuesten Fotos/Videos + Link zur Galerie. */
export function MediaStrip({ event, media }: { event: EventSummary; media: MediaItem[] }) {
    const href = `/events/${event.id}/gallery`;
    return (
        <Section
            title="Galerie"
            actions={
                media.length > 0 && (
                    <Button variant="ghost" size="sm" asChild>
                        <Link href={href} prefetch>
                            Zur Galerie
                        </Link>
                    </Button>
                )
            }
        >
            {media.length > 0 ? (
                <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
                    {media.slice(0, 8).map((m) => (
                        <li key={m.id}>
                            <Link
                                href={`${href}?open=${m.id}`}
                                aria-label={m.caption || 'Im Album öffnen'}
                                className="bg-muted focus-visible:ring-ring block aspect-square overflow-hidden rounded-lg focus-visible:ring-2 focus-visible:outline-none"
                            >
                                <MediaThumb item={m} />
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState icon={Images} title="Noch keine Fotos">
                    <Button variant="outline" size="sm" asChild className="mt-2">
                        <Link href={href}>
                            <Upload /> Fotos hochladen
                        </Link>
                    </Button>
                </EmptyState>
            )}
        </Section>
    );
}
