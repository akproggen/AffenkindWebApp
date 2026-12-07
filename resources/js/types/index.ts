import { LucideIcon } from 'lucide-react';

/** Eine Person (Spitzname + Farbe). */
export interface Person {
    id: number;
    name: string;
    color: string;
}

export interface AuthUser extends Person {
    notify_level: 'all' | 'areas' | 'mentions';
}

export interface Auth {
    user: AuthUser;
    isAdmin: boolean;
}

export type EventType = 'party' | 'festival';
export type EventStatus = 'planning' | 'running' | 'done';

export interface EventSummary {
    id: number;
    title: string;
    type: EventType;
    year: number;
    starts_on: string;
    ends_on: string | null;
    location: string | null;
    status: EventStatus;
}

export interface AreaSummary {
    id: number;
    event_id: number;
    name: string;
    icon: string;
    color: string;
}

export interface ThreadListItem {
    id: number;
    title: string;
    status: 'open' | 'decided';
    is_pinned: boolean;
    posts_count: number | null;
    last_activity_at: string | null;
    author: Person | null;
    unread: boolean;
    area: AreaSummary | null;
    event: EventSummary | null;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    auth: Auth;
    flash: { success?: string | null; error?: string | null };
    unreadNotifications: number;
    currentEvent: (EventSummary & { areas: AreaSummary[] }) | null;
    vapidPublicKey: string | null;
    ziggy: { location: string; [key: string]: unknown };
    [key: string]: unknown;
}

/** Alte Starterkit-Bezeichnung, in einigen Komponenten noch verwendet. */
export type User = AuthUser;
