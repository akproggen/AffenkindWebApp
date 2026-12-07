import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, ShieldCheck } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function AdminUnlock() {
    const { data, setData, post, processing, errors } = useForm({ password: '' });
    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/admin/unlock', { onFinish: () => setData('password', '') });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin-Modus', href: '/admin/unlock' }]}>
            <Head title="Admin-Modus" />
            <div className="mx-auto max-w-md space-y-6">
                <PageHeader
                    title="Admin-Modus"
                    description="Mit dem Admin-Passwort kannst du Veranstaltungen und Bereiche anlegen, Personen verwalten und Passwörter ändern. Der Modus gilt bis zu 12 Stunden auf diesem Gerät."
                />
                <form onSubmit={submit} className="bg-card space-y-4 rounded-xl border p-5">
                    <div className="grid gap-2">
                        <Label htmlFor="password">Admin-Passwort</Label>
                        <Input
                            id="password"
                            type="password"
                            autoFocus
                            required
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                        />
                        <InputError message={errors.password} />
                    </div>
                    <Button type="submit" className="w-full" disabled={processing}>
                        {processing ? <LoaderCircle className="animate-spin" /> : <ShieldCheck />}
                        Freischalten
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
