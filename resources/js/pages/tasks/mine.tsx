import { EmptyState } from '@/components/empty-state';
import { PageHeader, Section } from '@/components/page-header';
import { TaskRow } from '@/features/tasks/task-row';
import type { TaskItem } from '@/features/tasks/types';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { addDays, differenceInCalendarDays, endOfWeek, parseISO } from 'date-fns';
import { ChevronDown, ListChecks } from 'lucide-react';

export default function MyTasks({ tasks }: { tasks: TaskItem[] }) {
    const open = tasks.filter((t) => !t.done_at);
    const done = tasks.filter((t) => t.done_at);
    const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
    const inWeek = (t: TaskItem) => t.due_on !== null && differenceInCalendarDays(parseISO(t.due_on), addDays(weekEnd, 0)) <= 0;

    const groups = [
        { title: 'Überfällig', items: open.filter((t) => t.is_overdue) },
        { title: 'Diese Woche', items: open.filter((t) => !t.is_overdue && inWeek(t)) },
        { title: 'Später', items: open.filter((t) => !t.is_overdue && t.due_on !== null && !inWeek(t)) },
        { title: 'Ohne Datum', items: open.filter((t) => t.due_on === null) },
    ].filter((g) => g.items.length > 0);

    return (
        <AppLayout breadcrumbs={[{ title: 'Meine Aufgaben', href: '/my-tasks' }]}>
            <Head title="Meine Aufgaben" />
            <div className="mx-auto max-w-3xl space-y-8">
                <PageHeader title="Meine Aufgaben" description="Alles, was dir zugewiesen ist, über alle Veranstaltungen." />
                {open.length === 0 && (
                    <EmptyState icon={ListChecks} title="Nichts offen">
                        Aufgaben legst du in einem Bereich oder in der Timeline an und weist sie dir zu.
                    </EmptyState>
                )}
                {groups.map((g) => (
                    <Section key={g.title} title={`${g.title} (${g.items.length})`}>
                        <ul className="bg-card divide-y rounded-xl border">
                            {g.items.map((t) => (
                                <li key={t.id}>
                                    <TaskRow task={t} showEvent />
                                </li>
                            ))}
                        </ul>
                    </Section>
                ))}
                {done.length > 0 && (
                    <details className="group">
                        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-lg font-semibold">
                            <ChevronDown className="size-4 transition group-open:rotate-180" aria-hidden="true" />
                            Erledigt (letzte 30 Tage) ({done.length})
                        </summary>
                        <ul className="bg-card mt-2 divide-y rounded-xl border">
                            {done.map((t) => (
                                <li key={t.id}>
                                    <TaskRow task={t} showEvent />
                                </li>
                            ))}
                        </ul>
                    </details>
                )}
            </div>
        </AppLayout>
    );
}
