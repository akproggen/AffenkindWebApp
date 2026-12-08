<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(Request $request): Response
    {
        $paginator = $request->user()->notifications()->latest()->paginate(30);

        return Inertia::render('notifications/index', [
            'notifications' => $paginator->through(fn (DatabaseNotification $n) => [
                'id' => $n->id,
                'kind' => $n->data['kind'] ?? 'thread',
                'title' => $n->data['title'] ?? '',
                'body' => $n->data['body'] ?? '',
                'url' => $n->data['url'] ?? '/start',
                'read' => $n->read_at !== null,
                'created_at' => $n->created_at->toIso8601String(),
            ]),
        ]);
    }

    public function read(Request $request, string $id): RedirectResponse
    {
        $notification = $request->user()->notifications()->whereKey($id)->firstOrFail();
        $notification->markAsRead();

        return redirect($this->safeUrl($request, (string) ($notification->data['url'] ?? '')));
    }

    public function readAll(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return back();
    }

    /** Nur relative Pfade dieser App oder Adressen auf demselben Host. */
    private function safeUrl(Request $request, string $url): string
    {
        if ($url === '') {
            return '/start';
        }
        if (str_starts_with($url, '/') && ! str_starts_with($url, '//') && ! str_contains($url, '\\')) {
            return $url;
        }
        $parts = parse_url($url);
        if (is_array($parts) && ($parts['host'] ?? null) === $request->getHost() && in_array($parts['scheme'] ?? '', ['http', 'https'], true)) {
            return $url;
        }

        return '/start';
    }
}
