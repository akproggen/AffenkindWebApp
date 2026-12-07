<?php

namespace App\Http\Middleware;

use App\Models\Event;
use App\Support\Access;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /** @return array<string, mixed> */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => 'WAO',
            'auth' => [
                'user' => $user ? $user->toPerson() + ['notify_level' => $user->notify_level] : null,
                'isAdmin' => $user ? Access::isAdmin() : false,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'unreadNotifications' => fn () => $user ? $user->unreadNotifications()->count() : 0,
            'currentEvent' => function () use ($user) {
                $event = $user ? Event::upcoming() : null;

                return $event ? $event->toSummary() + ['areas' => $event->areas->map->toSummary()->values()] : null;
            },
            'vapidPublicKey' => config('webpush.vapid.public_key'),
        ];
    }
}
