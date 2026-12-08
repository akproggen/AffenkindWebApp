import { AreaIcon } from '@/components/area-icon';
import { EmptyState } from '@/components/empty-state';
import { Markdown } from '@/components/markdown';
import { MarkdownEditor } from '@/components/markdown-editor';
import { PageHeader } from '@/components/page-header';
import { PersonAvatar } from '@/components/person-avatar';
import { ThreadList } from '@/components/thread-list';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AreaPollsTab } from '@/features/polls/area-polls-tab';
import type { PollSummary } from '@/features/polls/types';
import { AreaTasksTab } from '@/features/tasks/area-tasks-tab';
import type { TaskItem } from '@/features/tasks/types';
import AppLayout from '@/layouts/app-layout';
import { timeAgo } from '@/lib/format';
import type { AreaSummary, EventSummary, Person, ThreadListItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Lightbulb, ListChecks, LogIn, LogOut, MessagesSquare, NotebookPen, Pencil, Plus, Users, Vote } from 'lucide-react';
import { useState } from 'react';

interface Hint {
    id: number;
    body: string;
    author: Person | null;
    adopted: boolean;
}

interface Props {
    tab: string;
    event: EventSummary;
    area: AreaSummary & {
        notes: string | null;
        notes_updated_at: string | null;
        notes_editor: Person | null;
        members: Person[];
        is_member: boolean;
    };
    siblings: AreaSummary[];
    threads: ThreadListItem[];
    polls: PollSummary[];
    tasks: TaskItem[];
    hints: Hint[];
    people: Person[];
}

export default function AreaShow({ tab, event, area, siblings, threads, polls, tasks, hints, people }: Props) {
    const [current, setCurrent] = useState(tab);

    const changeTab = (value: string) => {
        setCurrent(value);
        window.history.replaceState(window.history.state, '', `/areas/${area.id}?tab=${value}`);
    };

    const openHints = hints.filter((h) => !h.adopted);

    return (
        <AppLayout
            breadcrumbs={[
                { title: event.title, href: `/events/${event.id}` },
                { title: area.name, href: `/areas/${area.id}` },
            ]}
        >
            <Head title={`${area.name} · ${event.title}`} />
            <div className="space-y-6">
                <PageHeader
                    eyebrow={
                        <Link href={`/events/${event.id}`} className="hover:underline">
                            {event.title}
                        </Link>
                    }
                    title={
                        <span className="flex items-center gap-3">
                            <AreaIcon area={area} size="lg" />
                            {area.name}
                        </span>
                    }
                    actions={
                        <>
                            {area.is_member ? (
                                <Button variant="ghost" size="sm" onClick={() => router.delete(`/areas/${area.id}/join`, { preserveScroll: true })}>
                                    <LogOut /> Verlassen
                                </Button>
                            ) : (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => router.post(`/areas/${area.id}/join`, {}, { preserveScroll: true })}
                                >
                                    <LogIn /> Mitmachen
                                </Button>
                            )}
                            <Button size="sm" asChild>
                                <Link href={`/areas/${area.id}/threads/create`}>
                                    <Plus /> Neuer Thread
                                </Link>
                            </Button>
                        </>
                    }
                />

                {openHints.length > 0 && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                        <div className="flex items-center gap-2 font-medium text-amber-900 dark:text-amber-200">
                            <Lightbulb className="size-4" aria-hidden="true" />
                            Aus dem Rückblick der Vorlage: nächstes Mal anders
                        </div>
                        <ul className="mt-2 space-y-2">
                            {openHints.map((h) => (
                                <li key={h.id} className="flex flex-wrap items-start justify-between gap-2 text-sm">
                                    <span className="min-w-0 flex-1">
                                        {h.body}
                                        {h.author && <span className="text-muted-foreground"> – {h.author.name}</span>}
                                    </span>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="bg-background h-7"
                                        onClick={() => router.post(`/retro/${h.id}/adopt`, { area_id: area.id }, { preserveScroll: true })}
                                    >
                                        <ListChecks /> Als Aufgabe
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <Tabs value={current} onValueChange={changeTab}>
                    <TabsList className="w-full justify-start sm:w-auto">
                        <TabsTrigger value="threads">
                            <MessagesSquare /> Threads
                        </TabsTrigger>
                        <TabsTrigger value="tasks">
                            <ListChecks /> Aufgaben
                        </TabsTrigger>
                        <TabsTrigger value="polls">
                            <Vote /> Abstimmungen
                        </TabsTrigger>
                        <TabsTrigger value="notes">
                            <NotebookPen /> Notizen
                        </TabsTrigger>
                        <TabsTrigger value="members">
                            <Users /> Leute
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="threads">
                        {threads.length > 0 ? (
                            <ThreadList threads={threads} />
                        ) : (
                            <EmptyState icon={MessagesSquare} title="Noch keine Threads">
                                Starte die erste Diskussion, zum Beispiel „Welcher Getränkelieferant dieses Jahr?“.
                            </EmptyState>
                        )}
                    </TabsContent>
                    <TabsContent value="tasks">
                        <AreaTasksTab area={area} event={event} tasks={tasks} people={people} />
                    </TabsContent>
                    <TabsContent value="polls">
                        <AreaPollsTab area={area} polls={polls} />
                    </TabsContent>
                    <TabsContent value="notes">
                        <NotesPanel area={area} people={people} />
                    </TabsContent>
                    <TabsContent value="members">
                        <MembersPanel area={area} />
                    </TabsContent>
                </Tabs>

                {siblings.length > 1 && (
                    <nav className="flex flex-wrap gap-2 border-t pt-4" aria-label="Andere Bereiche">
                        {siblings
                            .filter((s) => s.id !== area.id)
                            .map((s) => (
                                <Link
                                    key={s.id}
                                    href={`/areas/${s.id}`}
                                    className="hover:bg-accent inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm"
                                >
                                    <AreaIcon area={s} size="sm" className="size-5 rounded-full" />
                                    {s.name}
                                </Link>
                            ))}
                    </nav>
                )}
            </div>
        </AppLayout>
    );
}

function NotesPanel({ area, people }: { area: Props['area']; people: Person[] }) {
    const [editing, setEditing] = useState(false);
    const { data, setData, put, processing } = useForm({ notes: area.notes ?? '' });

    if (editing) {
        return (
            <form
                className="space-y-3"
                onSubmit={(e) => {
                    e.preventDefault();
                    put(`/areas/${area.id}/notes`, { preserveScroll: true, onSuccess: () => setEditing(false) });
                }}
            >
                <MarkdownEditor
                    value={data.notes}
                    onChange={(v) => setData('notes', v)}
                    people={people}
                    rows={16}
                    autoFocus
                    placeholder="Was man über diesen Bereich wissen muss: Kontakte, Lagerort, Abläufe, Preise …"
                />
                <div className="flex gap-2">
                    <Button type="submit" disabled={processing}>
                        Speichern
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                        Abbrechen
                    </Button>
                </div>
            </form>
        );
    }

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-muted-foreground text-sm">
                    Das kleine Wiki dieses Bereichs. Es wird ins nächste Jahr mitgenommen.
                    {area.notes_updated_at && (
                        <>
                            {' '}
                            Zuletzt geändert {timeAgo(area.notes_updated_at)}
                            {area.notes_editor && <> von {area.notes_editor.name}</>}.
                        </>
                    )}
                </p>
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                    <Pencil /> Bearbeiten
                </Button>
            </div>
            {area.notes ? (
                <div className="bg-card rounded-xl border p-5">
                    <Markdown people={people}>{area.notes}</Markdown>
                </div>
            ) : (
                <EmptyState icon={NotebookPen} title="Noch keine Notizen">
                    Zum Beispiel: Ansprechpartner, Lagerort der Technik, Pfandregeln, Telefonnummer vom Verleih.
                </EmptyState>
            )}
        </div>
    );
}

function MembersPanel({ area }: { area: Props['area'] }) {
    if (area.members.length === 0) {
        return (
            <EmptyState icon={Users} title="Noch niemand eingetragen">
                Mit „Mitmachen“ trägst du dich ein. Mitglieder werden über Neues in diesem Bereich benachrichtigt.
            </EmptyState>
        );
    }
    return (
        <div className="space-y-3">
            <p className="text-muted-foreground text-sm">Zuständig für {area.name}. Mitglieder werden über Neues in diesem Bereich benachrichtigt.</p>
            <ul className="flex flex-wrap gap-2">
                {area.members.map((p) => (
                    <li key={p.id} className="bg-card flex items-center gap-2 rounded-full border py-1 pr-3 pl-1">
                        <PersonAvatar person={p} />
                        <span className="text-sm font-medium">{p.name}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
