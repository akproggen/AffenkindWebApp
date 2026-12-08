import { ConfirmButton } from '@/components/confirm-button';
import InputError from '@/components/input-error';
import { PersonAvatar } from '@/components/person-avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { AreaSummary, EventSummary, Person } from '@/types';
import { router, useForm } from '@inertiajs/react';
import { LoaderCircle, Trash2 } from 'lucide-react';
import type { TaskItem } from './types';

interface Props {
    event: EventSummary;
    areas: AreaSummary[];
    people: Person[];
    /** Zum Bearbeiten; ohne Angabe wird eine neue Aufgabe angelegt. */
    task?: TaskItem | null;
    defaultAreaId?: number | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

/** Aufgabe oder Meilenstein anlegen bzw. bearbeiten. */
export function TaskFormDialog({ open, onOpenChange, ...rest }: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[92dvh] overflow-y-auto">
                {open && <TaskForm {...rest} onDone={() => onOpenChange(false)} />}
            </DialogContent>
        </Dialog>
    );
}

function TaskForm({ event, areas, people, task, defaultAreaId, onDone }: Omit<Props, 'open' | 'onOpenChange'> & { onDone: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        title: task?.title ?? '',
        description: task?.description ?? '',
        is_milestone: task?.is_milestone ?? false,
        area_id: task ? (task.area?.id ?? '') : (defaultAreaId ?? ''),
        starts_on: task?.starts_on ?? '',
        due_on: task?.due_on ?? '',
        assignee_ids: task?.assignees.map((p) => p.id) ?? ([] as number[]),
    });

    const toggle = (id: number) =>
        setData('assignee_ids', data.assignee_ids.includes(id) ? data.assignee_ids.filter((x) => x !== id) : [...data.assignee_ids, id]);

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: onDone };
        if (task) put(`/tasks/${task.id}`, opts);
        else post(`/events/${event.id}/tasks`, opts);
    }

    const noun = data.is_milestone ? 'Meilenstein' : 'Aufgabe';

    return (
        <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
                <DialogTitle>{task ? `${noun} bearbeiten` : `Neue${data.is_milestone ? 'r' : ''} ${noun}`}</DialogTitle>
                <DialogDescription>{event.title}</DialogDescription>
            </DialogHeader>

            <div className="grid gap-2">
                <Label htmlFor="task-title">Titel</Label>
                <Input
                    id="task-title"
                    required
                    autoFocus
                    maxLength={160}
                    className="min-h-11"
                    value={data.title}
                    onChange={(e) => setData('title', e.target.value)}
                    placeholder={data.is_milestone ? 'z. B. Antrag Ordnungsamt abgeben' : 'z. B. Plakate drucken'}
                />
                <InputError message={errors.title} />
            </div>

            <div className="flex items-center gap-3">
                <Switch id="task-milestone" checked={data.is_milestone} onCheckedChange={(v) => setData('is_milestone', v)} />
                <Label htmlFor="task-milestone" className="leading-tight">
                    Meilenstein <span className="text-muted-foreground font-normal">(ein Termin ohne Arbeit)</span>
                </Label>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="task-area">Bereich</Label>
                <select
                    id="task-area"
                    className="border-input bg-background min-h-11 rounded-md border px-3 text-sm"
                    value={data.area_id}
                    onChange={(e) => setData('area_id', e.target.value === '' ? '' : Number(e.target.value))}
                >
                    <option value="">Allgemein</option>
                    {areas.map((a) => (
                        <option key={a.id} value={a.id}>
                            {a.name}
                        </option>
                    ))}
                </select>
                <InputError message={errors.area_id} />
            </div>

            <div className="grid grid-cols-2 gap-3">
                {!data.is_milestone && (
                    <div className="grid gap-2">
                        <Label htmlFor="task-start">Start (optional)</Label>
                        <Input
                            id="task-start"
                            type="date"
                            className="min-h-11"
                            value={data.starts_on}
                            onChange={(e) => setData('starts_on', e.target.value)}
                        />
                        <InputError message={errors.starts_on} />
                    </div>
                )}
                <div className={cn('grid gap-2', data.is_milestone && 'col-span-2')}>
                    <Label htmlFor="task-due">{data.is_milestone ? 'Datum' : 'Fällig am'}</Label>
                    <Input id="task-due" type="date" className="min-h-11" value={data.due_on} onChange={(e) => setData('due_on', e.target.value)} />
                    <InputError message={errors.due_on} />
                </div>
            </div>

            <fieldset className="grid gap-2">
                <legend className="mb-1 text-sm leading-none font-medium">Zuständig</legend>
                <div className="flex flex-wrap gap-1.5">
                    {people.map((p) => {
                        const on = data.assignee_ids.includes(p.id);
                        return (
                            <button
                                key={p.id}
                                type="button"
                                aria-pressed={on}
                                onClick={() => toggle(p.id)}
                                className={cn(
                                    'focus-visible:ring-ring inline-flex min-h-11 items-center gap-1.5 rounded-full border py-1 pr-3 pl-1.5 text-sm transition focus-visible:ring-2 focus-visible:outline-hidden sm:min-h-9',
                                    on ? 'border-primary bg-primary/10 font-medium' : 'hover:bg-accent',
                                )}
                            >
                                <PersonAvatar person={p} size="sm" />
                                {p.name}
                            </button>
                        );
                    })}
                </div>
                <InputError message={errors.assignee_ids} />
            </fieldset>

            <div className="grid gap-2">
                <Label htmlFor="task-desc">Notiz (optional)</Label>
                <Textarea id="task-desc" rows={3} value={data.description} onChange={(e) => setData('description', e.target.value)} />
                <InputError message={errors.description} />
            </div>

            <DialogFooter className="gap-2 sm:items-center">
                {task && (
                    <ConfirmButton
                        title={`${noun} löschen?`}
                        description={task.title}
                        type="button"
                        variant="ghost"
                        className="text-destructive min-h-11 sm:mr-auto"
                        onConfirm={() => router.delete(`/tasks/${task.id}`, { preserveScroll: true, onSuccess: onDone })}
                    >
                        <Trash2 /> Löschen
                    </ConfirmButton>
                )}
                <Button type="submit" disabled={processing} className="min-h-11">
                    {processing && <LoaderCircle className="animate-spin" />}
                    Speichern
                </Button>
            </DialogFooter>
        </form>
    );
}
