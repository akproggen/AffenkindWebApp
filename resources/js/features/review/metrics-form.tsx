import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { formatEuro, parseNumber, result, toInput } from './numbers';
import type { MetricDef, MetricValues } from './types';

export function MetricsForm({ eventId, metrics, values }: { eventId: number; metrics: MetricDef[]; values: MetricValues }) {
    const form = useForm<{ values: Record<string, string> }>({
        values: Object.fromEntries(metrics.map((m) => [String(m.id), toInput(values[m.key])])),
    });
    const live = Object.fromEntries(metrics.map((m) => [m.key, parseNumber(form.data.values[String(m.id)] ?? '')]));
    const total = result(live);

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                form.put(`/events/${eventId}/metrics`, { preserveScroll: true });
            }}
            className="bg-card space-y-4 rounded-xl border p-4"
        >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {metrics.map((m) => (
                    <div key={m.id} className="grid gap-1.5">
                        <Label htmlFor={`metric-${m.id}`}>
                            {m.label}
                            {m.unit && <span className="text-muted-foreground font-normal"> ({m.unit})</span>}
                        </Label>
                        <Input
                            id={`metric-${m.id}`}
                            inputMode="decimal"
                            autoComplete="off"
                            placeholder="–"
                            value={form.data.values[String(m.id)] ?? ''}
                            onChange={(e) => form.setData('values', { ...form.data.values, [String(m.id)]: e.target.value })}
                        />
                        <InputError message={form.errors[`values.${m.id}` as keyof typeof form.errors]} />
                    </div>
                ))}
            </div>
            {total !== null && (
                <p className="text-sm">
                    Ergebnis (Einnahmen − Ausgaben):{' '}
                    <strong className={cn('text-base', total < 0 ? 'text-destructive' : 'text-emerald-600 dark:text-emerald-400')}>
                        {formatEuro(total)}
                    </strong>
                </p>
            )}
            <Button type="submit" disabled={form.processing}>
                <Save /> Speichern
            </Button>
        </form>
    );
}
