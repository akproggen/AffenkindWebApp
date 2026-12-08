import type { AreaSummary, EventSummary, Person } from '@/types';

export interface TaskItem {
    id: number;
    title: string;
    description: string | null;
    is_milestone: boolean;
    /** Y-m-d */
    starts_on: string | null;
    /** Y-m-d */
    due_on: string | null;
    done_at: string | null;
    is_overdue: boolean;
    area: AreaSummary | null;
    event: EventSummary;
    assignees: Person[];
    thread: { id: number; title: string } | null;
}
