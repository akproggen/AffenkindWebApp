import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

export function isActiveUrl(current: string, url: string): boolean {
    const path = current.split('?')[0];
    return path === url || (url !== '/' && path.startsWith(url + '/'));
}

export function NavMain({ items = [], label }: { items: NavItem[]; label?: string }) {
    const page = usePage();
    // nur der genaueste Treffer der Gruppe wird markiert (z. B. „Timeline“ statt zusätzlich „Übersicht“)
    const active = items.filter((item) => isActiveUrl(page.url, item.url)).sort((a, b) => b.url.length - a.url.length)[0]?.url;
    return (
        <SidebarGroup className="px-2 py-0">
            {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.url}>
                        <SidebarMenuButton asChild isActive={item.url === active} tooltip={{ children: item.title }}>
                            <Link href={item.url} prefetch>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
