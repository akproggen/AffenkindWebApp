import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { formatBytes } from '@/lib/format';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { CircleAlert, CircleCheck, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

type Status = 'wartet' | 'läuft' | 'fertig' | 'fehler';
interface Job {
    id: number;
    file: File;
    progress: number;
    status: Status;
    error?: string;
}

function xsrfToken(): string {
    const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
    return m ? decodeURIComponent(m[1]) : '';
}

function uploadOne(url: string, file: File, album: string, onProgress: (p: number) => void): Promise<void> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', url);
        xhr.setRequestHeader('Accept', 'application/json');
        xhr.setRequestHeader('X-XSRF-TOKEN', xsrfToken());
        xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
        xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) return resolve();
            let message = 'Hochladen fehlgeschlagen.';
            if (xhr.status === 413) message = 'Die Datei ist für den Server zu groß.';
            else if (xhr.status === 419) message = 'Die Sitzung ist abgelaufen. Bitte Seite neu laden.';
            else {
                try {
                    const body = JSON.parse(xhr.responseText);
                    message = body.errors?.file?.[0] ?? body.message ?? message;
                } catch {
                    /* keep default */
                }
            }
            reject(new Error(message));
        };
        xhr.onerror = () => reject(new Error('Keine Verbindung. Bitte später erneut versuchen.'));
        const form = new FormData();
        form.append('file', file);
        if (album) form.append('album', album);
        xhr.send(form);
    });
}

/** Mehrere Dateien nacheinander hochladen (eine pro Anfrage), mit Fortschritt je Datei und insgesamt. */
export function UploadPanel({ eventId, albums, defaultAlbum }: { eventId: number; albums: string[]; defaultAlbum: string }) {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [album, setAlbum] = useState(defaultAlbum);
    const [busy, setBusy] = useState(false);
    const [dragging, setDragging] = useState(false);
    const input = useRef<HTMLInputElement>(null);
    const counter = useRef(0);

    const patch = (id: number, p: Partial<Job>) => setJobs((all) => all.map((j) => (j.id === id ? { ...j, ...p } : j)));

    const start = async (files: File[]) => {
        if (files.length === 0 || busy) return;
        const batch: Job[] = files.map((file) => ({ id: ++counter.current, file, progress: 0, status: 'wartet' }));
        setJobs(batch);
        setBusy(true);
        for (const job of batch) {
            patch(job.id, { status: 'läuft' });
            try {
                await uploadOne(`/events/${eventId}/media`, job.file, album.trim(), (progress) => patch(job.id, { progress }));
                patch(job.id, { status: 'fertig', progress: 100 });
            } catch (e) {
                patch(job.id, { status: 'fehler', error: (e as Error).message });
            }
        }
        setBusy(false);
        router.reload({ only: ['media'] });
    };

    const done = jobs.filter((j) => j.status === 'fertig' || j.status === 'fehler').length;

    return (
        <div className="bg-card space-y-4 rounded-xl border p-4">
            <div className="grid gap-2 sm:max-w-xs">
                <Label htmlFor="upload-album">Album (optional)</Label>
                <Input
                    id="upload-album"
                    list="album-suggestions"
                    value={album}
                    onChange={(e) => setAlbum(e.target.value)}
                    maxLength={60}
                    placeholder="z. B. Aufbau"
                />
                <datalist id="album-suggestions">
                    {albums.map((a) => (
                        <option key={a} value={a} />
                    ))}
                </datalist>
            </div>

            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    start(Array.from(e.dataTransfer.files));
                }}
                className={cn(
                    'flex flex-col items-center gap-3 rounded-xl border-2 border-dashed px-4 py-8 text-center transition',
                    dragging && 'border-primary bg-primary/5',
                )}
            >
                <Upload className="text-muted-foreground size-7" aria-hidden="true" />
                <p className="text-muted-foreground hidden text-sm sm:block">Fotos und Videos hierher ziehen oder</p>
                <input
                    ref={input}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm"
                    className="hidden"
                    onChange={(e) => {
                        start(Array.from(e.target.files ?? []));
                        e.target.value = '';
                    }}
                />
                <Button type="button" onClick={() => input.current?.click()} disabled={busy}>
                    Fotos &amp; Videos auswählen
                </Button>
                <p className="text-muted-foreground text-xs">JPEG, PNG, WebP, GIF, MP4, MOV, WebM. HEIC bitte als JPEG exportieren.</p>
            </div>

            {jobs.length > 0 && (
                <div className="space-y-3" aria-live="polite">
                    <div className="space-y-1">
                        <div className="text-sm font-medium">
                            {done} von {jobs.length} fertig
                        </div>
                        <Progress value={(done / jobs.length) * 100} aria-label="Gesamtfortschritt" />
                    </div>
                    <ul className="space-y-2">
                        {jobs.map((j) => (
                            <li key={j.id} className="space-y-1 text-sm">
                                <div className="flex items-center gap-2">
                                    {j.status === 'fertig' && <CircleCheck className="size-4 shrink-0 text-emerald-600" aria-label="Fertig" />}
                                    {j.status === 'fehler' && <CircleAlert className="text-destructive size-4 shrink-0" aria-label="Fehler" />}
                                    <span className="min-w-0 flex-1 truncate">{j.file.name}</span>
                                    <span className="text-muted-foreground shrink-0 text-xs">{formatBytes(j.file.size)}</span>
                                </div>
                                {j.status === 'läuft' && <Progress value={j.progress} className="h-1.5" aria-label={`Fortschritt ${j.file.name}`} />}
                                {j.status === 'fehler' && <p className="text-destructive text-xs">{j.error}</p>}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
