import { AreaIcon } from '@/components/area-icon';
import { ConfirmButton } from '@/components/confirm-button';
import { FilePicker } from '@/components/file-picker';
import InputError from '@/components/input-error';
import { Markdown } from '@/components/markdown';
import { MarkdownEditor } from '@/components/markdown-editor';
import { PersonAvatar } from '@/components/person-avatar';
import { ShareButton } from '@/components/share-button';
import { ThreadStatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { ThreadPolls } from '@/features/polls/thread-polls';
import type { PollSummary } from '@/features/polls/types';
import AppLayout from '@/layouts/app-layout';
import { formatBytes, formatDateTime, timeAgo } from '@/lib/format';
import type { AreaSummary, EventSummary, Person } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { CheckCircle2, FileText, Gavel, LoaderCircle, MoreHorizontal, Pencil, Pin, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface AttachmentItem {
    id: number;
    name: string;
    size: number;
    is_image: boolean;
    url: string;
}

interface PostItem {
    id: number;
    body: string;
    author: Person | null;
    created_at: string;
    edited_at: string | null;
    is_first: boolean;
    can_edit: boolean;
    attachments: AttachmentItem[];
}

interface ThreadDetail {
    id: number;
    title: string;
    status: 'open' | 'decided';
    decision: string | null;
    decided_at: string | null;
    decider: Person | null;
    is_pinned: boolean;
    author: Person | null;
    created_at: string;
    can_edit: boolean;
}

interface Props {
    event: EventSummary;
    area: AreaSummary;
    thread: ThreadDetail;
    posts: PostItem[];
    polls: PollSummary[];
    people: Person[];
}

export default function ThreadShow({ event, area, thread, posts, polls, people }: Props) {
    const [deciding, setDeciding] = useState(false);
    const [renaming, setRenaming] = useState(false);

    return (
        <AppLayout
            breadcrumbs={[
                { title: event.title, href: `/events/${event.id}` },
                { title: area.name, href: `/areas/${area.id}` },
                { title: thread.title, href: `/threads/${thread.id}` },
            ]}
        >
            <Head title={thread.title} />
            <div className="mx-auto max-w-3xl space-y-6">
                <header className="space-y-3">
                    <Link href={`/areas/${area.id}`} className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm">
                        <AreaIcon area={area} size="sm" />
                        {area.name}
                    </Link>
                    {renaming ? (
                        <RenameForm thread={thread} onDone={() => setRenaming(false)} />
                    ) : (
                        <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
                            {thread.is_pinned && <Pin className="text-muted-foreground mr-2 inline size-5" aria-label="angeheftet" />}
                            {thread.title}
                        </h1>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                        <ThreadStatusBadge status={thread.status} />
                        <div className="ml-auto flex items-center gap-1">
                            <ShareButton text={`💬 ${area.name}: ${thread.title}`} path={`/threads/${thread.id}`} label="Teilen" />
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" aria-label="Weitere Aktionen">
                                        <MoreHorizontal />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    {thread.status === 'open' ? (
                                        <DropdownMenuItem onSelect={() => setDeciding(true)}>
                                            <Gavel /> Beschluss festhalten
                                        </DropdownMenuItem>
                                    ) : (
                                        <DropdownMenuItem onSelect={() => router.post(`/threads/${thread.id}/reopen`, {}, { preserveScroll: true })}>
                                            <RotateCcw /> Wieder öffnen
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem onSelect={() => router.post(`/threads/${thread.id}/pin`, {}, { preserveScroll: true })}>
                                        <Pin /> {thread.is_pinned ? 'Nicht mehr anheften' : 'Anheften'}
                                    </DropdownMenuItem>
                                    {thread.can_edit && (
                                        <DropdownMenuItem onSelect={() => setRenaming(true)}>
                                            <Pencil /> Titel ändern
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </header>

                {(thread.decision || deciding) && (
                    <DecisionBox
                        thread={thread}
                        editing={deciding}
                        onEdit={() => setDeciding(true)}
                        onDone={() => setDeciding(false)}
                        people={people}
                    />
                )}

                <ThreadPolls threadId={thread.id} area={area} polls={polls} />

                <ol className="space-y-4">
                    {posts.map((post) => (
                        <PostCard key={post.id} post={post} people={people} />
                    ))}
                </ol>

                <ReplyForm threadId={thread.id} people={people} />

                {thread.can_edit && (
                    <div className="flex justify-end border-t pt-4">
                        <ConfirmButton
                            variant="ghost"
                            size="sm"
                            className="text-destructive"
                            title="Thread löschen?"
                            description="Der Thread mit allen Antworten verschwindet. Abstimmungen darin bleiben im Bereich erhalten."
                            onConfirm={() => router.delete(`/threads/${thread.id}`)}
                        >
                            <Trash2 /> Thread löschen
                        </ConfirmButton>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

function DecisionBox({
    thread,
    editing,
    onEdit,
    onDone,
    people,
}: {
    thread: ThreadDetail;
    editing: boolean;
    onEdit: () => void;
    onDone: () => void;
    people: Person[];
}) {
    const { data, setData, post, processing, errors } = useForm({ decision: thread.decision ?? '' });

    if (editing) {
        return (
            <form
                className="space-y-3 rounded-xl border-2 border-emerald-500/50 bg-emerald-50/60 p-4 dark:bg-emerald-500/5"
                onSubmit={(e) => {
                    e.preventDefault();
                    post(`/threads/${thread.id}/decide`, { preserveScroll: true, onSuccess: onDone });
                }}
            >
                <div className="flex items-center gap-2 font-semibold text-emerald-900 dark:text-emerald-300">
                    <Gavel className="size-4" aria-hidden="true" /> Beschluss festhalten
                </div>
                <p className="text-muted-foreground text-sm">
                    Kurz und klar: Was wurde entschieden? Das steht dann oben im Thread und auf der Startseite.
                </p>
                <MarkdownEditor
                    value={data.decision}
                    onChange={(v) => setData('decision', v)}
                    people={people}
                    rows={3}
                    autoFocus
                    placeholder="z. B. Wir bestellen bei Getränke Müller, 12 Fässer, Lieferung Freitag 14 Uhr."
                />
                <InputError message={errors.decision} />
                <div className="flex gap-2">
                    <Button type="submit" disabled={processing} className="bg-emerald-700 text-white hover:bg-emerald-700/90">
                        <CheckCircle2 /> Entschieden
                    </Button>
                    <Button type="button" variant="ghost" onClick={onDone}>
                        Abbrechen
                    </Button>
                </div>
            </form>
        );
    }

    return (
        <section className="rounded-xl border-2 border-emerald-500/50 bg-emerald-50/60 p-4 dark:bg-emerald-500/5" aria-label="Beschluss">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-emerald-900 dark:text-emerald-300">
                    <Gavel className="size-4" aria-hidden="true" />{' '}
                    {thread.status === 'decided' ? 'Beschluss' : 'Bisheriger Beschluss (Thread wieder offen)'}
                </div>
                <Button variant="ghost" size="sm" className="h-7" onClick={onEdit}>
                    <Pencil /> Ändern
                </Button>
            </div>
            <Markdown className="mt-2" people={people}>
                {thread.decision}
            </Markdown>
            {thread.decider && thread.decided_at && (
                <p className="text-muted-foreground mt-2 text-xs">
                    Festgehalten von {thread.decider.name}, {formatDateTime(thread.decided_at)}
                </p>
            )}
        </section>
    );
}

function PostCard({ post, people }: { post: PostItem; people: Person[] }) {
    const [editing, setEditing] = useState(false);
    const { data, setData, put, processing } = useForm({ body: post.body });
    const images = post.attachments.filter((a) => a.is_image);
    const files = post.attachments.filter((a) => !a.is_image);

    return (
        <li id={`post-${post.id}`} className="bg-card scroll-mt-20 rounded-xl border">
            <div className="flex items-center gap-2.5 border-b px-4 py-2.5">
                <PersonAvatar person={post.author} />
                <div className="min-w-0 flex-1 text-sm">
                    <span className="font-medium">{post.author?.name ?? 'Gelöschte Person'}</span>{' '}
                    <span className="text-muted-foreground" title={formatDateTime(post.created_at)}>
                        {timeAgo(post.created_at)}
                        {post.edited_at && ' · bearbeitet'}
                    </span>
                </div>
                {post.can_edit && !editing && (
                    <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="size-8" aria-label="Beitrag bearbeiten" onClick={() => setEditing(true)}>
                            <Pencil />
                        </Button>
                        {!post.is_first && (
                            <ConfirmButton
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                aria-label="Beitrag löschen"
                                title="Beitrag löschen?"
                                onConfirm={() => router.delete(`/posts/${post.id}`, { preserveScroll: true })}
                            >
                                <Trash2 />
                            </ConfirmButton>
                        )}
                    </div>
                )}
            </div>
            <div className="px-4 py-3">
                {editing ? (
                    <form
                        className="space-y-2"
                        onSubmit={(e) => {
                            e.preventDefault();
                            put(`/posts/${post.id}`, { preserveScroll: true, onSuccess: () => setEditing(false) });
                        }}
                    >
                        <MarkdownEditor value={data.body} onChange={(v) => setData('body', v)} people={people} autoFocus />
                        <div className="flex gap-2">
                            <Button type="submit" size="sm" disabled={processing}>
                                Speichern
                            </Button>
                            <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>
                                Abbrechen
                            </Button>
                        </div>
                    </form>
                ) : (
                    <Markdown people={people}>{post.body}</Markdown>
                )}
                {images.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {images.map((a) => (
                            <a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg border">
                                <img src={a.url} alt={a.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                            </a>
                        ))}
                    </div>
                )}
                {files.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-2">
                        {files.map((a) => (
                            <li key={a.id}>
                                <a
                                    href={a.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-muted/40 hover:bg-accent inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
                                >
                                    <FileText className="text-muted-foreground size-4" aria-hidden="true" />
                                    <span className="max-w-56 truncate">{a.name}</span>
                                    <span className="text-muted-foreground text-xs">{formatBytes(a.size)}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </li>
    );
}

function ReplyForm({ threadId, people }: { threadId: number; people: Person[] }) {
    const { data, setData, post, processing, errors, reset } = useForm<{ body: string; attachments: File[] }>({ body: '', attachments: [] });

    return (
        <form
            className="bg-card space-y-3 rounded-xl border p-4"
            onSubmit={(e) => {
                e.preventDefault();
                post(`/threads/${threadId}/posts`, {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => reset(),
                });
            }}
        >
            <MarkdownEditor
                value={data.body}
                onChange={(v) => setData('body', v)}
                people={people}
                rows={4}
                placeholder="Antworten … (@Name erwähnt jemanden)"
            />
            <InputError message={errors.body} />
            <div className="flex flex-wrap items-start justify-between gap-2">
                <FilePicker files={data.attachments} onChange={(f) => setData('attachments', f)} />
                <Button type="submit" disabled={processing || !data.body.trim()}>
                    {processing && <LoaderCircle className="animate-spin" />}
                    Antworten
                </Button>
            </div>
        </form>
    );
}

function RenameForm({ thread, onDone }: { thread: ThreadDetail; onDone: () => void }) {
    const { data, setData, put, processing } = useForm({ title: thread.title });
    return (
        <form
            className="flex gap-2"
            onSubmit={(e) => {
                e.preventDefault();
                put(`/threads/${thread.id}`, { preserveScroll: true, onSuccess: onDone });
            }}
        >
            <Input value={data.title} onChange={(e) => setData('title', e.target.value)} autoFocus maxLength={160} aria-label="Titel" />
            <Button type="submit" disabled={processing}>
                Speichern
            </Button>
            <Button type="button" variant="ghost" onClick={onDone}>
                Abbrechen
            </Button>
        </form>
    );
}
