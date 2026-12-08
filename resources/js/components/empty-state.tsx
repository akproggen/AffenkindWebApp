import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({
    icon: Icon,
    title,
    children,
    className,
}: {
    icon?: LucideIcon;
    title: string;
    children?: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-6 py-10 text-center', className)}>
            {Icon && <Icon className="text-muted-foreground/60 size-8" aria-hidden="true" />}
            <p className="font-medium">{title}</p>
            {children && <div className="text-muted-foreground max-w-sm text-sm">{children}</div>}
        </div>
    );
}
