import { AreaIcon } from '@/components/area-icon';
import { Section } from '@/components/page-header';
import { Link } from '@inertiajs/react';
import { PartyPopper } from 'lucide-react';
import { deadlineLabel } from './poll-card';
import type { PollSummary } from './types';

/** Startseite: offene Abstimmungen, bei denen ich noch nicht abgestimmt habe. */
export function OpenPollsCard({ polls }: { polls: PollSummary[] }) {
    return (
        <Section title="Du bist gefragt">
            {polls.length === 0 ? (
                <p className="text-muted-foreground bg-card flex items-center gap-2 rounded-xl border p-4 text-sm">
                    <PartyPopper className="size-4" aria-hidden="true" /> Alles abgestimmt. Danke!
                </p>
            ) : (
                <ul className="bg-card divide-y rounded-xl border">
                    {polls.map((p) => (
                        <li key={p.id}>
                            <Link
                                href={`/polls/${p.id}`}
                                className="hover:bg-accent flex min-h-14 items-center gap-3 px-4 py-3 first:rounded-t-xl last:rounded-b-xl"
                            >
                                <AreaIcon area={p.area} />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate font-medium">{p.title}</span>
                                    <span className="text-muted-foreground block text-xs">
                                        {p.area.name} · {deadlineLabel(p)}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </Section>
    );
}
