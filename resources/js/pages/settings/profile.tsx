import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { PersonAvatar } from '@/components/person-avatar';
import { PushToggle } from '@/components/push-toggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { swatch } from '@/lib/colors';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';

const levels = [
    { value: 'all', label: 'Alles', description: 'Jeder neue Thread, jede Antwort, jede Abstimmung.' },
    {
        value: 'areas',
        label: 'Meine Bereiche',
        description: 'Neues aus Bereichen, in denen du dabei bist, und aus Threads, in denen du mitschreibst.',
    },
    { value: 'mentions', label: 'Nur das Nötigste', description: 'Nur wenn dich jemand @erwähnt, dir etwas zuweist oder eine Abstimmung läuft.' },
] as const;

export default function Profile({ colors, notifyLevel }: { colors: string[]; notifyLevel: string }) {
    const { auth } = usePage<SharedData>().props;
    const { data, setData, patch, errors, processing } = useForm({
        name: auth.user.name,
        color: auth.user.color,
        notify_level: notifyLevel,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch('/settings/profile', { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Einstellungen', href: '/settings/profile' }]}>
            <Head title="Einstellungen" />
            <SettingsLayout>
                <form onSubmit={submit} className="space-y-10">
                    <div className="space-y-6">
                        <HeadingSmall title="Dein Spitzname" description="So sehen dich die anderen." />
                        <div className="flex items-center gap-4">
                            <PersonAvatar person={{ id: auth.user.id, name: data.name || '?', color: data.color }} size="lg" />
                            <div className="grid flex-1 gap-2">
                                <Label htmlFor="name">Name</Label>
                                <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} required maxLength={40} />
                                <InputError message={errors.name} />
                            </div>
                        </div>
                        <fieldset className="space-y-2">
                            <legend className="text-sm font-medium">Farbe</legend>
                            <div className="flex flex-wrap gap-2">
                                {colors.map((c) => (
                                    <button
                                        key={c}
                                        type="button"
                                        aria-label={c}
                                        aria-pressed={data.color === c}
                                        onClick={() => setData('color', c)}
                                        className={cn(
                                            'ring-offset-background size-8 rounded-full ring-offset-2',
                                            swatch(c).dot,
                                            data.color === c && 'ring-foreground ring-2',
                                        )}
                                    />
                                ))}
                            </div>
                        </fieldset>
                    </div>

                    <div className="space-y-4">
                        <HeadingSmall title="Benachrichtigungen" description="Worüber willst du benachrichtigt werden (Glocke und Push)?" />
                        <RadioGroup value={data.notify_level} onValueChange={(v) => setData('notify_level', v)} className="gap-3">
                            {levels.map((l) => (
                                <label
                                    key={l.value}
                                    className="has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent/50 flex cursor-pointer items-start gap-3 rounded-lg border p-3"
                                >
                                    <RadioGroupItem value={l.value} className="mt-1" />
                                    <span>
                                        <span className="block font-medium">{l.label}</span>
                                        <span className="text-muted-foreground block text-sm">{l.description}</span>
                                    </span>
                                </label>
                            ))}
                        </RadioGroup>
                        <PushToggle />
                    </div>

                    <Button disabled={processing}>Speichern</Button>
                </form>
            </SettingsLayout>
        </AppLayout>
    );
}
