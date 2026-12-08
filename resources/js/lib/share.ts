/** Öffnet WhatsApp (App oder Web) mit vorbereitetem Text – die Brücke zur WhatsApp-Gruppe. */
export function whatsappUrl(text: string, url?: string): string {
    const full = url ? `${text}\n${url}` : text;
    return `https://wa.me/?text=${encodeURIComponent(full)}`;
}

/** Absolute URL für einen App-Pfad. */
export function absoluteUrl(path: string): string {
    if (path.startsWith('http')) return path;
    return `${window.location.origin}${path.startsWith('/') ? '' : '/'}${path}`;
}
