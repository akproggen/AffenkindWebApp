import { Button, type ButtonProps } from '@/components/ui/button';
import { absoluteUrl, whatsappUrl } from '@/lib/share';
import { MessageCircle } from 'lucide-react';

/**
 * Teilen-Knopf für die WhatsApp-Gruppe: öffnet WhatsApp mit fertigem Text und Link.
 * Beispiel: <ShareButton text="🗳 Neue Abstimmung: Bierlieferant 2027, bis Fr 12.3." path={`/polls/${id}`} />
 */
export function ShareButton({ text, path, label = 'In WhatsApp teilen', ...props }: { text: string; path: string; label?: string } & ButtonProps) {
    return (
        <Button variant="outline" size="sm" asChild {...props}>
            <a href={whatsappUrl(text, absoluteUrl(path))} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                <span>{label}</span>
            </a>
        </Button>
    );
}
