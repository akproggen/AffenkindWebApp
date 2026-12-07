/**
 * Farbnamen aus der Datenbank → vollständige Tailwind-Klassen.
 * (Tailwind erkennt nur ausgeschriebene Klassennamen, daher diese Tabelle.)
 */
type Swatch = { dot: string; soft: string; text: string; ring: string };

export const swatches: Record<string, Swatch> = {
    slate: { dot: 'bg-slate-500', soft: 'bg-slate-100 dark:bg-slate-500/15', text: 'text-slate-700 dark:text-slate-300', ring: 'ring-slate-500/30' },
    stone: { dot: 'bg-stone-500', soft: 'bg-stone-100 dark:bg-stone-500/15', text: 'text-stone-700 dark:text-stone-300', ring: 'ring-stone-500/30' },
    orange: {
        dot: 'bg-orange-500',
        soft: 'bg-orange-100 dark:bg-orange-500/15',
        text: 'text-orange-800 dark:text-orange-300',
        ring: 'ring-orange-500/30',
    },
    amber: { dot: 'bg-amber-500', soft: 'bg-amber-100 dark:bg-amber-500/15', text: 'text-amber-800 dark:text-amber-300', ring: 'ring-amber-500/30' },
    lime: { dot: 'bg-lime-500', soft: 'bg-lime-100 dark:bg-lime-500/15', text: 'text-lime-800 dark:text-lime-300', ring: 'ring-lime-500/30' },
    emerald: {
        dot: 'bg-emerald-500',
        soft: 'bg-emerald-100 dark:bg-emerald-500/15',
        text: 'text-emerald-800 dark:text-emerald-300',
        ring: 'ring-emerald-500/30',
    },
    teal: { dot: 'bg-teal-500', soft: 'bg-teal-100 dark:bg-teal-500/15', text: 'text-teal-800 dark:text-teal-300', ring: 'ring-teal-500/30' },
    sky: { dot: 'bg-sky-500', soft: 'bg-sky-100 dark:bg-sky-500/15', text: 'text-sky-800 dark:text-sky-300', ring: 'ring-sky-500/30' },
    blue: { dot: 'bg-blue-500', soft: 'bg-blue-100 dark:bg-blue-500/15', text: 'text-blue-800 dark:text-blue-300', ring: 'ring-blue-500/30' },
    indigo: {
        dot: 'bg-indigo-500',
        soft: 'bg-indigo-100 dark:bg-indigo-500/15',
        text: 'text-indigo-800 dark:text-indigo-300',
        ring: 'ring-indigo-500/30',
    },
    violet: {
        dot: 'bg-violet-500',
        soft: 'bg-violet-100 dark:bg-violet-500/15',
        text: 'text-violet-800 dark:text-violet-300',
        ring: 'ring-violet-500/30',
    },
    fuchsia: {
        dot: 'bg-fuchsia-500',
        soft: 'bg-fuchsia-100 dark:bg-fuchsia-500/15',
        text: 'text-fuchsia-800 dark:text-fuchsia-300',
        ring: 'ring-fuchsia-500/30',
    },
    rose: { dot: 'bg-rose-500', soft: 'bg-rose-100 dark:bg-rose-500/15', text: 'text-rose-800 dark:text-rose-300', ring: 'ring-rose-500/30' },
};

export function swatch(color: string | null | undefined): Swatch {
    return swatches[color ?? 'slate'] ?? swatches.slate;
}
