import { ConfirmButton } from '@/components/confirm-button';
import { PersonChip } from '@/components/person-avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatDateTime } from '@/lib/format';
import { router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Download, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { MediaItem } from './types';
import { YouTubeEmbed } from './youtube-embed';

export function Lightbox({
    items,
    index,
    onIndex,
    onClose,
}: {
    items: MediaItem[];
    index: number | null;
    onIndex: (i: number) => void;
    onClose: () => void;
}) {
    const item = index !== null ? items[index] : undefined;
    const touchStart = useRef<number | null>(null);
    const [editing, setEditing] = useState(false);
    const [caption, setCaption] = useState('');
    const [album, setAlbum] = useState('');

    const go = (delta: number) => {
        if (index === null || items.length < 2) return;
        onIndex((index + delta + items.length) % items.length);
    };

    useEffect(() => {
        setEditing(false);
    }, [item?.id]);

    useEffect(() => {
        if (!item || editing) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft') go(-1);
            if (e.key === 'ArrowRight') go(1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    });

    const save = () => {
        if (!item) return;
        router.put(`/media/${item.id}`, { caption, album }, { preserveScroll: true, onSuccess: () => setEditing(false) });
    };

    const remove = () => {
        if (!item) return;
        const next = items.length > 1 ? Math.min(index ?? 0, items.length - 2) : null;
        router.delete(`/media/${item.id}`, {
            preserveScroll: true,
            onSuccess: () => (next === null ? onClose() : onIndex(next)),
        });
    };

    return (
        <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-black p-0 text-white sm:rounded-none [&>button]:top-3 [&>button]:right-3 [&>button]:z-10 [&>button]:flex [&>button]:size-11 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-full [&>button]:bg-black/50">
                <DialogTitle className="sr-only">{item?.caption || 'Medium'}</DialogTitle>
                <DialogDescription className="sr-only">Mit den Pfeiltasten oder durch Wischen zum nächsten Bild.</DialogDescription>
                {item && (
                    <>
                        <div className="flex items-center gap-2 px-4 py-3 pr-16 text-sm">
                            <PersonChip person={item.uploader} />
                            <span className="text-white/60">{formatDateTime(item.taken_at ?? item.created_at)}</span>
                            <span className="ml-auto text-xs text-white/60">
                                {(index ?? 0) + 1} / {items.length}
                            </span>
                        </div>

                        <div
                            className="relative flex min-h-0 flex-1 items-center justify-center"
                            onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
                            onTouchEnd={(e) => {
                                if (touchStart.current === null) return;
                                const dx = e.changedTouches[0].clientX - touchStart.current;
                                touchStart.current = null;
                                if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
                            }}
                        >
                            {item.type === 'image' && item.urls.display && (
                                <img
                                    key={item.id}
                                    src={item.urls.display}
                                    alt={item.caption ?? ''}
                                    className="max-h-full max-w-full object-contain"
                                />
                            )}
                            {item.type === 'video' && item.urls.original && (
                                <video
                                    key={item.id}
                                    controls
                                    playsInline
                                    preload="metadata"
                                    className="max-h-full max-w-full"
                                    src={item.urls.original}
                                />
                            )}
                            {item.type === 'youtube' && item.youtube_id && (
                                <div className="text-foreground w-full max-w-3xl px-2">
                                    <YouTubeEmbed key={item.id} id={item.youtube_id} title={item.caption} />
                                </div>
                            )}
                            {items.length > 1 && (
                                <>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Vorheriges"
                                        onClick={() => go(-1)}
                                        className="absolute top-1/2 left-1 size-11 -translate-y-1/2 rounded-full bg-black/40 text-white hover:bg-black/60 hover:text-white"
                                    >
                                        <ChevronLeft className="size-6" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Nächstes"
                                        onClick={() => go(1)}
                                        className="absolute top-1/2 right-1 size-11 -translate-y-1/2 rounded-full bg-black/40 text-white hover:bg-black/60 hover:text-white"
                                    >
                                        <ChevronRight className="size-6" />
                                    </Button>
                                </>
                            )}
                        </div>

                        <div className="space-y-2 px-4 py-3">
                            {editing ? (
                                <div className="text-foreground flex flex-wrap gap-2">
                                    <Input
                                        value={caption}
                                        onChange={(e) => setCaption(e.target.value)}
                                        placeholder="Beschriftung"
                                        aria-label="Beschriftung"
                                        maxLength={255}
                                        className="min-w-48 flex-1"
                                    />
                                    <Input
                                        value={album}
                                        onChange={(e) => setAlbum(e.target.value)}
                                        placeholder="Album"
                                        aria-label="Album"
                                        maxLength={60}
                                        className="w-40"
                                    />
                                    <Button onClick={save}>Speichern</Button>
                                    <Button variant="secondary" onClick={() => setEditing(false)}>
                                        Abbrechen
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    {(item.caption || item.album) && (
                                        <p className="text-sm">
                                            {item.caption}
                                            {item.album && <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-xs">{item.album}</span>}
                                        </p>
                                    )}
                                    <div className="flex flex-wrap gap-2">
                                        {item.urls.original && item.type !== 'youtube' && (
                                            <Button variant="secondary" size="sm" asChild className="min-h-11 sm:min-h-8">
                                                <a href={`${item.urls.original}?download=1`}>
                                                    <Download /> Original laden
                                                </a>
                                            </Button>
                                        )}
                                        {item.can_delete && (
                                            <>
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    className="min-h-11 sm:min-h-8"
                                                    onClick={() => {
                                                        setCaption(item.caption ?? '');
                                                        setAlbum(item.album ?? '');
                                                        setEditing(true);
                                                    }}
                                                >
                                                    <Pencil /> Bearbeiten
                                                </Button>
                                                <ConfirmButton
                                                    variant="secondary"
                                                    size="sm"
                                                    className="min-h-11 sm:min-h-8"
                                                    title="Wirklich löschen?"
                                                    description="Das Foto bzw. Video wird für alle entfernt."
                                                    onConfirm={remove}
                                                >
                                                    <Trash2 /> Löschen
                                                </ConfirmButton>
                                            </>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
