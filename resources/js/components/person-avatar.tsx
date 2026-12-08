import { swatch } from '@/lib/colors';
import { cn } from '@/lib/utils';
import type { Person } from '@/types';

function initials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const sizes = {
    xs: 'size-5 text-[9px]',
    sm: 'size-7 text-[11px]',
    md: 'size-9 text-xs',
    lg: 'size-12 text-sm',
};

export function PersonAvatar({ person, size = 'sm', className }: { person: Person | null; size?: keyof typeof sizes; className?: string }) {
    const s = swatch(person?.color);
    return (
        <span
            title={person?.name ?? 'Gelöschte Person'}
            className={cn(
                'inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none',
                s.soft,
                s.text,
                sizes[size],
                className,
            )}
        >
            {person ? initials(person.name) : '?'}
        </span>
    );
}

export function PersonChip({ person, className }: { person: Person | null; className?: string }) {
    return (
        <span className={cn('inline-flex items-center gap-1.5 align-middle', className)}>
            <PersonAvatar person={person} size="xs" />
            <span className="font-medium">{person?.name ?? 'Gelöschte Person'}</span>
        </span>
    );
}

export function AvatarStack({ people, max = 5, size = 'sm' }: { people: Person[]; max?: number; size?: keyof typeof sizes }) {
    const shown = people.slice(0, max);
    const rest = people.length - shown.length;
    return (
        <span className={cn('inline-flex items-center', size === 'xs' ? '-space-x-0.5' : '-space-x-1.5')}>
            {shown.map((p) => (
                <PersonAvatar key={p.id} person={p} size={size} className="ring-background ring-2" />
            ))}
            {rest > 0 && (
                <span
                    className={cn(
                        'bg-muted text-muted-foreground ring-background inline-flex items-center justify-center rounded-full font-medium ring-2',
                        sizes[size],
                    )}
                >
                    +{rest}
                </span>
            )}
        </span>
    );
}
