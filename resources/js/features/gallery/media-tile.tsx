import { cn } from '@/lib/utils';
import { Play } from 'lucide-react';
import type { MediaItem } from './types';

/** Vorschau-Inhalt; Videos und YouTube als neutrale Kachel mit Play-Symbol. */
export function MediaThumb({ item }: { item: MediaItem }) {
    return item.type === 'image' && item.urls.thumb ? (
        <img
            src={item.urls.thumb}
            alt={item.caption ?? ''}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition hover:scale-105"
        />
    ) : (
        <span className="from-muted to-muted/60 text-muted-foreground flex size-full flex-col items-center justify-center gap-1 bg-gradient-to-br">
            <span className="bg-background/80 flex size-10 items-center justify-center rounded-full shadow-sm">
                <Play className="size-5 fill-current" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-medium">{item.type === 'youtube' ? 'YouTube' : 'Video'}</span>
        </span>
    );
}

/** Quadratische, anklickbare Vorschau. */
export function MediaTile({ item, onOpen, className }: { item: MediaItem; onOpen: () => void; className?: string }) {
    const label = item.caption || (item.type === 'image' ? 'Foto öffnen' : item.type === 'video' ? 'Video abspielen' : 'YouTube-Video öffnen');
    return (
        <button
            type="button"
            onClick={onOpen}
            aria-label={label}
            className={cn(
                'bg-muted focus-visible:ring-ring relative block aspect-square min-h-11 w-full overflow-hidden rounded-lg focus-visible:ring-2 focus-visible:outline-none',
                className,
            )}
        >
            <MediaThumb item={item} />
        </button>
    );
}
