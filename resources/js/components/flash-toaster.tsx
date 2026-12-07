import { Toaster } from '@/components/ui/sonner';
import type { SharedData } from '@/types';
import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

/** Zeigt Erfolgs-/Fehlermeldungen des Servers ("flash") als kurze Einblendung. */
export function FlashToaster() {
    useEffect(() => {
        return router.on('success', (event) => {
            const flash = (event.detail.page.props as unknown as SharedData).flash;
            if (flash?.success) toast.success(flash.success);
            if (flash?.error) toast.error(flash.error);
        });
    }, []);

    return <Toaster />;
}
