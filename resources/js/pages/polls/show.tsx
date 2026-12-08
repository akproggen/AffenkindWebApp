import { PageHeader } from '@/components/page-header';
import { PollCard } from '@/features/polls/poll-card';
import type { PollSummary } from '@/features/polls/types';
import AppLayout from '@/layouts/app-layout';
import type { EventSummary } from '@/types';
import { Head, Link } from '@inertiajs/react';

export default function PollShow({ event, poll }: { event: EventSummary; poll: PollSummary }) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: event.title, href: `/events/${event.id}` },
                { title: poll.area.name, href: `/areas/${poll.area.id}?tab=polls` },
                { title: 'Abstimmung', href: `/polls/${poll.id}` },
            ]}
        >
            <Head title={poll.title} />
            <div className="mx-auto max-w-2xl space-y-4">
                <PageHeader
                    eyebrow={
                        <span>
                            Abstimmung in{' '}
                            <Link href={`/areas/${poll.area.id}?tab=polls`} className="underline underline-offset-2">
                                {poll.area.name}
                            </Link>
                            {poll.creator && ` · von ${poll.creator.name}`}
                        </span>
                    }
                    title={poll.title}
                />
                <PollCard poll={poll} showArea={false} linkTitle={false} showTitle={false} />
                <p className="text-sm">
                    <Link
                        href={poll.thread ? `/threads/${poll.thread.id}` : `/areas/${poll.area.id}?tab=polls`}
                        className="text-primary underline underline-offset-2"
                    >
                        {poll.thread ? 'Zurück zum Thread' : `Zurück zu ${poll.area.name}`}
                    </Link>
                </p>
            </div>
        </AppLayout>
    );
}
