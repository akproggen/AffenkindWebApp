import { Section } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { ArrowRight, PartyPopper } from 'lucide-react';
import { TaskRow } from './task-row';
import type { TaskItem } from './types';

/** Startseite: meine nächsten offenen Aufgaben. */
export function MyTasksCard({ tasks }: { tasks: TaskItem[] }) {
    return (
        <Section
            title="Deine Aufgaben"
            actions={
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/my-tasks">
                        Alle <ArrowRight />
                    </Link>
                </Button>
            }
        >
            {tasks.length === 0 ? (
                <p className="text-muted-foreground bg-card flex items-center gap-2 rounded-xl border p-4 text-sm">
                    <PartyPopper className="size-4" aria-hidden="true" /> Nichts offen. Gut gemacht!
                </p>
            ) : (
                <ul className="bg-card divide-y rounded-xl border">
                    {tasks.map((t) => (
                        <li key={t.id}>
                            <TaskRow task={t} />
                        </li>
                    ))}
                </ul>
            )}
        </Section>
    );
}
