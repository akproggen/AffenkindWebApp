import { EmptyState } from '@/components/empty-state';
import type { AreaSummary } from '@/types';
import { Vote } from 'lucide-react';
import type { PollSummary } from './types';

// STUB – Abstimmungen eines Bereichs (Tab "Abstimmungen" auf der Bereichsseite).
export function AreaPollsTab({ polls }: { area: AreaSummary; polls: PollSummary[] }) {
    if (polls.length === 0) return <EmptyState icon={Vote} title="Noch keine Abstimmungen" />;
    return null;
}
