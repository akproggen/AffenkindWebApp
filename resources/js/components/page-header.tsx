import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export function PageHeader({
    title,
    description,
    actions,
    eyebrow,
    className,
}: {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    eyebrow?: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-3', className)}>
            <div className="min-w-0 space-y-1">
                {eyebrow && <div className="text-muted-foreground text-sm">{eyebrow}</div>}
                <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">{title}</h1>
                {description && <div className="text-muted-foreground max-w-2xl">{description}</div>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}

export function Section({
    title,
    actions,
    children,
    className,
}: {
    title?: ReactNode;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section className={cn('space-y-3', className)}>
            {(title || actions) && (
                <div className="flex items-center justify-between gap-3">
                    {title && <h2 className="text-lg font-semibold">{title}</h2>}
                    {actions}
                </div>
            )}
            {children}
        </section>
    );
}
