import crypto from 'crypto';
import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_DESIGN,
  UPLOADS_DIR,
  createNotification,
  createSession,
  db,
  deleteSession,
  deleteSetting,
  getPasswordSource,
  getPhotosByIds,
  getPreferredTheme,
  getRawLetterById,
  getRawLetterByToken,
  getRepliesForLetter,
  getSetting,
  hashSecret,
  isValidSession,
  listLetters,
  listNotifications,
  mapLetterRow,
  mapPhotoRow,
  parseDesign,
  pruneExpiredSessions,
  setSetting,
  verifyMailboxPassword,
  verifySecret,
} from './server/db.ts';
import { generateLovePoem } from './server/gemini.ts';
import {
  buildLetterEmailHtml,
  buildOpenNotificationEmailHtml,
  buildPartnerReplyEmailHtml,
  getSmtpConfig,
  sendMail,
} from './server/mailer.ts';
import type {
  LetterDesign,
  LetterStatus,
  PublicEnvelopePreview,
  PublicOpenedLetter,
  ThemeId,
} from './src/types.ts';

const PORT = Number(process.env.PORT || '3000');
const isProd = process.env.NODE_ENV === 'production';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '16mb' }));

function extractBearerToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice('Bearer '.length).trim() || undefined;
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isValidSession(token)) {
    res.status(401).json({ error: 'Bitte melde dich zuerst im Postkasten an.' });
    return;
  }
  next();
}

function getBaseUrl(req?: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL') {
    return configured.replace(/\/+$/, '');
  }
  if (req) {
    const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0] || req.protocol || 'http';
    const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0] || req.get('host') || `localhost:${PORT}`;
    return `${proto}://${host}`;
  }
  return `http://localhost:${PORT}`;
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(value: string): boolean {
  if (!value) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function parseOptionalIsoDate(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const parsed = new Date(value.trim());
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

function sanitizeDesign(input: unknown): LetterDesign {
  const raw = typeof input === 'object' && input !== null ? (input as Partial<LetterDesign>) : {};
  const validThemes: ThemeId[] = ['atelier', 'nacht', 'editorial'];
  const themeId = validThemes.includes(raw.themeId as ThemeId)
    ? (raw.themeId as ThemeId)
    : DEFAULT_DESIGN.themeId;

  const sanitizeStickerList = (list: unknown) =>
    Array.isArray(list)
      ? list
          .slice(0, 24)
          .filter((s) => s && typeof s.stickerId === 'string')
          .map((s) => ({
            id: sanitizeString(s.id, 60) || crypto.randomUUID(),
            stickerId: sanitizeString(s.stickerId, 60),
            x: Math.max(0, Math.min(100, Number(s.x) || 50)),
            y: Math.max(0, Math.min(100, Number(s.y) || 50)),
            scale: Math.max(0.5, Math.min(2.2, Number(s.scale) || 1)),
            rotation: Math.max(-180, Math.min(180, Number(s.rotation) || 0)),
          }))
      : [];

  const stickers = sanitizeStickerList(raw.stickers);
  const envelopeStickers = sanitizeStickerList(raw.envelopeStickers);

  const photoIds = Array.isArray(raw.photoIds)
    ? raw.photoIds
        .slice(0, 6)
        .filter((id): id is string => typeof id === 'string' && id.length <= 80)
    : [];

  return {
    themeId,
    paperId: sanitizeString(raw.paperId, 60) || DEFAULT_DESIGN.paperId,
    backgroundId: sanitizeString(raw.backgroundId, 60) || DEFAULT_DESIGN.backgroundId,
    frameId: sanitizeString(raw.frameId, 60) || DEFAULT_DESIGN.frameId,
    stampId: sanitizeString(raw.stampId, 60) || DEFAULT_DESIGN.stampId,
    postmarkCity: sanitizeString(raw.postmarkCity, 40) || DEFAULT_DESIGN.postmarkCity,
    sealColorId: sanitizeString(raw.sealColorId, 40) || DEFAULT_DESIGN.sealColorId,
    sealMotifId: sanitizeString(raw.sealMotifId, 40) || DEFAULT_DESIGN.sealMotifId,
    sealInitials: sanitizeString(raw.sealInitials, 6) || DEFAULT_DESIGN.sealInitials,
    fontStyle:
      raw.fontStyle === 'italic' || raw.fontStyle === 'sans'
        ? raw.fontStyle
        : 'serif',
    stickers,
    envelopeStickers,
    photoIds,
  };
}

async function deliverLetterById(letterId: string, baseUrl: string) {
  const row = getRawLetterById(letterId);
  if (!row) return null;

  const design = parseDesign(row.design_json);
  const shareUrl = `${baseUrl}/brief/${row.share_token}`;
  const nowIso = new Date().toISOString();

  let emailStatus: 'none' | 'sent' | 'skipped_no_smtp' | 'failed' = 'none';
  let emailError: string | null = null;

  if (row.recipient_email) {
    const html = buildLetterEmailHtml({
      recipientName: row.recipient_name,
      senderName: row.sender_name,
      title: row.title,
      shareUrl,
      hasPin: Boolean(row.pin_hash),
      unlockAt: row.unlock_at,
      postmarkCity: design.postmarkCity,
    });
    const text = `Hallo ${row.recipient_name || 'Lieblingsmensch'},\n\n${row.sender_name || 'Dein Partner'} hat dir einen versiegelten Liebesbrief geschickt: "${row.title}".\n\nÖffne den Brief hier: ${shareUrl}`;

    const mailRes = await sendMail({
      to: row.recipient_email,
      subject: `Ein Liebesbrief für dich: ${row.title}`,
      html,
      text,
    });

    emailStatus = mailRes.status;
    emailError = mailRes.error || null;
  }

  db.prepare(
    `UPDATE letters
     SET status = 'sent', sent_at = ?, last_email_status = ?, last_email_error = ?, updated_at = ?
     WHERE id = ?`
  ).run(nowIso, emailStatus, emailError, nowIso, letterId);

  if (emailStatus === 'sent') {
    createNotification(
      'letter_sent',
      'Liebesbrief zugestellt',
      `„${row.title}“ wurde per E-Mail an ${row.recipient_name} (${row.recipient_email}) gesendet.`,
      row.id
    );
  } else if (emailStatus === 'failed') {
    createNotification(
      'delivery_error',
      'E-Mail-Versand fehlgeschlagen',
      `„${row.title}“ ist als Link bereit, aber die E-Mail an ${row.recipient_email} konnte nicht gesendet werden: ${emailError}`,
      row.id
    );
  } else {
    createNotification(
      'letter_sent',
      'Brief versiegelt & teilbar',
      `„${row.title}“ für ${row.recipient_name} ist bereit zum Teilen per Link.`,
      row.id
    );
  }

  const updated = getRawLetterById(letterId);
  return updated ? mapLetterRow(updated, true) : null;
}

// ============================================================================
// Health & Auth Routes
// ============================================================================

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'liebespost' });
});

app.get('/api/auth/status', (req, res) => {
  const source = getPasswordSource();
  const token = extractBearerToken(req);
  const authenticated = isValidSession(token);
  res.json({
    configured: source !== 'none',
    source,
    authenticated,
  });
});

app.post('/api/auth/setup', (req, res) => {
  const source = getPasswordSource();
  if (source !== 'none') {
    res.status(409).json({
      error: 'Ein Postkasten-Passwort wurde bereits festgelegt. Bitte melde dich an.',
    });
    return;
  }

  const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  if (password.length < 4 || password.length > 128) {
    res.status(400).json({
      error: 'Bitte wähle ein Passwort mit mindestens 4 Zeichen.',
    });
    return;
  }

  const senderName = sanitizeString(req.body?.defaultSenderName, 80);
  const senderEmail = sanitizeString(req.body?.defaultSenderEmail, 160);
  if (!isValidEmail(senderEmail)) {
    res.status(400).json({ error: 'Bitte gib eine gültige E-Mail-Adresse an.' });
    return;
  }

  const passwordHash = hashSecret(password);
  const insertResult = db
    .prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)')
    .run('mailbox_password_hash', passwordHash);

  if (Number(insertResult.changes) === 0) {
    res.status(409).json({ error: 'Passwort wurde bereits eingerichtet.' });
    return;
  }

  if (senderName) setSetting('default_sender_name', senderName);
  if (senderEmail) setSetting('default_sender_email', senderEmail);

  const token = createSession();
  res.status(201).json({ token });
});

app.post('/api/auth/login', (req, res) => {
  const source = getPasswordSource();
  if (source === 'none') {
    res.status(400).json({ error: 'Bitte richte zuerst ein Postkasten-Passwort ein.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!verifyMailboxPassword(password)) {
    res.status(401).json({ error: 'Das Passwort ist leider nicht korrekt.' });
    return;
  }
  const token = createSession();
  res.json({ token });
});

app.post('/api/auth/logout', (req, res) => {
  const token = extractBearerToken(req);
  if (token) deleteSession(token);
  res.json({ ok: true });
});

// ============================================================================
// Uploads Serving (Confined to UPLOADS_DIR)
// ============================================================================

app.get('/api/uploads/:filename', (req, res) => {
  const rawName = req.params.filename;
  if (!/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/.test(rawName)) {
    res.status(400).json({ error: 'Ungültiger Dateiname.' });
    return;
  }
  const resolvedPath = path.resolve(UPLOADS_DIR, rawName);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(403).json({ error: 'Zugriff verweigert.' });
    return;
  }
  if (!fs.existsSync(resolvedPath)) {
    res.status(404).json({ error: 'Foto nicht gefunden.' });
    return;
  }
  res.setHeader('Cache-Control', 'private, max-age=86400');
  res.sendFile(resolvedPath);
});

// ============================================================================
// Protected Letter CRUD & Delivery Routes
// ============================================================================

app.get('/api/letters', requireAuth, (_req, res) => {
  res.json({ letters: listLetters() });
});

app.get('/api/letters/:id', requireAuth, (req, res) => {
  const row = getRawLetterById(req.params.id);
  if (!row) {
    res.status(404).json({ error: 'Brief nicht gefunden.' });
    return;
  }
  res.json({ letter: mapLetterRow(row, true) });
});

app.post('/api/letters', requireAuth, (req, res) => {
  const title = sanitizeString(req.body?.title, 140) || 'Ohne Titel';
  const recipientName = sanitizeString(req.body?.recipientName, 100) || 'Lieblingsmensch';
  const recipientEmail = sanitizeString(req.body?.recipientEmail, 160);
  const senderName =
    sanitizeString(req.body?.senderName, 100) ||
    getSetting('default_sender_name') ||
    'In Liebe';
  const senderEmail =
    sanitizeString(req.body?.senderEmail, 160) ||
    getSetting('default_sender_email') ||
    '';
  const body = typeof req.body?.body === 'string' ? req.body.body.slice(0, 25000) : '';
  const poem = typeof req.body?.poem === 'string' ? req.body.poem.slice(0, 12000) : '';

  if (!isValidEmail(recipientEmail) || !isValidEmail(senderEmail)) {
    res.status(400).json({ error: 'Bitte überprüfe die angegebenen E-Mail-Adressen.' });
    return;
  }

  const design = sanitizeDesign(req.body?.design);
  const scheduledAt = parseOptionalIsoDate(req.body?.scheduledAt);
  const unlockAt = parseOptionalIsoDate(req.body?.unlockAt);
  const rawPin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
  if (rawPin && (rawPin.length < 4 || rawPin.length > 12)) {
    res.status(400).json({ error: 'Die Brief-PIN sollte zwischen 4 und 12 Zeichen lang sein.' });
    return;
  }
  const pinHash = rawPin ? hashSecret(rawPin) : null;

  const status: LetterStatus =
    req.body?.status === 'scheduled' && scheduledAt ? 'scheduled' : 'draft';

  const id = crypto.randomUUID();
  const shareToken = crypto.randomBytes(16).toString('hex');
  const nowIso = new Date().toISOString();

  db.prepare(
    `INSERT INTO letters (
      id, share_token, title, recipient_name, recipient_email, sender_name, sender_email,
      body, poem, design_json, status, scheduled_at, unlock_at, pin_hash,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    shareToken,
    title,
    recipientName,
    recipientEmail,
    senderName,
    senderEmail,
    body,
    poem,
    JSON.stringify(design),
    status,
    scheduledAt,
    unlockAt,
    pinHash,
    nowIso,
    nowIso
  );

  const created = getRawLetterById(id)!;
  res.status(201).json({ letter: mapLetterRow(created, true) });
});

app.put('/api/letters/:id', requireAuth, (req, res) => {
  const existing = getRawLetterById(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Brief nicht gefunden.' });
    return;
  }

  const title = sanitizeString(req.body?.title, 140) || existing.title;
  const recipientName = sanitizeString(req.body?.recipientName, 100) || existing.recipient_name;
  const recipientEmail =
    typeof req.body?.recipientEmail === 'string'
      ? sanitizeString(req.body.recipientEmail, 160)
      : existing.recipient_email;
  const senderName = sanitizeString(req.body?.senderName, 100) || existing.sender_name;
  const senderEmail =
    typeof req.body?.senderEmail === 'string'
      ? sanitizeString(req.body.senderEmail, 160)
      : existing.sender_email;

  if (!isValidEmail(recipientEmail) || !isValidEmail(senderEmail)) {
    res.status(400).json({ error: 'Bitte überprüfe die angegebenen E-Mail-Adressen.' });
    return;
  }

  const body =
    typeof req.body?.body === 'string' ? req.body.body.slice(0, 25000) : existing.body;
  const poem =
    typeof req.body?.poem === 'string' ? req.body.poem.slice(0, 12000) : existing.poem;
  const design = req.body?.design
    ? sanitizeDesign(req.body.design)
    : parseDesign(existing.design_json);

  let scheduledAt = existing.scheduled_at;
  if (req.body?.scheduledAt !== undefined) {
    scheduledAt = parseOptionalIsoDate(req.body?.scheduledAt);
  }

  let unlockAt = existing.unlock_at;
  if (req.body?.unlockAt !== undefined) {
    unlockAt = parseOptionalIsoDate(req.body?.unlockAt);
  }

  let pinHash = existing.pin_hash;
  if (req.body?.clearPin === true) {
    pinHash = null;
  } else if (typeof req.body?.pin === 'string' && req.body.pin.trim()) {
    const rawPin = req.body.pin.trim();
    if (rawPin.length < 4 || rawPin.length > 12) {
      res.status(400).json({ error: 'Die Brief-PIN sollte zwischen 4 und 12 Zeichen lang sein.' });
      return;
    }
    pinHash = hashSecret(rawPin);
  }

  let status = existing.status;
  if (req.body?.status === 'draft' || req.body?.status === 'scheduled' || req.body?.status === 'sent') {
    status = req.body.status;
  }

  const nowIso = new Date().toISOString();
  db.prepare(
    `UPDATE letters
     SET title = ?, recipient_name = ?, recipient_email = ?, sender_name = ?, sender_email = ?,
         body = ?, poem = ?, design_json = ?, status = ?, scheduled_at = ?, unlock_at = ?,
         pin_hash = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    title,
    recipientName,
    recipientEmail,
    senderName,
    senderEmail,
    body,
    poem,
    JSON.stringify(design),
    status,
    scheduledAt,
    unlockAt,
    pinHash,
    nowIso,
    existing.id
  );

  const updated = getRawLetterById(existing.id)!;
  res.json({ letter: mapLetterRow(updated, true) });
});

app.delete('/api/letters/:id', requireAuth, (req, res) => {
  const result = db.prepare('DELETE FROM letters WHERE id = ?').run(req.params.id);
  if (Number(result.changes) === 0) {
    res.status(404).json({ error: 'Brief nicht gefunden.' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/letters/:id/send', requireAuth, async (req, res) => {
  const existing = getRawLetterById(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Brief nicht gefunden.' });
    return;
  }

  const scheduledAtRaw =
    typeof req.body?.scheduledAt === 'string' && req.body.scheduledAt.trim()
      ? req.body.scheduledAt.trim()
      : null;

  if (scheduledAtRaw) {
    const parsedDate = new Date(scheduledAtRaw);
    if (Number.isNaN(parsedDate.getTime())) {
      res.status(400).json({ error: 'Ungültiger Versandzeitpunkt.' });
      return;
    }
    if (parsedDate.getTime() > Date.now() + 15000) {
      const iso = parsedDate.toISOString();
      db.prepare(
        `UPDATE letters SET status = 'scheduled', scheduled_at = ?, updated_at = ? WHERE id = ?`
      ).run(iso, new Date().toISOString(), existing.id);
      const updated = getRawLetterById(existing.id)!;
      res.json({ letter: mapLetterRow(updated, true), mode: 'scheduled' });
      return;
    }
  }

  const delivered = await deliverLetterById(existing.id, getBaseUrl(req));
  res.json({ letter: delivered, mode: 'sent' });
});

app.get('/api/letters/:id/email-preview', requireAuth, (req, res) => {
  const row = getRawLetterById(req.params.id);
  if (!row) {
    res.status(404).json({ error: 'Brief nicht gefunden.' });
    return;
  }
  const design = parseDesign(row.design_json);
  const shareUrl = `${getBaseUrl(req)}/brief/${row.share_token}`;
  const html = buildLetterEmailHtml({
    recipientName: row.recipient_name,
    senderName: row.sender_name,
    title: row.title,
    shareUrl,
    hasPin: Boolean(row.pin_hash),
    unlockAt: row.unlock_at,
    postmarkCity: design.postmarkCity,
  });
  res.json({ html, shareUrl });
});

// ============================================================================
// Protected Photo Studio Routes
// ============================================================================

app.get('/api/photos', requireAuth, (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM photos ORDER BY created_at DESC')
    .all() as Array<{
    id: string;
    filename: string;
    caption: string;
    frame_id: string;
    filter_id: string;
    created_at: string;
  }>;
  res.json({ photos: rows.map(mapPhotoRow) });
});

app.post('/api/photos', requireAuth, (req, res) => {
  const dataUrl = typeof req.body?.imageDataUrl === 'string' ? req.body.imageDataUrl : '';
  const match = dataUrl.match(/^data:(image\/(png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    res.status(400).json({
      error: 'Bitte lade ein gültiges Bild im Format PNG, JPEG oder WebP hoch.',
    });
    return;
  }

  const mime = match[1];
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const buffer = Buffer.from(match[3], 'base64');

  if (buffer.length < 32 || buffer.length > 10 * 1024 * 1024) {
    res.status(400).json({ error: 'Das Bild darf maximal 10 MB groß sein.' });
    return;
  }

  const id = crypto.randomUUID();
  const filename = `${id}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(403).json({ error: 'Ungültiger Speicherpfad.' });
    return;
  }

  fs.writeFileSync(targetPath, buffer);

  const caption = sanitizeString(req.body?.caption, 140);
  const frameId = sanitizeString(req.body?.frameId, 40) || 'polaroid';
  const filterId = sanitizeString(req.body?.filterId, 40) || 'warm';
  const createdAt = new Date().toISOString();

  db.prepare(
    'INSERT INTO photos (id, filename, caption, frame_id, filter_id, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, filename, caption, frameId, filterId, createdAt);

  res.status(201).json({
    photo: mapPhotoRow({
      id,
      filename,
      caption,
      frame_id: frameId,
      filter_id: filterId,
      created_at: createdAt,
    }),
  });
});

app.delete('/api/photos/:id', requireAuth, (req, res) => {
  const row = db
    .prepare('SELECT filename FROM photos WHERE id = ?')
    .get(req.params.id) as { filename: string } | undefined;
  if (!row) {
    res.status(404).json({ error: 'Foto nicht gefunden.' });
    return;
  }
  db.prepare('DELETE FROM photos WHERE id = ?').run(req.params.id);
  const filePath = path.resolve(UPLOADS_DIR, row.filename);
  if (filePath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
  res.json({ ok: true });
});

// ============================================================================
// Protected Notifications & Settings Routes
// ============================================================================

app.get('/api/notifications', requireAuth, (_req, res) => {
  const notifications = listNotifications();
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  res.json({ notifications, unreadCount });
});

app.post('/api/notifications/read-all', requireAuth, (_req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE is_read = 0').run();
  res.json({ ok: true });
});

app.post('/api/notifications/:id/read', requireAuth, (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

app.get('/api/settings', requireAuth, (_req, res) => {
  const smtp = getSmtpConfig();
  res.json({
    defaultSenderName: getSetting('default_sender_name') || '',
    defaultSenderEmail: getSetting('default_sender_email') || '',
    defaultPostmarkCity: getSetting('default_postmark_city') || 'Wien',
    preferredTheme: getPreferredTheme(),
    smtp: {
      source: smtp.source,
      configured: smtp.configured,
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      user: smtp.user,
      from: smtp.from,
      hasPassword: Boolean(smtp.pass),
    },
    passwordSource: getPasswordSource(),
  });
});

app.put('/api/settings', requireAuth, (req, res) => {
  if (typeof req.body?.defaultSenderName === 'string') {
    setSetting('default_sender_name', sanitizeString(req.body.defaultSenderName, 80));
  }
  if (typeof req.body?.defaultSenderEmail === 'string') {
    const email = sanitizeString(req.body.defaultSenderEmail, 160);
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Ungültige Absender-E-Mail-Adresse.' });
      return;
    }
    setSetting('default_sender_email', email);
  }
  if (typeof req.body?.defaultPostmarkCity === 'string') {
    setSetting('default_postmark_city', sanitizeString(req.body.defaultPostmarkCity, 40) || 'Wien');
  }
  if (
    req.body?.preferredTheme === 'atelier' ||
    req.body?.preferredTheme === 'nacht' ||
    req.body?.preferredTheme === 'editorial'
  ) {
    setSetting('preferred_theme', req.body.preferredTheme);
  }

  // Optional in-app SMTP config (only takes effect if SMTP_HOST env var is not set)
  if (req.body?.smtp && typeof req.body.smtp === 'object') {
    const s = req.body.smtp as Record<string, unknown>;
    if (typeof s.host === 'string') {
      const host = sanitizeString(s.host, 160);
      if (host) setSetting('smtp_host', host);
      else deleteSetting('smtp_host');
    }
    if (s.port !== undefined) {
      const port = Math.max(1, Math.min(65535, Number(s.port) || 587));
      setSetting('smtp_port', String(port));
    }
    if (typeof s.secure === 'boolean') {
      setSetting('smtp_secure', s.secure ? 'true' : 'false');
    }
    if (typeof s.user === 'string') {
      setSetting('smtp_user', sanitizeString(s.user, 160));
    }
    if (typeof s.from === 'string') {
      setSetting('smtp_from', sanitizeString(s.from, 160));
    }
    if (typeof s.pass === 'string' && s.pass.length > 0) {
      setSetting('smtp_pass', s.pass.slice(0, 256));
    }
  }

  // Optional password update (only when not overridden by MAILBOX_PASSWORD env)
  if (typeof req.body?.newPassword === 'string' && req.body.newPassword.trim()) {
    if (process.env.MAILBOX_PASSWORD?.trim()) {
      res.status(400).json({
        error: 'Das Passwort wird über die Docker-Umgebungsvariable MAILBOX_PASSWORD verwaltet.',
      });
      return;
    }
    const newPass = req.body.newPassword.trim();
    if (newPass.length < 4 || newPass.length > 128) {
      res.status(400).json({ error: 'Das neue Passwort muss mindestens 4 Zeichen lang sein.' });
      return;
    }
    setSetting('mailbox_password_hash', hashSecret(newPass));
  }

  const smtp = getSmtpConfig();
  res.json({
    defaultSenderName: getSetting('default_sender_name') || '',
    defaultSenderEmail: getSetting('default_sender_email') || '',
    defaultPostmarkCity: getSetting('default_postmark_city') || 'Wien',
    preferredTheme: getPreferredTheme(),
    smtp: {
      source: smtp.source,
      configured: smtp.configured,
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      user: smtp.user,
      from: smtp.from,
      hasPassword: Boolean(smtp.pass),
    },
    passwordSource: getPasswordSource(),
  });
});

app.post('/api/settings/test-email', requireAuth, async (req, res) => {
  const to = sanitizeString(req.body?.to, 160);
  if (!to || !isValidEmail(to)) {
    res.status(400).json({ error: 'Bitte gib eine gültige Ziel-E-Mail-Adresse für den Test an.' });
    return;
  }
  const html = buildLetterEmailHtml({
    recipientName: 'Test-Empfänger',
    senderName: getSetting('default_sender_name') || 'Liebespost Atelier',
    title: 'SMTP-Verbindung erfolgreich getestet',
    shareUrl: getBaseUrl(req),
    hasPin: false,
    unlockAt: null,
    postmarkCity: getSetting('default_postmark_city') || 'Liebespost',
  });
  const result = await sendMail({
    to,
    subject: 'Liebespost — Deine SMTP-Test-E-Mail ist angekommen',
    html,
    text: 'Deine SMTP-Konfiguration für Liebespost funktioniert einwandfrei!',
  });

  if (!result.ok) {
    res.status(400).json({ error: result.error || 'E-Mail-Versand fehlgeschlagen.' });
    return;
  }
  res.json({ ok: true, message: `Test-E-Mail wurde erfolgreich an ${to} gesendet.` });
});

// ============================================================================
// Protected Gemini AI Poem Generator Route
// ============================================================================

app.post('/api/ai/poem', requireAuth, async (req, res) => {
  try {
    const poemResult = await generateLovePoem({
      partnerName: sanitizeString(req.body?.partnerName, 80),
      mood: sanitizeString(req.body?.mood, 80),
      style: sanitizeString(req.body?.style, 80),
      length:
        req.body?.length === 'kurz' || req.body?.length === 'lang'
          ? req.body.length
          : 'mittel',
      memories: sanitizeString(req.body?.memories, 600),
      occasion: sanitizeString(req.body?.occasion, 100),
    });
    res.json(poemResult);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Gedicht konnte nicht generiert werden.';
    res.status(502).json({ error: message });
  }
});

// ============================================================================
// Public Recipient Routes (/brief/:token)
// ============================================================================

app.get('/api/public/letters/:token', (req, res) => {
  const row = getRawLetterByToken(req.params.token);
  if (!row) {
    res.status(404).json({ error: 'Dieser Liebesbrief wurde nicht gefunden.' });
    return;
  }
  const design = parseDesign(row.design_json);
  const isLockedByDate = Boolean(
    row.unlock_at && new Date(row.unlock_at).getTime() > Date.now()
  );

  const preview: PublicEnvelopePreview = {
    shareToken: row.share_token,
    title: row.title,
    recipientName: row.recipient_name,
    senderName: row.sender_name,
    design: {
      themeId: design.themeId,
      paperId: design.paperId,
      backgroundId: design.backgroundId,
      stampId: design.stampId,
      postmarkCity: design.postmarkCity,
      sealColorId: design.sealColorId,
      sealMotifId: design.sealMotifId,
      sealInitials: design.sealInitials,
      envelopeStickers: design.envelopeStickers,
    },
    requiresPin: Boolean(row.pin_hash),
    isLockedByDate,
    unlockAt: row.unlock_at,
    sentAt: row.sent_at || row.created_at,
    openCount: row.open_count,
  };

  res.json({ envelope: preview });
});

app.post('/api/public/letters/:token/open', async (req, res) => {
  const row = getRawLetterByToken(req.params.token);
  if (!row) {
    res.status(404).json({ error: 'Dieser Liebesbrief wurde nicht gefunden.' });
    return;
  }

  if (row.unlock_at && new Date(row.unlock_at).getTime() > Date.now()) {
    res.status(423).json({
      error: 'Dieses Wachssiegel ist noch als Zeitkapsel versiegelt.',
      unlockAt: row.unlock_at,
    });
    return;
  }

  if (row.pin_hash) {
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (!pin || !verifySecret(pin, row.pin_hash)) {
      res.status(403).json({ error: 'Die eingegebene Brief-PIN stimmt leider nicht.' });
      return;
    }
  }

  const nowIso = new Date().toISOString();
  const nextCount = row.open_count + 1;
  const firstOpened = row.first_opened_at || nowIso;

  db.prepare(
    `UPDATE letters
     SET open_count = ?, first_opened_at = ?, last_opened_at = ?
     WHERE id = ?`
  ).run(nextCount, firstOpened, nowIso, row.id);

  createNotification(
    'letter_opened',
    'Brief wurde geöffnet',
    `${row.recipient_name} hat das Wachssiegel von „${row.title}“ gebrochen (${nextCount}. Öffnung).`,
    row.id
  );

  // Send background open-notification email to sender if configured
  const notifyEmail = row.sender_email || getSetting('default_sender_email') || '';
  if (notifyEmail) {
    const mailboxUrl = getBaseUrl(req);
    const html = buildOpenNotificationEmailHtml({
      recipientName: row.recipient_name,
      title: row.title,
      openedAt: nowIso,
      openCount: nextCount,
      mailboxUrl,
    });
    void sendMail({
      to: notifyEmail,
      subject: `Dein Liebesbrief „${row.title}“ wurde gerade geöffnet`,
      html,
      text: `${row.recipient_name} hat deinen Liebesbrief „${row.title}“ gerade geöffnet (${nextCount}. Öffnung).`,
    });
  }

  const design = parseDesign(row.design_json);
  const opened: PublicOpenedLetter = {
    shareToken: row.share_token,
    title: row.title,
    recipientName: row.recipient_name,
    senderName: row.sender_name,
    body: row.body,
    poem: row.poem,
    design,
    sentAt: row.sent_at || row.created_at,
    openCount: nextCount,
    photos: getPhotosByIds(design.photoIds),
    replies: getRepliesForLetter(row.id),
  };

  res.json({ letter: opened });
});

app.post('/api/public/letters/:token/reply', async (req, res) => {
  const row = getRawLetterByToken(req.params.token);
  if (!row) {
    res.status(404).json({ error: 'Brief nicht gefunden.' });
    return;
  }

  if (row.pin_hash) {
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (!pin || !verifySecret(pin, row.pin_hash)) {
      res.status(403).json({ error: 'Bitte entsperre den Brief zuerst mit der gültigen PIN.' });
      return;
    }
  }

  const message = sanitizeString(req.body?.message, 2000);
  if (!message) {
    res.status(400).json({ error: 'Bitte schreibe eine kurze Antwort.' });
    return;
  }
  const authorName = sanitizeString(req.body?.authorName, 80) || row.recipient_name;
  const reaction = sanitizeString(req.body?.reaction, 20) || '♥';
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(
    'INSERT INTO replies (id, letter_id, author_name, reaction, message, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, row.id, authorName, reaction, message, createdAt);

  createNotification(
    'partner_reply',
    'Neue Antwort im Postkasten',
    `${authorName} (${reaction}) hat auf „${row.title}“ geantwortet: „${message.slice(0, 90)}${message.length > 90 ? '…' : ''}“`,
    row.id
  );

  const notifyEmail = row.sender_email || getSetting('default_sender_email') || '';
  if (notifyEmail) {
    const html = buildPartnerReplyEmailHtml({
      authorName,
      title: row.title,
      reaction,
      message,
      mailboxUrl: getBaseUrl(req),
    });
    void sendMail({
      to: notifyEmail,
      subject: `Neue Antwort auf deinen Liebesbrief „${row.title}“`,
      html,
      text: `${authorName} hat auf deinen Liebesbrief geantwortet:\n\n${message}`,
    });
  }

  res.status(201).json({
    reply: {
      id,
      letterId: row.id,
      authorName,
      reaction,
      message,
      createdAt,
    },
  });
});

// ============================================================================
// Background Delivery Scheduler (every 30s)
// ============================================================================

async function processScheduledLetters(): Promise<void> {
  try {
    pruneExpiredSessions();
    const nowIso = new Date().toISOString();
    const due = db
      .prepare(
        `SELECT id FROM letters WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= ?`
      )
      .all(nowIso) as Array<{ id: string }>;

    for (const item of due) {
      await deliverLetterById(item.id, getBaseUrl());
    }
  } catch (err) {
    console.error('Fehler im Zustell-Scheduler:', err);
  }
}

setInterval(() => {
  void processScheduledLetters();
}, 30_000);

// ============================================================================
// Frontend Serving (Vite Dev Middleware or Production Static Bundle)
// ============================================================================

async function startServer(): Promise<void> {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Liebespost läuft auf http://0.0.0.0:${PORT}`);
    void processScheduledLetters();
  });
}

void startServer();
