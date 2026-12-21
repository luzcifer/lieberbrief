# Liebespost — Digitales Liebesbrief- & Foto-Atelier

**Liebespost** ist eine minimalistische, liebevoll gestaltete und vollständig **selbst-hostbare Webanwendung im Docker-Container** (komplett auf Deutsch). Sie verbindet die Haptik handgeschriebener Liebesbriefe mit modernem Self-Hosting: Briefe verfassen, mit Briefmarken und virtuellem Wachssiegel verschließen, personalisierte Gedichte per KI dichten lassen, eigene Liebesfotos als Polaroids gestalten und alles sofort, zum Wunschtermin per E-Mail oder als geheimen Link an deinen Lieblingsmenschen zustellen.

---

## Funktionen im Überblick

- **Liebesbrief-Atelier mit Live-Vorschau**:
  - Umschaltbar zwischen **Briefpapier-Ansicht** und **Umschlag-Vorschau**.
  - **6 Briefpapiere** (Büttenpapier Creme, Rosé-Seidenpapier, Samtschwarz & Gold, Bordeaux-Samt, Naturleinen, Terrakotta), **5 Umgebungs-Hintergründe** und **5 Rahmen-Stile**.
  - **Briefmarken-Vorschau & Poststempel**: 8 romantische und sinnliche Briefmarken-Designs mit vergrößerter Detail-Vorschau und frei wählbarem Ort im Poststempel.
  - **Virtuelles Wachssiegel**: 6 Wachsfarben, 7 Siegel-Prägungen (inkl. eigener Initialen) und interaktives Siegel-Brechen beim Öffnen.
  - **Sticker & Liebesfotos**: 14 geschmackvolle Sticker rund um Liebe & Sinnlichkeit (direkt auf dem Brief verschiebbar) sowie beigelegte Polaroids aus dem Foto-Studio.
- **Integriertes KI-Gedicht-Atelier**:
  - Generiert personalisierte deutsche Liebesgedichte über die Google Gemini API – anpassbar nach Partnername, Stimmung, Versform, Länge, Anlass und persönlichen Erinnerungen.
- **Liebesfoto-Studio**:
  - Eigene Fotos hochladen und mit Rahmen (klassisches Polaroid, Nacht-Polaroid, 35mm-Filmstreifen, Gold-Atelier, Liebes-Postkarte), Stimmungs-Filtern, Helligkeit/Kontrast/Wärme, Handschrift-Notiz und Stickern veredeln – speicherbar, als PNG exportierbar und direkt in Briefe einlegbar.
- **Hintergrund-E-Mail-Versand & Automatische Zustellung**:
  - Sofortversand oder geplanter **Terminversand** über deinen eigenen SMTP-Server (ein integrierter Hintergrund-Scheduler stellt geplante Briefe automatisch zu).
  - Integrierte **HTML-E-Mail-Vorschau** und **Test-E-Mail-Funktion** in den Einstellungen.
- **Teilbare Links & Öffnungs-Benachrichtigungen**:
  - Jeder Brief erhält einen eindeutigen Link (`/brief/<token>`).
  - Sobald dein Partner das Wachssiegel bricht, erhältst du sowohl eine **In-App-Benachrichtigung** im Postkasten als auch eine **E-Mail-Benachrichtigung**.
  - **Partner-Antwort ohne Login**: Auf der geöffneten Briefseite kann dein Partner direkt eine kleine Liebes-Antwort samt Reaktion zurück in deinen Postkasten senden.
- **Privatsphäre & Zeitkapsel**:
  - Passwortgeschützter Postkasten (per Umgebungsvariable oder Ersteinrichtung im Browser).
  - Optionale **Brief-PIN** für einzelne Links sowie optionale **Zeitkapsel-Sperre** (*„Erst öffnen ab …“*).
- **Drei umschaltbare Designs**:
  - *Briefpapier-Atelier* (Creme, Bordeaux & Gold), *Sinnliches Nacht-Atelier* (Samtschwarz, Tiefrot & Roségold) und *Zartes Editorial* (Elfenbein, Terrakotta & Tinte).

---

## Schnellstart mit Docker (Empfohlen)

Voraussetzungen: **Docker** und **Docker Compose** auf deinem Server, NAS oder Rechner.

### 1. Repository klonen & Umgebungsvariablen anlegen

```bash
git clone <DEINE-REPO-URL> liebespost
cd liebespost
cp .env.example .env
```

Bearbeite die Datei `.env` nach deinen Wünschen (siehe Tabelle unten). Alle Angaben außer einem optionalen `GEMINI_API_KEY` für KI-Gedichte lassen sich bei Bedarf auch direkt über die App-Oberfläche konfigurieren.

### 2. Container bauen und starten

```bash
docker compose up -d --build
```

Die Anwendung ist danach unter **`http://localhost:3000`** (bzw. unter deiner konfigurierten Domain hinter einem Reverse Proxy wie Caddy, Traefik oder Nginx) erreichbar.

### 3. Container aktualisieren oder stoppen

```bash
# Logs ansehen
docker compose logs -f

# Stoppen
docker compose down
```

---

## Umgebungsvariablen (`.env`)

| Variable | Pflicht | Beschreibung |
| :--- | :---: | :--- |
| `APP_URL` | Empfohlen | Öffentliche URL deiner Instanz (z. B. `https://liebespost.meinedomain.de`) für Links in versendeten E-Mails. |
| `MAILBOX_PASSWORD` | Optional | Festes Passwort für den Postkasten. Bleibt es leer, legst du beim ersten Aufruf im Browser ein eigenes Passwort fest. |
| `GEMINI_API_KEY` | Optional | API-Schlüssel für das KI-Gedicht-Atelier (Google Gemini). Ohne Schlüssel funktionieren alle übrigen Brief- und Fotofunktionen weiterhin uneingeschränkt. |
| `SMTP_HOST` | Optional | Hostname deines SMTP-Servers (z. B. `smtp.gmail.com` oder dein eigener Mailserver). Alternativ auch in den App-Einstellungen eintragbar. |
| `SMTP_PORT` | Optional | SMTP-Port (Standard: `587`, für direktes SSL/TLS meist `465`). |
| `SMTP_SECURE` | Optional | `true` für SSL/TLS (Port 465), `false` für STARTTLS (Port 587). |
| `SMTP_USER` | Optional | Benutzername für die SMTP-Anmeldung. |
| `SMTP_PASS` | Optional | Passwort bzw. App-Passwort für die SMTP-Anmeldung. |
| `SMTP_FROM` | Optional | Absenderadresse, z. B. `Liebespost <briefe@deinedomain.de>`. |
| `DATA_DIR` | Optional | Speicherpfad für SQLite-Datenbank und Fotos (im Docker-Container standardmäßig `/app/data`). |

> **Hinweis:** Gesetzte Umgebungsvariablen (`MAILBOX_PASSWORD` und `SMTP_*`) haben aus Sicherheitsgründen stets Vorrang vor den Einstellungen in der Datenbank.

---

## Datenspeicherung & Backup

Alle Briefe, Einstellungen, Benachrichtigungen, Partner-Antworten und hochgeladenen Liebesfotos liegen lokal im Docker-Volume **`liebespost_data`** (gemountet unter `/app/data`):

- `/app/data/liebespost.db` — SQLite-Datenbank
- `/app/data/uploads/` — Gestaltete & gespeicherte Liebesfotos

Um ein Backup anzulegen, reicht es, dieses Volume bzw. das eingebundene Host-Verzeichnis regelmäßig zu sichern.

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

- **100 % Self-Hosted**: Keine externen Cloud-Datenbanken – eure Briefe und Fotos bleiben auf deinem eigenen Server.
- **Server-seitige Geheimnisse**: `GEMINI_API_KEY`, `MAILBOX_PASSWORD` und `SMTP_PASS` verlassen niemals den Server.
- **Starke Verschlüsselung für Zugänge**: Postkasten-Passwort und Brief-PINs werden serverseitig mit `scrypt` und zufälligem Salt gehasht.
- **Geschützte Inhalte**: Geteilte Brief-Links liefern den eigentlichen Briefinhalt und angehängte Fotos erst nach erfolgreicher PIN- und Zeitkapsel-Prüfung aus.

---

## Lizenz

Private Nutzung & Self-Hosting. Passe das Projekt nach Belieben an eure gemeinsamen Wünsche an.
