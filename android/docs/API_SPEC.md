# Liebespost (lieberbrief) REST API Specification

Source of truth: [`https://github.com/luzcifer/lieberbrief`](https://github.com/luzcifer/lieberbrief) (`server.ts`, `server/db.ts`, `server/totp.ts`, `server/gemini.ts`, `src/lib/api.ts`, `src/types.ts`, `src/data/catalog.ts`).

Default base URL: `https://love.chrisglumanda.duckdns.org` (user-configurable; strip trailing slash before appending `/api/...`).

---

## 1. Authentication, Session & Mandatory 2FA (TOTP)

> **CRITICAL FOR ANDROID:** The backend does **NOT** use cookies (`Set-Cookie`) or CSRF tokens. Authentication is strictly **Bearer token** via HTTP header:
>
> ```http
> Authorization: Bearer <token>
> ```
>
> Tokens are 64-char hex strings (`crypto.randomBytes(32).toString('hex')`), stored server-side in the `sessions` table with a **7-day TTL** (`expires_at = now + 7 days`). Sessions are NOT refreshed on use (fixed expiry).
> Store the token securely on Android (e.g. `EncryptedSharedPreferences`). A `CookieJar` is **not** needed for auth.

### Health Check

#### `GET /api/health` (public)
Response `200`:
```json
{
  "status": "ok",
  "service": "liebespost",
  "database": "mariadb" | "sqlite"
}
```

### Auth Status

#### `GET /api/auth/status` (optional Bearer token)
Response `200`:
```json
{
  "hasUsers": true,
  "authenticated": true,
  "user": { /* UserProfile | null */ },
  "registrationOpen": true,
  "gmailNotice": "string",
  "database": { /* DatabaseStatusInfo */ }
}
```

### Login Flow (Mandatory 2FA)

1. **`POST /api/auth/login`** (public, rate-limited: 15 req / 15 min per IP)
   Request:
   ```json
   {
     "username": "alice (username or email, max 160)",
     "password": "secret"
   }
   ```
   Response `200` (when 2FA is already enabled — normal case):
   ```json
   {
     "requires2fa": true,
     "challengeToken": "48-char hex",
     "username": "alice",
     "displayName": "Alice"
   }
   ```
   Response `200` (when user registered but hasn't finished mandatory 2FA setup yet):
   ```json
   {
     "requires2faSetup": true,
     "setup": {
       "setupToken": "48-char hex",
       "qrCodeDataUrl": "data:image/png;base64,...",
       "manualKey": "ABCD EFGH ...",
       "username": "alice",
       "displayName": "Alice"
     }
   }
   ```
   Errors: `400` missing fields, `401` invalid credentials, `429` rate limit.

2. **`POST /api/auth/2fa/verify`** (public, rate-limited: 20 req / 15 min per IP; max 5 attempts per challenge)
   `challengeToken` expires in **10 minutes** and is held **in-memory** on the server.
   Request:
   ```json
   {
     "challengeToken": "48-char hex",
     "code": "123456 (6-digit TOTP OR single-use recovery code)"
   }
   ```
   Response `200`:
   ```json
   {
     "token": "64-char hex bearer token",
     "user": { /* UserProfile */ },
     "usedRecoveryCode": false,
     "remainingRecoveryCodes": 8
   }
   ```
   Note: TOTP uses SHA-1, 6 digits, 30s period, window `±1` step. Replay protection rejects any step `<= totp_last_step`.
   Errors: `400` expired/invalid challenge, `401` invalid/reused code, `429` too many attempts.

### Registration & First-Time 2FA Setup

- **`POST /api/auth/register`** (public if `hasUsers == false` or `registrationOpen == true`; rate-limited 15 / 15 min)
  Request: `{ "username": "3-32 [a-zA-Z0-9._-]", "displayName": "min 2", "email": "optional", "password": "6-128 chars" }`
  Response `201`: `{ "requires2faSetup": true, "setup": TwoFactorSetupPayload }`
  Errors: `400` validation, `403` registration closed, `409` duplicate username/email, `429` rate limit.

- **`POST /api/auth/2fa/setup-confirm`** (public, rate-limited 20 / 15 min, max 5 attempts)
  Request: `{ "setupToken": "48-char hex", "code": "6-digit TOTP" }`
  Response `200`: `{ "token": "64-char hex", "user": UserProfile, "recoveryCodes": RecoveryCodesBundle }`

- **`POST /api/auth/2fa/recovery-codes/regenerate`** (auth required, rate-limited 10 / 15 min)
  Request: `{ "code": "6-digit TOTP" }`
  Response `200`: `{ "recoveryCodes": RecoveryCodesBundle, "remainingRecoveryCodes": number }`

### Logout

- **`POST /api/auth/logout`** (Bearer token optional)
  Deletes the session token server-side.
  Response `200`: `{ "ok": true }`

### `UserProfile` Shape
```json
{
  "id": "uuid",
  "username": "alice",
  "displayName": "Alice",
  "email": "alice@example.com",
  "role": "admin" | "member",
  "totpEnabled": true,
  "defaultPostmarkCity": "Wien",
  "preferredTheme": "atelier" | "nacht" | "editorial",
  "createdAt": "2026-01-01T12:00:00.000Z"
}
```

### `RecoveryCodesBundle` Shape
```json
{
  "codes": ["XXXX-XXXX", "..."],
  "emailed": true,
  "emailTarget": "alice@example.com",
  "emailError": null
}
```

### Auth Error Response (all protected routes)
`401`: `{ "error": "Bitte melde dich zuerst mit 2FA im Postkasten an." }`

---

## 2. Letters CRUD, Sealing, Sending & Scheduling

All `/api/letters*` routes require `Authorization: Bearer <token>` and are strictly isolated per user (`user_id`).

### `GET /api/letters`
Response `200`:
```json
{
  "letters": [ /* LetterRecord[] sorted by updated_at DESC, includes replies[] and photos[] */ ]
}
```

### `GET /api/letters/:id`
Response `200`: `{ "letter": LetterRecord }`
Errors: `404` `{ "error": "Brief nicht gefunden." }`

### `POST /api/letters`
Creates a draft (or scheduled letter if `status == "scheduled"` **and** `scheduledAt` is a valid ISO date string).
Request:
```json
{
  "title": "string (max 140, default: 'Ohne Titel')",
  "recipientName": "string (max 100, default: 'Lieblingsmensch')",
  "recipientEmail": "string (max 160, optional valid email)",
  "senderName": "string (max 100, default: user.displayName || 'In Liebe')",
  "senderEmail": "string (max 160, default: user.email || '')",
  "body": "string (max 25000)",
  "poem": "string (max 12000)",
  "design": { /* LetterDesign — optional, server applies DEFAULT_DESIGN fallbacks */ },
  "status": "draft" | "scheduled",
  "scheduledAt": "ISO-8601 string | null",
  "unlockAt": "ISO-8601 string | null (time-capsule lock date)",
  "pin": "string (optional, 4-12 chars)"
}
```
Response `201`: `{ "letter": LetterRecord }`
Errors: `400` invalid email or PIN length (4–12).

### `PUT /api/letters/:id`
Partial update of any field above plus:
- `status`: `"draft" | "scheduled" | "sent"`
- `clearPin`: `true` to remove PIN protection
- Note: omitted fields keep their existing values. Pass `scheduledAt: null` / `unlockAt: null` to clear dates.
Response `200`: `{ "letter": LetterRecord }`
Errors: `400` invalid email/PIN, `404` not found.

### `DELETE /api/letters/:id`
Response `200`: `{ "ok": true }`
Errors: `404` not found.

### `POST /api/letters/:id/send`
Seals & sends immediately, **or** schedules delivery if `scheduledAt` is > 15 seconds in the future.
Request:
```json
{
  "scheduledAt": "ISO-8601 string | null"
}
```
Response `200`:
```json
{
  "letter": { /* LetterRecord */ },
  "mode": "sent" | "scheduled"
}
```
Note: Background scheduler runs every 30s and delivers due `scheduled` letters automatically. If SMTP is not configured, `lastEmailStatus` will be `"skipped_no_smtp"` and the letter is still marked `"sent"` with a valid share URL (`<baseUrl>/brief/<shareToken>`).
Errors: `400` invalid `scheduledAt`, `404` not found.

### `GET /api/letters/:id/email-preview`
Response `200`: `{ "html": "<html>...</html>", "shareUrl": "https://.../brief/<shareToken>" }`

### `LetterRecord` Shape
```json
{
  "id": "uuid",
  "shareToken": "32-char hex",
  "title": "Für dich",
  "recipientName": "Schatz",
  "recipientEmail": "partner@example.com",
  "senderName": "Chris",
  "senderEmail": "chris@example.com",
  "body": "...",
  "poem": "...",
  "design": { /* LetterDesign */ },
  "status": "draft" | "scheduled" | "sent",
  "scheduledAt": "ISO-8601 | null",
  "unlockAt": "ISO-8601 | null",
  "hasPin": false,
  "sentAt": "ISO-8601 | null",
  "lastEmailStatus": "none" | "sent" | "skipped_no_smtp" | "failed",
  "lastEmailError": "string | null",
  "openCount": 0,
  "firstOpenedAt": "ISO-8601 | null",
  "lastOpenedAt": "ISO-8601 | null",
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601",
  "replies": [ /* LetterReply[] */ ],
  "photos": [ /* LovePhoto[] */ ]
}
```

### `LetterDesign` Shape & Server Defaults
```json
{
  "themeId": "atelier",
  "paperId": "buetten-creme",
  "backgroundId": "kerzenlicht-samt",
  "frameId": "gold-doppellinie",
  "stampId": "kuss-rose",
  "postmarkCity": "Wien",
  "sealColorId": "bordeaux",
  "sealMotifId": "herz",
  "sealInitials": "L&D",
  "fontStyle": "serif",
  "closingText": "In Liebe & Leidenschaft,",
  "stickers": [],
  "envelopeStickers": [],
  "photoIds": []
}
```

#### Placed Sticker Shape (max 24 each for `stickers` and `envelopeStickers`)
```json
{
  "id": "uuid",
  "stickerId": "kuss-rose",
  "x": 50,
  "y": 50,
  "scale": 1.0,
  "rotation": 0
}
```
Constraints: `x, y` clamped `0..100`, `scale` clamped `0.5..2.2`, `rotation` clamped `-180..180`. `photoIds` max 6 items. `closingText` max 120 chars. `sealInitials` max 6 chars.

#### Valid Catalog IDs (`src/data/catalog.ts` & `server.ts`)
- **`themeId`** (strictly validated on server): `atelier`, `nacht`, `editorial`
- **`fontStyle`** (strictly validated on server): `serif`, `italic`, `sans`, `lovecraft`, `disney`, `comic`, `harley`, `hdr`, `anime`
- **`paperId`**: `buetten-creme`, `zartes-rose`, `samtschwarz-gold`, `bordeaux-samt`, `leinen-elfenbein`, `terrakotta-hauch`, `lovecraft-arkham`, `yoga-lotus`, `weihnachten-tannengruss`, `fruehling-kirschbluete`, `sommer-sonnenschein`, `herbst-laubgold`, `winter-schneekristall`, `zauberpost-pergament`, `poke-liebe-papier`, `anime-sakura`, `mustang-racing`, `motorrad-leder`, `hdr-mittelerde`, `avatar-elemente`, `disney-maerchen`
- **`backgroundId`**: `kerzenlicht-samt`, `morgenlicht-leinen`, `mitternacht-wein`, `marmor-gold`, `rose-seide`, `lovecraft-rlyeh`, `yoga-morgenruhe`, `weihnachten-kamin`, `fruehling-morgentau`, `sommer-meer`, `herbst-wald`, `winter-sternennacht`, `zauberschloss-nacht`, `poke-sternenhimmel`, `anime-nachthimmel`, `mustang-asphalt`, `motorrad-highway`, `hdr-auenland`, `avatar-tempel`, `disney-sternenacht`
- **`frameId`**: `gold-doppellinie`, `jugendstil-ecken`, `samt-borduere`, `botanik-linie`, `lovecraft-eldritch`, `yoga-lotusrahmen`, `weihnachten-mistel`, `fruehling-blueten`, `sommer-sonnenstrahl`, `herbst-laubrahmen`, `winter-eisblume`, `zauber-pergament`, `poke-herzrahmen`, `anime-sternrahmen`, `mustang-chrom`, `motorrad-nieten`, `hdr-elbenranke`, `avatar-vier-elemente`, `disney-sternenstaub`, `rahmenlos`
- **`stampId`**: `kuss-rose`, `mondlicht-kuss`, `champagner-seide`, `lovecraft-cthulhu`, `lovecraft-necronomicon`, `yoga-lotus`, `weihnachten-tanne`, `fruehling-bluete`, `sommer-sonne`, `herbst-blatt`, `winter-flocke`, `herzschlag-puls`, `verbotene-frucht`, `verschlungene-haende`, `mitternacht-kerze`, `geheimer-schluessel`, `zauber-eule`, `zauber-liebestrank`, `poke-liebesball`, `poke-pikachu`, `anime-sakura`, `mustang-pony`, `motorrad-chopper`, `hdr-ring`, `avatar-elemente`, `disney-schloss`
- **`sealColorId`**: `bordeaux`, `samtschwarz`, `champagner-gold`, `rosegold`, `nachtviolett`, `elfenbein`, `cthulhu-smaragd`, `yoga-salbei`, `tannen-gruen`, `fruehling-bluetenrosa`, `sommer-koralle`, `herbst-kupfer`, `winter-eisblau`, `hogwarts-scharlach`, `poke-rubin`, `pikachu-gold`, `anime-sakura`, `mustang-rot`, `harley-orange`, `hdr-ringgold`, `avatar-luftblau`, `disney-koenigsblau`
- **`sealMotifId`**: `herz`, `lippen`, `rose`, `flamme`, `schluessel`, `unendlich`, `initialen`, `anime-sakura`, `mustang-pony`, `motorrad-fluegel`, `hdr-ring`, `avatar-elemente`, `disney-schloss`, `lovecraft-cthulhu`, `lovecraft-stern`, `yoga-lotus`, `yoga-om`, `weihnachten-stern`, `weihnachten-tanne`, `fruehling-bluete`, `sommer-sonne`, `herbst-blatt`, `winter-flocke`, `zauber-wappen`, `zauber-brille`, `zauber-herz`, `poke-herzball`, `poke-pikachu`
- **`photoFrameId`** (for `/api/photos`): `polaroid`, `samt-polaroid`, `filmstreifen`, `gold-atelier`, `postkarte`
- **`photoFilterId`** (for `/api/photos`): `original`, `kerzenlicht`, `rose-schimmer`, `noir`, `samt-abend`, `nostalgie`

Note: There is **no** separate recipients endpoint. Recipients are simply stored as `recipientName` / `recipientEmail` fields on each letter. (For Android autocomplete, derive distinct recent recipients from `GET /api/letters`.)

---

## 3. Photos, AI Poem & AI Spellcheck

### Photo Studio (Auth Required)

- **`GET /api/photos`**
  Response `200`: `{ "photos": LovePhoto[] }`

- **`POST /api/photos`**
  > **NOT `multipart/form-data`!** Uploads use **JSON with a Base64 Data URL** (`express.json({ limit: '16mb' })`).
  Request:
  ```json
  {
    "imageDataUrl": "data:image/jpeg;base64,/9j/4AAQ...",
    "caption": "string (max 140)",
    "frameId": "polaroid (max 40)",
    "filterId": "warm (max 40)"
  }
  ```
  Accepted MIME types: `image/png`, `image/jpeg`, `image/webp`. Decoded size: 32 bytes to **10 MB**.
  Response `201`: `{ "photo": LovePhoto }` (`url` is relative: `/api/uploads/<uuid>.<ext>`).

- **`GET /api/uploads/:filename`** (no auth header required; regex `^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$`)
  Returns raw image bytes with `Cache-Control: private, max-age=86400`.

- **`DELETE /api/photos/:id`**
  Response `200`: `{ "ok": true }`

### AI Poem Generator (Auth Required)

- **`POST /api/ai/poem`**
  Request:
  ```json
  {
    "partnerName": "string (max 80)",
    "mood": "Romantisch & zärtlich (max 80)",
    "style": "Sanft gereimt (Kreuzreim) (max 80)",
    "length": "kurz" | "mittel" | "lang",
    "memories": "string (max 600)",
    "occasion": "string (max 100)"
  }
  ```
  Response `200`: `{ "title": "string", "poem": "string (with \\n newlines)" }`
  Errors: `502` `{ "error": "..." }` if `GEMINI_API_KEY` is missing or upstream fails.

### AI Spellcheck (Auth Required)

- **`POST /api/ai/spellcheck`**
  Request:
  ```json
  {
    "title": "string (max 200)",
    "body": "string (max 20000)",
    "poem": "string (max 6000)"
  }
  ```
  At least one field must be non-empty (`400` otherwise).
  Response `200`:
  ```json
  {
    "correctedTitle": "string",
    "correctedBody": "string",
    "correctedPoem": "string",
    "summary": "string",
    "issues": [
      { "field": "title" | "body" | "poem", "original": "string", "suggestion": "string", "reason": "string" }
    ]
  }
  ```
  Errors: `400` empty text, `502` AI error / missing `GEMINI_API_KEY`.

---

## 4. Notifications, Settings & Public Recipient Routes

### Notifications (Auth Required)
- **`GET /api/notifications`** → `{ "notifications": NotificationRecord[], "unreadCount": number }`
- **`POST /api/notifications/read-all`** → `{ "ok": true }`
- **`POST /api/notifications/:id/read`** → `{ "ok": true }`

### Settings (Auth Required; SMTP/registration/backup are admin-only)
- **`GET /api/settings`** → `AppSettingsResponse`
- **`PUT /api/settings`** → accepts partial `{ defaultSenderName, defaultSenderEmail, defaultPostmarkCity, preferredTheme, newPassword, registrationOpen?, smtp?, backupSchedule? }` → `AppSettingsResponse`
- **`POST /api/settings/test-email`** (admin) → `{ "to": "..." }` → `{ "ok": true, "message": "..." }`
- **`POST /api/settings/backup-sync`** (admin) → `{ "ok": true, "synced": boolean, "counts": {...}, "snapshot": {...}, "database": {...} }`
- **`GET /api/settings/backup-download?file=...`** (admin) → binary SQLite `.db` download

### Public Recipient Endpoints (`/brief/:token`, no Bearer token)
- **`GET /api/public/letters/:token`** → `{ "envelope": PublicEnvelopePreview }`
- **`POST /api/public/letters/:token/open`** → body `{ "pin": "" }` → `{ "letter": PublicOpenedLetter }` (`423` time-capsule locked, `403` wrong PIN)
- **`POST /api/public/letters/:token/reply`** → body `{ "authorName": "...", "reaction": "♥", "message": "...", "pin": "" }` → `201 { "reply": LetterReply }`

---

## 5. Mobile Client Caveats

1. **Bearer Token, NOT Cookies:** `server.ts` never sets cookies, never reads cookies, and has no CSRF protection. Send `Authorization: Bearer <token>` on all authenticated requests. (An OkHttp `CookieJar` is harmless if present, but won't authenticate requests.)
2. **CORS:** Not configured on the server, which does **not** affect native Android OkHttp/Retrofit requests.
3. **JSON Body Limit:** `16mb` global limit (`express.json({ limit: '16mb' })`). For photo uploads, compress/resize JPEG on device before Base64 encoding to stay well under 10 MB decoded (~13.3 MB Base64).
4. **In-Memory 2FA Challenges:** `pending2fa` and `authAttempts` live in server RAM. If the server restarts mid-login between `/login` and `/2fa/verify`, the user receives `400` and simply restarts login.
5. **Fixed 7-Day Session Expiry:** On any `401` response, clear the stored Bearer token and redirect the user back to the login + 2FA screen.
6. **German Error Payloads:** All errors return `{ "error": "<German message>" }`. Parse `error` field from non-2xx JSON responses and display it directly in the UI.
7. **Relative Photo URLs:** `photo.url` is returned as `/api/uploads/<filename>` — prepend the configured server base URL.
8. **HTTPS & DuckDNS:** Use HTTPS by default (`https://love.chrisglumanda.duckdns.org/`). Do not enable cleartext traffic globally unless needed for local dev testing.

---

## 6. Are Any Backend Changes Needed?

**No.** The existing `lieberbrief` server works smoothly as-is with a native Android OkHttp/Retrofit client:
- Bearer token auth is ideal for mobile (no cookie/SameSite/CORS headaches).
- JSON REST APIs cover auth/2FA, full letter CRUD, scheduling, sealing/sending, photos, notifications, settings, and AI features.
- Rate limits (15–20 req / 15 min) are generous for normal mobile use.

Optional future enhancements (not required for MVP):
- Refresh-token or longer mobile session TTL (currently fixed 7 days).
- Push notification endpoint (FCM/UnifiedPush) if instant open/reply alerts are desired without polling `/api/notifications`.
- A `GET /api/recipients` convenience endpoint (currently derived client-side from `GET /api/letters`).
