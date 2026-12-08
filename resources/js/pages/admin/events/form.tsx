import { AreaIcon, areaIcons } from '@/components/area-icon';
import { ConfirmButton } from '@/components/confirm-button';
import InputError from '@/components/input-error';
import { MarkdownEditor } from '@/components/markdown-editor';
import { PageHeader, Section } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { swatch } from '@/lib/colors';
import { formatEventDates } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { AreaSummary, EventSummary } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, LoaderCircle, Plus, Save, Trash2 } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

type EditEvent = EventSummary & { description: string | null };
type ManagedArea = AreaSummary & { threads_count: number; tasks_count: number };

interface Props {
    event: EditEvent | null;
    templates?: EventSummary[];
    defaultTemplateId?: number | null;
    defaultAreas?: string[];
    areas?: ManagedArea[];
    icons?: string[];
    colors?: string[];
}

type Structure = 'template' | 'default' | 'empty';

const selectClass =
    'border-input bg-background h-11 w-full rounded-md border px-3 text-base shadow-xs md:h-9 md:text-sm focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none';

function ColorPicker({ colors, value, onChange }: { colors: string[]; value: string; onChange: (c: string) => void }) {
    return (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Farbe">
            {colors.map((c) => (
                <button
                    key={c}
                    type="button"
                    aria-label={c}
                    aria-pressed={value === c}
                    onClick={() => onChange(c)}
                    className={cn('ring-offset-background size-8 rounded-full ring-offset-2', swatch(c).dot, value === c && 'ring-foreground ring-2')}
                />
            ))}
        </div>
    );
}

function IconPicker({ icons, color, value, onChange }: { icons: string[]; color: string; value: string; onChange: (i: string) => void }) {
    return (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Symbol">
            {icons.map((i) => (
                <button
                    key={i}
                    type="button"
                    aria-label={i}
                    aria-pressed={value === i}
                    onClick={() => onChange(i)}
                    className={cn('rounded-lg p-0.5', value === i && 'ring-foreground ring-2')}
                >
                    <AreaIcon area={{ icon: i, color }} />
                </button>
            ))}
        </div>
    );
}

function AreaRow({ area, index, total, icons, colors }: { area: ManagedArea; index: number; total: number; icons: string[]; colors: string[] }) {
    const [name, setName] = useState(area.name);
    const [icon, setIcon] = useState(area.icon);
    const [color, setColor] = useState(area.color);
    const [open, setOpen] = useState(false);
    const dirty = name !== area.name || icon !== area.icon || color !== area.color;
    const move = (direction: 'up' | 'down') => router.post(`/admin/areas/${area.id}/move`, { direction }, { preserveScroll: true });

    return (
        <li className="space-y-3 p-3">
            <div className="flex items-center gap-2">
                <AreaIcon area={{ icon, color }} />
                <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label="Name des Bereichs" className="h-11 md:h-9" />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Nach oben"
                    disabled={index === 0}
                    onClick={() => move('up')}
                    className="size-11 shrink-0 md:size-9"
                >
                    <ArrowUp />
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Nach unten"
                    disabled={index === total - 1}
                    onClick={() => move('down')}
                    className="size-11 shrink-0 md:size-9"
                >
                    <ArrowDown />
                </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setOpen(!open)} aria-expanded={open}>
                    Symbol und Farbe
                </Button>
                {dirty && (
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => router.put(`/admin/areas/${area.id}`, { name, icon, color }, { preserveScroll: true })}
                    >
                        <Save /> Speichern
                    </Button>
                )}
                <span className="text-muted-foreground text-xs">
                    {area.threads_count} Threads, {area.tasks_count} Aufgaben
                </span>
                <ConfirmButton
                    variant="ghost"
                    size="sm"
                    className="text-destructive ml-auto"
                    title={`Bereich „${area.name}“ löschen?`}
                    description="Das geht nur, wenn der Bereich keine Threads oder Abstimmungen enthält."
                    onConfirm={() => router.delete(`/admin/areas/${area.id}`, { preserveScroll: true })}
                >
                    <Trash2 /> Löschen
                </ConfirmButton>
            </div>
            {open && (
                <div className="space-y-3">
                    <IconPicker icons={icons} color={color} value={icon} onChange={setIcon} />
                    <ColorPicker colors={colors} value={color} onChange={setColor} />
                </div>
            )}
        </li>
    );
}

function AreasManager({ event, areas, icons, colors }: { event: EditEvent; areas: ManagedArea[]; icons: string[]; colors: string[] }) {
    const form = useForm({ name: '', icon: icons[0] ?? 'folder', color: colors[0] ?? 'slate' });
    const add: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(`/admin/events/${event.id}/areas`, { preserveScroll: true, onSuccess: () => form.reset('name') });
    };

    return (
        <Section title="Bereiche">
            <ul className="divide-y rounded-xl border">
                {areas.map((a, i) => (
                    <AreaRow key={`${a.id}-${a.name}-${a.icon}-${a.color}`} area={a} index={i} total={areas.length} icons={icons} colors={colors} />
                ))}
                {areas.length === 0 && <li className="text-muted-foreground p-4 text-sm">Noch keine Bereiche.</li>}
            </ul>
            <form onSubmit={add} className="bg-card space-y-3 rounded-xl border p-4">
                <h3 className="font-medium">Neuer Bereich</h3>
                <div className="grid gap-2">
                    <Label htmlFor="area-name">Name</Label>
                    <Input id="area-name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} maxLength={60} required />
                    <InputError message={form.errors.name} />
                </div>
                <IconPicker icons={icons} color={form.data.color} value={form.data.icon} onChange={(v) => form.setData('icon', v)} />
                <ColorPicker colors={colors} value={form.data.color} onChange={(v) => form.setData('color', v)} />
                <Button disabled={form.processing || !form.data.name.trim()}>
                    <Plus /> Bereich hinzufügen
                </Button>
            </form>
        </Section>
    );
}

function DangerZone({ event }: { event: EditEvent }) {
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState<string | null>(null);
    return (
        <Section title="Gefahrenzone">
            <div className="border-destructive/40 space-y-3 rounded-xl border p-4">
                <p className="text-sm">
                    Löscht die Veranstaltung samt Bereichen, Threads, Aufgaben, Abstimmungen und Medien. Das lässt sich nicht rückgängig machen. Tippe
                    zur Bestätigung den Titel ab: <strong>{event.title}</strong>
                </p>
                <Input value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-label="Titel zur Bestätigung" />
                <InputError message={error ?? undefined} />
                <Button
                    variant="destructive"
                    disabled={confirm !== event.title}
                    onClick={() =>
                        router.delete(`/admin/events/${event.id}`, {
                            data: { confirm },
                            onError: (e) => setError(e.confirm ?? 'Löschen nicht möglich.'),
                        })
                    }
                >
                    <Trash2 /> Veranstaltung löschen
                </Button>
            </div>
        </Section>
    );
}

export default function EventForm({
    event,
    templates = [],
    defaultTemplateId = null,
    defaultAreas = [],
    areas = [],
    icons = [],
    colors = [],
}: Props) {
    const [structure, setStructure] = useState<Structure>(templates.length > 0 && defaultTemplateId ? 'template' : 'default');
    const form = useForm({
        title: event?.title ?? '',
        type: event?.type ?? 'festival',
        starts_on: event?.starts_on?.slice(0, 10) ?? '',
        ends_on: event?.ends_on?.slice(0, 10) ?? '',
        location: event?.location ?? '',
        description: event?.description ?? '',
        template_event_id: defaultTemplateId ? String(defaultTemplateId) : '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (event) {
            form.transform(({ template_event_id: _t, ...d }) => ({ ...d, ends_on: d.ends_on || null }));
            form.put(`/admin/events/${event.id}`, { preserveScroll: true });
        } else {
            form.transform((d) => ({
                ...d,
                ends_on: d.ends_on || null,
                template_event_id: structure === 'template' && d.template_event_id ? d.template_event_id : null,
                with_default_areas: structure === 'default',
            }));
            form.post('/admin/events');
        }
    };

    const title = event ? 'Veranstaltung bearbeiten' : 'Veranstaltung anlegen';
    const structureOptions: { value: Structure; label: string; body: React.ReactNode }[] = [
        {
            value: 'template',
            label: 'Struktur übernehmen von …',
            body: (
                <div className="space-y-2">
                    <select
                        className={selectClass}
                        value={form.data.template_event_id}
                        onChange={(e) => form.setData('template_event_id', e.target.value)}
                        aria-label="Vorlage"
                        disabled={structure !== 'template'}
                    >
                        {templates.map((t) => (
                            <option key={t.id} value={t.id}>
                                {t.title} ({formatEventDates(t)})
                            </option>
                        ))}
                    </select>
                    <p className="text-muted-foreground text-sm">
                        Übernommen werden Bereiche samt Mitgliedern, Notizseiten sowie Aufgaben und Meilensteine mit Terminen relativ zum Starttag.
                        Threads und Abstimmungen bleiben im Archiv der alten Veranstaltung.
                    </p>
                </div>
            ),
        },
        {
            value: 'default',
            label: 'Mit Standard-Bereichen starten',
            body: <p className="text-muted-foreground text-sm">{defaultAreas.join(', ')}</p>,
        },
        { value: 'empty', label: 'Leer starten', body: <p className="text-muted-foreground text-sm">Bereiche legst du später selbst an.</p> },
    ];

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin' },
                { title, href: event ? `/admin/events/${event.id}/edit` : '/admin/events/create' },
            ]}
        >
            <Head title={title} />
            <div className="mx-auto max-w-3xl space-y-8">
                <PageHeader title={title} />
                <form onSubmit={submit} className="bg-card space-y-5 rounded-xl border p-5">
                    <div className="grid gap-2">
                        <Label htmlFor="title">Titel</Label>
                        <Input id="title" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required maxLength={120} />
                        <InputError message={form.errors.title} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="type">Art</Label>
                        <select
                            id="type"
                            className={selectClass}
                            value={form.data.type}
                            onChange={(e) => form.setData('type', e.target.value as 'party' | 'festival')}
                        >
                            <option value="festival">Festival</option>
                            <option value="party">Party</option>
                        </select>
                        <InputError message={form.errors.type} />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="starts_on">Beginn</Label>
                            <Input
                                id="starts_on"
                                type="date"
                                value={form.data.starts_on}
                                onChange={(e) => form.setData('starts_on', e.target.value)}
                                required
                            />
                            <InputError message={form.errors.starts_on} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="ends_on">Ende (optional)</Label>
                            <Input id="ends_on" type="date" value={form.data.ends_on} onChange={(e) => form.setData('ends_on', e.target.value)} />
                            <InputError message={form.errors.ends_on} />
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="location">Ort (optional)</Label>
                        <Input id="location" value={form.data.location} onChange={(e) => form.setData('location', e.target.value)} maxLength={160} />
                        <InputError message={form.errors.location} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="description">Beschreibung (optional)</Label>
                        <MarkdownEditor id="description" value={form.data.description} onChange={(v) => form.setData('description', v)} rows={6} />
                        <InputError message={form.errors.description} />
                    </div>

                    {!event && (
                        <fieldset className="space-y-3">
                            <legend className="text-sm font-medium">Struktur</legend>
                            {structureOptions
                                .filter((o) => o.value !== 'template' || templates.length > 0)
                                .map((o) => (
                                    <label
                                        key={o.value}
                                        className={cn(
                                            'flex cursor-pointer items-start gap-3 rounded-lg border p-3',
                                            structure === o.value && 'border-primary bg-accent/50',
                                        )}
                                    >
                                        <input
                                            type="radio"
                                            name="structure"
                                            className="mt-1.5"
                                            checked={structure === o.value}
                                            onChange={() => setStructure(o.value)}
                                        />
                                        <span className="block min-w-0 flex-1 space-y-1">
                                            <span className="block font-medium">{o.label}</span>
                                            {structure === o.value && o.body}
                                        </span>
                                    </label>
                                ))}
                            <InputError message={form.errors.template_event_id} />
                        </fieldset>
                    )}

                    <Button disabled={form.processing}>
                        {form.processing ? <LoaderCircle className="animate-spin" /> : <Save />}
                        {event ? 'Speichern' : 'Veranstaltung anlegen'}
                    </Button>
                </form>

                {event && <AreasManager event={event} areas={areas} icons={icons.filter((i) => i in areaIcons)} colors={colors} />}
                {event && <DangerZone event={event} />}
            </div>
        </AppLayout>
    );
}
