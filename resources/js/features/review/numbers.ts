/** Zahl in deutscher ("1.234,50") oder einfacher Schreibweise lesen; null wenn ungültig oder leer. */
export function parseNumber(raw: string): number | null {
    let s = raw.replace(/[\s\u20AC]/g, '');
    if (!/^-?[\d.,]+$/.test(s)) return null;
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
}

/** Zahl fürs Eingabefeld: Komma, keine Tausenderpunkte. */
export function toInput(value: number | undefined): string {
    return value === undefined ? '' : String(value).replace('.', ',');
}

const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const euroWhole = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const plain = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });

/** Ganze Beträge ohne Nachkommastellen („11.240 €“), sonst mit Cent. */
export const formatEuro = (value: number) => (Number.isInteger(value) ? euroWhole : euro).format(value);

export function formatMetric(value: number, unit: string | null): string {
    if (unit === '€') return formatEuro(value);
    return unit ? `${plain.format(value)} ${unit}` : plain.format(value);
}

/** Ergebnis = Einnahmen − Ausgaben, wenn beides vorhanden ist. */
export function result(values: Record<string, number | null | undefined>): number | null {
    const a = values.einnahmen;
    const b = values.ausgaben;
    return typeof a === 'number' && typeof b === 'number' ? a - b : null;
}
