import { AreaIcon } from '@/components/area-icon';
import { PersonAvatar } from '@/components/person-avatar';
import { ThreadStatusBadge } from '@/components/status-badge';
import { timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ThreadListItem } from '@/types';
import { Link } from '@inertiajs/react';
import { MessageSquare, Pin } from 'lucide-react';

export function ThreadList({ threads, showArea = false }: { threads: ThreadListItem[]; showArea?: boolean }) {
    return (
        <ul className="bg-card divide-y overflow-hidden rounded-xl border">
            {threads.map((t) => (
                <li key={t.id}>
                    <Link href={`/threads/${t.id}`} className="hover:bg-accent/60 flex items-start gap-3 px-4 py-3 transition" prefetch>
                        {showArea && t.area ? (
                            <AreaIcon area={t.area} size="sm" className="mt-0.5" />
                        ) : (
                            <PersonAvatar person={t.author} className="mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                {t.unread && <span className="bg-primary size-2 shrink-0 rounded-full" aria-label="ungelesen" />}
                                {t.is_pinned && <Pin className="text-muted-foreground size-3.5 shrink-0" aria-label="angeheftet" />}
                                <span className={cn('truncate', t.unread ? 'font-semibold' : 'font-medium')}>{t.title}</span>
                            </div>
                            <div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                                {showArea && t.area && (
                                    <span>
                                        {t.area.name}
                                        {t.event ? ` · ${t.event.title}` : ''}
                                    </span>
                                )}
                                {!showArea && t.author && <span>{t.author.name}</span>}
                                <span>{timeAgo(t.last_activity_at)}</span>
                                {t.posts_count !== null && (
                                    <span className="inline-flex items-center gap-1">
                                        <MessageSquare className="size-3" aria-hidden="true" />
                                        {t.posts_count}
                                    </span>
                                )}
                            </div>
                        </div>
                        <ThreadStatusBadge status={t.status} />
                    </Link>
                </li>
            ))}
        </ul>
    );
}
