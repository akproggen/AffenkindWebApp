import { AreaIcon } from '@/components/area-icon';
import { AvatarStack } from '@/components/person-avatar';
import { countdownLabel, daysUntil, formatDateShort } from '@/lib/format';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { Check, Diamond } from 'lucide-react';
import type { TaskItem } from './types';

export function toggleTask(task: TaskItem) {
    router.post(`/tasks/${task.id}/toggle`, {}, { preserveScroll: true });
}

/** Fälligkeits-Chip, rot wenn überfällig. */
export function DueChip({ task, className }: { task: TaskItem; className?: string }) {
    if (!task.due_on) return null;
    const days = daysUntil(task.due_on);
    return (
        <span
            title={countdownLabel(days)}
            className={cn(
                'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
                task.is_overdue ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300' : 'bg-muted text-muted-foreground',
                className,
            )}
        >
            {task.is_overdue ? `überfällig · ${formatDateShort(task.due_on)}` : formatDateShort(task.due_on)}
        </span>
    );
}

/** Eine Zeile mit Haken, Titel, Fälligkeit und Zuständigen. */
export function TaskRow({
    task,
    onEdit,
    showArea = true,
    showEvent = false,
}: {
    task: TaskItem;
    onEdit?: (task: TaskItem) => void;
    showArea?: boolean;
    showEvent?: boolean;
}) {
    const done = task.done_at !== null;
    const label = task.is_milestone ? 'erreicht' : 'erledigt';

    const title = (
        <span className={cn('flex min-w-0 items-center gap-1.5 font-medium', done && 'text-muted-foreground line-through')}>
            {task.is_milestone && <Diamond className="size-3.5 shrink-0 fill-current text-amber-500" aria-label="Meilenstein" />}
            <span className="truncate">{task.title}</span>
        </span>
    );

    return (
        <div className="flex items-center gap-1 px-1 py-1">
            <button
                type="button"
                role="checkbox"
                aria-checked={done}
                aria-label={`${task.title} als ${done ? 'offen' : label} markieren`}
                onClick={() => toggleTask(task)}
                className="focus-visible:ring-ring flex size-11 shrink-0 items-center justify-center rounded-lg focus-visible:ring-2 focus-visible:outline-hidden"
            >
                <span
                    className={cn(
                        'flex size-5 items-center justify-center border-2 transition',
                        task.is_milestone ? 'rotate-45 rounded-[3px]' : 'rounded-md',
                        done ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-muted-foreground/50',
                    )}
                >
                    {done && <Check className={cn('size-3.5', task.is_milestone && '-rotate-45')} aria-hidden="true" />}
                </span>
            </button>
            <div className="min-w-0 flex-1 py-1">
                {onEdit ? (
                    <button
                        type="button"
                        onClick={() => onEdit(task)}
                        className="focus-visible:ring-ring block w-full min-w-0 rounded text-left focus-visible:ring-2 focus-visible:outline-hidden"
                    >
                        {title}
                    </button>
                ) : (
                    title
                )}
                <div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    {!done && <DueChip task={task} />}
                    {done && task.due_on && <span>{formatDateShort(task.due_on)}</span>}
                    {showArea && task.area && (
                        <span className="inline-flex items-center gap-1">
                            <AreaIcon area={task.area} size="sm" className="size-4 rounded [&_svg]:size-3" /> {task.area.name}
                        </span>
                    )}
                    {showEvent && <span>{task.event.title}</span>}
                </div>
            </div>
            {task.assignees.length > 0 && (
                <span className="shrink-0 pr-2">
                    <AvatarStack people={task.assignees} max={3} size="sm" />
                </span>
            )}
        </div>
    );
}
