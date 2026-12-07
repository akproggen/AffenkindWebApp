<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Eine Benachrichtigung für Glocke (Datenbank, sofort) und Web-Push (über die Warteschlange,
 * damit Anfragen nicht auf Push-Dienste warten).
 */
class WaoNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $kind,
        public string $title,
        public string $body,
        public string $url,
    ) {}

    /** @return array<int, string> */
    public function via(User $notifiable): array
    {
        $channels = ['database'];
        if (config('webpush.vapid.public_key') && $notifiable->pushSubscriptions()->exists()) {
            $channels[] = WebPushChannel::class;
        }

        return $channels;
    }

    /** Glocke sofort, Push über die konfigurierte Warteschlange. */
    public function viaConnections(): array
    {
        return ['database' => 'sync'];
    }

    public function toArray(User $notifiable): array
    {
        return [
            'kind' => $this->kind,
            'title' => $this->title,
            'body' => $this->body,
            'url' => $this->url,
        ];
    }

    public function toWebPush(User $notifiable, $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title($this->title)
            ->body($this->body)
            ->icon('/icons/icon-192.png')
            ->badge('/icons/badge-72.png')
            ->tag($this->kind.':'.md5($this->url))
            ->data(['url' => $this->url]);
    }
}
