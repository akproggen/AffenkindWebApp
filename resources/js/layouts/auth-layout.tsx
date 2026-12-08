import AppLogoIcon from '@/components/app-logo-icon';
import { FlashToaster } from '@/components/flash-toaster';

export default function AuthLayout({ children, title, description }: { children: React.ReactNode; title: string; description?: string }) {
    return (
        <div className="bg-background flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-md">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <div className="bg-primary text-primary-foreground flex size-14 items-center justify-center rounded-2xl shadow-sm">
                            <AppLogoIcon className="size-9" />
                        </div>
                        <div className="space-y-1">
                            <p className="font-display text-muted-foreground text-sm font-semibold tracking-[0.2em] uppercase">
                                WAO · Wissen Arbeit Orientierung
                            </p>
                            <h1 className="text-2xl font-semibold">{title}</h1>
                            {description && <p className="text-muted-foreground">{description}</p>}
                        </div>
                    </div>
                    {children}
                </div>
            </div>
            <FlashToaster />
        </div>
    );
}
