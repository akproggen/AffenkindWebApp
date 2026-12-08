import { swatch } from '@/lib/colors';
import { cn } from '@/lib/utils';
import type { AreaSummary } from '@/types';
import {
    Beer,
    Camera,
    Compass,
    Folder,
    Heart,
    Landmark,
    type LucideIcon,
    Megaphone,
    Music,
    Shield,
    Sparkles,
    Tent,
    Truck,
    Utensils,
    Wallet,
    Zap,
} from 'lucide-react';

export const areaIcons: Record<string, LucideIcon> = {
    compass: Compass,
    beer: Beer,
    sparkles: Sparkles,
    wallet: Wallet,
    music: Music,
    zap: Zap,
    landmark: Landmark,
    tent: Tent,
    utensils: Utensils,
    megaphone: Megaphone,
    shield: Shield,
    truck: Truck,
    camera: Camera,
    heart: Heart,
    folder: Folder,
};

export function AreaIcon({
    area,
    size = 'md',
    className,
}: {
    area: Pick<AreaSummary, 'icon' | 'color'>;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}) {
    const Icon = areaIcons[area.icon] ?? Folder;
    const s = swatch(area.color);
    const box = { sm: 'size-6 rounded-md [&_svg]:size-3.5', md: 'size-9 rounded-lg [&_svg]:size-4.5', lg: 'size-12 rounded-xl [&_svg]:size-6' }[size];
    return (
        <span className={cn('inline-flex shrink-0 items-center justify-center', s.soft, s.text, box, className)} aria-hidden="true">
            <Icon />
        </span>
    );
}
