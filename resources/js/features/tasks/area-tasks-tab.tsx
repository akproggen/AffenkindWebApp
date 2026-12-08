import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import type { AreaSummary, EventSummary, Person } from '@/types';
import { ListChecks, Plus } from 'lucide-react';
import { useState } from 'react';
import { TaskFormDialog } from './task-form-dialog';
import { TaskRow } from './task-row';
import type { TaskItem } from './types';

/** Aufgaben und Meilensteine eines Bereichs (Tab "Aufgaben"). */
export function AreaTasksTab({ area, event, tasks, people }: { area: AreaSummary; event: EventSummary; tasks: TaskItem[]; people: Person[] }) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<TaskItem | null>(null);

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <Button onClick={() => setCreating(true)}>
                    <Plus /> Neue Aufgabe
                </Button>
            </div>
            {tasks.length === 0 ? (
                <EmptyState icon={ListChecks} title="Noch keine Aufgaben">
                    Legt Aufgaben und Meilensteine für diesen Bereich an.
                </EmptyState>
            ) : (
                <ul className="bg-card divide-y rounded-xl border">
                    {tasks.map((t) => (
                        <li key={t.id}>
                            <TaskRow task={t} onEdit={setEditing} showArea={false} />
                        </li>
                    ))}
                </ul>
            )}
            <TaskFormDialog event={event} areas={[area]} people={people} defaultAreaId={area.id} open={creating} onOpenChange={setCreating} />
            <TaskFormDialog
                event={event}
                areas={[area]}
                people={people}
                task={editing}
                open={editing !== null}
                onOpenChange={(o) => !o && setEditing(null)}
            />
        </div>
    );
}
