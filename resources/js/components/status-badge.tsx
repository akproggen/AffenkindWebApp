import { eventStatusLabel, eventTypeLabel } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { EventStatus, EventType } from '@/types';
import { CheckCircle2, CircleDot } from 'lucide-react';

const base = 'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap';

export function EventStatusBadge({ status }: { status: EventStatus }) {
    const style = {
        planning: 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300',
        running: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-300',
        done: 'bg-muted text-muted-foreground',
    }[status];
    return <span className={cn(base, style)}>{eventStatusLabel[status]}</span>;
}

export function EventTypeBadge({ type }: { type: EventType }) {
    const style =
        type === 'festival'
            ? 'bg-violet-100 text-violet-900 dark:bg-violet-500/15 dark:text-violet-300'
            : 'bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-300';
    return <span className={cn(base, style)}>{eventTypeLabel[type]}</span>;
}

export function ThreadStatusBadge({ status }: { status: 'open' | 'decided' }) {
    return status === 'decided' ? (
        <span className={cn(base, 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-300')}>
            <CheckCircle2 className="size-3" aria-hidden="true" />
            entschieden
        </span>
    ) : (
        <span className={cn(base, 'bg-muted text-muted-foreground')}>
            <CircleDot className="size-3" aria-hidden="true" />
            offen
        </span>
    );
}
