import type { Person } from '@/types';

export interface MetricDef {
    id: number;
    key: string;
    label: string;
    unit: string | null;
    is_default: boolean;
}

export type RetroKind = 'good' | 'bad' | 'change';

export interface RetroEntry {
    id: number;
    kind: RetroKind;
    body: string;
    area_id: number | null;
    author: Person | null;
    adopted: boolean;
    can_delete: boolean;
    created_at: string | null;
}

export type MetricValues = Record<string, number>;
