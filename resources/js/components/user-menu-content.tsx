import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { type Person } from '@/types';
import { Link } from '@inertiajs/react';
import { Bell, LogOut, Settings, UserRound } from 'lucide-react';

export function UserMenuContent({ user }: { user: Person }) {
    const cleanup = useMobileNavigation();

    return (
        <>
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <UserInfo user={user} subtitle="Das bist du" />
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
                <DropdownMenuItem asChild>
                    <Link className="block w-full" href="/settings/profile" prefetch onClick={cleanup}>
                        <Settings className="mr-2" />
                        Einstellungen
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link className="block w-full" href="/notifications" onClick={cleanup}>
                        <Bell className="mr-2" />
                        Benachrichtigungen
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link className="block w-full" method="post" href="/person-wechseln" as="button" onClick={cleanup}>
                    <UserRound className="mr-2" />
                    Person wechseln
                </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
                <Link className="block w-full" method="post" href="/logout" as="button" onClick={cleanup}>
                    <LogOut className="mr-2" />
                    Abmelden
                </Link>
            </DropdownMenuItem>
        </>
    );
}
