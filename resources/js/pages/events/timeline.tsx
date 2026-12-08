import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { TaskFormDialog } from '@/features/tasks/task-form-dialog';
import { TaskRow } from '@/features/tasks/task-row';
import type { TaskItem } from '@/features/tasks/types';
import AppLayout from '@/layouts/app-layout';
import { swatch } from '@/lib/colors';
import { formatDateShort } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { AreaSummary, EventSummary, Person, SharedData } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { addDays, differenceInCalendarDays, endOfWeek, format, getISOWeek, isSameMonth, parseISO, startOfDay, startOfWeek } from 'date-fns';
import { de } from 'date-fns/locale';
import { GanttChart, Plus } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface Props {
    event: EventSummary;
    areas: AreaSummary[];
    tasks: TaskItem[];
    people: Person[];
}

const DAY_W = 16;
const LABEL_W = 128;
const ROW_H = 28;

export default function Timeline({ event, areas, tasks, people }: Props) {
    const { auth } = usePage<SharedData>().props;
    const [onlyMine, setOnlyMine] = useState(false);
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<TaskItem | null>(null);

    const visible = useMemo(
        () => (onlyMine ? tasks.filter((t) => t.assignees.some((p) => p.id === auth.user.id)) : tasks),
        [tasks, onlyMine, auth.user.id],
    );

    return (
        <AppLayout
            breadcrumbs={[
                { title: event.title, href: `/events/${event.id}` },
                { title: 'Timeline', href: `/events/${event.id}/timeline` },
            ]}
        >
            <Head title={`Timeline · ${event.title}`} />
            <div className="space-y-6">
                <PageHeader
                    eyebrow={event.title}
                    title="Timeline"
                    description="Aufgaben als Balken oder Punkte, Meilensteine als Rauten."
                    actions={
                        <>
                            <div className="flex min-h-11 items-center gap-2">
                                <Switch id="only-mine" checked={onlyMine} onCheckedChange={setOnlyMine} />
                                <Label htmlFor="only-mine">Nur meine</Label>
                            </div>
                            <Button onClick={() => setCreating(true)} className="min-h-11 sm:min-h-9">
                                <Plus /> Neue Aufgabe
                            </Button>
                        </>
                    }
                />

                {visible.length === 0 ? (
                    <EmptyState icon={GanttChart} title={onlyMine ? 'Dir ist nichts zugewiesen' : 'Noch nichts geplant'}>
                        Lege Aufgaben und Meilensteine an, dann erscheinen sie hier.
                    </EmptyState>
                ) : (
                    <>
                        <div className="hidden md:block">
                            <TimelineChart event={event} areas={areas} tasks={visible} onEdit={setEditing} />
                        </div>
                        <div className="md:hidden">
                            <Agenda tasks={visible} onEdit={setEditing} />
                        </div>
                    </>
                )}
            </div>
            <TaskFormDialog event={event} areas={areas} people={people} open={creating} onOpenChange={setCreating} />
            <TaskFormDialog
                event={event}
                areas={areas}
                people={people}
                task={editing}
                open={editing !== null}
                onOpenChange={(o) => !o && setEditing(null)}
            />
        </AppLayout>
    );
}

/* ---------- Desktop: horizontale Zeitleiste ---------- */

interface Placed {
    task: TaskItem;
    left: number;
    shapeW: number;
    row: number;
    kind: 'milestone' | 'bar' | 'dot';
    labelW: number;
}

function TimelineChart({
    event,
    areas,
    tasks,
    onEdit,
}: {
    event: EventSummary;
    areas: AreaSummary[];
    tasks: TaskItem[];
    onEdit: (t: TaskItem) => void;
}) {
    const scroller = useRef<HTMLDivElement>(null);
    const today = startOfDay(new Date());
    const dated = tasks.filter((t) => t.due_on || t.starts_on);
    const undated = tasks.filter((t) => !t.due_on && !t.starts_on);

    const { start, days } = useMemo(() => {
        const dates = [today, ...dated.flatMap((t) => [t.starts_on, t.due_on].filter(Boolean).map((d) => parseISO(d as string)))];
        const evStart = parseISO(event.starts_on);
        const evEnd = parseISO(event.ends_on ?? event.starts_on);
        const first = startOfWeek(new Date(Math.min(...dates.map((d) => d.getTime()))), { weekStartsOn: 1 });
        const last = new Date(Math.max(evEnd.getTime(), evStart.getTime(), ...dates.map((d) => d.getTime())));
        const end = endOfWeek(addDays(last, 3), { weekStartsOn: 1 });
        return { start: first, days: differenceInCalendarDays(end, first) + 1 };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tasks, event]);

    const idx = (iso: string) => differenceInCalendarDays(parseISO(iso), start);
    const width = days * DAY_W;

    const lanes = useMemo(() => {
        const laneDefs: { key: string; name: string; area: AreaSummary | null }[] = areas.map((a) => ({ key: `a${a.id}`, name: a.name, area: a }));
        if (dated.some((t) => !t.area) || laneDefs.length === 0) laneDefs.push({ key: 'none', name: 'Allgemein', area: null });
        return laneDefs.map((lane) => {
            const items: Placed[] = dated
                .filter((t) => (lane.area ? t.area?.id === lane.area.id : !t.area))
                .map((t) => {
                    const due = t.due_on ?? (t.starts_on as string);
                    const hasBar = !t.is_milestone && t.starts_on && t.due_on && t.starts_on <= t.due_on;
                    const kind: Placed['kind'] = t.is_milestone ? 'milestone' : hasBar ? 'bar' : 'dot';
                    const left = hasBar ? idx(t.starts_on as string) * DAY_W : idx(due) * DAY_W + DAY_W / 2 - 7;
                    const shapeW = hasBar ? (idx(t.due_on as string) - idx(t.starts_on as string) + 1) * DAY_W : 14;
                    return { task: t, left, shapeW, row: 0, kind, labelW: Math.min(180, t.title.length * 6.5 + 8) };
                })
                .sort((a, b) => a.left - b.left);
            const rowEnds: number[] = [];
            for (const it of items) {
                let r = rowEnds.findIndex((end) => end <= it.left);
                if (r === -1) r = rowEnds.length;
                it.row = r;
                rowEnds[r] = it.left + it.shapeW + 6 + it.labelW + 8;
            }
            return { ...lane, items, height: Math.max(1, rowEnds.length) * ROW_H + 16 };
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tasks, areas, start]);

    useEffect(() => {
        const x = differenceInCalendarDays(today, start) * DAY_W;
        scroller.current?.scrollTo({ left: Math.max(0, x - 80) });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const weeks = Array.from({ length: Math.ceil(days / 7) }, (_, i) => addDays(start, i * 7));
    const months = weeks.filter((w, i) => i === 0 || !isSameMonth(w, weeks[i - 1]));
    const todayX = differenceInCalendarDays(today, start) * DAY_W + DAY_W / 2;
    const evFrom = idx(event.starts_on);
    const evTo = idx(event.ends_on ?? event.starts_on);

    return (
        <div ref={scroller} className="bg-card overflow-x-auto rounded-xl border" role="region" aria-label="Timeline" tabIndex={0}>
            <div className="relative" style={{ width: LABEL_W + width }}>
                {/* Raster, Heute-Linie, Event-Tage */}
                <div className="pointer-events-none absolute inset-y-0 z-[1]" style={{ left: LABEL_W, width }} aria-hidden="true">
                    {weeks.map((w, i) => (
                        <div key={i} className="border-border/60 absolute inset-y-0 border-l" style={{ left: i * 7 * DAY_W }} />
                    ))}
                    <div className="absolute inset-y-0 bg-violet-500/10" style={{ left: evFrom * DAY_W, width: (evTo - evFrom + 1) * DAY_W }} />
                    <div className="absolute inset-y-0 w-px bg-red-500" style={{ left: todayX }} />
                </div>

                {/* Kopfzeile */}
                <div className="flex border-b" style={{ height: 64 }}>
                    <div className="bg-card sticky left-0 z-10 shrink-0 border-r" style={{ width: LABEL_W }} />
                    <div className="relative" style={{ width }}>
                        {months.map((m) => (
                            <span
                                key={m.toISOString()}
                                className="absolute top-1 text-xs font-semibold"
                                style={{ left: differenceInCalendarDays(m, start) * DAY_W + 4 }}
                            >
                                {format(m, 'MMMM yyyy', { locale: de })}
                            </span>
                        ))}
                        {weeks.map((w, i) => (
                            <span key={i} className="text-muted-foreground absolute bottom-1 text-[10px]" style={{ left: i * 7 * DAY_W + 3 }}>
                                {getISOWeek(w)}
                            </span>
                        ))}
                        <span
                            className="absolute top-6 z-[2] -translate-x-1/2 rounded bg-red-500 px-1 text-[10px] font-medium text-white"
                            style={{ left: todayX }}
                        >
                            heute
                        </span>
                        <span
                            className="absolute top-6 z-[2] truncate rounded bg-violet-600 px-1 text-[10px] font-medium text-white"
                            style={{ left: evFrom * DAY_W, maxWidth: 140 }}
                        >
                            🎉 {event.title}
                        </span>
                    </div>
                </div>

                {lanes.map((lane) => (
                    <div key={lane.key} className="flex border-b last:border-b-0" style={{ height: lane.height }}>
                        <div
                            className="bg-card sticky left-0 z-10 shrink-0 truncate border-r px-3 py-2 text-sm font-medium"
                            style={{ width: LABEL_W }}
                            title={lane.name}
                        >
                            {lane.name}
                        </div>
                        <div className="relative" style={{ width }}>
                            {lane.items.map((it) => (
                                <ChartItem key={it.task.id} it={it} onEdit={onEdit} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {undated.length > 0 && (
                <div className="border-t p-3">
                    <h2 className="mb-1 text-sm font-semibold">Ohne Datum</h2>
                    <ul className="divide-y">
                        {undated.map((t) => (
                            <li key={t.id}>
                                <TaskRow task={t} onEdit={onEdit} />
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

function ChartItem({ it, onEdit }: { it: Placed; onEdit: (t: TaskItem) => void }) {
    const t = it.task;
    const done = t.done_at !== null;
    const color = t.is_overdue ? 'bg-red-600' : swatch(t.area?.color ?? 'slate').dot;
    const date = [t.starts_on, t.due_on]
        .filter(Boolean)
        .map((d) => formatDateShort(d))
        .join(' – ');
    const full = `${t.is_milestone ? 'Meilenstein' : 'Aufgabe'}: ${t.title} (${date})${done ? ', erledigt' : t.is_overdue ? ', überfällig' : ''}`;

    return (
        <button
            type="button"
            title={full}
            aria-label={full}
            onClick={() => onEdit(t)}
            className={cn(
                'focus-visible:ring-ring absolute flex items-center gap-1.5 rounded text-left focus-visible:ring-2 focus-visible:outline-hidden',
                done && 'opacity-50',
            )}
            style={{ left: it.left, top: 8 + it.row * ROW_H, height: ROW_H - 6 }}
        >
            <span
                className={cn(
                    'block shrink-0',
                    color,
                    it.kind === 'milestone' && 'size-3.5 rotate-45 rounded-[2px]',
                    it.kind === 'dot' && 'size-3.5 rounded-full',
                    it.kind === 'bar' && 'h-3.5 rounded-full',
                )}
                style={it.kind === 'bar' ? { width: it.shapeW } : undefined}
            />
            <span
                className={cn('truncate text-xs', done && 'line-through', t.is_overdue && !done && 'font-medium text-red-700 dark:text-red-300')}
                style={{ maxWidth: 180 }}
            >
                {t.title}
            </span>
        </button>
    );
}

/* ---------- Mobil: Agenda nach Wochen ---------- */

function Agenda({ tasks, onEdit }: { tasks: TaskItem[]; onEdit: (t: TaskItem) => void }) {
    const thisWeek = startOfWeek(new Date(), { weekStartsOn: 1 });
    const groups = new Map<string, { label: string; items: TaskItem[] }>();
    const add = (key: string, label: string, t: TaskItem) => {
        if (!groups.has(key)) groups.set(key, { label, items: [] });
        groups.get(key)!.items.push(t);
    };
    const dated = tasks.filter((t) => t.due_on).sort((a, b) => (a.due_on as string).localeCompare(b.due_on as string));
    for (const t of dated) {
        const d = parseISO(t.due_on as string);
        const ws = startOfWeek(d, { weekStartsOn: 1 });
        if (!t.done_at && ws < thisWeek) add('0-overdue', 'Überfällig', t);
        else add(`1-${format(ws, 'yyyy-MM-dd')}`, weekLabel(ws), t);
    }
    for (const t of tasks.filter((t) => !t.due_on)) add('9-none', 'Ohne Datum', t);

    return (
        <div className="space-y-6">
            {[...groups.entries()]
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, g]) => (
                    <section key={key} className="space-y-2">
                        <h2 className={cn('text-sm font-semibold', key.startsWith('0') && 'text-red-600 dark:text-red-400')}>{g.label}</h2>
                        <ul className="bg-card divide-y rounded-xl border">
                            {g.items.map((t) => (
                                <li key={t.id}>
                                    <TaskRow task={t} onEdit={onEdit} />
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
        </div>
    );
}

function weekLabel(ws: Date): string {
    const we = addDays(ws, 6);
    const range = isSameMonth(ws, we)
        ? `${format(ws, 'd.', { locale: de })}–${format(we, 'd. MMMM', { locale: de })}`
        : `${format(ws, 'd. MMMM', { locale: de })}–${format(we, 'd. MMMM', { locale: de })}`;
    return `KW ${getISOWeek(ws)} · ${range}`;
}
