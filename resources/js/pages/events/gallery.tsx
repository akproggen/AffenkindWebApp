import { EmptyState } from '@/components/empty-state';
import InputError from '@/components/input-error';
import { PageHeader, Section } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lightbox } from '@/features/gallery/lightbox';
import { MediaTile } from '@/features/gallery/media-tile';
import type { MediaItem } from '@/features/gallery/types';
import { UploadPanel } from '@/features/gallery/upload-panel';
import AppLayout from '@/layouts/app-layout';
import { formatEventDates } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { EventSummary } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Images, Link2, Upload } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

interface Props {
    event: EventSummary;
    media: MediaItem[];
    suggested_albums: string[];
    limits: { image_kb: number; video_kb: number };
}

export default function EventGallery({ event, media, suggested_albums }: Props) {
    const [album, setAlbum] = useState<string | null>(null);
    const [openId, setOpenId] = useState<number | null>(null);
    const [showUpload, setShowUpload] = useState(false);
    const [showYoutube, setShowYoutube] = useState(false);
    const youtube = useForm({ url: '', caption: '', album: '' });

    const albums = useMemo(() => [...new Set(media.map((m) => m.album).filter((a): a is string => !!a))].sort(), [media]);
    const suggestions = useMemo(() => [...new Set([...suggested_albums, ...albums])], [suggested_albums, albums]);
    const visible = useMemo(() => (album === null ? media : media.filter((m) => m.album === album)), [media, album]);
    const index = openId === null ? null : visible.findIndex((m) => m.id === openId);

    useEffect(() => {
        const id = Number(new URLSearchParams(window.location.search).get('open'));
        if (id) setOpenId(id);
    }, []);

    useEffect(() => {
        if (album !== null && !albums.includes(album)) setAlbum(null);
    }, [albums, album]);

    const base = `/events/${event.id}`;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Galerie', href: '/gallery' },
                { title: event.title, href: `${base}/gallery` },
            ]}
        >
            <Head title={`Galerie · ${event.title}`} />
            <div className="space-y-6">
                <PageHeader
                    title={`Galerie · ${event.title}`}
                    description={formatEventDates(event)}
                    actions={
                        <>
                            <Button onClick={() => setShowUpload((v) => !v)} aria-expanded={showUpload}>
                                <Upload /> Hochladen
                            </Button>
                            <Button variant="outline" onClick={() => setShowYoutube((v) => !v)} aria-expanded={showYoutube}>
                                <Link2 /> YouTube-Link hinzufügen
                            </Button>
                        </>
                    }
                />

                {showUpload && <UploadPanel eventId={event.id} albums={suggestions} defaultAlbum={album ?? ''} />}

                {showYoutube && (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            youtube.post(`${base}/media/youtube`, { preserveScroll: true, onSuccess: () => youtube.reset() });
                        }}
                        className="bg-card space-y-3 rounded-xl border p-4"
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="yt-url">YouTube-Link</Label>
                            <Input
                                id="yt-url"
                                type="url"
                                inputMode="url"
                                required
                                placeholder="https://youtu.be/…"
                                value={youtube.data.url}
                                onChange={(e) => youtube.setData('url', e.target.value)}
                            />
                            <InputError message={youtube.errors.url} />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="yt-caption">Beschriftung (optional)</Label>
                                <Input
                                    id="yt-caption"
                                    maxLength={255}
                                    value={youtube.data.caption}
                                    onChange={(e) => youtube.setData('caption', e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="yt-album">Album (optional)</Label>
                                <Input
                                    id="yt-album"
                                    list="yt-albums"
                                    maxLength={60}
                                    value={youtube.data.album}
                                    onChange={(e) => youtube.setData('album', e.target.value)}
                                />
                                <datalist id="yt-albums">
                                    {suggestions.map((a) => (
                                        <option key={a} value={a} />
                                    ))}
                                </datalist>
                            </div>
                        </div>
                        <Button type="submit" disabled={youtube.processing}>
                            Hinzufügen
                        </Button>
                    </form>
                )}

                {albums.length > 0 && (
                    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Alben">
                        {[null, ...albums].map((a) => (
                            <button
                                key={a ?? '__all'}
                                type="button"
                                aria-pressed={album === a}
                                onClick={() => setAlbum(a)}
                                className={cn(
                                    'min-h-11 shrink-0 rounded-full border px-4 text-sm transition sm:min-h-9',
                                    album === a ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted',
                                )}
                            >
                                {a ?? 'Alle'}
                            </button>
                        ))}
                    </div>
                )}

                <Section>
                    {visible.length > 0 ? (
                        <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2 md:grid-cols-5 lg:grid-cols-6">
                            {visible.map((m) => (
                                <li key={m.id}>
                                    <MediaTile item={m} onOpen={() => setOpenId(m.id)} />
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <EmptyState icon={Images} title="Noch keine Fotos oder Videos">
                            Lade die ersten Bilder hoch oder füge einen YouTube-Link hinzu.
                        </EmptyState>
                    )}
                </Section>
            </div>

            <Lightbox
                items={visible}
                index={index !== null && index >= 0 ? index : null}
                onIndex={(i) => setOpenId(visible[i]?.id ?? null)}
                onClose={() => setOpenId(null)}
            />
        </AppLayout>
    );
}
