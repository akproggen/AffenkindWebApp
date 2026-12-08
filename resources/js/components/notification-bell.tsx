import { Button } from '@/components/ui/button';
import type { SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';

export function NotificationBell() {
    const { unreadNotifications } = usePage<SharedData>().props;
    return (
        <Button variant="ghost" size="icon" asChild className="relative">
            <Link href="/notifications" aria-label={`Benachrichtigungen${unreadNotifications ? ` (${unreadNotifications} neu)` : ''}`}>
                <Bell className="!size-5" />
                {unreadNotifications > 0 && (
                    <span className="bg-primary text-primary-foreground absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-4 font-semibold">
                        {unreadNotifications > 99 ? '99+' : unreadNotifications}
                    </span>
                )}
            </Link>
        </Button>
    );
}
