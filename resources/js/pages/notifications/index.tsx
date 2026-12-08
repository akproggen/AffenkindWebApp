import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Head, router } from '@inertiajs/react';
import {
    AtSign,
    Bell,
    BellRing,
    CheckCheck,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    MessageSquare,
    MessagesSquare,
    Vote,
    type LucideIcon,
} from 'lucide-react';

interface Item {
    id: string;
    kind: string;
    title: string;
    body: string;
    url: string;
    read: boolean;
    created_at: string;
}

interface Paginated {
    data: Item[];
    next_page_url: string | null;
    prev_page_url: string | null;
}

const kindIcons: Record<string, LucideIcon> = {
    thread: MessagesSquare,
    post: MessageSquare,
    mention: AtSign,
    poll: Vote,
    poll_reminder: Clock,
    poll_closed: CheckCheck,
    decision: CheckCircle2,
    task_assigned: ClipboardCheck,
    test: BellRing,
};

function Row({ item }: { item: Item }) {
    const Icon = kindIcons[item.kind] ?? Bell;
    return (
        <li>
            <button
                type="button"
                onClick={() => router.post(`/notifications/${item.id}/read`)}
                className={cn('hover:bg-accent/50 flex min-h-11 w-full items-start gap-3 rounded-lg p-3 text-left', !item.read && 'bg-accent/40')}
            >
                <span className="bg-muted text-muted-foreground mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full">
                    <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className={cn('block', !item.read && 'font-semibold')}>{item.title}</span>
                    {item.body && <span className="text-muted-foreground line-clamp-2 block text-sm">{item.body}</span>}
                    <span className="text-muted-foreground block text-xs">{timeAgo(item.created_at)}</span>
                </span>
                {!item.read && <span className="bg-primary mt-2 size-2 shrink-0 rounded-full" aria-label="Ungelesen" />}
            </button>
        </li>
    );
}

export default function Notifications({ notifications }: { notifications: Paginated }) {
    const fresh = notifications.data.filter((n) => !n.read);
    const older = notifications.data.filter((n) => n.read);

    return (
        <AppLayout breadcrumbs={[{ title: 'Benachrichtigungen', href: '/notifications' }]}>
            <Head title="Benachrichtigungen" />
            <div className="mx-auto max-w-2xl space-y-6">
                <PageHeader
                    title="Benachrichtigungen"
                    actions={
                        fresh.length > 0 && (
                            <Button variant="outline" size="sm" onClick={() => router.post('/notifications/read-all', {}, { preserveScroll: true })}>
                                <CheckCheck /> Alle als gelesen markieren
                            </Button>
                        )
                    }
                />
                {notifications.data.length === 0 ? (
                    <EmptyState icon={Bell} title="Alles ruhig">
                        Sobald es Neuigkeiten für dich gibt, siehst du sie hier.
                    </EmptyState>
                ) : (
                    <>
                        {fresh.length > 0 && (
                            <section className="space-y-2">
                                <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">Neu</h2>
                                <ul className="space-y-1">
                                    {fresh.map((n) => (
                                        <Row key={n.id} item={n} />
                                    ))}
                                </ul>
                            </section>
                        )}
                        {older.length > 0 && (
                            <section className="space-y-2">
                                <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">Früher</h2>
                                <ul className="space-y-1">
                                    {older.map((n) => (
                                        <Row key={n.id} item={n} />
                                    ))}
                                </ul>
                            </section>
                        )}
                        {(notifications.prev_page_url || notifications.next_page_url) && (
                            <div className="flex gap-2">
                                {notifications.prev_page_url && (
                                    <Button variant="outline" className="flex-1" onClick={() => router.get(notifications.prev_page_url!)}>
                                        Neuere
                                    </Button>
                                )}
                                {notifications.next_page_url && (
                                    <Button variant="outline" className="flex-1" onClick={() => router.get(notifications.next_page_url!)}>
                                        Ältere
                                    </Button>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </AppLayout>
    );
}
