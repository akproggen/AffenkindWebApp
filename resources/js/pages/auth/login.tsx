import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function Login({ configured }: { configured: boolean }) {
    const { data, setData, post, processing, errors } = useForm({ password: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/login', { onFinish: () => setData('password', '') });
    };

    return (
        <AuthLayout title="Willkommen" description="Gib das Gruppenpasswort ein, das du von der Orga bekommen hast.">
            <Head title="Anmelden" />
            {!configured && (
                <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
                    Die App ist noch nicht eingerichtet. Auf dem Server einmal <code>php artisan wao:setup</code> ausführen.
                </p>
            )}
            <form className="flex flex-col gap-4" onSubmit={submit}>
                <div className="grid gap-2">
                    <Label htmlFor="password">Gruppenpasswort</Label>
                    <Input
                        id="password"
                        type="password"
                        required
                        autoFocus
                        autoComplete="current-password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className="h-12 text-base"
                    />
                    <InputError message={errors.password} />
                </div>
                <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={processing}>
                    {processing && <LoaderCircle className="animate-spin" />}
                    Weiter
                </Button>
            </form>
        </AuthLayout>
    );
}
