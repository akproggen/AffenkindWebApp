import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { PersonAvatar } from '@/components/person-avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import AppLayout from '@/layouts/app-layout';
import { swatch } from '@/lib/colors';
import { formatDate, timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Person } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { GitMerge, Pencil, TriangleAlert } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

interface AdminPerson extends Person {
    is_active: boolean;
    posts_count: number;
    areas_count: number;
    last_seen_at: string | null;
    created_at: string;
}

const selectClass =
    'border-input bg-background h-11 w-full rounded-md border px-3 text-base shadow-xs md:h-9 md:text-sm focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none';

function EditDialog({ person, colors, onClose }: { person: AdminPerson | null; colors: string[]; onClose: () => void }) {
    const form = useForm({ name: person?.name ?? '', color: person?.color ?? 'slate', is_active: person?.is_active ?? true });
    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!person) return;
        form.put(`/admin/people/${person.id}`, { preserveScroll: true, onSuccess: onClose });
    };
    return (
        <Dialog open={person !== null} onOpenChange={(o) => !o && onClose()}>
            <DialogContent>
                <form onSubmit={submit} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle>Person bearbeiten</DialogTitle>
                        <DialogDescription>Name, Farbe und ob die Person noch Zugang hat.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="person-name">Name</Label>
                        <Input
                            id="person-name"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            required
                            maxLength={40}
                        />
                        <InputError message={form.errors.name} />
                    </div>
                    <div className="space-y-2" role="group" aria-label="Farbe">
                        <div className="text-sm font-medium">Farbe</div>
                        <div className="flex flex-wrap gap-2">
                            {colors.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    aria-label={c}
                                    aria-pressed={form.data.color === c}
                                    onClick={() => form.setData('color', c)}
                                    className={cn(
                                        'ring-offset-background size-8 rounded-full ring-offset-2',
                                        swatch(c).dot,
                                        form.data.color === c && 'ring-foreground ring-2',
                                    )}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
                        <label htmlFor="person-active" className="text-sm">
                            <span className="block font-medium">Aktiv</span>
                            <span className="text-muted-foreground block">Inaktive Personen werden abgemeldet und bekommen keine Nachrichten.</span>
                        </label>
                        <Switch id="person-active" checked={form.data.is_active} onCheckedChange={(v) => form.setData('is_active', v)} />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Abbrechen
                        </Button>
                        <Button disabled={form.processing}>Speichern</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function MergeDialog({ person, people, onClose }: { person: AdminPerson | null; people: AdminPerson[]; onClose: () => void }) {
    const [target, setTarget] = useState('');
    const others = people.filter((p) => p.id !== person?.id);
    const into = others.find((p) => String(p.id) === target);
    return (
        <Dialog open={person !== null} onOpenChange={(o) => !o && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{person ? `„${person.name}“ zusammenführen` : 'Zusammenführen'}</DialogTitle>
                    <DialogDescription>
                        Für Duplikate wie „jonas“ und „Jonas“: Alle Beiträge, Aufgaben und Mitgliedschaften wandern zur gewählten Person.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-2">
                    <Label htmlFor="merge-target">Zusammenführen mit</Label>
                    <select id="merge-target" className={selectClass} value={target} onChange={(e) => setTarget(e.target.value)}>
                        <option value="">Person wählen …</option>
                        {others.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="border-destructive/40 bg-destructive/5 flex gap-2 rounded-lg border p-3 text-sm">
                    <TriangleAlert className="text-destructive mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <p>
                        Das kann nicht rückgängig gemacht werden. „{person?.name}“ wird danach gelöscht, alle Inhalte gehören dann{' '}
                        {into ? `„${into.name}“` : 'der gewählten Person'}.
                    </p>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Abbrechen
                    </Button>
                    <Button
                        variant="destructive"
                        disabled={!into}
                        onClick={() =>
                            person &&
                            router.post(`/admin/people/${person.id}/merge`, { into_id: target }, { preserveScroll: true, onSuccess: onClose })
                        }
                    >
                        <GitMerge /> Endgültig zusammenführen
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function People({ people, colors }: { people: AdminPerson[]; colors: string[] }) {
    const [editing, setEditing] = useState<AdminPerson | null>(null);
    const [merging, setMerging] = useState<AdminPerson | null>(null);

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin' },
                { title: 'Personen', href: '/admin/people' },
            ]}
        >
            <Head title="Personen" />
            <div className="space-y-6">
                <PageHeader title="Personen" description="Alle, die sich schon einmal mit einem Namen angemeldet haben." />
                <ul className="divide-y rounded-xl border">
                    {people.map((p) => (
                        <li key={p.id} className={cn('flex flex-wrap items-center gap-3 p-3', !p.is_active && 'opacity-60')}>
                            <PersonAvatar person={p} size="md" />
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 font-medium">
                                    {p.name}
                                    {!p.is_active && <Badge variant="secondary">inaktiv</Badge>}
                                </div>
                                <div className="text-muted-foreground text-sm">
                                    {p.posts_count} Beiträge · {p.areas_count} Bereiche ·{' '}
                                    {p.last_seen_at ? `zuletzt ${timeAgo(p.last_seen_at)}` : 'noch nie online'} · seit {formatDate(p.created_at)}
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => setEditing(p)}>
                                    <Pencil /> Bearbeiten
                                </Button>
                                <Button variant="outline" size="sm" onClick={() => setMerging(p)}>
                                    <GitMerge /> Zusammenführen
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
            <EditDialog key={`e${editing?.id}`} person={editing} colors={colors} onClose={() => setEditing(null)} />
            <MergeDialog key={`m${merging?.id}`} person={merging} people={people} onClose={() => setMerging(null)} />
        </AppLayout>
    );
}
