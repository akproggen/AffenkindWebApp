import { AreaIcon } from '@/components/area-icon';
import { ConfirmButton } from '@/components/confirm-button';
import InputError from '@/components/input-error';
import { Markdown } from '@/components/markdown';
import { AvatarStack } from '@/components/person-avatar';
import { ShareButton } from '@/components/share-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Link, router } from '@inertiajs/react';
import { formatDistanceToNowStrict, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { Check, CircleHelp, LoaderCircle, Lock, Pencil, Trash2, Trophy, X } from 'lucide-react';
import { useState } from 'react';
import type { PollOption, PollSummary, VoteValue } from './types';

/** "endet in 3 Tagen" / "beendet am …" */
export function deadlineLabel(poll: Pick<PollSummary, 'closes_at' | 'closed_at' | 'is_open'>): string | null {
    if (!poll.is_open) return poll.closed_at ? `beendet ${formatDateTime(poll.closed_at)}` : 'beendet';
    if (!poll.closes_at) return 'ohne Frist';
    return `endet in ${formatDistanceToNowStrict(parseISO(poll.closes_at), { locale: de })}`;
}

export function pollShareText(poll: Pick<PollSummary, 'title' | 'closes_at'>): string {
    return `🗳 Abstimmung: ${poll.title}${poll.closes_at ? `, bis ${formatDateTime(poll.closes_at)}` : ''}`;
}

const valueMeta: Record<VoteValue, { label: string; icon: typeof Check; on: string; dot: string }> = {
    yes: { label: 'Ja', icon: Check, on: 'bg-emerald-600 text-white border-emerald-600', dot: 'text-emerald-600' },
    maybe: { label: 'Vielleicht', icon: CircleHelp, on: 'bg-amber-500 text-white border-amber-500', dot: 'text-amber-600' },
    no: { label: 'Nein', icon: X, on: 'bg-rose-600 text-white border-rose-600', dot: 'text-rose-600' },
};

export function PollCard({
    poll,
    showArea = true,
    linkTitle = true,
    showTitle = true,
}: {
    poll: PollSummary;
    showArea?: boolean;
    linkTitle?: boolean;
    showTitle?: boolean;
}) {
    const [editing, setEditing] = useState(!poll.has_voted && poll.is_open);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [single, setSingle] = useState<number | null>(poll.options.find((o) => o.my_value)?.id ?? null);
    const [multi, setMulti] = useState<number[]>(poll.options.filter((o) => o.my_value).map((o) => o.id));
    const [answers, setAnswers] = useState<Record<number, VoteValue>>(
        Object.fromEntries(poll.options.filter((o) => o.my_value).map((o) => [o.id, o.my_value as VoteValue])),
    );

    const showForm = poll.is_open && editing;
    const canSubmit = poll.type === 'multiple' ? multi.length > 0 : poll.type === 'date' ? Object.keys(answers).length > 0 : single !== null;
    const deadline = deadlineLabel(poll);
    const leaders = poll.options.filter((o) => poll.leaders.includes(o.id));

    function submit() {
        const payload = poll.type === 'multiple' ? { option_ids: multi } : poll.type === 'date' ? { answers } : { option_id: single };
        setProcessing(true);
        setError(null);
        router.post(`/polls/${poll.id}/vote`, payload, {
            preserveScroll: true,
            onSuccess: () => setEditing(false),
            onError: (errors) => setError(Object.values(errors)[0] ?? 'Das hat nicht geklappt.'),
            onFinish: () => setProcessing(false),
        });
    }

    return (
        <article className="bg-card space-y-4 rounded-xl border p-4 shadow-xs">
            <header className="space-y-2">
                <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    {showArea && (
                        <Link href={`/areas/${poll.area.id}?tab=polls`} className="inline-flex items-center gap-1.5 hover:underline">
                            <AreaIcon area={poll.area} size="sm" /> {poll.area.name}
                        </Link>
                    )}
                    <Badge variant={poll.is_open ? 'default' : 'secondary'} className="gap-1">
                        {!poll.is_open && <Lock className="size-3" aria-hidden="true" />}
                        {poll.is_open ? 'Offen' : 'Beendet'}
                    </Badge>
                    {deadline && <span>{deadline}</span>}
                </div>
                {showTitle && (
                    <h3 className="text-base leading-snug font-semibold text-balance">
                        {linkTitle ? (
                            <Link href={`/polls/${poll.id}`} className="hover:underline">
                                {poll.title}
                            </Link>
                        ) : (
                            poll.title
                        )}
                    </h3>
                )}
                {poll.description && <Markdown className="text-sm">{poll.description}</Markdown>}
            </header>

            {showForm ? (
                <form
                    className="space-y-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        submit();
                    }}
                >
                    {poll.type === 'date' ? (
                        <DateVoteGrid options={poll.options} answers={answers} onChange={setAnswers} />
                    ) : (
                        <fieldset className="space-y-2">
                            <legend className="sr-only">{poll.type === 'multiple' ? 'Mehrere Antworten möglich' : 'Eine Antwort wählen'}</legend>
                            {poll.type === 'multiple' && <p className="text-muted-foreground text-xs">Mehrere Antworten möglich.</p>}
                            {poll.options.map((o) => {
                                const checked = poll.type === 'multiple' ? multi.includes(o.id) : single === o.id;
                                return (
                                    <label
                                        key={o.id}
                                        className={cn(
                                            'has-[:focus-visible]:ring-ring flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition has-[:focus-visible]:ring-2',
                                            checked ? 'border-primary bg-primary/5' : 'hover:bg-accent',
                                        )}
                                    >
                                        <input
                                            type={poll.type === 'multiple' ? 'checkbox' : 'radio'}
                                            name={`poll-${poll.id}`}
                                            className="accent-primary size-4"
                                            checked={checked}
                                            onChange={() =>
                                                poll.type === 'multiple'
                                                    ? setMulti((m) => (m.includes(o.id) ? m.filter((x) => x !== o.id) : [...m, o.id]))
                                                    : setSingle(o.id)
                                            }
                                        />
                                        {o.label}
                                    </label>
                                );
                            })}
                        </fieldset>
                    )}
                    <InputError message={error ?? undefined} />
                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" disabled={!canSubmit || processing} className="min-h-11">
                            {processing && <LoaderCircle className="animate-spin" />}
                            {poll.has_voted ? 'Stimme speichern' : 'Abstimmen'}
                        </Button>
                        {poll.has_voted && (
                            <Button type="button" variant="ghost" className="min-h-11" onClick={() => setEditing(false)}>
                                Abbrechen
                            </Button>
                        )}
                    </div>
                    {!poll.has_voted && <p className="text-muted-foreground text-xs">Das Ergebnis siehst du, sobald du abgestimmt hast.</p>}
                </form>
            ) : poll.can_see_results ? (
                poll.type === 'date' ? (
                    <DateResults poll={poll} />
                ) : (
                    <ChoiceResults poll={poll} />
                )
            ) : null}

            {!poll.is_open && (
                <p className="flex items-center gap-2 text-sm font-medium">
                    <Trophy className="size-4 text-amber-500" aria-hidden="true" />
                    {leaders.length === 0
                        ? 'Es hat niemand abgestimmt.'
                        : leaders.length > 1
                          ? `Gleichstand: ${leaders.map((l) => l.label).join(' / ')}`
                          : `Ergebnis: ${leaders[0].label}`}
                </p>
            )}

            <footer className="space-y-2 border-t pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-muted-foreground">
                        {poll.voters_count} von {poll.eligible_count} haben abgestimmt
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                        {poll.is_open && poll.has_voted && !editing && (
                            <Button variant="ghost" size="sm" className="min-h-11 sm:min-h-8" onClick={() => setEditing(true)}>
                                <Pencil /> Stimme ändern
                            </Button>
                        )}
                        <ShareButton text={pollShareText(poll)} path={`/polls/${poll.id}`} label="Teilen" className="min-h-11 sm:min-h-8" />
                        {poll.can_manage && poll.is_open && (
                            <ConfirmButton
                                title="Abstimmung beenden?"
                                description="Danach kann niemand mehr abstimmen oder seine Stimme ändern."
                                confirmLabel="Beenden"
                                variant="outline"
                                size="sm"
                                className="min-h-11 sm:min-h-8"
                                onConfirm={() => router.post(`/polls/${poll.id}/close`, {}, { preserveScroll: true })}
                            >
                                <Lock /> Beenden
                            </ConfirmButton>
                        )}
                        {poll.can_manage && (
                            <ConfirmButton
                                title="Abstimmung löschen?"
                                description="Alle Stimmen gehen verloren."
                                variant="ghost"
                                size="sm"
                                className="text-destructive min-h-11 sm:min-h-8"
                                aria-label="Abstimmung löschen"
                                onConfirm={() => router.delete(`/polls/${poll.id}`, { preserveScroll: true })}
                            >
                                <Trash2 />
                            </ConfirmButton>
                        )}
                    </div>
                </div>
                {poll.missing && poll.missing.length > 0 && poll.is_open && (
                    <p className="text-muted-foreground text-xs">Noch offen: {poll.missing.map((p) => p.name).join(', ')}</p>
                )}
                {poll.thread && (
                    <p className="text-muted-foreground text-xs">
                        Aus dem Thread{' '}
                        <Link href={`/threads/${poll.thread.id}`} className="underline underline-offset-2">
                            {poll.thread.title}
                        </Link>
                    </p>
                )}
            </footer>
        </article>
    );
}

function ChoiceResults({ poll }: { poll: PollSummary }) {
    const base = Math.max(poll.voters_count, 1);
    return (
        <ul className="space-y-2">
            {poll.options.map((o) => {
                const count = o.counts?.yes ?? 0;
                const lead = poll.leaders.includes(o.id);
                return (
                    <li
                        key={o.id}
                        className={cn('relative overflow-hidden rounded-lg border px-3 py-2', lead && !poll.is_open && 'border-amber-500')}
                    >
                        <div
                            className={cn('absolute inset-y-0 left-0', lead ? 'bg-primary/15' : 'bg-muted')}
                            style={{ width: `${(count / base) * 100}%` }}
                            aria-hidden="true"
                        />
                        <div className="relative flex min-h-8 flex-wrap items-center justify-between gap-2 text-sm">
                            <span className="flex items-center gap-2 font-medium">
                                {o.my_value && <Check className="text-primary size-4" aria-label="Deine Stimme" />}
                                {o.label}
                            </span>
                            <span className="flex items-center gap-2">
                                <AvatarStack people={o.voters?.yes ?? []} max={6} size="xs" />
                                <span className="tabular-nums">{count}</span>
                            </span>
                        </div>
                        {count > 0 && <p className="text-muted-foreground relative mt-1 text-xs">{o.voters?.yes.map((p) => p.name).join(', ')}</p>}
                    </li>
                );
            })}
        </ul>
    );
}

function DateVoteGrid({
    options,
    answers,
    onChange,
}: {
    options: PollOption[];
    answers: Record<number, VoteValue>;
    onChange: (a: Record<number, VoteValue>) => void;
}) {
    return (
        <ul className="divide-y rounded-lg border">
            {options.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                    <span id={`opt-${o.id}`} className="text-sm font-medium">
                        {o.label}
                    </span>
                    <div role="group" aria-labelledby={`opt-${o.id}`} className="flex gap-1.5">
                        {(['yes', 'maybe', 'no'] as VoteValue[]).map((v) => {
                            const meta = valueMeta[v];
                            const on = answers[o.id] === v;
                            return (
                                <button
                                    key={v}
                                    type="button"
                                    aria-pressed={on}
                                    aria-label={meta.label}
                                    title={meta.label}
                                    onClick={() => {
                                        const next = { ...answers };
                                        if (on) delete next[o.id];
                                        else next[o.id] = v;
                                        onChange(next);
                                    }}
                                    className={cn(
                                        'focus-visible:ring-ring inline-flex size-11 items-center justify-center rounded-lg border transition focus-visible:ring-2 focus-visible:outline-hidden',
                                        on ? meta.on : cn('hover:bg-accent', meta.dot),
                                    )}
                                >
                                    <meta.icon className="size-5" aria-hidden="true" />
                                </button>
                            );
                        })}
                    </div>
                </li>
            ))}
        </ul>
    );
}

function DateResults({ poll }: { poll: PollSummary }) {
    return (
        <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
                <caption className="sr-only">Ergebnis der Terminumfrage</caption>
                <thead className="bg-muted/50 text-muted-foreground text-xs">
                    <tr>
                        <th scope="col" className="px-3 py-2 text-left font-medium">
                            Termin
                        </th>
                        {(['yes', 'maybe', 'no'] as VoteValue[]).map((v) => (
                            <th key={v} scope="col" className="px-2 py-2 text-center font-medium">
                                <span className="sr-only">{valueMeta[v].label}</span>
                                <ValueIcon v={v} />
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {poll.options.map((o) => {
                        const best = poll.leaders.includes(o.id);
                        return (
                            <tr key={o.id} className={cn(best && 'bg-emerald-500/10')}>
                                <th scope="row" className="px-3 py-2 text-left font-medium">
                                    <span className="block">{o.label}</span>
                                    {best && (
                                        <Badge variant="secondary" className="mt-1 gap-1">
                                            <Trophy className="size-3 text-amber-500" aria-hidden="true" /> Beste Wahl
                                        </Badge>
                                    )}
                                    {o.my_value && (
                                        <span className="text-muted-foreground block text-xs font-normal">Du: {valueMeta[o.my_value].label}</span>
                                    )}
                                </th>
                                {(['yes', 'maybe', 'no'] as VoteValue[]).map((v) => (
                                    <td key={v} className="px-2 py-2 text-center align-middle">
                                        <div className="flex flex-col items-center gap-1">
                                            <span className={cn('font-semibold tabular-nums', valueMeta[v].dot)}>{o.counts?.[v] ?? 0}</span>
                                            <AvatarStack people={o.voters?.[v] ?? []} max={3} size="xs" />
                                        </div>
                                    </td>
                                ))}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <details className="text-muted-foreground border-t px-3 py-2 text-xs">
                <summary className="cursor-pointer py-1">Wer hat wie abgestimmt?</summary>
                <ul className="space-y-1.5 pt-1">
                    {poll.options.map((o) => (
                        <li key={o.id}>
                            <span className="text-foreground font-medium">{o.label}:</span>{' '}
                            {(['yes', 'maybe', 'no'] as VoteValue[])
                                .filter((v) => (o.voters?.[v].length ?? 0) > 0)
                                .map((v) => `${valueMeta[v].label}: ${o.voters?.[v].map((p) => p.name).join(', ')}`)
                                .join(' · ') || 'noch keine Stimmen'}
                        </li>
                    ))}
                </ul>
            </details>
        </div>
    );
}

function ValueIcon({ v }: { v: VoteValue }) {
    const Icon = valueMeta[v].icon;
    return <Icon className={cn('mx-auto size-4', valueMeta[v].dot)} aria-hidden="true" />;
}
