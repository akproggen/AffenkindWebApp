# WAO – Wissen Arbeit Orientierung

WAO ist die interne Planungs-App für unsere Party- und Festival-Reihe (ca. 20 Leute). Sie ersetzt Chat-Chaos durch Bereiche mit Threads, Abstimmungen, Aufgaben und Notizen, bewahrt das Wissen früherer Jahre auf und läuft als PWA auf dem Handy (inklusive Push-Nachrichten).

## Funktionen

- Anmeldung mit Gruppenpasswort und Spitzname, Admin-Modus mit separatem Passwort
- Veranstaltungen (Party/Festival) mit Bereichen, Mitgliedern und Notizseiten
- Threads mit Markdown, @-Erwähnungen, Anhängen und festgehaltenen Entscheidungen
- Abstimmungen mit Erinnerung und automatischem Abschluss
- Aufgaben und Meilensteine, Zeitleiste, Vorlagen aus früheren Jahren
- Galerie, Rückblick und Kennzahlen, Import alter Jahre
- Benachrichtigungen: Glocke und Web-Push, in drei Stufen einstellbar
- Installierbare PWA mit Offline-Hinweisseite

Das vollständige Konzept steht in [docs/KONZEPT.md](docs/KONZEPT.md).

## Lokale Entwicklung

Voraussetzungen: PHP 8.3+ (Erweiterungen sqlite, intl, gd, exif), Composer, Node 24.

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
# WAO_GROUP_PASSWORD und WAO_ADMIN_PASSWORD in .env setzen, dann:
php artisan wao:setup
php artisan db:seed      # optional: Demodaten
composer dev             # Server, Queue und Vite zusammen
```

Push lokal: Schlüssel mit `php artisan webpush:vapid --show` erzeugen und `VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY` in `.env` eintragen. Browser erlauben Push nur über HTTPS oder `localhost`.

Die App-Icons erzeugt `php scripts/make-icons.php` (benötigt PHP GD).

### Tests und Qualität

```bash
php artisan test
vendor/bin/pint --test
npx tsc --noEmit
npx eslint resources/js
npm run build
```

Dasselbe prüft die CI (`.github/workflows/ci.yml`) bei jedem Pull Request und Push auf `main`.

### Hinweise zur lokalen Umgebung

Auf dem Rechner des Besitzers wurden die PHP-Erweiterungen sqlite und intl benutzerlokal installiert. Ein Wrapper unter `~/.local/bin/php` setzt dafür `PHP_INI_SCAN_DIR`. Wer `php` anders aufruft (z. B. `/usr/bin/php`), sieht diese Erweiterungen nicht.

## Deployment

Bei jedem Push auf `main` baut GitHub Actions die App und lädt sie per rsync auf den Server (`.github/workflows/deploy.yml`). Einrichtung Schritt für Schritt: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
