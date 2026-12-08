import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                <AppLogoIcon className="size-5" />
            </div>
            <div className="ml-1 grid flex-1 text-left leading-tight">
                <span className="font-display truncate text-base font-bold tracking-tight">WAO</span>
                <span className="text-muted-foreground truncate text-[11px]">Wissen · Arbeit · Orientierung</span>
            </div>
        </>
    );
}
