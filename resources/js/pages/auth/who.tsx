import InputError from '@/components/input-error';
import { PersonAvatar } from '@/components/person-avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import type { Person } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { LoaderCircle, Search, UserPlus } from 'lucide-react';
import { FormEventHandler, useMemo, useState } from 'react';

export default function Who({ people }: { people: Person[] }) {
    const [filter, setFilter] = useState('');
    const [creating, setCreating] = useState(people.length === 0);
    const [selecting, setSelecting] = useState<number | null>(null);
    const { data, setData, post, processing, errors } = useForm({ name: '' });

    const shown = useMemo(() => {
        const f = filter.trim().toLowerCase();
        return f ? people.filter((p) => p.name.toLowerCase().includes(f)) : people;
    }, [filter, people]);

    const select = (person: Person) => {
        setSelecting(person.id);
        router.post(`/wer-bist-du/${person.id}`, {}, { onFinish: () => setSelecting(null) });
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/wer-bist-du');
    };

    return (
        <AuthLayout title="Wer bist du?" description="Tippe auf deinen Namen. Dein Gerät merkt sich das.">
            <Head title="Wer bist du?" />

            {people.length > 8 && (
                <div className="relative">
                    <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden="true" />
                    <Input
                        className="h-11 pl-9"
                        placeholder="Namen suchen"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        aria-label="Namen suchen"
                    />
                </div>
            )}

            {people.length > 0 && (
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {shown.map((person) => (
                        <li key={person.id}>
                            <button
                                type="button"
                                onClick={() => select(person)}
                                disabled={selecting !== null}
                                className="bg-card hover:border-primary hover:bg-accent focus-visible:ring-ring flex w-full items-center gap-2.5 rounded-xl border px-3 py-3 text-left font-medium shadow-xs transition focus-visible:ring-2 focus-visible:outline-none disabled:opacity-60"
                            >
                                <PersonAvatar person={person} size="md" />
                                <span className="min-w-0 truncate">{person.name}</span>
                                {selecting === person.id && <LoaderCircle className="ml-auto size-4 animate-spin" />}
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {creating ? (
                <form onSubmit={submit} className="bg-card space-y-3 rounded-xl border p-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">
                            {people.length === 0 ? 'Du bist die erste Person hier. Dein Spitzname:' : 'Neu hier? Dein Spitzname:'}
                        </Label>
                        <Input
                            id="name"
                            autoFocus
                            required
                            maxLength={40}
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="So kennen dich die anderen"
                            className="h-11"
                        />
                        <InputError message={errors.name} />
                        <p className="text-muted-foreground text-xs">
                            Bitte nur einmal anlegen. Auf weiteren Geräten wählst du deinen Namen einfach oben aus.
                        </p>
                    </div>
                    <Button type="submit" className="w-full" disabled={processing}>
                        {processing && <LoaderCircle className="animate-spin" />}
                        Los geht's
                    </Button>
                </form>
            ) : (
                <Button variant="ghost" onClick={() => setCreating(true)} className="mx-auto">
                    <UserPlus />
                    Mein Name fehlt – ich bin neu
                </Button>
            )}
        </AuthLayout>
    );
}
