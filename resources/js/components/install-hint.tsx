import { Button } from '@/components/ui/button';
import { isIos, isMobile, isStandalone } from '@/lib/push';
import { Download, Share, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const KEY = 'wao-install-hint-dismissed';

type InstallPrompt = Event & { prompt: () => Promise<void> };

/** Hinweis auf dem Handy: WAO zum Home-Bildschirm hinzufügen (nur im Browser, nicht als installierte App). */
export function InstallHint() {
    const [visible, setVisible] = useState(false);
    const [prompt, setPrompt] = useState<InstallPrompt | null>(null);

    useEffect(() => {
        if (isMobile() && !isStandalone() && localStorage.getItem(KEY) !== '1') setVisible(true);
        const onPrompt = (e: Event) => {
            e.preventDefault();
            setPrompt(e as InstallPrompt);
        };
        window.addEventListener('beforeinstallprompt', onPrompt);
        return () => window.removeEventListener('beforeinstallprompt', onPrompt);
    }, []);

    if (!visible) return null;

    const dismiss = () => {
        localStorage.setItem(KEY, '1');
        setVisible(false);
    };

    return (
        <div className="bg-card relative rounded-xl border p-4 pr-12">
            <button
                type="button"
                onClick={dismiss}
                aria-label="Hinweis schließen"
                className="text-muted-foreground absolute top-1 right-1 flex size-11 items-center justify-center"
            >
                <X className="size-4" />
            </button>
            <p className="font-medium">WAO als App nutzen</p>
            {isIos() ? (
                <p className="text-muted-foreground mt-1 text-sm">
                    Tippe auf das Teilen-Symbol <Share className="inline size-4 align-text-bottom" aria-hidden="true" /> und dann auf ‚Zum
                    Home-Bildschirm‘. So öffnet sich WAO wie eine App und du bekommst Push-Nachrichten.
                </p>
            ) : prompt ? (
                <div className="mt-2 space-y-2">
                    <p className="text-muted-foreground text-sm">Installiere WAO auf deinem Gerät, dann öffnet es sich wie eine App.</p>
                    <Button
                        size="sm"
                        onClick={async () => {
                            await prompt.prompt();
                            setPrompt(null);
                            dismiss();
                        }}
                    >
                        <Download /> Installieren
                    </Button>
                </div>
            ) : (
                <p className="text-muted-foreground mt-1 text-sm">
                    Öffne das Browser-Menü (drei Punkte) und wähle ‚App installieren‘ oder ‚Zum Startbildschirm hinzufügen‘.
                </p>
            )}
        </div>
    );
}
