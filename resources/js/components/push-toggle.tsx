import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { getSubscription, isIos, isPushSupported, isStandalone, sendToServer, subscribe, unsubscribe } from '@/lib/push';
import type { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { BellRing } from 'lucide-react';
import { useEffect, useState } from 'react';

export function PushToggle() {
    const { vapidPublicKey } = usePage<SharedData>().props;
    const [enabled, setEnabled] = useState(false);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');

    const supported = isPushSupported();
    const needsInstall = isIos() && !isStandalone();

    useEffect(() => {
        if (!supported) {
            setPermission('unsupported');
            return;
        }
        setPermission(Notification.permission);
        getSubscription()
            .then((s) => setEnabled(s !== null && Notification.permission === 'granted'))
            .catch(() => setEnabled(false));
    }, [supported]);

    const toggle = async (on: boolean) => {
        if (!vapidPublicKey) return;
        setBusy(true);
        setMessage(null);
        try {
            if (on) {
                await subscribe(vapidPublicKey);
                setEnabled(true);
            } else {
                await unsubscribe();
                setEnabled(false);
            }
        } catch (e) {
            setEnabled(false);
            setMessage(e instanceof Error && e.message === 'permission-denied' ? null : 'Das hat nicht geklappt. Bitte versuche es noch einmal.');
        } finally {
            setPermission(Notification.permission);
            setBusy(false);
        }
    };

    const sendTest = async () => {
        setBusy(true);
        setMessage(null);
        const ok = await sendToServer('POST', '/push/test').catch(() => false);
        setMessage(ok ? 'Test gesendet. Er kommt in ein bis zwei Minuten an.' : 'Der Test konnte nicht gesendet werden.');
        setBusy(false);
    };

    let hint: string | null = null;
    let disabled = false;
    if (!vapidPublicKey) {
        hint = 'Push ist auf dem Server noch nicht eingerichtet.';
        disabled = true;
    } else if (needsInstall) {
        hint =
            'Auf dem iPhone funktionieren Push-Nachrichten nur, wenn WAO zum Home-Bildschirm hinzugefügt ist: Teilen-Symbol → ‚Zum Home-Bildschirm‘. Danach WAO von dort öffnen.';
        disabled = true;
    } else if (!supported) {
        hint = 'Dieser Browser unterstützt keine Push-Nachrichten.';
        disabled = true;
    } else if (permission === 'denied') {
        hint =
            'Benachrichtigungen sind für WAO blockiert. Erlaube sie in den Browser- oder Systemeinstellungen (beim Schloss-Symbol neben der Adresse bzw. in den App-Einstellungen) und lade die Seite neu.';
        disabled = true;
    }

    return (
        <div className="space-y-3 rounded-lg border p-3">
            <div className="flex items-center gap-3">
                <BellRing className="text-muted-foreground size-5 shrink-0" aria-hidden="true" />
                <label htmlFor="push-switch" className="flex-1 font-medium">
                    Push-Nachrichten auf diesem Gerät
                </label>
                <Switch id="push-switch" checked={enabled} disabled={disabled || busy} onCheckedChange={toggle} />
            </div>
            {hint && <p className="text-muted-foreground text-sm">{hint}</p>}
            {message && (
                <p className="text-sm" role="status">
                    {message}
                </p>
            )}
            {enabled && (
                <Button type="button" variant="outline" size="sm" onClick={sendTest} disabled={busy}>
                    Test senden
                </Button>
            )}
        </div>
    );
}
