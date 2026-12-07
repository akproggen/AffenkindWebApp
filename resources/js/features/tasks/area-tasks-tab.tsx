import { EmptyState } from '@/components/empty-state';
import type { AreaSummary, EventSummary, Person } from '@/types';
import { ListChecks } from 'lucide-react';
import type { TaskItem } from './types';

// STUB – Aufgaben und Meilensteine eines Bereichs (Tab "Aufgaben").
export function AreaTasksTab({ tasks }: { area: AreaSummary; event: EventSummary; tasks: TaskItem[]; people: Person[] }) {
    if (tasks.length === 0) return <EmptyState icon={ListChecks} title="Noch keine Aufgaben" />;
    return null;
}
