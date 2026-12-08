/** Hilfen für Web-Push im Browser. */

export function isPushSupported(): boolean {
    return typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export function isStandalone(): boolean {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function isIos(): boolean {
    if (typeof navigator === 'undefined') return false;
    return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function isMobile(): boolean {
    if (typeof navigator === 'undefined') return false;
    return isIos() || /android/i.test(navigator.userAgent);
}

function csrfToken(): string {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
}

export async function sendToServer(method: 'POST' | 'DELETE', url: string, body?: unknown): Promise<boolean> {
    const response = await fetch(url, {
        method,
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-XSRF-TOKEN': csrfToken(),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    return response.ok;
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
    const padding = '='.repeat((4 - (base64.length % 4)) % 4);
    const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = new Uint8Array(new ArrayBuffer(raw.length));
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
}

export async function getSubscription(): Promise<PushSubscription | null> {
    if (!isPushSupported()) return null;
    const registration = await navigator.serviceWorker.ready;
    return registration.pushManager.getSubscription();
}

/** Fragt die Erlaubnis ab, abonniert und meldet das Gerät beim Server an. */
export async function subscribe(vapidPublicKey: string): Promise<PushSubscription> {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') throw new Error('permission-denied');
    const registration = await navigator.serviceWorker.ready;
    const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(vapidPublicKey) }));
    const json = subscription.toJSON();
    const ok = await sendToServer('POST', '/push/subscribe', {
        endpoint: json.endpoint,
        keys: json.keys,
        contentEncoding: (PushManager.supportedContentEncodings ?? ['aesgcm'])[0],
    });
    if (!ok) throw new Error('server');
    return subscription;
}

export async function unsubscribe(): Promise<void> {
    const subscription = await getSubscription();
    if (!subscription) return;
    await sendToServer('DELETE', '/push/subscribe', { endpoint: subscription.endpoint });
    await subscription.unsubscribe();
}
