import { AreaIcon } from '@/components/area-icon';
import InputError from '@/components/input-error';
import { MarkdownEditor } from '@/components/markdown-editor';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { PollType } from '@/features/polls/types';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import type { AreaSummary, EventSummary, Person } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { CalendarDays, CheckSquare, CircleDot, LoaderCircle, Plus, ThumbsUp, X } from 'lucide-react';

const TYPES: { key: PollType; label: string; hint: string; icon: typeof ThumbsUp }[] = [
    { key: 'yes_no', label: 'Ja / Nein', hint: 'Mit Enthaltung', icon: ThumbsUp },
    { key: 'single', label: 'Auswahl', hint: 'Eine Antwort', icon: CircleDot },
    { key: 'multiple', label: 'Mehrfachauswahl', hint: 'Mehrere Antworten', icon: CheckSquare },
    { key: 'date', label: 'Terminumfrage', hint: 'Ja, vielleicht, nein', icon: CalendarDays },
];

export default function PollCreate({
    event,
    area,
    thread,
    people,
}: {
    event: EventSummary;
    area: AreaSummary;
    thread: { id: number; title: string } | null;
    people: Person[];
}) {
    const { data, setData, post, transform, processing, errors } = useForm<{
        type: PollType;
        title: string;
        description: string;
        options: string[];
        closes_at: string;
        thread_id: number | null;
    }>({ type: 'yes_no', title: '', description: '', options: ['', ''], closes_at: '', thread_id: thread?.id ?? null });

    const custom = data.type !== 'yes_no';
    const setOption = (i: number, v: string) =>
        setData(
            'options',
            data.options.map((o, idx) => (idx === i ? v : o)),
        );
    const optionError = errors.options ?? Object.entries(errors).find(([k]) => k.startsWith('options.'))?.[1];

    return (
        <AppLayout
            breadcrumbs={[
                { title: event.title, href: `/events/${event.id}` },
                { title: area.name, href: `/areas/${area.id}` },
                { title: 'Neue Abstimmung', href: `/areas/${area.id}/polls/create` },
            ]}
        >
            <Head title="Neue Abstimmung" />
            <div className="mx-auto max-w-3xl space-y-6">
                <PageHeader
                    eyebrow={
                        <span className="inline-flex items-center gap-2">
                            <AreaIcon area={area} size="sm" /> {area.name}
                            {thread && <span>· Thread: {thread.title}</span>}
                        </span>
                    }
                    title="Neue Abstimmung"
                    description="Alle Stimmen sind offen sichtbar. Das Ergebnis sieht man nach der eigenen Stimme."
                />
                <form
                    className="space-y-6"
                    onSubmit={(e) => {
                        e.preventDefault();
                        transform((d) => ({
                            ...d,
                            closes_at: d.closes_at || null,
                            options: d.type === 'yes_no' ? [] : d.options.filter((o) => o.trim() !== ''),
                        }));
                        post(`/areas/${area.id}/polls`);
                    }}
                >
                    <fieldset className="space-y-2">
                        <legend className="mb-2 text-sm font-medium">Art der Abstimmung</legend>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {TYPES.map((t) => (
                                <label
                                    key={t.key}
                                    className={cn(
                                        'has-[:focus-visible]:ring-ring flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border p-3 text-center transition has-[:focus-visible]:ring-2',
                                        data.type === t.key ? 'border-primary bg-primary/5' : 'hover:bg-accent',
                                    )}
                                >
                                    <input
                                        type="radio"
                                        name="type"
                                        className="sr-only"
                                        checked={data.type === t.key}
                                        onChange={() => setData('type', t.key)}
                                    />
                                    <t.icon className="size-6" aria-hidden="true" />
                                    <span className="text-sm font-semibold">{t.label}</span>
                                    <span className="text-muted-foreground text-xs">{t.hint}</span>
                                </label>
                            ))}
                        </div>
                        <InputError message={errors.type} />
                    </fieldset>

                    <div className="grid gap-2">
                        <Label htmlFor="title">Frage</Label>
                        <Input
                            id="title"
                            required
                            maxLength={160}
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder={data.type === 'date' ? 'z. B. Wann treffen wir uns zum Aufbau?' : 'z. B. Nehmen wir Müller als Lieferanten?'}
                        />
                        <InputError message={errors.title} />
                    </div>

                    {custom && (
                        <fieldset className="space-y-2">
                            <legend className="mb-1 text-sm font-medium">{data.type === 'date' ? 'Terminvorschläge' : 'Optionen'}</legend>
                            {data.options.map((o, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <Input
                                        type={data.type === 'date' ? 'datetime-local' : 'text'}
                                        aria-label={`Option ${i + 1}`}
                                        maxLength={120}
                                        value={o}
                                        onChange={(e) => setOption(i, e.target.value)}
                                        placeholder={`Option ${i + 1}`}
                                        className="min-h-11"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-11 shrink-0"
                                        aria-label={`Option ${i + 1} entfernen`}
                                        disabled={data.options.length <= 2}
                                        onClick={() =>
                                            setData(
                                                'options',
                                                data.options.filter((_, idx) => idx !== i),
                                            )
                                        }
                                    >
                                        <X />
                                    </Button>
                                </div>
                            ))}
                            <InputError message={optionError} />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="min-h-11 sm:min-h-8"
                                disabled={data.options.length >= 20}
                                onClick={() => setData('options', [...data.options, ''])}
                            >
                                <Plus /> {data.type === 'date' ? 'Termin hinzufügen' : 'Option hinzufügen'}
                            </Button>
                        </fieldset>
                    )}
                    {!custom && <p className="text-muted-foreground text-sm">Antworten: Ja, Nein, Enthaltung.</p>}

                    <div className="grid gap-2">
                        <Label htmlFor="description">Beschreibung (optional)</Label>
                        <MarkdownEditor
                            id="description"
                            value={data.description}
                            onChange={(v) => setData('description', v)}
                            people={people}
                            rows={4}
                        />
                        <InputError message={errors.description} />
                    </div>

                    <div className="grid max-w-xs gap-2">
                        <Label htmlFor="closes_at">Frist (optional)</Label>
                        <Input
                            id="closes_at"
                            type="datetime-local"
                            className="min-h-11"
                            value={data.closes_at}
                            onChange={(e) => setData('closes_at', e.target.value)}
                        />
                        <p className="text-muted-foreground text-xs">Ohne Frist beendest du die Abstimmung selbst.</p>
                        <InputError message={errors.closes_at} />
                    </div>

                    <div className="flex gap-2">
                        <Button type="submit" disabled={processing} className="min-h-11">
                            {processing && <LoaderCircle className="animate-spin" />}
                            Abstimmung starten
                        </Button>
                        <Button variant="ghost" asChild className="min-h-11">
                            <Link href={thread ? `/threads/${thread.id}` : `/areas/${area.id}?tab=polls`}>Abbrechen</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
