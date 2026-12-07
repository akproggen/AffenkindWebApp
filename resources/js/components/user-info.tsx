import { PersonAvatar } from '@/components/person-avatar';
import { type Person } from '@/types';

export function UserInfo({ user, subtitle }: { user: Person; subtitle?: string }) {
    return (
        <>
            <PersonAvatar person={user} size="md" />
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                {subtitle && <span className="text-muted-foreground truncate text-xs">{subtitle}</span>}
            </div>
        </>
    );
}
