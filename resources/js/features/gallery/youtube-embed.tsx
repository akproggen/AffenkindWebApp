import { Button } from '@/components/ui/button';
import { Play } from 'lucide-react';
import { useState } from 'react';

/** Datenschutz: erst nach Klick wird etwas von YouTube geladen. */
export function YouTubeEmbed({ id, title }: { id: string; title?: string | null }) {
    const [loaded, setLoaded] = useState(false);
    if (loaded) {
        return (
            <iframe
                className="aspect-video w-full rounded-lg"
                src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
                title={title || 'YouTube-Video'}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
            />
        );
    }
    return (
        <div className="bg-muted flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-lg p-4 text-center">
            <Play className="text-muted-foreground size-8" aria-hidden="true" />
            <p className="max-w-xs text-sm">YouTube-Video – Tippen zum Laden. Dabei werden Daten an YouTube übertragen.</p>
            <Button onClick={() => setLoaded(true)}>Video laden</Button>
        </div>
    );
}
