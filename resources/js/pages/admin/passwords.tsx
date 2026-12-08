import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, TriangleAlert } from 'lucide-react';
import { FormEventHandler } from 'react';

function PasswordForm({ kind, title, description, warning }: { kind: 'group' | 'admin'; title: string; description: string; warning?: string }) {
    const field = `${kind}_password` as 'group_password' | 'admin_password';
    const confirmField = `${kind}_password_confirmation` as 'group_password_confirmation' | 'admin_password_confirmation';
    const form = useForm<Record<string, string>>({ [field]: '', [confirmField]: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.put('/admin/passwords', { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={submit} className="bg-card space-y-4 rounded-xl border p-5">
            <div>
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="text-muted-foreground text-sm">{description}</p>
            </div>
            {warning && (
                <div className="border-destructive/40 bg-destructive/5 flex gap-2 rounded-lg border p-3 text-sm">
                    <TriangleAlert className="text-destructive mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <p>{warning}</p>
                </div>
            )}
            <div className="grid gap-2">
                <Label htmlFor={`${kind}-pw`}>Neues Passwort</Label>
                <Input
                    id={`${kind}-pw`}
                    type="password"
                    autoComplete="new-password"
                    required
                    value={form.data[field]}
                    onChange={(e) => form.setData(field, e.target.value)}
                />
                <InputError message={form.errors[field]} />
            </div>
            <div className="grid gap-2">
                <Label htmlFor={`${kind}-pw2`}>Passwort wiederholen</Label>
                <Input
                    id={`${kind}-pw2`}
                    type="password"
                    autoComplete="new-password"
                    required
                    value={form.data[confirmField]}
                    onChange={(e) => form.setData(confirmField, e.target.value)}
                />
            </div>
            <Button disabled={form.processing}>
                {form.processing && <LoaderCircle className="animate-spin" />}
                Passwort ändern
            </Button>
        </form>
    );
}

export default function Passwords() {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin' },
                { title: 'Passwörter', href: '/admin/passwords' },
            ]}
        >
            <Head title="Passwörter" />
            <div className="mx-auto max-w-xl space-y-6">
                <PageHeader title="Passwörter" />
                <PasswordForm
                    kind="group"
                    title="Gruppenpasswort"
                    description="Damit kommen alle in WAO hinein (mindestens 6 Zeichen)."
                    warning="Achtung: Nach der Änderung werden alle Geräte abgemeldet, auch dieses. Alle müssen sich mit dem neuen Passwort neu anmelden."
                />
                <PasswordForm kind="admin" title="Admin-Passwort" description="Schaltet den Admin-Modus frei (mindestens 8 Zeichen)." />
            </div>
        </AppLayout>
    );
}
