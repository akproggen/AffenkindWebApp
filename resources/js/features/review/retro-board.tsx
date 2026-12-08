import { ConfirmButton } from '@/components/confirm-button';
import { PersonChip } from '@/components/person-avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { AreaSummary } from '@/types';
import { router, useForm } from '@inertiajs/react';
import { ListChecks, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { RetroEntry, RetroKind } from './types';

const tone: Record<RetroKind, string> = {
    good: 'border-emerald-500/40 bg-emerald-500/5',
    bad: 'border-rose-500/40 bg-rose-500/5',
    change: 'border-amber-500/40 bg-amber-500/5',
};

type Filter = 'all' | 'none' | number;

function AddForm({ eventId, kind, areas, filter }: { eventId: number; kind: RetroKind; areas: AreaSummary[]; filter: Filter }) {
    const [open, setOpen] = useState(false);
    const form = useForm<{ kind: RetroKind; body: string; area_id: string }>({
        kind,
        body: '',
        area_id: typeof filter === 'number' ? String(filter) : '',
    });
    if (!open) {
        return (
            <Button variant="ghost" size="sm" className="min-h-11 w-full justify-start sm:min-h-8" onClick={() => setOpen(true)}>
                <Plus /> Hinzufügen
            </Button>
        );
    }
    return (
        <form
            className="space-y-2"
            onSubmit={(e) => {
                e.preventDefault();
                form.transform((d) => ({ ...d, area_id: d.area_id || null }));
                form.post(`/events/${eventId}/retro`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        form.reset('body');
                        setOpen(false);
                    },
                });
            }}
        >
            <Textarea
                autoFocus
                required
                rows={3}
                maxLength={2000}
                aria-label="Dein Punkt"
                value={form.data.body}
                onChange={(e) => form.setData('body', e.target.value)}
            />
            <select
                aria-label="Bereich"
                className="bg-background h-11 w-full rounded-md border px-2 text-sm sm:h-9"
                value={form.data.area_id}
                onChange={(e) => form.setData('area_id', e.target.value)}
            >
                <option value="">Allgemein</option>
                {areas.map((a) => (
                    <option key={a.id} value={a.id}>
                        {a.name}
                    </option>
                ))}
            </select>
            {form.errors.body && <p className="text-destructive text-sm">{form.errors.body}</p>}
            <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={form.processing}>
                    Eintragen
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
                    Abbrechen
                </Button>
            </div>
        </form>
    );
}

export function RetroBoard({
    eventId,
    items,
    areas,
    kinds,
}: {
    eventId: number;
    items: RetroEntry[];
    areas: AreaSummary[];
    kinds: Record<RetroKind, string>;
}) {
    const [filter, setFilter] = useState<Filter>('all');
    const areaName = (id: number | null) => areas.find((a) => a.id === id)?.name ?? 'Allgemein';
    const shown = items.filter((i) => filter === 'all' || (filter === 'none' ? i.area_id === null : i.area_id === filter));
    const chips: { value: Filter; label: string }[] = [
        { value: 'all', label: 'Alle' },
        { value: 'none', label: 'Allgemein' },
        ...areas.map((a) => ({ value: a.id as Filter, label: a.name })),
    ];

    return (
        <div className="space-y-4">
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Nach Bereich filtern">
                {chips.map((c) => (
                    <button
                        key={String(c.value)}
                        type="button"
                        aria-pressed={filter === c.value}
                        onClick={() => setFilter(c.value)}
                        className={cn(
                            'min-h-11 shrink-0 rounded-full border px-4 text-sm transition sm:min-h-9',
                            filter === c.value ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted',
                        )}
                    >
                        {c.label}
                    </button>
                ))}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                {(Object.keys(kinds) as RetroKind[]).map((kind) => (
                    <section key={kind} className={cn('space-y-3 rounded-xl border p-3', tone[kind])} aria-label={kinds[kind]}>
                        <h3 className="font-semibold">{kinds[kind]}</h3>
                        <ul className="space-y-2">
                            {shown
                                .filter((i) => i.kind === kind)
                                .map((i) => (
                                    <li key={i.id} className="bg-card space-y-1.5 rounded-lg border p-3 text-sm">
                                        <p className="whitespace-pre-wrap">{i.body}</p>
                                        <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                                            <PersonChip person={i.author} />
                                            <span>· {areaName(i.area_id)}</span>
                                            {i.adopted && (
                                                <span className="bg-primary/10 text-primary inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium">
                                                    <ListChecks className="size-3" aria-hidden="true" /> → Aufgabe übernommen
                                                </span>
                                            )}
                                            {i.can_delete && (
                                                <ConfirmButton
                                                    variant="ghost"
                                                    size="icon"
                                                    className="ml-auto size-11 sm:size-8"
                                                    aria-label="Eintrag löschen"
                                                    title="Eintrag löschen?"
                                                    onConfirm={() => router.delete(`/retro/${i.id}`, { preserveScroll: true })}
                                                >
                                                    <Trash2 />
                                                </ConfirmButton>
                                            )}
                                        </div>
                                    </li>
                                ))}
                        </ul>
                        <AddForm key={`${kind}-${String(filter)}`} eventId={eventId} kind={kind} areas={areas} filter={filter} />
                    </section>
                ))}
            </div>
        </div>
    );
}
