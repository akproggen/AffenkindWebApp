# WAO – Planungs-App: Konzept

Stand: 8. Dezember 2026. Ergebnis der Konzeptrunde vom 7./8. Dezember 2026.

WAO (Wissen Arbeit Orientierung) ist eine Party- und Festivalreihe einer Gruppe von rund 20 Freunden, die es seit etwa 12 Jahren gibt, mit in der Regel 150 bis 300 Gästen. Die App dient der **Kommunikation und Planung**. Sie soll nichts verwalten, was ständig gepflegt werden muss.

## Leitlinien

- **Nur intern.** Alles liegt hinter dem Login. Es gibt keinen öffentlichen Bereich und keinen Upload für Gäste.
- **Kommunikation vor Verwaltung.** Kein Finanzmodul, keine Inventarverwaltung, keine Buchhaltung. Was sich ständig ändert, gehört in Threads und Notizen.
- **WhatsApp bleibt.** Für Geplänkel bleibt die WhatsApp-Gruppe. Die App ist der Ort für Entscheidungen und für alles, was man nächstes Jahr wiederfinden will. Ein Teilen-Knopf schlägt die Brücke zu WhatsApp.
- **Fürs Handy gebaut.** Die App ist als PWA auf dem Home-Bildschirm installierbar. Bei euch nutzt etwa die Hälfte ein iPhone.

## Anmeldung und Rollen

- **Gemeinsames Gruppenpasswort.** Danach fragt die App „Wer bist du?“: Man wählt seinen Namen aus der Liste oder legt beim ersten Mal einen neuen Spitznamen an. Das Gerät merkt sich die Person dauerhaft.
- **Jeder Spitzname ist eine eigene Person in der Datenbank.** Persönliche Passwörter oder eine PIN lassen sich später ohne Umbau ergänzen.
- **Admin-Modus.** Er wird über ein zweites Passwort freigeschaltet, das nur 2 bis 3 Leute kennen, und gilt für die laufende Sitzung. Admins können:
  - Veranstaltungen und Bereiche anlegen
  - Personen umbenennen, zusammenführen und deaktivieren
  - Passwörter ändern
  - Kennzahlen definieren
  - Daten importieren
  - jeden Beitrag löschen und jede Abstimmung beenden
- **Passwortwechsel meldet alle Geräte ab.** Dabei werden die Sitzungen und Remember-Tokens gelöscht.
- **Bremse gegen Durchprobieren.** Die Login-Seite begrenzt fehlgeschlagene Passwortversuche.
- **Keine E-Mails.**

## Struktur

- **Veranstaltung:**
  - Jahr, Typ (Party oder Festival), Titel, Datum von/bis, Ort und Beschreibung.
  - Es darf mehrere Veranstaltungen pro Jahr geben.
  - Der Status wird aus den Daten abgeleitet: in Planung, läuft oder vorbei. Niemand muss ihn pflegen.
- **Bereich:**
  - Gehört zu genau einer Veranstaltung, zum Beispiel Barteam, Planung, Dekoration, Finanzen, Musik/Lineup, Technik oder Behörden.
  - Hat Mitglieder, Threads, Abstimmungen, Aufgaben und eine **Notizseite**. Die Notizseite ist ein frei editierbarer Markdown-Text, eine Art kleines Wiki.
  - Die Mitgliedschaft bedeutet Zuständigkeit und steuert Benachrichtigungen. **Rechte vergibt sie nicht.** Jeder sieht und bearbeitet alles.
- **Vorlage aus dem Vorjahr.** Beim Anlegen einer Veranstaltung lässt sich eine frühere als Vorlage wählen. Kopiert werden:
  - Bereiche mit Mitgliedern
  - Notizseiten
  - Aufgaben und Meilensteine mit **relativen Terminen**, bezogen auf den Starttag der Veranstaltung. Erledigt-Status und Häkchen werden zurückgesetzt.

  Threads und Abstimmungen bleiben als Archiv bei der alten Veranstaltung. Die Rückblick-Punkte unter „nächstes Mal anders“ aus der Vorlage erscheinen im passenden Bereich als Hinweise und lassen sich mit einem Klick als Aufgabe übernehmen.

## Funktionen

- **Threads:**
  - Pro Bereich gibt es Themen mit Antworten.
  - Die Antworten unterstützen Markdown, @-Erwähnungen und Dateianhänge wie PDFs oder Bilder.
  - Ein Thread hat den Status offen oder entschieden. Beim Entscheiden wird oben ein **Beschluss** festgehalten.
  - Ungelesene Threads sind markiert.
- **Abstimmungen:**
  - Jeder darf eine Abstimmung starten, auch direkt in einem Thread.
  - Es gibt drei Arten: Ja/Nein/Enthaltung, Auswahl (einfach oder mehrfach) und Terminumfrage (ja, vielleicht oder nein pro Termin).
  - Alle Abstimmungen sind offen, man sieht also, wer wie gestimmt hat.
  - Ergebnisse sieht man erst, wenn man selbst abgestimmt hat. Bis zum Ende darf man seine Stimme ändern.
  - Eine Frist ist optional. Ohne Frist beendet der Ersteller oder ein Admin die Abstimmung.
  - Die Anzeige „X von Y haben abgestimmt“ macht die Beteiligung sichtbar. Wer noch nicht abgestimmt hat, bekommt 24 Stunden vor Ende eine Erinnerung.
  - Es gibt kein Quorum. Ausgewertet wird nach einfacher Mehrheit, die App zeigt nur das Ergebnis.
- **Aufgaben und Meilensteine:**
  - Eine Aufgabe hat Titel, Bereich, Verantwortliche, ein optionales Startdatum, ein Fälligkeitsdatum und den Status offen oder erledigt. Sie kann mit einem Thread verknüpft werden.
  - Ein Meilenstein ist ein Termin ohne Bearbeitung, etwa „Antrag Ordnungsamt“ oder „GEMA-Anmeldung“.
  - Abhängigkeiten zwischen Aufgaben gibt es nicht.
  - Die Ansicht „Meine Aufgaben“ zeigt jedem, was bei ihm als Nächstes fällig ist.
- **Timeline:**
  - Pro Veranstaltung eine Zeitleiste von heute bis zum Event, mit einer Zeile pro Bereich.
  - Meilensteine erscheinen als Rauten, Aufgaben als Balken oder Punkte.
  - Überfälliges ist rot markiert, eine Linie zeigt „heute“.
  - Auf dem Handy wird daraus eine senkrechte Liste nach Wochen.
- **Galerie:**
  - Ein Album pro Veranstaltung, optional mit Unteralben wie Aufbau, Party oder Abbau.
  - Fotos bekommen ein Vorschaubild und eine Version für den Bildschirm, das Original bleibt erhalten.
  - Kurze Videos werden direkt hochgeladen, maximal 500 MB pro Datei.
  - YouTube-Videos werden nur verlinkt und eingebettet.
  - Alle Dateien sind privat und werden nur über die App ausgeliefert, nur mit Login.
  - Mehrere Dateien lassen sich auf einmal hochladen.
- **Auswertung:**
  - **Kennzahlen** werden pro Veranstaltung von Hand eingetragen. Es gibt Standardfelder (Besucher, Einnahmen, Ausgaben, daraus berechnet das Ergebnis), und Admins können eigene Felder ergänzen.
  - **Rückblick** pro Bereich mit „lief gut“, „lief schlecht“ und „nächstes Mal anders“.
  - **Jahresvergleich** als Liniendiagramm über alle Jahre, getrennt nach Party und Festival.
  - **CSV-Import** für die Kennzahlen der letzten 12 Jahre.
- **Benachrichtigungen:**
  - Eine Glocke in der App, dazu Web-Push über die PWA.
  - Pro Person einstellbar: alles, nur meine Bereiche, oder nur Erwähnungen und Abstimmungen.
  - Ein Teilen-Knopf öffnet WhatsApp mit fertigem Text und Link.
  - Es gibt keinen WhatsApp-Bot und keine E-Mails.

## Technik

- **Backend:** Laravel 12 mit PHP 8.4 in Produktion, lokal reicht 8.3.
- **Frontend:** Inertia 2 mit React 19 und TypeScript, gestaltet mit Tailwind 4 und Bausteinen von shadcn/ui.
- **Datenbank:** In Produktion MySQL bei dogado. Lokal und in den Tests läuft SQLite. Die Migrationen funktionieren auf beiden.
- **Hosting:**
  - dogado-Webhosting mit Plesk unter `wao.affenkind.de`. Die Subdomain muss auf den Ordner `public/` zeigen.
  - Auf dem Server läuft kein Node.js. Das Frontend wird in GitHub Actions gebaut.
- **Cron:** Ein Cronjob startet jede Minute `php artisan schedule:run`. Darüber laufen die Warteschlange (für Push), die Erinnerungen bei Abstimmungen und das automatische Schließen abgelaufener Abstimmungen.
- **Ablauf:**
  - Für jedes Feature gibt es einen Branch und einen Pull Request. Die CI prüft Tests, Typen und Lint.
  - Der Mensch prüft und mergt.
  - Ein Merge auf `main` löst das Deployment per SSH aus.

## Datenmodell (Kurzfassung)

| Tabelle | Inhalt |
|---|---|
| `users` | Personen (Spitzname, Farbe, aktiv, Benachrichtigungsstufe). Ohne E-Mail und ohne Passwort. |
| `settings` | Schlüssel/Wert: Hashes von Gruppen- und Admin-Passwort |
| `events` | Veranstaltungen (`template_event_id` = Vorlage) |
| `areas`, `area_user` | Bereiche pro Veranstaltung mit Notizseite (`source_area_id` = Bereich der Vorlage) und Mitglieder |
| `threads`, `posts`, `attachments`, `thread_reads` | Diskussionen. Der erste Post ist der Eröffnungsbeitrag. `thread_reads` merkt sich, was gelesen ist. |
| `polls`, `poll_options`, `poll_votes` | Abstimmungen. Bei Ja/Nein und Auswahl ist `value` = `yes`, bei Terminumfragen `yes`/`maybe`/`no`. |
| `tasks`, `task_user` | Aufgaben und Meilensteine (`is_milestone`) und ihre Verantwortlichen |
| `media` | Galerie: Bild, Video oder YouTube-Link |
| `metric_definitions`, `event_metrics` | Kennzahlen und ihre Werte pro Veranstaltung |
| `retro_items` | Rückblick (`good`/`bad`/`change`) |
| `notifications` | Benachrichtigungen (Laravel-Standard) |
| `push_subscriptions` | Web-Push-Abos pro Gerät |
