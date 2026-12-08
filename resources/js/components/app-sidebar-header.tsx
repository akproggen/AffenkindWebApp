import { Breadcrumbs } from '@/components/breadcrumbs';
import { NotificationBell } from '@/components/notification-bell';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Link } from '@inertiajs/react';
import AppLogoIcon from './app-logo-icon';

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    return (
        <header className="border-sidebar-border/50 bg-background/90 sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b px-3 backdrop-blur transition-[width,height] ease-linear md:static md:h-16 md:bg-transparent md:px-4 md:backdrop-blur-none">
            <SidebarTrigger className="-ml-1 hidden md:inline-flex" />
            <Link href="/start" className="text-primary flex items-center md:hidden" aria-label="Zur Startseite">
                <AppLogoIcon className="size-7" />
            </Link>
            <div className="min-w-0 flex-1">
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            <NotificationBell />
        </header>
    );
}
