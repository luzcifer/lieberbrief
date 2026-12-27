# Liebespost — Digitales Familien-Atelier für Liebesbriefe & Erinnerungen

**Liebespost** ist eine liebevoll gestaltete, vollständig **selbst-hostbare Webanwendung im Docker-Container** (komplett auf Deutsch) – optimiert für den Betrieb auf einem eigenen Server oder **UGREEN NAS**. Sie verbindet die Haptik handgeschriebener Liebesbriefe mit modernem Self-Hosting: Briefe in vielen Themenwelten gestalten, mit Briefmarken, drehbaren Stickern und virtuellem Wachssiegel verschließen, personalisierte Gedichte per KI dichten lassen, eigene Liebesfotos als Polaroids veredeln und alles sofort, zur Wunsch-Uhrzeit per E-Mail oder als geheimen Link zustellen.

---

## Funktionen im Überblick

- **Familien-Konten & Pflicht-2FA**:
  - Eigenes Login- und Registrierungssystem, damit mehrere Familienmitglieder die App parallel nutzen können – jedes Konto erhält seinen eigenen, strikt getrennten Postkasten (eigene Briefe, Fotos und Benachrichtigungen).
  - **Verpflichtende Zwei-Faktor-Authentifizierung (TOTP)** für alle Konten: Bei der Registrierung wird lokal ein QR-Code (plus manueller Schlüssel) für Google Authenticator, Apple Passwörter, Authy oder 1Password erzeugt und per 6-stelligem Code bestätigt.
  - Das erste registrierte Konto wird automatisch **Familien-Admin** und kann neue Registrierungen öffnen/sperren, Familienmitglieder einsehen, den zentralen SMTP-Versand verwalten und Datenbank-Backups anstoßen.
- **Liebesbrief-Atelier mit Live-Vorschau**:
  - Umschaltbar zwischen **Briefpapier-Ansicht** und **Umschlag-Vorschau**.
  - **Themenwelten & 1-Klick-Vorlagen**: Neben romantischen Klassikern jetzt inklusive vollständiger Designs (Papier, Hintergrund, Rahmen, Briefmarke, Wachssiegel & Sticker) für **Harry Potter**, **Pokémon**, **H.P. Lovecraft** (mit eigener **Lovecraft-Schriftart**), **Yoga**, **Weihnachten** sowie die vier Jahreszeiten **Frühling**, **Sommer**, **Herbst** und **Winter**.
  - **Drehbare Sticker auf Brief & Kuvert**: Sticker lassen sich frei auf Briefpapier **und** Umschlag platzieren, verschieben, skalieren und stufenlos drehen.
  - **Briefmarken-Vorschau & Poststempel**: Detail-Vorschau mit frei wählbarem Ort im Poststempel sowie virtuelles Wachssiegel mit wählbarer Wachsfarbe, Prägung und eigenen Initialen.
- **Integriertes KI-Gedicht-Atelier (lokales Gemma 3 4B & Gemini)**:
  - Generiert personalisierte deutsche Liebesgedichte – **100 % lokal direkt im Container über Gemma 3 4B (`Q4_K_M`, via integriertem `llama-server`, komplett ohne Ollama)** oder optional über die Google Gemini API.
  - Das Modell wird beim Container-Build automatisch heruntergeladen und über `AI_PROVIDER` (`auto` | `local` | `gemini`) gesteuert. Optimiert für z. B. UGREEN DXP2800 (Intel N100, 32 GB RAM) mit `LOCAL_LLM_THREADS=4`.
- **Liebesfoto-Studio**:
  - Eigene Fotos hochladen und mit Rahmen (Polaroid, Nacht-Polaroid, 35mm-Filmstreifen, Gold-Atelier, Liebes-Postkarte), Filtern, Handschrift-Notiz und Stickern veredeln – speicherbar, als PNG exportierbar und direkt in Briefe einlegbar.
- **Sofort- & Terminversand mit Gmail-Absender-Hinweis**:
  - Direkt beim Versiegeln lassen sich **Empfänger-E-Mail-Adresse** sowie **Datum & Wunsch-Uhrzeit** für die automatische Zustellung wählen (ein integrierter Hintergrund-Scheduler versendet geplante Briefe pünktlich).
  - Transparenter **Hinweis auf den E-Mail-Versand über deine private Gmail-Adresse** im Login, im Versand-Dialog, in den Einstellungen sowie in der Fußzeile jeder versendeten E-Mail (über `GMAIL_SENDER_NOTICE` individuell anpassbar).
  - Integrierte **HTML-E-Mail-Vorschau** und **Test-E-Mail-Funktion** für den Admin.
- **Teilbare Links, Zeitkapsel & Öffnungs-Benachrichtigungen**:
  - Jeder Brief erhält einen eindeutigen Link (`/brief/<token>`), optional geschützt durch eine **Brief-PIN** und/oder eine **Zeitkapsel-Sperre** (*„Erst öffnen ab …“*).
  - Sobald der Empfänger das Wachssiegel bricht, erhält der Absender eine **In-App-** sowie eine **E-Mail-Benachrichtigung** und kann direkt eine kleine Antwort samt Reaktion entgegennehmen (ohne Login für den Empfänger).
- **MariaDB als Hauptdatenbank + SQLite als Live-Backup**:
  - Verbindet sich direkt mit deinem bestehenden **MariaDB-Server** und spiegelt Schreibvorgänge automatisch in eine lokale **SQLite-Datenbank** (`/app/data/liebespost.db`).
  - Ist MariaDB nicht konfiguriert oder vorübergehend nicht erreichbar, fällt die App nahtlos auf SQLite zurück. In den Admin-Einstellungen lässt sich zusätzlich jederzeit eine vollständige **MariaDB-zu-SQLite-Sicherung** anstoßen.
- **Drei umschaltbare App-Stimmungen**:
  - *Briefpapier-Atelier* (Creme, Bordeaux & Gold), *Sinnliches Nacht-Atelier* (Samtschwarz, Tiefrot & Roségold) und *Zartes Editorial* (Elfenbein, Terrakotta & Tinte).

---

## Schnellstart mit Docker (Server & UGREEN NAS)

Voraussetzungen: **Docker** und **Docker Compose** (z. B. über die Docker-App auf dem UGREEN NAS oder per SSH).

### 1. Projekt vorbereiten & `.env` anlegen

```bash
git clone <DEINE-REPO-URL> liebespost
cd liebespost
cp .env.example .env
```

Trage in der `.env` (oder direkt als Umgebungsvariablen im Docker-Projekt deines UGREEN NAS) deine Werte für MariaDB, SMTP (z. B. Gmail mit App-Passwort) und optional `GEMINI_API_KEY` ein.

### 2. Container bauen und starten

```bash
docker compose up -d --build
```

Die Anwendung ist danach unter **`http://<NAS-IP>:3000`** (bzw. unter deiner Domain hinter einem Reverse Proxy wie Caddy, Traefik oder Nginx) erreichbar.

### 3. Erster Start (Familien-Admin & Pflicht-2FA)

1. Öffne die App im Browser und erstelle das erste Konto – es erhält automatisch die Rolle **Familien-Admin**.
2. Scanne den angezeigten **2FA-QR-Code** mit deiner Authenticator-App und bestätige den 6-stelligen Code.
3. Weitere Familienmitglieder können anschließend eigene Konten (ebenfalls mit Pflicht-2FA) anlegen. Über **Einstellungen → Familien-Konten & Registrierung** kannst du neue Registrierungen jederzeit wieder schließen.

### 4. Logs ansehen oder Container stoppen

```bash
# Logs verfolgen
docker compose logs -f

# Container stoppen
docker compose down
```

---

## Umgebungsvariablen (`.env`)

| Variable | Pflicht | Beschreibung |
| :--- | :---: | :--- |
| `APP_URL` | Empfohlen | Öffentliche URL deiner Instanz (z. B. `https://liebespost.meinedomain.de`) für Links in versendeten E-Mails. |
| `MARIADB_HOST` | Optional | Hostname oder IP deines MariaDB-Servers (z. B. NAS-IP oder Docker-Container-Name). Bleibt es leer, nutzt die App direkt SQLite. |
| `MARIADB_PORT` | Optional | Port deines MariaDB-Servers (Standard: `3306`). |
| `MARIADB_USER` | Optional | MariaDB-Benutzername (Standard: `liebespost`). |
| `MARIADB_PASSWORD` | Optional | Passwort für den MariaDB-Benutzer. |
| `MARIADB_DATABASE` | Optional | Name der MariaDB-Datenbank (Standard: `liebespost`, wird bei ausreichenden Rechten automatisch angelegt). |
| `SMTP_HOST` | Optional | Hostname deines SMTP-Servers (z. B. `smtp.gmail.com`). Alternativ als Admin in den App-Einstellungen eintragbar. |
| `SMTP_PORT` | Optional | SMTP-Port (Standard: `587` für STARTTLS, `465` für direktes SSL/TLS). |
| `SMTP_SECURE` | Optional | `true` für SSL/TLS (Port 465), `false` für STARTTLS (Port 587). |
| `SMTP_USER` | Optional | SMTP-Benutzername (z. B. deine Gmail-Adresse). |
| `SMTP_PASS` | Optional | SMTP-Passwort bzw. **Google App-Passwort** (bei Gmail mit 2-Faktor-Schutz erforderlich). |
| `SMTP_FROM` | Optional | Absender-Anzeige, z. B. `Liebespost <deine.adresse@gmail.com>`. |
| `GMAIL_SENDER_NOTICE` | Optional | Eigener Hinweistext zum Versand über deine private Gmail-Adresse (erscheint in Login, Versand-Dialog, Einstellungen & E-Mails). |
| `GEMINI_API_KEY` | Optional | API-Schlüssel für das KI-Gedicht-Atelier (Google Gemini). Ohne Schlüssel funktionieren alle übrigen Brief- und Fotofunktionen uneingeschränkt. |
| `DATA_DIR` | Optional | Speicherpfad für das lokale SQLite-Backup und hochgeladene Fotos (im Docker-Container standardmäßig `/app/data`). |

> **Hinweis:** Über Umgebungsvariablen gesetzte `SMTP_*`-Werte haben aus Sicherheitsgründen stets Vorrang vor den SMTP-Einstellungen in der Datenbank.

---

## Datenspeicherung, MariaDB & SQLite-Backup

- **MariaDB (Primär)**: Speichert Benutzerkonten, 2FA-Konfigurationen, Briefe, Antworten, Fotos-Metadaten, Benachrichtigungen und Einstellungen, sobald `MARIADB_HOST` gesetzt ist.
- **SQLite-Backup & Fallback (`/app/data/liebespost.db`)**: Wird automatisch im Docker-Volume **`liebespost_data`** geführt. Schreibvorgänge werden live gespiegelt; zusätzlich kann der Admin unter *Einstellungen → MariaDB & SQLite-Backup* jederzeit eine vollständige Synchronisierung auslösen.
- **Liebesfotos (`/app/data/uploads/`)**: Hochgeladene und gestaltete Fotos liegen dauerhaft im Docker-Volume `liebespost_data`.

Für ein vollständiges Offline-Backup genügt es, das Volume `liebespost_data` (bzw. `/app/data`) regelmäßig zu sichern.

---

## Lokale Entwicklung (ohne Docker)

Voraussetzung: **Node.js 22+**

```bash
npm install
cp .env.example .env
npm run dev
```

Die App startet auf `http://localhost:3000`. Weitere hilfreiche Skripte:

- `npm run build` — Erstellt das Produktions-Frontend unter `dist/`
- `npm run start` — Startet den Express-Server im Produktionsmodus
- `npm run lint` — Prüft das gesamte Projekt mit TypeScript (`tsc --noEmit`)

---

## Sicherheit & Datenschutz

- **100 % Self-Hosted**: Keine externen Cloud-Datenbanken – eure Briefe, Konten und Fotos bleiben auf deinem eigenen Server bzw. NAS.
- **Pflicht-2FA & Brute-Force-Schutz**: Jedes Familienkonto erfordert TOTP-2FA mit lokal erzeugtem QR-Code, Schutz vor Code-Wiederverwendung und Begrenzung fehlgeschlagener Anmeldeversuche.
- **Strikte Kontotrennung**: Alle Briefe, Fotos und Benachrichtigungen sind serverseitig an die jeweilige Benutzer-ID gebunden; Admin-Funktionen sind rollenbasiert abgesichert.
- **Admin-Verwaltung & Audit-Logs**: Familien-Admins können in den Einstellungen unter *Familien-Konten & Registrierung*:
  - Passwörter für Benutzer zurücksetzen (erzeugt ein zufälliges temporäres Passwort, beendet sofort alle aktiven Sitzungen des Kontos und versendet auf Wunsch automatisch eine E-Mail-Benachrichtigung an die hinterlegte Adresse),
  - Benutzer zu **Familien-Admins** ernennen oder wieder herabstufen (der letzte Admin ist geschützt),
  - Konten sicher löschen (inkl. Briefen, Antworten, Fotos und Sitzungen; das eigene Admin-Konto ist geschützt),
  - einsehen, **wann jeder Benutzer zuletzt eingeloggt war** (`last_login_at`), sowie das **Login- & Admin-Protokoll** (`audit_logs`) mit Zeitpunkt, Aktion, Akteur, Ziel, Details und IP-Adresse prüfen.
- **Sichere Speicherung**: Passwörter, Brief-PINs und Wiederherstellungscodes werden mit `scrypt` und zufälligem Salt gehasht; Session-Tokens liegen nur als **SHA-256-Hash** in der Datenbank (bestehende Sessions werden automatisch umgestellt). Alle SQL-Abfragen sind parametrisiert, und Geheimnisse (`GEMINI_API_KEY`, `SMTP_PASS`, `MARIADB_PASSWORD`) verlassen niemals den Server.
- **Optionale Verschlüsselung in der Datenbank (`ENCRYPTION_KEY`)**: Wird `ENCRYPTION_KEY` in `.env` bzw. `docker-compose.yml` gesetzt (z. B. `openssl rand -hex 32`), werden `totp_secret` und in der DB gespeicherte SMTP-Passwörter automatisch mit **AES-256-GCM** verschlüsselt (`enc:v1:...`).
- **Geschützte Brief-Links & PIN-Rate-Limit**: Geteilte Links geben Briefinhalt und Antworten erst nach erfolgreicher PIN- **und** Zeitkapsel-Prüfung (`unlock_at`) frei. Fehlgeschlagene Brief-PIN-Versuche sind pro IP+Link (max. 10) und pro Link (max. 25) in 15 Minuten begrenzt.
- **HTTP-Security-Header & Upload-Prüfung**: `x-powered-by` ist deaktiviert; gesetzte Header umfassen `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `COOP`/`CORP` sowie in Produktion eine passende `Content-Security-Policy`. Hochgeladene Fotos werden anhand ihrer echten Datei-Magic-Bytes (PNG, JPEG, WebP) validiert.

---

## Android-App

Unter [`android/`](./android) liegt eine native **Kotlin + Jetpack Compose** Begleit-App für unterwegs:

- Konfigurierbare Server-URL (HTTPS) mit Login & Pflicht-2FA (Bearer-Token-Auth)
- Offline-Entwürfe per DataStore, Postfach (`Entwürfe` / `Gesendet` / `Lokal`) & Terminversand
- Foto-Upload (automatisch komprimiert), KI-Gedicht-Generator & KI-Rechtschreibprüfung
- Komplettes **Gestalten-Studio** mit allen Vorlagen, Papieren, Hintergründen, Rahmen, Schriftarten, Briefmarken, Wachssiegeln und 118 Stickern (inkl. direkt editierbarer Grußformel)

Die fertige **`Liebespost.apk`** findest du unter den [GitHub Releases](https://github.com/luzcifer/lieberbrief/releases).

---

## Lizenz

Private Nutzung & Self-Hosting. Passe das Projekt nach Belieben für dich und deine Familie an.
