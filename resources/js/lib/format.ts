import type { EventStatus, EventSummary, EventType } from '@/types';
import { differenceInCalendarDays, format, formatDistanceToNowStrict, isSameYear, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

const parse = (value: string | Date) => (value instanceof Date ? value : parseISO(value));

/** 14. Juni 2027 */
export function formatDate(value: string | Date | null | undefined, withYear = true): string {
    if (!value) return '';
    return format(parse(value), withYear ? 'd. MMMM yyyy' : 'd. MMMM', { locale: de });
}

/** 14.06.27 */
export function formatDateShort(value: string | Date | null | undefined): string {
    if (!value) return '';
    const d = parse(value);
    return format(d, isSameYear(d, new Date()) ? 'd. MMM' : 'd. MMM yy', { locale: de });
}

/** Sa, 14. Juni 2027, 18:00 */
export function formatDateTime(value: string | Date | null | undefined): string {
    if (!value) return '';
    return format(parse(value), 'EEE, d. MMM yyyy, HH:mm', { locale: de });
}

/** "vor 5 Minuten" */
export function timeAgo(value: string | Date | null | undefined): string {
    if (!value) return '';
    return formatDistanceToNowStrict(parse(value), { locale: de, addSuffix: true });
}

/** Zeitraum einer Veranstaltung: "12.–14. Juni 2027" */
export function formatEventDates(event: Pick<EventSummary, 'starts_on' | 'ends_on'>): string {
    const start = parse(event.starts_on);
    if (!event.ends_on || event.ends_on === event.starts_on) return formatDate(start);
    const end = parse(event.ends_on);
    if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
        return `${format(start, 'd.', { locale: de })}–${format(end, 'd. MMMM yyyy', { locale: de })}`;
    }
    return `${format(start, 'd. MMM', { locale: de })} – ${format(end, 'd. MMM yyyy', { locale: de })}`;
}

export function daysUntil(value: string): number {
    return differenceInCalendarDays(parse(value), new Date());
}

/** "noch 23 Tage", "morgen", "heute", "vor 3 Tagen" */
export function countdownLabel(days: number): string {
    if (days === 0) return 'heute';
    if (days === 1) return 'morgen';
    if (days > 1) return `in ${days} Tagen`;
    if (days === -1) return 'gestern';
    return `vor ${Math.abs(days)} Tagen`;
}

export const eventTypeLabel: Record<EventType, string> = { party: 'Party', festival: 'Festival' };

export const eventStatusLabel: Record<EventStatus, string> = { planning: 'in Planung', running: 'läuft gerade', done: 'vorbei' };

export function formatNumber(value: number, digits = 0): string {
    return new Intl.NumberFormat('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
}

export function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${formatNumber(bytes / 1024)} KB`;
    return `${formatNumber(bytes / 1024 / 1024, 1)} MB`;
}
