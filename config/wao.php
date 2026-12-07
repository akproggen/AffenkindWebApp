<?php

return [
    /*
    | Startpasswörter für die Ersteinrichtung (php artisan wao:setup).
    | Werden nur übernommen, solange noch kein Passwort gesetzt ist; danach im Admin-Bereich ändern.
    */
    'initial_group_password' => env('WAO_GROUP_PASSWORD'),
    'initial_admin_password' => env('WAO_ADMIN_PASSWORD'),

    // Maximale Uploadgrößen in Kilobyte
    'max_attachment_kb' => (int) env('WAO_MAX_ATTACHMENT_KB', 20 * 1024),
    'max_video_kb' => (int) env('WAO_MAX_VIDEO_KB', 500 * 1024),
    'max_image_kb' => (int) env('WAO_MAX_IMAGE_KB', 40 * 1024),
];
