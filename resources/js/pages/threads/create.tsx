import { AreaIcon } from '@/components/area-icon';
import { FilePicker } from '@/components/file-picker';
import InputError from '@/components/input-error';
import { MarkdownEditor } from '@/components/markdown-editor';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import type { AreaSummary, EventSummary, Person } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';

export default function ThreadCreate({ event, area, people }: { event: EventSummary; area: AreaSummary; people: Person[] }) {
    const { data, setData, post, processing, errors } = useForm<{ title: string; body: string; attachments: File[] }>({
        title: '',
        body: '',
        attachments: [],
    });

    return (
        <AppLayout
            breadcrumbs={[
                { title: event.title, href: `/events/${event.id}` },
                { title: area.name, href: `/areas/${area.id}` },
                { title: 'Neuer Thread', href: `/areas/${area.id}/threads/create` },
            ]}
        >
            <Head title="Neuer Thread" />
            <div className="mx-auto max-w-3xl space-y-6">
                <PageHeader
                    eyebrow={
                        <span className="inline-flex items-center gap-2">
                            <AreaIcon area={area} size="sm" /> {area.name}
                        </span>
                    }
                    title="Neuer Thread"
                    description="Ein Thema, eine Diskussion. Wenn etwas entschieden ist, haltet ihr den Beschluss oben im Thread fest."
                />
                <form
                    className="space-y-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        post(`/areas/${area.id}/threads`, { forceFormData: true });
                    }}
                >
                    <div className="grid gap-2">
                        <Label htmlFor="title">Worum geht's?</Label>
                        <Input
                            id="title"
                            required
                            maxLength={160}
                            autoFocus
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="z. B. Welcher Getränkelieferant 2027?"
                        />
                        <InputError message={errors.title} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="body">Beschreibung</Label>
                        <MarkdownEditor
                            id="body"
                            value={data.body}
                            onChange={(v) => setData('body', v)}
                            people={people}
                            rows={8}
                            placeholder="Hintergrund, Optionen, Fragen …"
                        />
                        <InputError message={errors.body} />
                    </div>
                    <FilePicker files={data.attachments} onChange={(f) => setData('attachments', f)} />
                    <InputError message={errors.attachments ?? Object.entries(errors).find(([k]) => k.startsWith('attachments.'))?.[1]} />
                    <div className="flex gap-2">
                        <Button type="submit" disabled={processing}>
                            {processing && <LoaderCircle className="animate-spin" />}
                            Thread starten
                        </Button>
                        <Button variant="ghost" asChild>
                            <Link href={`/areas/${area.id}`}>Abbrechen</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
