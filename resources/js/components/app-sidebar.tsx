import { areaIcons } from '@/components/area-icon';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { swatch } from '@/lib/colors';
import { cn } from '@/lib/utils';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { CalendarDays, ChartLine, Folder, GanttChart, Home, Images, ListChecks, ShieldCheck, Vote } from 'lucide-react';
import AppLogo from './app-logo';

export const mainNavItems: NavItem[] = [
    { title: 'Start', url: '/start', icon: Home },
    { title: 'Veranstaltungen', url: '/events', icon: CalendarDays },
    { title: 'Meine Aufgaben', url: '/my-tasks', icon: ListChecks },
    { title: 'Galerie', url: '/gallery', icon: Images },
    { title: 'Auswertung', url: '/stats', icon: ChartLine },
];

export function AppSidebar() {
    const { currentEvent, auth } = usePage<SharedData>().props;

    const eventItems: NavItem[] = currentEvent
        ? [
              { title: 'Übersicht', url: `/events/${currentEvent.id}`, icon: CalendarDays },
              { title: 'Timeline', url: `/events/${currentEvent.id}/timeline`, icon: GanttChart },
              { title: 'Abstimmungen', url: `/events/${currentEvent.id}/polls`, icon: Vote },
          ]
        : [];

    const areaItems: NavItem[] = (currentEvent?.areas ?? []).map((a) => ({
        title: a.name,
        url: `/areas/${a.id}`,
        icon: areaIcons[a.icon] ?? Folder,
    }));

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/start" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
                {currentEvent && (
                    <>
                        <NavMain items={eventItems} label={currentEvent.title} />
                        {areaItems.length > 0 && <NavMain items={areaItems} label="Bereiche" />}
                    </>
                )}
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild tooltip={{ children: 'Admin' }}>
                            <Link href={auth.isAdmin ? '/admin' : '/admin/unlock'}>
                                <ShieldCheck className={cn(auth.isAdmin && swatch('orange').text)} />
                                <span>{auth.isAdmin ? 'Admin-Bereich' : 'Admin-Modus'}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
