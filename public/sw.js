/* WAO Service Worker: Web-Push + minimale Offline-Seite. Cacht keine Inhalte der App. */
const CACHE = 'wao-shell-v1';
const OFFLINE_HTML =
    '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Keine Verbindung</title><style>body{font-family:system-ui,sans-serif;background:#faf8f5;color:#292524;display:flex;min-height:100vh;' +
    'align-items:center;justify-content:center;margin:0;text-align:center;padding:24px}h1{font-size:1.4rem}button{background:#c2410c;color:#fff;' +
    'border:0;border-radius:8px;padding:12px 20px;font-size:1rem}</style></head><body><div><h1>Keine Verbindung</h1>' +
    '<p>WAO braucht Internet. Prüfe deine Verbindung und versuche es erneut.</p>' +
    '<button onclick="location.reload()">Neu laden</button></div></body></html>';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim()),
    );
});

// Nur Seitenaufrufe: Netzwerk zuerst, bei Ausfall die kleine Offline-Seite. Nichts wird zwischengespeichert.
self.addEventListener('fetch', (event) => {
    if (event.request.mode !== 'navigate') return;
    event.respondWith(
        fetch(event.request).catch(() => new Response(OFFLINE_HTML, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } })),
    );
});

self.addEventListener('push', (event) => {
    let payload = {};
    try {
        payload = event.data ? event.data.json() : {};
    } catch (e) {
        payload = { title: 'WAO', body: event.data ? event.data.text() : '' };
    }
    const title = payload.title || 'WAO';
    event.waitUntil(
        self.registration.showNotification(title, {
            body: payload.body || '',
            icon: payload.icon || '/icons/icon-192.png',
            badge: payload.badge || '/icons/badge-72.png',
            tag: payload.tag,
            data: { url: (payload.data && payload.data.url) || '/start' },
        }),
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const target = new URL((event.notification.data && event.notification.data.url) || '/start', self.location.origin);
    if (target.origin !== self.location.origin) return;
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
            for (const client of clients) {
                if (new URL(client.url).origin === target.origin && 'focus' in client) {
                    return client.focus().then((c) => ('navigate' in c ? c.navigate(target.href) : c));
                }
            }
            return self.clients.openWindow(target.href);
        }),
    );
});
