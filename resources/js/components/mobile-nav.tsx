import { isActiveUrl } from '@/components/nav-main';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { Link, usePage } from '@inertiajs/react';
import { CalendarDays, Home, Images, ListChecks, Menu } from 'lucide-react';

const items = [
    { title: 'Start', url: '/start', icon: Home },
    { title: 'Events', url: '/events', icon: CalendarDays },
    { title: 'Aufgaben', url: '/my-tasks', icon: ListChecks },
    { title: 'Galerie', url: '/gallery', icon: Images },
];

/** Tab-Leiste am Handy (wie eine App); "Mehr" öffnet die komplette Navigation. */
export function MobileNav() {
    const page = usePage();
    const { setOpenMobile } = useSidebar();

    return (
        <nav
            className="bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
            aria-label="Hauptnavigation"
        >
            <ul className="grid grid-cols-5">
                {items.map((item) => {
                    const active = isActiveUrl(page.url, item.url) || (item.url === '/events' && /^\/(events|areas|threads|polls)/.test(page.url));
                    return (
                        <li key={item.url}>
                            <Link
                                href={item.url}
                                prefetch
                                className={cn(
                                    'flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium',
                                    active ? 'text-primary' : 'text-muted-foreground',
                                )}
                            >
                                <item.icon className="size-5" aria-hidden="true" />
                                {item.title}
                            </Link>
                        </li>
                    );
                })}
                <li>
                    <button
                        type="button"
                        onClick={() => setOpenMobile(true)}
                        className="text-muted-foreground flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium"
                    >
                        <Menu className="size-5" aria-hidden="true" />
                        Mehr
                    </button>
                </li>
            </ul>
        </nav>
    );
}
