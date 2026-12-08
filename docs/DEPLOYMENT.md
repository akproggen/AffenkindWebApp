# Deployment auf dogado (Plesk) – wao.affenkind.de

Diese Anleitung richtet WAO auf einem Plesk-Webhosting ein. Danach deployt GitHub Actions bei jedem Push auf `main` automatisch.

Platzhalter: `<PFAD>` ist der Ordner der App auf dem Server, z. B. `/var/www/vhosts/affenkind.de/wao.affenkind.de`.

## 1. Subdomain und PHP

1. In Plesk die Subdomain `wao.affenkind.de` anlegen.
2. Unter **Hosting & DNS → Hosting-Einstellungen** der Subdomain:
   - **Dokumentenstamm** auf `<PFAD>/public` setzen (nicht auf den App-Ordner selbst, sonst wären `.env` und Code öffentlich).
   - **PHP 8.4** wählen (Handler FPM, falls verfügbar). Erweiterungen intl, gd, exif, mbstring, pdo_mysql müssen aktiv sein.
3. Unter **SSL/TLS-Zertifikate** ein kostenloses Let's-Encrypt-Zertifikat ausstellen und HTTPS-Weiterleitung aktivieren. Ohne HTTPS funktionieren Push und App-Installation nicht.

## 2. Datenbank

Unter **Datenbanken** eine MySQL-Datenbank mit eigenem Benutzer anlegen. Name, Benutzer und Passwort für die `.env` notieren.

## 3. `.env` auf dem Server

Datei `<PFAD>/.env` anlegen (per Plesk-Dateimanager oder SSH). Sie wird beim Deployment nie überschrieben.

```dotenv
APP_NAME=WAO
APP_ENV=production
APP_DEBUG=false
APP_URL=https://wao.affenkind.de
APP_KEY=                      # lokal: php artisan key:generate --show

DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=...
DB_USERNAME=...
DB_PASSWORD=...

SESSION_DRIVER=database
SESSION_LIFETIME=43200
QUEUE_CONNECTION=database
CACHE_STORE=database
FILESYSTEM_DISK=local

# Nur für die erste Einrichtung (php artisan wao:setup legt die Passwörter an)
WAO_GROUP_PASSWORD=...
WAO_ADMIN_PASSWORD=...

# lokal: php artisan webpush:vapid --show  (einmal erzeugen, danach nie ändern)
VAPID_SUBJECT=https://wao.affenkind.de
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
```

Hinweis: Ändert man die VAPID-Schlüssel später, funktionieren alle bestehenden Push-Anmeldungen nicht mehr.

## 4. SSH-Zugang für GitHub Actions

1. In Plesk unter **Websites & Domains → Hosting-Einstellungen** SSH-Zugriff für den Systembenutzer aktivieren (Shell `/bin/bash`).
2. Lokal ein eigenes Schlüsselpaar erzeugen: `ssh-keygen -t ed25519 -f wao_deploy -C "github-actions-wao"` (ohne Passphrase).
3. Den öffentlichen Schlüssel (`wao_deploy.pub`) auf dem Server in `~/.ssh/authorized_keys` eintragen (Plesk: **SSH-Schlüssel** beim Benutzer, oder per Hand).
4. Im GitHub-Repository unter **Settings → Secrets and variables → Actions** diese Secrets anlegen:

| Secret | Inhalt |
| --- | --- |
| `SSH_HOST` | Servername, z. B. `affenkind.de` |
| `SSH_PORT` | optional, Standard 22 |
| `SSH_USER` | Systembenutzer der Subdomain |
| `SSH_PRIVATE_KEY` | kompletter Inhalt der Datei `wao_deploy` |
| `DEPLOY_PATH` | `<PFAD>` |
| `PHP_BIN` | optional, Standard `php`; bei Plesk oft `/opt/plesk/php/8.4/bin/php` |

Solange `SSH_HOST` fehlt, überspringt der Workflow das Deployment mit dem Hinweis „Deployment übersprungen: Secrets fehlen“.

Das Deployment baut Assets und PHP-Pakete in GitHub, überträgt die Dateien per rsync (ohne `.env`, `storage/`, Tests, `.git`) und führt auf dem Server aus: Verzeichnisse anlegen, `artisan down`, `migrate --force`, `wao:setup`, `optimize`, `up`.

## 5. Cronjob (Warteschlange, Abstimmungen, Aufräumen)

In Plesk unter **Geplante Aufgaben** einen Befehl **jede Minute** anlegen:

```bash
cd <PFAD> && php artisan schedule:run >> /dev/null 2>&1
```

(Bei Bedarf `php` durch den vollen PHP-8.4-Pfad ersetzen.) Dieser eine Cronjob arbeitet die Push-Warteschlange ab, schließt Abstimmungen, verschickt Erinnerungen und räumt alte Benachrichtigungen auf.

## 6. PHP-Limits für Video-Uploads

Unter **PHP-Einstellungen** der Subdomain:

- `upload_max_filesize` = `512M`
- `post_max_size` = `512M`
- `max_execution_time` = `300`
- `memory_limit` = `256M` (oder mehr)

## 7. Erster Start

Den ersten Deploy auslösen (Push auf `main` oder in GitHub **Actions → Deploy → Run workflow**). Alternativ manuell per SSH in `<PFAD>`: `php artisan migrate --force && php artisan wao:setup && php artisan optimize`.

## Erste Schritte nach dem Deployment

1. `https://wao.affenkind.de` öffnen und mit dem Gruppenpasswort anmelden, Namen eingeben.
2. Admin-Modus mit dem Admin-Passwort freischalten (Menü → Admin).
3. Die erste Veranstaltung anlegen (Struktur aus Standard-Bereichen oder leer).
4. Alte Jahre über **Admin → Import alter Jahre** übernehmen.
5. Unter Einstellungen Push aktivieren und „Test senden“ ausprobieren. Auf dem iPhone muss WAO vorher zum Home-Bildschirm hinzugefügt werden.
6. Das Gruppenpasswort an die anderen weitergeben. Nach Fertigstellung `WAO_GROUP_PASSWORD` und `WAO_ADMIN_PASSWORD` aus der `.env` entfernen (die Passwörter liegen dann gehasht in der Datenbank; später unter Admin → Passwörter ändern).

## Fallbacks

### Kein SSH-Zugang

Lokal bauen und per SFTP hochladen:

```bash
composer install --no-dev --optimize-autoloader
npm ci && npm run build
```

Dann alles außer `.git`, `node_modules`, `tests`, `.env`, `storage/` und `database/database.sqlite` per SFTP nach `<PFAD>` kopieren. Die `storage/`-Unterordner (`app/private`, `framework/cache`, `framework/sessions`, `framework/views`, `logs`) einmalig anlegen und beschreibbar machen. Migrationen laufen dann über **Plesk → Laravel-Toolkit** bzw. einen einmaligen geplanten Task mit `php artisan migrate --force && php artisan wao:setup && php artisan optimize`.

### Kein Cronjob möglich

`QUEUE_CONNECTION=sync` setzen. Push-Nachrichten werden dann direkt beim Auslösen gesendet (Anfragen werden etwas langsamer). Abstimmungs-Erinnerungen und automatisches Schließen laufen ohne Cronjob nicht; Abstimmungen müssen dann von Hand geschlossen werden.

## Problemlösung

- Weiße Seite oder 500: `storage/logs/laravel.log` ansehen; `APP_DEBUG` nur kurz auf `true` stellen.
- Push kommt nicht an: Sind VAPID-Schlüssel gesetzt, läuft der Cronjob (oder `QUEUE_CONNECTION=sync`), ist HTTPS aktiv?
- Nach Änderungen an `.env`: `php artisan optimize:clear && php artisan optimize`.
