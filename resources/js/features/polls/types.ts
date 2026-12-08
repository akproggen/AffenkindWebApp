import type { AreaSummary, Person } from '@/types';

export type PollType = 'yes_no' | 'single' | 'multiple' | 'date';
export type VoteValue = 'yes' | 'maybe' | 'no';

export interface PollOption {
    id: number;
    label: string;
    starts_at: string | null;
    my_value: VoteValue | null;
    /** Nur sichtbar, wenn man selbst abgestimmt hat oder die Abstimmung beendet ist. */
    counts: Record<VoteValue, number> | null;
    voters: Record<VoteValue, Person[]> | null;
}

export interface PollSummary {
    id: number;
    title: string;
    description: string | null;
    type: PollType;
    created_at: string | null;
    closes_at: string | null;
    closed_at: string | null;
    is_open: boolean;
    has_voted: boolean;
    can_see_results: boolean;
    can_manage: boolean;
    voters_count: number;
    eligible_count: number;
    creator: Person | null;
    area: AreaSummary;
    thread: { id: number; title: string } | null;
    options: PollOption[];
    /** IDs der führenden Optionen (mehrere bei Gleichstand); leer solange Ergebnisse verborgen sind. */
    leaders: number[];
    /** Personen, die noch nicht abgestimmt haben (nur mit can_see_results). */
    missing: Person[] | null;
}
