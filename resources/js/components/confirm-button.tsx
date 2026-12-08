import { Button, type ButtonProps } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { type ReactNode, useState } from 'react';

/** Knopf mit Sicherheitsabfrage, z. B. zum Löschen. */
export function ConfirmButton({
    title,
    description,
    confirmLabel = 'Ja, löschen',
    onConfirm,
    children,
    ...buttonProps
}: {
    title: string;
    description?: ReactNode;
    confirmLabel?: string;
    onConfirm: () => void;
    children: ReactNode;
} & ButtonProps) {
    const [open, setOpen] = useState(false);
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button {...buttonProps}>{children}</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    {description && <DialogDescription>{description}</DialogDescription>}
                </DialogHeader>
                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button variant="outline">Abbrechen</Button>
                    </DialogClose>
                    <Button
                        variant="destructive"
                        onClick={() => {
                            setOpen(false);
                            onConfirm();
                        }}
                    >
                        {confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
