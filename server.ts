import crypto from 'crypto';
import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  AUDIO_DIR,
  DEFAULT_DESIGN,
  UPLOADS_DIR,
  consumeUserRecoveryCode,
  countRemainingRecoveryCodes,
  countUsers,
  createNotification,
  createOccasion,
  createSession,
  createSqliteBackupSnapshot,
  createUser,
  dbAll,
  dbExec,
  dbGet,
  deleteOccasionForUser,
  deleteSession,
  deleteSetting,
  deleteUserAccount,
  deleteUserSessions,
  enableUserTotp,
  encryptAtRest,
  findUserByUsernameOrEmail,
  generateRecoveryCodesPlaintext,
  getDatabaseStatus,
  getPhotosByIds,
  getRawLetterById,
  getRawLetterByIdForUser,
  getRawLetterByToken,
  getRepliesForLetter,
  getSessionUser,
  getSetting,
  getUserById,
  hashSecret,
  initDatabase,
  isRegistrationOpen,
  listAllOccasionsRaw,
  listAuditLogs,
  listLettersForUser,
  listNotificationsForUser,
  listOccasionsForUser,
  listUsers,
  mapLetterRow,
  mapPhotoRow,
  mapUserRow,
  markOccasionReminded,
  parseDesign,
  probeMariaDbHealth,
  pruneExpiredSessions,
  recordAuditLog,
  recordUserLogin,
  recordUserTotpStep,
  replaceUserRecoveryCodes,
  resolveBackupDownloadPath,
  runScheduledBackupIfDue,
  saveBackupScheduleConfig,
  setSetting,
  updateUserPassword,
  updateUserProfile,
  updateUserRole,
  verifySecret,
  type RawPhotoRow,
  type RawUserRow,
} from './server/db.ts';
import { checkLetterSpelling, generateLovePoem } from './server/gemini.ts';
import { getLocalLlmStatus, stopLocalLlm } from './server/localLlm.ts';
import {
  buildLetterEmailHtml,
  buildOccasionReminderEmailHtml,
  buildOpenNotificationEmailHtml,
  buildPartnerReplyEmailHtml,
  buildPasswordResetEmailHtml,
  buildRecoveryCodesEmailHtml,
  getGmailSenderNotice,
  getSmtpConfig,
  sendMail,
} from './server/mailer.ts';
import {
  buildOtpAuthUri,
  formatManualSecret,
  generateBase32Secret,
  generateQrCodeDataUrl,
  verifyTotpCode,
} from './server/totp.ts';
import type {
  BackupScheduleMode,
  FontStyleId,
  LetterDesign,
  LetterStatus,
  PublicEnvelopePreview,
  PublicOpenedLetter,
  RecoveryCodesBundle,
  ThemeId,
  TwoFactorSetupPayload,
} from './src/types.ts';

interface AuthedRequest extends Request {
  user?: RawUserRow;
}

interface PendingTwoFactorChallenge {
  type: 'setup' | 'login';
  userId: string;
  expiresAt: number;
  attempts: number;
}

const PORT = Number(process.env.PORT || '3000');
const isProd = process.env.NODE_ENV === 'production';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// HTTP Security Headers (no extra runtime dependencies required)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  if (isProd) {
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' data: https://fonts.gstatic.com",
        "img-src 'self' data: blob:",
        "media-src 'self' data: blob:",
        "connect-src 'self'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; ')
    );
  }
  next();
});

app.use(express.json({ limit: '16mb' }));

// Short-lived in-memory store for mandatory 2FA setup & login challenges (10 min TTL)
const pending2fa = new Map<string, PendingTwoFactorChallenge>();

// Simple in-memory rate limiter for auth endpoints (per IP, 15 min window)
const authAttempts = new Map<string, { count: number; resetAt: number }>();

// Dedicated rate limiter for public letter PIN attempts (per IP+token and per token, 15 min window)
const pinAttempts = new Map<string, { count: number; resetAt: number }>();

function checkAuthRateLimit(req: Request, maxAttempts = 20): boolean {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = authAttempts.get(key);
  if (!entry || entry.resetAt < now) {
    authAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= maxAttempts;
}

function isPinRateLimited(req: Request, shareToken: string): boolean {
  const now = Date.now();
  const ipKey = `ip:${req.ip || 'unknown'}:${shareToken}`;
  const tokenKey = `tok:${shareToken}`;
  const ipEntry = pinAttempts.get(ipKey);
  if (ipEntry && ipEntry.resetAt >= now && ipEntry.count >= 10) return true;
  const tokEntry = pinAttempts.get(tokenKey);
  if (tokEntry && tokEntry.resetAt >= now && tokEntry.count >= 25) return true;
  return false;
}

function recordPinFailure(req: Request, shareToken: string): void {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  for (const key of [`ip:${req.ip || 'unknown'}:${shareToken}`, `tok:${shareToken}`]) {
    const entry = pinAttempts.get(key);
    if (!entry || entry.resetAt < now) {
      pinAttempts.set(key, { count: 1, resetAt: now + windowMs });
    } else {
      entry.count += 1;
    }
  }
}

function clearPinFailures(req: Request, shareToken: string): void {
  pinAttempts.delete(`ip:${req.ip || 'unknown'}:${shareToken}`);
}

function hasValidImageMagicBytes(buffer: Buffer, mime: string): boolean {
  if (mime === 'image/png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mime === 'image/jpeg') {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }
  if (mime === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function prunePendingChallenges(): void {
  const now = Date.now();
  for (const [token, challenge] of pending2fa.entries()) {
    if (challenge.expiresAt < now) {
      pending2fa.delete(token);
    }
  }
  for (const [key, entry] of authAttempts.entries()) {
    if (entry.resetAt < now) {
      authAttempts.delete(key);
    }
  }
  for (const [key, entry] of pinAttempts.entries()) {
    if (entry.resetAt < now) {
      pinAttempts.delete(key);
    }
  }
}

async function create2faSetupPayload(user: RawUserRow): Promise<TwoFactorSetupPayload> {
  const setupToken = crypto.randomBytes(24).toString('hex');
  pending2fa.set(setupToken, {
    type: 'setup',
    userId: user.id,
    expiresAt: Date.now() + 10 * 60 * 1000,
    attempts: 0,
  });

  const otpauth = buildOtpAuthUri(user.username, user.totp_secret, 'Liebespost');
  const qrCodeDataUrl = await generateQrCodeDataUrl(otpauth);
  return {
    setupToken,
    qrCodeDataUrl,
    manualKey: formatManualSecret(user.totp_secret),
    username: user.username,
    displayName: user.display_name,
  };
}

const SESSION_COOKIE_NAME = 'liebespost_session';
const SESSION_COOKIE_MAX_AGE = 7 * 24 * 60 * 60;

function isHttpsRequest(req: Request): boolean {
  const forwarded = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return req.secure || forwarded === 'https';
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    `Max-Age=${SESSION_COOKIE_MAX_AGE}`,
    'SameSite=Lax',
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure');
  }
  res.append('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'Max-Age=0',
    'SameSite=Lax',
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure');
  }
  res.append('Set-Cookie', parts.join('; '));
}

function extractSessionCookie(req: Request): string | undefined {
  const raw = req.headers.cookie;
  if (!raw) return undefined;
  for (const segment of raw.split(';')) {
    const idx = segment.indexOf('=');
    if (idx === -1) continue;
    const key = segment.slice(0, idx).trim();
    if (key === SESSION_COOKIE_NAME) {
      try {
        const val = decodeURIComponent(segment.slice(idx + 1).trim());
        return val || undefined;
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

function extractBearerToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    const bearer = auth.slice('Bearer '.length).trim();
    if (bearer) return bearer;
  }
  return extractSessionCookie(req);
}

async function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractBearerToken(req);
    const user = await getSessionUser(token);
    if (!user) {
      res.status(401).json({ error: 'Bitte melde dich zuerst mit 2FA im Postkasten an.' });
      return;
    }
    req.user = user;
    next();
  } catch (err) {
    console.error('Auth-Prüfung fehlgeschlagen:', err);
    res.status(500).json({ error: 'Sitzungsprüfung fehlgeschlagen.' });
  }
}

let detectedPublicUrl = '';

function isLocalhostUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '0.0.0.0' ||
      parsed.hostname === '::1'
    );
  } catch {
    return true;
  }
}

function extractRequestOrigin(req?: Request): string | null {
  if (!req) return null;
  const rawProto =
    (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() ||
    req.protocol ||
    'https';
  const proto = rawProto === 'http' || rawProto === 'https' ? rawProto : 'https';
  const rawHost =
    (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() ||
    req.get('host')?.trim() ||
    '';
  if (!rawHost || !/^[a-zA-Z0-9.-]+(?::\d{1,5})?$/.test(rawHost)) {
    return null;
  }
  return `${proto}://${rawHost}`;
}

function getBaseUrl(req?: Request): string {
  const configured = process.env.APP_URL?.trim().replace(/\/+$/, '');
  if (configured && configured !== 'MY_APP_URL' && !isLocalhostUrl(configured)) {
    return configured;
  }

  const reqOrigin = extractRequestOrigin(req);
  if (reqOrigin && !isLocalhostUrl(reqOrigin)) {
    if (reqOrigin !== detectedPublicUrl) {
      detectedPublicUrl = reqOrigin;
      void setSetting('detected_public_url', reqOrigin).catch(() => {});
    }
    return reqOrigin;
  }

  if (detectedPublicUrl && !isLocalhostUrl(detectedPublicUrl)) {
    return detectedPublicUrl;
  }

  if (configured && configured !== 'MY_APP_URL') {
    return configured;
  }
  return reqOrigin || `http://localhost:${PORT}`;
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(value: string): boolean {
  if (!value) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidUsername(value: string): boolean {
  return /^[a-zA-Z0-9._-]{3,32}$/.test(value);
}

function parseOptionalIsoDate(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const parsed = new Date(value.trim());
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

function sanitizeDesign(input: unknown): LetterDesign {
  const raw =
    typeof input === 'object' && input !== null
      ? (input as Partial<LetterDesign>)
      : {};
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

  const validFonts: FontStyleId[] = [
    'serif',
    'italic',
    'sans',
    'lovecraft',
    'disney',
    'comic',
    'harley',
    'hdr',
    'anime',
  ];
  const fontStyle: FontStyleId = validFonts.includes(raw.fontStyle as FontStyleId)
    ? (raw.fontStyle as FontStyleId)
    : 'serif';

  const closingText =
    typeof raw.closingText === 'string'
      ? raw.closingText.trim().slice(0, 120)
      : DEFAULT_DESIGN.closingText;

  let audioAttachment: LetterDesign['audioAttachment'] = null;
  if (raw.audioAttachment && typeof raw.audioAttachment === 'object') {
    const rawAudio = raw.audioAttachment;
    const url = sanitizeString(rawAudio.url, 200);
    if (/^\/api\/audio\/[a-zA-Z0-9_-]+\.(webm|mp3|m4a|ogg|wav)$/.test(url)) {
      const durationRaw = Number(rawAudio.durationSec);
      audioAttachment = {
        id: sanitizeString(rawAudio.id, 80) || crypto.randomUUID(),
        url,
        title: sanitizeString(rawAudio.title, 100) || 'Sprachnachricht',
        kind: rawAudio.kind === 'music' ? 'music' : 'voice',
        mimeType: sanitizeString(rawAudio.mimeType, 60) || 'audio/webm',
        durationSec:
          Number.isFinite(durationRaw) && durationRaw > 0
            ? Math.min(600, Math.round(durationRaw))
            : undefined,
      };
    }
  }

  let scratchSecret: LetterDesign['scratchSecret'] = null;
  if (raw.scratchSecret && typeof raw.scratchSecret === 'object') {
    const rawScratch = raw.scratchSecret;
    const secretText = sanitizeString(rawScratch.secretText, 400);
    if (rawScratch.enabled && secretText) {
      const theme =
        rawScratch.theme === 'rose' || rawScratch.theme === 'midnight'
          ? rawScratch.theme
          : 'gold';
      scratchSecret = {
        enabled: true,
        label: sanitizeString(rawScratch.label, 80) || 'Geheim-P.S. zum Freirubbeln',
        secretText,
        theme,
      };
    }
  }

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
    fontStyle,
    closingText,
    audioAttachment,
    scratchSecret,
    stickers,
    envelopeStickers,
    photoIds,
  };
}

async function issueAndEmailRecoveryCodes(
  user: RawUserRow,
  mailboxUrl: string
): Promise<RecoveryCodesBundle> {
  const codes = generateRecoveryCodesPlaintext(8);
  await replaceUserRecoveryCodes(user.id, codes);

  let emailed = false;
  let emailError: string | null = null;
  const emailTarget = user.email?.trim() || '';

  if (emailTarget) {
    const html = buildRecoveryCodesEmailHtml({
      displayName: user.display_name,
      username: user.username,
      codes,
      mailboxUrl,
    });
    const text = [
      `Hallo ${user.display_name || user.username},`,
      '',
      `hier sind deine 8 persönlichen 2FA-Wiederherstellungscodes für Liebespost (@${user.username}).`,
      'Jeder Code kann genau einmal bei der Anmeldung verwendet werden, falls deine Authenticator-App nicht verfügbar ist:',
      '',
      ...codes,
      '',
      `Anmeldung: ${mailboxUrl}`,
    ].join('\n');

    const mailRes = await sendMail({
      to: emailTarget,
      subject: `Liebespost — Deine 2FA-Wiederherstellungscodes (@${user.username})`,
      html,
      text,
    });
    emailed = mailRes.ok;
    if (!mailRes.ok) {
      emailError = mailRes.error || 'E-Mail konnte nicht versendet werden.';
    }
  }

  return {
    codes,
    emailed,
    emailTarget,
    emailError,
  };
}

async function deliverLetterById(letterId: string, baseUrl: string) {
  const row = await getRawLetterById(letterId);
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

  await dbExec(
    `UPDATE letters
     SET status = 'sent', sent_at = ?, last_email_status = ?, last_email_error = ?, updated_at = ?
     WHERE id = ?`,
    [nowIso, emailStatus, emailError, nowIso, letterId]
  );

  if (emailStatus === 'sent') {
    await createNotification(
      row.user_id,
      'letter_sent',
      'Liebesbrief zugestellt',
      `„${row.title}“ wurde per E-Mail an ${row.recipient_name} (${row.recipient_email}) gesendet.`,
      row.id
    );
  } else if (emailStatus === 'failed') {
    await createNotification(
      row.user_id,
      'delivery_error',
      'E-Mail-Versand fehlgeschlagen',
      `„${row.title}“ ist als Link bereit, aber die E-Mail an ${row.recipient_email} konnte nicht gesendet werden: ${emailError}`,
      row.id
    );
  } else {
    await createNotification(
      row.user_id,
      'letter_sent',
      'Brief versiegelt & teilbar',
      `„${row.title}“ für ${row.recipient_name} ist bereit zum Teilen per Link.`,
      row.id
    );
  }

  const updated = await getRawLetterById(letterId);
  return updated ? mapLetterRow(updated, true) : null;
}

// ============================================================================
// Health & Multi-User + Mandatory 2FA Auth Routes
// ============================================================================

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'liebespost',
    database: getDatabaseStatus().active,
  });
});

app.get('/api/auth/status', async (req, res) => {
  try {
    const token = extractBearerToken(req);
    const [userCount, sessionUser, registrationOpen] = await Promise.all([
      countUsers(),
      getSessionUser(token),
      isRegistrationOpen(),
    ]);

    res.json({
      hasUsers: userCount > 0,
      authenticated: Boolean(sessionUser),
      user: sessionUser ? mapUserRow(sessionUser) : null,
      registrationOpen,
      gmailNotice: getGmailSenderNotice(),
      database: getDatabaseStatus(),
    });
  } catch (err) {
    console.error('Fehler bei /api/auth/status:', err);
    res.status(500).json({ error: 'Status konnte nicht geladen werden.' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    if (!checkAuthRateLimit(req, 15)) {
      res.status(429).json({
        error: 'Zu viele Anfragen. Bitte warte kurz und versuche es erneut.',
      });
      return;
    }

    const userCount = await countUsers();
    const regOpen = await isRegistrationOpen();
    if (userCount > 0 && !regOpen) {
      res.status(403).json({
        error:
          'Die Familien-Registrierung ist derzeit vom Administrator deaktiviert.',
      });
      return;
    }

    const username = sanitizeString(req.body?.username, 32).toLowerCase();
    const displayName = sanitizeString(req.body?.displayName, 80);
    const email = sanitizeString(req.body?.email, 160).toLowerCase();
    const password =
      typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!isValidUsername(username)) {
      res.status(400).json({
        error:
          'Der Benutzername muss 3–32 Zeichen lang sein (Buchstaben, Zahlen, ., _, -).',
      });
      return;
    }
    if (displayName.length < 2) {
      res.status(400).json({
        error: 'Bitte gib deinen Anzeigenamen (mindestens 2 Zeichen) an.',
      });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({
        error: 'Bitte gib eine gültige E-Mail-Adresse an.',
      });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        error: 'Das Passwort muss mindestens 6 Zeichen lang sein.',
      });
      return;
    }

    const existingUsername = await findUserByUsernameOrEmail(username);
    if (existingUsername) {
      res.status(409).json({
        error: 'Dieser Benutzername ist bereits vergeben.',
      });
      return;
    }
    if (email) {
      const existingEmail = await findUserByUsernameOrEmail(email);
      if (existingEmail) {
        res.status(409).json({
          error: 'Diese E-Mail-Adresse ist bereits registriert.',
        });
        return;
      }
    }

    const role = userCount === 0 ? 'admin' : 'member';
    const passwordHash = hashSecret(password);
    const totpSecret = generateBase32Secret(20);

    const createdUser = await createUser({
      username,
      displayName,
      email,
      passwordHash,
      role,
      totpSecret,
    });

    const setup = await create2faSetupPayload(createdUser);
    res.status(201).json({
      requires2faSetup: true,
      setup,
    });
  } catch (err) {
    console.error('Registrierungsfehler:', err);
    res.status(500).json({ error: 'Konto konnte nicht erstellt werden.' });
  }
});

app.post('/api/auth/2fa/setup-confirm', async (req, res) => {
  try {
    if (!checkAuthRateLimit(req, 20)) {
      res.status(429).json({ error: 'Zu viele Versuche. Bitte warte kurz.' });
      return;
    }

    const setupToken = sanitizeString(req.body?.setupToken, 128);
    const code = sanitizeString(req.body?.code, 12);

    const challenge = pending2fa.get(setupToken);
    if (
      !challenge ||
      challenge.type !== 'setup' ||
      challenge.expiresAt < Date.now()
    ) {
      pending2fa.delete(setupToken);
      res.status(400).json({
        error:
          'Die 2FA-Einrichtung ist abgelaufen. Bitte melde dich mit deinem Passwort erneut an.',
      });
      return;
    }

    challenge.attempts += 1;
    if (challenge.attempts > 5) {
      pending2fa.delete(setupToken);
      res.status(429).json({
        error: 'Zu viele ungültige Codes. Bitte starte die Anmeldung neu.',
      });
      return;
    }

    const user = await getUserById(challenge.userId);
    if (!user) {
      pending2fa.delete(setupToken);
      res.status(404).json({ error: 'Benutzerkonto nicht gefunden.' });
      return;
    }

    const check = verifyTotpCode(user.totp_secret, code, user.totp_last_step);
    if (!check.valid || check.step === null) {
      res.status(401).json({
        error:
          'Der 6-stellige Authenticator-Code ist ungültig. Bitte prüfe die Uhrzeit deines Geräts und versuche es erneut.',
      });
      return;
    }

    await enableUserTotp(user.id, check.step);
    pending2fa.delete(setupToken);

    const refreshed = (await getUserById(user.id))!;
    const recoveryCodes = await issueAndEmailRecoveryCodes(refreshed, getBaseUrl(req));
    const token = await createSession(refreshed.id);
    setSessionCookie(req, res, token);
    res.json({ token, user: mapUserRow(refreshed), recoveryCodes });
  } catch (err) {
    console.error('2FA-Setup-Bestätigung fehlgeschlagen:', err);
    res.status(500).json({ error: '2FA konnte nicht aktiviert werden.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    if (!checkAuthRateLimit(req, 15)) {
      res.status(429).json({
        error: 'Zu viele Anmeldeversuche. Bitte warte einige Minuten.',
      });
      return;
    }

    const identifier = sanitizeString(req.body?.username, 160);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!identifier || !password) {
      res.status(400).json({
        error: 'Bitte gib Benutzername (oder E-Mail) und Passwort ein.',
      });
      return;
    }

    const user = await findUserByUsernameOrEmail(identifier);
    if (!user || !verifySecret(password, user.password_hash)) {
      res.status(401).json({
        error: 'Benutzername oder Passwort stimmt leider nicht.',
      });
      return;
    }

    // Mandatory 2FA: if not yet completed during registration, require setup now
    if (!user.totp_enabled) {
      const setup = await create2faSetupPayload(user);
      res.json({ requires2faSetup: true, setup });
      return;
    }

    const challengeToken = crypto.randomBytes(24).toString('hex');
    pending2fa.set(challengeToken, {
      type: 'login',
      userId: user.id,
      expiresAt: Date.now() + 10 * 60 * 1000,
      attempts: 0,
    });

    res.json({
      requires2fa: true,
      challengeToken,
      username: user.username,
      displayName: user.display_name,
    });
  } catch (err) {
    console.error('Login-Fehler:', err);
    res.status(500).json({ error: 'Anmeldung fehlgeschlagen.' });
  }
});

app.post('/api/auth/2fa/verify', async (req, res) => {
  try {
    if (!checkAuthRateLimit(req, 20)) {
      res.status(429).json({ error: 'Zu viele Versuche. Bitte warte kurz.' });
      return;
    }

    const challengeToken = sanitizeString(req.body?.challengeToken, 128);
    const code = sanitizeString(req.body?.code, 32);

    const challenge = pending2fa.get(challengeToken);
    if (
      !challenge ||
      challenge.type !== 'login' ||
      challenge.expiresAt < Date.now()
    ) {
      pending2fa.delete(challengeToken);
      res.status(400).json({
        error: 'Die 2FA-Sitzung ist abgelaufen. Bitte melde dich erneut an.',
      });
      return;
    }

    challenge.attempts += 1;
    if (challenge.attempts > 5) {
      pending2fa.delete(challengeToken);
      res.status(429).json({
        error: 'Zu viele falsche 2FA-Codes. Bitte melde dich erneut an.',
      });
      return;
    }

    const user = await getUserById(challenge.userId);
    if (!user || !user.totp_enabled) {
      pending2fa.delete(challengeToken);
      res.status(401).json({ error: 'Ungültige Sitzung.' });
      return;
    }

    const digitsOnly = code.replace(/[\s-]+/g, '');
    let usedRecoveryCode = false;

    if (/^\d{6}$/.test(digitsOnly)) {
      const check = verifyTotpCode(user.totp_secret, digitsOnly, user.totp_last_step);
      if (!check.valid || check.step === null) {
        res.status(401).json({
          error: 'Der 6-stellige Authenticator-Code ist ungültig oder wurde bereits verwendet.',
        });
        return;
      }
      await recordUserTotpStep(user.id, check.step);
    } else {
      const consumed = await consumeUserRecoveryCode(user.id, code);
      if (!consumed) {
        res.status(401).json({
          error: 'Der 2FA- oder Wiederherstellungscode ist ungültig oder wurde bereits benutzt.',
        });
        return;
      }
      usedRecoveryCode = true;
    }

    pending2fa.delete(challengeToken);

    const token = await createSession(user.id);
    await recordUserLogin(user.id);
    await recordAuditLog({
      action: 'login',
      actorId: user.id,
      actorUsername: user.username,
      targetUserId: user.id,
      targetUsername: user.username,
      details: usedRecoveryCode
        ? 'Anmeldung mit Wiederherstellungscode'
        : 'Anmeldung mit 2FA-Code',
      ip: req.ip || '',
    });
    const remainingRecoveryCodes = await countRemainingRecoveryCodes(user.id);
    setSessionCookie(req, res, token);
    res.json({
      token,
      user: mapUserRow(user),
      usedRecoveryCode,
      remainingRecoveryCodes,
    });
  } catch (err) {
    console.error('2FA-Verifikation fehlgeschlagen:', err);
    res.status(500).json({ error: '2FA-Prüfung fehlgeschlagen.' });
  }
});

app.post(
  '/api/auth/2fa/recovery-codes/regenerate',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      if (!checkAuthRateLimit(req, 10)) {
        res.status(429).json({ error: 'Zu viele Versuche. Bitte warte kurz.' });
        return;
      }
      const user = req.user!;
      const code = sanitizeString(req.body?.code, 16);
      const check = verifyTotpCode(user.totp_secret, code, user.totp_last_step);
      if (!check.valid || check.step === null) {
        res.status(401).json({
          error:
            'Bitte bestätige die Neu-Erstellung mit deinem aktuellen 6-stelligen Authenticator-Code.',
        });
        return;
      }
      await recordUserTotpStep(user.id, check.step);
      const recoveryCodes = await issueAndEmailRecoveryCodes(user, getBaseUrl(req));
      const remainingRecoveryCodes = await countRemainingRecoveryCodes(user.id);
      res.json({ recoveryCodes, remainingRecoveryCodes });
    } catch (err) {
      console.error('Wiederherstellungscodes Fehler:', err);
      res.status(500).json({
        error: 'Wiederherstellungscodes konnten nicht neu erzeugt werden.',
      });
    }
  }
);

app.post('/api/auth/logout', async (req, res) => {
  try {
    const token = extractBearerToken(req);
    if (token) await deleteSession(token);
    clearSessionCookie(req, res);
    res.json({ ok: true });
  } catch {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  }
});

// ============================================================================
// Uploads & Audio Serving (Confined to UPLOADS_DIR / AUDIO_DIR)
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
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(resolvedPath);
});

const AUDIO_EXT_TO_MIME: Record<string, string> = {
  webm: 'audio/webm',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
};

app.get('/api/audio/:filename', (req, res) => {
  const rawName = req.params.filename;
  const match = rawName.match(/^[a-zA-Z0-9_-]+\.(webm|mp3|m4a|ogg|wav)$/);
  if (!match) {
    res.status(400).json({ error: 'Ungültiger Audio-Dateiname.' });
    return;
  }
  const resolvedPath = path.resolve(AUDIO_DIR, rawName);
  if (!resolvedPath.startsWith(AUDIO_DIR + path.sep)) {
    res.status(403).json({ error: 'Zugriff verweigert.' });
    return;
  }
  if (!fs.existsSync(resolvedPath)) {
    res.status(404).json({ error: 'Audiodatei nicht gefunden.' });
    return;
  }
  res.setHeader('Content-Type', AUDIO_EXT_TO_MIME[match[1]] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'private, max-age=86400');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(resolvedPath);
});

app.post('/api/audio', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const dataUrl =
      typeof req.body?.audioDataUrl === 'string' ? req.body.audioDataUrl : '';
    const match = dataUrl.match(
      /^data:(audio\/(?:webm|mpeg|mp3|mp4|x-m4a|m4a|ogg|wav|x-wav))(?:;[a-zA-Z0-9=.,\s-]+)?;base64,([A-Za-z0-9+/=]+)$/
    );
    if (!match) {
      res.status(400).json({
        error:
          'Bitte lade eine gültige Sprachnachricht oder Musikdatei hoch (MP3, M4A, WebM, OGG oder WAV).',
      });
      return;
    }

    const rawMime = match[1].toLowerCase();
    let ext: 'webm' | 'mp3' | 'm4a' | 'ogg' | 'wav' = 'webm';
    let normalizedMime = 'audio/webm';
    if (rawMime === 'audio/mpeg' || rawMime === 'audio/mp3') {
      ext = 'mp3';
      normalizedMime = 'audio/mpeg';
    } else if (rawMime === 'audio/mp4' || rawMime === 'audio/m4a' || rawMime === 'audio/x-m4a') {
      ext = 'm4a';
      normalizedMime = 'audio/mp4';
    } else if (rawMime === 'audio/ogg') {
      ext = 'ogg';
      normalizedMime = 'audio/ogg';
    } else if (rawMime === 'audio/wav' || rawMime === 'audio/x-wav') {
      ext = 'wav';
      normalizedMime = 'audio/wav';
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length < 64 || buffer.length > 8 * 1024 * 1024) {
      res.status(400).json({
        error: 'Die Audiodatei darf maximal 8 MB groß sein.',
      });
      return;
    }

    const id = crypto.randomUUID();
    const filename = `${id}.${ext}`;
    const targetPath = path.resolve(AUDIO_DIR, filename);
    if (!targetPath.startsWith(AUDIO_DIR + path.sep)) {
      res.status(403).json({ error: 'Ungültiger Speicherpfad.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);

    const kind = req.body?.kind === 'music' ? 'music' : 'voice';
    const title =
      sanitizeString(req.body?.title, 100) ||
      (kind === 'music' ? 'Unser Lied' : 'Persönliche Sprachnachricht');
    const durationRaw = Number(req.body?.durationSec);
    const durationSec =
      Number.isFinite(durationRaw) && durationRaw > 0
        ? Math.min(600, Math.round(durationRaw))
        : undefined;

    res.status(201).json({
      audio: {
        id,
        url: `/api/audio/${encodeURIComponent(filename)}`,
        title,
        kind,
        mimeType: normalizedMime,
        durationSec,
      },
    });
  } catch (err) {
    console.error('Audio-Upload Fehler:', err);
    res.status(500).json({ error: 'Audiodatei konnte nicht gespeichert werden.' });
  }
});

// ============================================================================
// Protected Letter CRUD & Delivery Routes (Strictly per-user isolated)
// ============================================================================

app.get('/api/letters', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const letters = await listLettersForUser(req.user!.id);
    res.json({ letters });
  } catch (err) {
    console.error('Fehler beim Laden der Briefe:', err);
    res.status(500).json({ error: 'Briefe konnten nicht geladen werden.' });
  }
});

app.get('/api/letters/:id', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const row = await getRawLetterByIdForUser(req.params.id, req.user!.id);
    if (!row) {
      res.status(404).json({ error: 'Brief nicht gefunden.' });
      return;
    }
    res.json({ letter: await mapLetterRow(row, true) });
  } catch (err) {
    console.error('Fehler beim Laden des Briefs:', err);
    res.status(500).json({ error: 'Brief konnte nicht geladen werden.' });
  }
});

app.post('/api/letters', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const title = sanitizeString(req.body?.title, 140) || 'Ohne Titel';
    const recipientName =
      sanitizeString(req.body?.recipientName, 100) || 'Lieblingsmensch';
    const recipientEmail = sanitizeString(req.body?.recipientEmail, 160);
    const senderName =
      sanitizeString(req.body?.senderName, 100) || user.display_name || 'In Liebe';
    const senderEmail =
      sanitizeString(req.body?.senderEmail, 160) || user.email || '';
    const body =
      typeof req.body?.body === 'string' ? req.body.body.slice(0, 25000) : '';
    const poem =
      typeof req.body?.poem === 'string' ? req.body.poem.slice(0, 12000) : '';

    if (!isValidEmail(recipientEmail) || !isValidEmail(senderEmail)) {
      res
        .status(400)
        .json({ error: 'Bitte überprüfe die angegebenen E-Mail-Adressen.' });
      return;
    }

    const design = sanitizeDesign(req.body?.design);
    const scheduledAt = parseOptionalIsoDate(req.body?.scheduledAt);
    const unlockAt = parseOptionalIsoDate(req.body?.unlockAt);
    const rawPin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (rawPin && (rawPin.length < 4 || rawPin.length > 12)) {
      res.status(400).json({
        error: 'Die Brief-PIN sollte zwischen 4 und 12 Zeichen lang sein.',
      });
      return;
    }
    const pinHash = rawPin ? hashSecret(rawPin) : null;

    const status: LetterStatus =
      req.body?.status === 'scheduled' && scheduledAt ? 'scheduled' : 'draft';

    const id = crypto.randomUUID();
    const shareToken = crypto.randomBytes(16).toString('hex');
    const nowIso = new Date().toISOString();

    await dbExec(
      `INSERT INTO letters (
        id, user_id, share_token, title, recipient_name, recipient_email, sender_name, sender_email,
        body, poem, design_json, status, scheduled_at, unlock_at, pin_hash,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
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
        nowIso,
      ]
    );

    const created = (await getRawLetterByIdForUser(id, user.id))!;
    res.status(201).json({ letter: await mapLetterRow(created, true) });
  } catch (err) {
    console.error('Fehler beim Erstellen des Briefs:', err);
    res.status(500).json({ error: 'Brief konnte nicht gespeichert werden.' });
  }
});

app.put('/api/letters/:id', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const existing = await getRawLetterByIdForUser(req.params.id, req.user!.id);
    if (!existing) {
      res.status(404).json({ error: 'Brief nicht gefunden.' });
      return;
    }

    const title = sanitizeString(req.body?.title, 140) || existing.title;
    const recipientName =
      sanitizeString(req.body?.recipientName, 100) || existing.recipient_name;
    const recipientEmail =
      typeof req.body?.recipientEmail === 'string'
        ? sanitizeString(req.body.recipientEmail, 160)
        : existing.recipient_email;
    const senderName =
      sanitizeString(req.body?.senderName, 100) || existing.sender_name;
    const senderEmail =
      typeof req.body?.senderEmail === 'string'
        ? sanitizeString(req.body.senderEmail, 160)
        : existing.sender_email;

    if (!isValidEmail(recipientEmail) || !isValidEmail(senderEmail)) {
      res
        .status(400)
        .json({ error: 'Bitte überprüfe die angegebenen E-Mail-Adressen.' });
      return;
    }

    const body =
      typeof req.body?.body === 'string'
        ? req.body.body.slice(0, 25000)
        : existing.body;
    const poem =
      typeof req.body?.poem === 'string'
        ? req.body.poem.slice(0, 12000)
        : existing.poem;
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
        res.status(400).json({
          error: 'Die Brief-PIN sollte zwischen 4 und 12 Zeichen lang sein.',
        });
        return;
      }
      pinHash = hashSecret(rawPin);
    }

    let status = existing.status;
    if (
      req.body?.status === 'draft' ||
      req.body?.status === 'scheduled' ||
      req.body?.status === 'sent'
    ) {
      status = req.body.status;
    }

    const nowIso = new Date().toISOString();
    await dbExec(
      `UPDATE letters
       SET title = ?, recipient_name = ?, recipient_email = ?, sender_name = ?, sender_email = ?,
           body = ?, poem = ?, design_json = ?, status = ?, scheduled_at = ?, unlock_at = ?,
           pin_hash = ?, updated_at = ?
       WHERE id = ? AND user_id = ?`,
      [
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
        existing.id,
        req.user!.id,
      ]
    );

    const updated = (await getRawLetterByIdForUser(existing.id, req.user!.id))!;
    res.json({ letter: await mapLetterRow(updated, true) });
  } catch (err) {
    console.error('Fehler beim Aktualisieren des Briefs:', err);
    res.status(500).json({ error: 'Brief konnte nicht aktualisiert werden.' });
  }
});

app.delete('/api/letters/:id', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const result = await dbExec(
      'DELETE FROM letters WHERE id = ? AND user_id = ?',
      [req.params.id, req.user!.id]
    );
    if (result.changes === 0) {
      res.status(404).json({ error: 'Brief nicht gefunden.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Fehler beim Löschen des Briefs:', err);
    res.status(500).json({ error: 'Brief konnte nicht gelöscht werden.' });
  }
});

app.post('/api/letters/:id/send', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const existing = await getRawLetterByIdForUser(req.params.id, req.user!.id);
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
        await dbExec(
          `UPDATE letters SET status = 'scheduled', scheduled_at = ?, updated_at = ? WHERE id = ? AND user_id = ?`,
          [iso, new Date().toISOString(), existing.id, req.user!.id]
        );
        const updated = (await getRawLetterByIdForUser(
          existing.id,
          req.user!.id
        ))!;
        res.json({
          letter: await mapLetterRow(updated, true),
          mode: 'scheduled',
        });
        return;
      }
    }

    const delivered = await deliverLetterById(existing.id, getBaseUrl(req));
    res.json({ letter: delivered, mode: 'sent' });
  } catch (err) {
    console.error('Fehler beim Versenden des Briefs:', err);
    res.status(500).json({ error: 'Brief konnte nicht zugestellt werden.' });
  }
});

app.get(
  '/api/letters/:id/email-preview',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      const row = await getRawLetterByIdForUser(req.params.id, req.user!.id);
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
    } catch (err) {
      console.error('E-Mail-Vorschau Fehler:', err);
      res.status(500).json({ error: 'Vorschau konnte nicht erstellt werden.' });
    }
  }
);

// ============================================================================
// Protected Photo Studio Routes (Strictly per-user isolated)
// ============================================================================

app.get('/api/photos', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const rows = await dbAll<RawPhotoRow>(
      'SELECT * FROM photos WHERE user_id = ? ORDER BY created_at DESC',
      [req.user!.id]
    );
    res.json({ photos: rows.map(mapPhotoRow) });
  } catch (err) {
    console.error('Fehler beim Laden der Fotos:', err);
    res.status(500).json({ error: 'Fotos konnten nicht geladen werden.' });
  }
});

app.post('/api/photos', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const dataUrl =
      typeof req.body?.imageDataUrl === 'string' ? req.body.imageDataUrl : '';
    const match = dataUrl.match(
      /^data:(image\/(png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/
    );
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

    if (!hasValidImageMagicBytes(buffer, mime)) {
      res.status(400).json({
        error: 'Der Dateiinhalt entspricht keinem gültigen PNG-, JPEG- oder WebP-Bild.',
      });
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

    await dbExec(
      'INSERT INTO photos (id, user_id, filename, caption, frame_id, filter_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, req.user!.id, filename, caption, frameId, filterId, createdAt]
    );

    res.status(201).json({
      photo: mapPhotoRow({
        id,
        user_id: req.user!.id,
        filename,
        caption,
        frame_id: frameId,
        filter_id: filterId,
        created_at: createdAt,
      }),
    });
  } catch (err) {
    console.error('Foto-Upload Fehler:', err);
    res.status(500).json({ error: 'Foto konnte nicht gespeichert werden.' });
  }
});

app.delete('/api/photos/:id', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const row = await dbGet<{ filename: string }>(
      'SELECT filename FROM photos WHERE id = ? AND user_id = ?',
      [req.params.id, req.user!.id]
    );
    if (!row) {
      res.status(404).json({ error: 'Foto nicht gefunden.' });
      return;
    }
    await dbExec('DELETE FROM photos WHERE id = ? AND user_id = ?', [
      req.params.id,
      req.user!.id,
    ]);
    const filePath = path.resolve(UPLOADS_DIR, row.filename);
    if (filePath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Foto-Löschen Fehler:', err);
    res.status(500).json({ error: 'Foto konnte nicht gelöscht werden.' });
  }
});

// ============================================================================
// Protected Notifications & Settings Routes
// ============================================================================

app.get('/api/notifications', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const notifications = await listNotificationsForUser(req.user!.id);
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    res.json({ notifications, unreadCount });
  } catch (err) {
    console.error('Benachrichtigungen Fehler:', err);
    res
      .status(500)
      .json({ error: 'Benachrichtigungen konnten nicht geladen werden.' });
  }
});

app.post(
  '/api/notifications/read-all',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      await dbExec(
        'UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0',
        [req.user!.id]
      );
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Fehler beim Aktualisieren.' });
    }
  }
);

app.post(
  '/api/notifications/:id/read',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      await dbExec(
        'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
        [req.params.id, req.user!.id]
      );
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Fehler beim Aktualisieren.' });
    }
  }
);

async function buildSettingsPayload(user: RawUserRow) {
  const [smtp, registrationOpen, remainingRecoveryCodes] = await Promise.all([
    getSmtpConfig(),
    isRegistrationOpen(),
    countRemainingRecoveryCodes(user.id),
  ]);
  const profile = mapUserRow(user);
  const familyMembers =
    user.role === 'admin'
      ? (await listUsers()).map((u) => ({
          id: u.id,
          username: u.username,
          displayName: u.displayName,
          email: u.email,
          role: u.role,
          totpEnabled: u.totpEnabled,
          createdAt: u.createdAt,
          lastLoginAt: u.lastLoginAt || null,
        }))
      : undefined;
  const auditLogs = user.role === 'admin' ? await listAuditLogs(40) : undefined;

  return {
    user: profile,
    defaultSenderName: profile.displayName,
    defaultSenderEmail: profile.email,
    defaultPostmarkCity: profile.defaultPostmarkCity,
    preferredTheme: profile.preferredTheme,
    registrationOpen,
    gmailNotice: getGmailSenderNotice(),
    remainingRecoveryCodes,
    database: getDatabaseStatus(),
    localLlm: getLocalLlmStatus(),
    smtp: {
      source: smtp.source,
      configured: smtp.configured,
      host: user.role === 'admin' ? smtp.host : '',
      port: smtp.port,
      secure: smtp.secure,
      user: user.role === 'admin' ? smtp.user : '',
      from: smtp.from,
      hasPassword: Boolean(smtp.pass),
    },
    familyMembers,
    auditLogs,
  };
}

app.get('/api/settings', requireAuth, async (req: AuthedRequest, res) => {
  try {
    res.json(await buildSettingsPayload(req.user!));
  } catch (err) {
    console.error('Einstellungen laden Fehler:', err);
    res.status(500).json({ error: 'Einstellungen konnten nicht geladen werden.' });
  }
});

// ============================================================================
// Protected Occasions & Anniversary Reminders (Per-User Isolated)
// ============================================================================

app.get('/api/occasions', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const occasions = await listOccasionsForUser(req.user!.id);
    res.json({ occasions });
  } catch (err) {
    console.error('Anlässe laden Fehler:', err);
    res.status(500).json({ error: 'Anlässe konnten nicht geladen werden.' });
  }
});

app.post('/api/occasions', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const title = sanitizeString(req.body?.title, 120);
    const personName = sanitizeString(req.body?.personName, 100);
    const dateMmDd = sanitizeString(req.body?.dateMmDd, 10);
    const leadDaysRaw = Number(req.body?.leadDays);
    const leadDays = Number.isFinite(leadDaysRaw)
      ? Math.max(0, Math.min(30, Math.round(leadDaysRaw)))
      : 3;
    const notes = sanitizeString(req.body?.notes, 300);

    if (!title) {
      res.status(400).json({ error: 'Bitte gib einen Namen für den Anlass ein.' });
      return;
    }
    if (!/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(dateMmDd)) {
      res.status(400).json({
        error: 'Bitte wähle ein gültiges Datum (Monat und Tag).',
      });
      return;
    }

    const occasion = await createOccasion({
      userId: req.user!.id,
      title,
      personName,
      dateMmDd,
      leadDays,
      notes,
    });
    res.status(201).json({ occasion });
  } catch (err) {
    console.error('Anlass erstellen Fehler:', err);
    res.status(500).json({ error: 'Anlass konnte nicht gespeichert werden.' });
  }
});

app.delete('/api/occasions/:id', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const deleted = await deleteOccasionForUser(String(req.params.id || ''), req.user!.id);
    if (!deleted) {
      res.status(404).json({ error: 'Anlass nicht gefunden.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Anlass löschen Fehler:', err);
    res.status(500).json({ error: 'Anlass konnte nicht gelöscht werden.' });
  }
});

app.post('/api/admin/llm/sleep', requireAuth, async (req: AuthedRequest, res) => {
  if (req.user!.role !== 'admin') {
    res.status(403).json({ error: 'Nur der Familien-Admin darf das KI-Modell steuern.' });
    return;
  }
  stopLocalLlm();
  res.json({ ok: true, localLlm: getLocalLlmStatus() });
});

// ============================================================================
// Admin-Only User Management & Audit Logs
// ============================================================================

function generateTempPassword(length = 14): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

app.get('/api/admin/audit-logs', requireAuth, async (req: AuthedRequest, res) => {
  try {
    if (req.user!.role !== 'admin') {
      res.status(403).json({ error: 'Nur der Administrator darf Protokolle einsehen.' });
      return;
    }
    const logs = await listAuditLogs(50);
    res.json({ logs });
  } catch (err) {
    console.error('Audit-Log Fehler:', err);
    res.status(500).json({ error: 'Protokoll konnte nicht geladen werden.' });
  }
});

app.put(
  '/api/admin/users/:id/role',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      if (req.user!.role !== 'admin') {
        res.status(403).json({ error: 'Nur der Administrator darf Rollen ändern.' });
        return;
      }
      const targetId = String(req.params.id || '').trim();
      const nextRole = req.body?.role === 'admin' ? 'admin' : req.body?.role === 'member' ? 'member' : null;
      if (!targetId || !nextRole) {
        res.status(400).json({ error: 'Ungültige Rolle oder Benutzer-ID.' });
        return;
      }
      const target = await getUserById(targetId);
      if (!target) {
        res.status(404).json({ error: 'Benutzer nicht gefunden.' });
        return;
      }
      if (target.role === 'admin' && nextRole === 'member') {
        const allUsers = await listUsers();
        const adminCount = allUsers.filter((u) => u.role === 'admin').length;
        if (adminCount <= 1) {
          res.status(400).json({
            error: 'Der letzte Familien-Admin kann nicht herabgestuft werden.',
          });
          return;
        }
      }
      await updateUserRole(target.id, nextRole);
      await recordAuditLog({
        action: 'role_changed',
        actorId: req.user!.id,
        actorUsername: req.user!.username,
        targetUserId: target.id,
        targetUsername: target.username,
        details: `Rolle geändert: ${target.role} → ${nextRole}`,
        ip: req.ip || '',
      });
      res.json({ ok: true, settings: await buildSettingsPayload(req.user!) });
    } catch (err) {
      console.error('Rollenänderung Fehler:', err);
      res.status(500).json({ error: 'Rolle konnte nicht geändert werden.' });
    }
  }
);

app.post(
  '/api/admin/users/:id/reset-password',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      if (req.user!.role !== 'admin') {
        res.status(403).json({ error: 'Nur der Administrator darf Passwörter zurücksetzen.' });
        return;
      }
      const targetId = String(req.params.id || '').trim();
      const target = await getUserById(targetId);
      if (!target) {
        res.status(404).json({ error: 'Benutzer nicht gefunden.' });
        return;
      }

      const customPassword =
        typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';
      if (customPassword && customPassword.length < 8) {
        res.status(400).json({ error: 'Das Passwort muss mindestens 8 Zeichen lang sein.' });
        return;
      }
      const tempPassword = customPassword || generateTempPassword(14);

      await updateUserPassword(target.id, hashSecret(tempPassword));
      await deleteUserSessions(target.id);

      let emailed = false;
      let emailError: string | null = null;
      if (target.email) {
        const html = buildPasswordResetEmailHtml({
          displayName: target.display_name,
          username: target.username,
          tempPassword,
          adminName: req.user!.display_name || req.user!.username,
          mailboxUrl: getBaseUrl(req),
        });
        const mailResult = await sendMail({
          to: target.email,
          subject: 'Liebespost — Dein Passwort wurde zurückgesetzt',
          html,
          text: `Hallo ${target.display_name},\n\n${req.user!.display_name} hat dein Liebespost-Passwort zurückgesetzt.\nDein neues temporäres Passwort lautet: ${tempPassword}\n\nAlle bisherigen Sitzungen wurden aus Sicherheitsgründen beendet.`,
        });
        emailed = mailResult.ok;
        if (!mailResult.ok) emailError = mailResult.error || 'E-Mail konnte nicht gesendet werden.';
      }

      await recordAuditLog({
        action: 'password_reset',
        actorId: req.user!.id,
        actorUsername: req.user!.username,
        targetUserId: target.id,
        targetUsername: target.username,
        details: emailed
          ? `Temporäres Passwort gesetzt & per E-Mail an ${target.email} gesendet`
          : 'Temporäres Passwort gesetzt (keine E-Mail versendet)',
        ip: req.ip || '',
      });

      res.json({
        ok: true,
        tempPassword,
        emailed,
        emailTarget: target.email || '',
        emailError,
        settings: await buildSettingsPayload(req.user!),
      });
    } catch (err) {
      console.error('Passwort-Reset Fehler:', err);
      res.status(500).json({ error: 'Passwort konnte nicht zurückgesetzt werden.' });
    }
  }
);

app.delete(
  '/api/admin/users/:id',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      if (req.user!.role !== 'admin') {
        res.status(403).json({ error: 'Nur der Administrator darf Benutzer löschen.' });
        return;
      }
      const targetId = String(req.params.id || '').trim();
      if (targetId === req.user!.id) {
        res.status(400).json({ error: 'Du kannst dein eigenes Admin-Konto nicht löschen.' });
        return;
      }
      const target = await getUserById(targetId);
      if (!target) {
        res.status(404).json({ error: 'Benutzer nicht gefunden.' });
        return;
      }
      const photoFilenames = await deleteUserAccount(target.id);
      for (const filename of photoFilenames) {
        const filePath = path.resolve(UPLOADS_DIR, filename);
        if (filePath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
          } catch {
            // ignore missing/locked file
          }
        }
      }
      await recordAuditLog({
        action: 'user_deleted',
        actorId: req.user!.id,
        actorUsername: req.user!.username,
        targetUserId: target.id,
        targetUsername: target.username,
        details: `Konto @${target.username} und ${photoFilenames.length} Foto(s) gelöscht`,
        ip: req.ip || '',
      });
      res.json({ ok: true, settings: await buildSettingsPayload(req.user!) });
    } catch (err) {
      console.error('Benutzer-Löschen Fehler:', err);
      res.status(500).json({ error: 'Benutzer konnte nicht gelöscht werden.' });
    }
  }
);

app.put('/api/settings', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const patch: Parameters<typeof updateUserProfile>[1] = {};

    if (typeof req.body?.defaultSenderName === 'string') {
      const name = sanitizeString(req.body.defaultSenderName, 80);
      if (name.length >= 2) patch.displayName = name;
    }
    if (typeof req.body?.defaultSenderEmail === 'string') {
      const email = sanitizeString(req.body.defaultSenderEmail, 160).toLowerCase();
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Ungültige Absender-E-Mail-Adresse.' });
        return;
      }
      patch.email = email;
    }
    if (typeof req.body?.defaultPostmarkCity === 'string') {
      patch.defaultPostmarkCity =
        sanitizeString(req.body.defaultPostmarkCity, 40) || 'Wien';
    }
    if (
      req.body?.preferredTheme === 'atelier' ||
      req.body?.preferredTheme === 'nacht' ||
      req.body?.preferredTheme === 'editorial'
    ) {
      patch.preferredTheme = req.body.preferredTheme;
    }

    if (typeof req.body?.newPassword === 'string' && req.body.newPassword.trim()) {
      const newPass = req.body.newPassword.trim();
      if (newPass.length < 6 || newPass.length > 128) {
        res.status(400).json({
          error: 'Das neue Passwort muss mindestens 6 Zeichen lang sein.',
        });
        return;
      }
      patch.passwordHash = hashSecret(newPass);
    }

    await updateUserProfile(user.id, patch);

    // Admin-only system settings: family registration toggle + global SMTP
    if (typeof req.body?.registrationOpen === 'boolean') {
      if (user.role !== 'admin') {
        res.status(403).json({
          error: 'Nur der Administrator kann die Familien-Registrierung ändern.',
        });
        return;
      }
      await setSetting(
        'registration_open',
        req.body.registrationOpen ? 'true' : 'false'
      );
    }

    if (req.body?.smtp && typeof req.body.smtp === 'object') {
      if (user.role !== 'admin') {
        res.status(403).json({
          error: 'Nur der Administrator kann die SMTP-Einstellungen bearbeiten.',
        });
        return;
      }
      const s = req.body.smtp as Record<string, unknown>;
      if (typeof s.host === 'string') {
        const host = sanitizeString(s.host, 160);
        if (host) await setSetting('smtp_host', host);
        else await deleteSetting('smtp_host');
      }
      if (s.port !== undefined) {
        const port = Math.max(1, Math.min(65535, Number(s.port) || 587));
        await setSetting('smtp_port', String(port));
      }
      if (typeof s.secure === 'boolean') {
        await setSetting('smtp_secure', s.secure ? 'true' : 'false');
      }
      if (typeof s.user === 'string') {
        await setSetting('smtp_user', sanitizeString(s.user, 160));
      }
      if (typeof s.from === 'string') {
        await setSetting('smtp_from', sanitizeString(s.from, 160));
      }
      if (typeof s.pass === 'string' && s.pass.length > 0) {
        await setSetting('smtp_pass', encryptAtRest(s.pass.slice(0, 256)));
      }
    }

    if (req.body?.backupSchedule && typeof req.body.backupSchedule === 'object') {
      if (user.role !== 'admin') {
        res.status(403).json({
          error: 'Nur der Administrator kann den Backup-Zeitplan ändern.',
        });
        return;
      }
      const b = req.body.backupSchedule as Record<string, unknown>;
      const modeVal: BackupScheduleMode | undefined =
        b.mode === 'daily' ||
        b.mode === '6h' ||
        b.mode === '12h' ||
        b.mode === 'weekly'
          ? b.mode
          : undefined;
      await saveBackupScheduleConfig({
        enabled: typeof b.enabled === 'boolean' ? b.enabled : undefined,
        mode: modeVal,
        time: typeof b.time === 'string' ? b.time : undefined,
        keepSnapshots:
          typeof b.keepSnapshots === 'number' ? b.keepSnapshots : undefined,
      });
    }

    const refreshed = (await getUserById(user.id))!;
    res.json(await buildSettingsPayload(refreshed));
  } catch (err) {
    console.error('Einstellungen speichern Fehler:', err);
    res.status(500).json({ error: 'Einstellungen konnten nicht gespeichert werden.' });
  }
});

app.post(
  '/api/settings/test-email',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      if (req.user!.role !== 'admin') {
        res.status(403).json({
          error: 'Nur der Administrator kann eine SMTP-Test-E-Mail auslösen.',
        });
        return;
      }
      const to = sanitizeString(req.body?.to, 160);
      if (!to || !isValidEmail(to)) {
        res.status(400).json({
          error: 'Bitte gib eine gültige Ziel-E-Mail-Adresse für den Test an.',
        });
        return;
      }
      const html = buildLetterEmailHtml({
        recipientName: 'Test-Empfänger',
        senderName: req.user!.display_name || 'Liebespost Atelier',
        title: 'SMTP-Verbindung erfolgreich getestet',
        shareUrl: getBaseUrl(req),
        hasPin: false,
        unlockAt: null,
        postmarkCity: req.user!.default_postmark_city || 'Liebespost',
      });
      const result = await sendMail({
        to,
        subject: 'Liebespost — Deine SMTP-Test-E-Mail ist angekommen',
        html,
        text: 'Deine SMTP-Konfiguration für Liebespost funktioniert einwandfrei!',
      });

      if (!result.ok) {
        res
          .status(400)
          .json({ error: result.error || 'E-Mail-Versand fehlgeschlagen.' });
        return;
      }
      res.json({
        ok: true,
        message: `Test-E-Mail wurde erfolgreich an ${to} gesendet.`,
      });
    } catch (err) {
      console.error('Test-E-Mail Fehler:', err);
      res.status(500).json({ error: 'Test-E-Mail fehlgeschlagen.' });
    }
  }
);

app.post(
  '/api/settings/backup-sync',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      if (req.user!.role !== 'admin') {
        res.status(403).json({
          error: 'Nur der Administrator kann das SQLite-Backup anstoßen.',
        });
        return;
      }
      const result = await createSqliteBackupSnapshot();
      res.json({
        ok: true,
        ...result,
        database: getDatabaseStatus(),
      });
    } catch (err) {
      console.error('Backup-Sync Fehler:', err);
      res.status(500).json({ error: 'Backup-Sicherung fehlgeschlagen.' });
    }
  }
);

app.get(
  '/api/settings/backup-download',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      if (req.user!.role !== 'admin') {
        res.status(403).json({
          error: 'Nur der Administrator kann SQLite-Backups herunterladen.',
        });
        return;
      }
      const fileParam =
        typeof req.query.file === 'string' ? req.query.file.trim() : undefined;
      const target = resolveBackupDownloadPath(fileParam);
      if (!target) {
        res.status(404).json({ error: 'Backup-Datei nicht gefunden.' });
        return;
      }
      res.download(target.filePath, target.downloadName);
    } catch (err) {
      console.error('Backup-Download Fehler:', err);
      res.status(500).json({ error: 'Backup konnte nicht heruntergeladen werden.' });
    }
  }
);

// ============================================================================
// Protected Gemini AI Routes (Poem Generator & Spellcheck)
// ============================================================================

app.post('/api/ai/poem', requireAuth, async (req: AuthedRequest, res) => {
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
      err instanceof Error
        ? err.message
        : 'Gedicht konnte nicht generiert werden.';
    res.status(502).json({ error: message });
  }
});

app.post('/api/ai/spellcheck', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const title = sanitizeString(req.body?.title, 200);
    const body = typeof req.body?.body === 'string' ? req.body.body.slice(0, 20000) : '';
    const poem = typeof req.body?.poem === 'string' ? req.body.poem.slice(0, 6000) : '';

    if (!title.trim() && !body.trim() && !poem.trim()) {
      res.status(400).json({ error: 'Bitte schreibe zuerst einen Text zum Prüfen.' });
      return;
    }

    const result = await checkLetterSpelling({ title, body, poem });
    res.json(result);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Rechtschreibprüfung konnte nicht durchgeführt werden.';
    res.status(502).json({ error: message });
  }
});

// ============================================================================
// Public Recipient Routes (/brief/:token)
// ============================================================================

app.get('/api/public/letters/:token', async (req, res) => {
  try {
    const row = await getRawLetterByToken(req.params.token);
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
      openCount: Number(row.open_count || 0),
    };

    res.json({ envelope: preview });
  } catch (err) {
    console.error('Öffentliche Briefvorschau Fehler:', err);
    res.status(500).json({ error: 'Brief konnte nicht geladen werden.' });
  }
});

app.post('/api/public/letters/:token/open', async (req, res) => {
  try {
    const row = await getRawLetterByToken(req.params.token);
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
      if (isPinRateLimited(req, row.share_token)) {
        res.status(429).json({
          error: 'Zu viele falsche PIN-Versuche. Bitte warte einige Minuten.',
        });
        return;
      }
      const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
      if (!pin || !verifySecret(pin, row.pin_hash)) {
        recordPinFailure(req, row.share_token);
        res.status(403).json({
          error: 'Die eingegebene Brief-PIN stimmt leider nicht.',
        });
        return;
      }
      clearPinFailures(req, row.share_token);
    }

    const nowIso = new Date().toISOString();
    const nextCount = Number(row.open_count || 0) + 1;
    const firstOpened = row.first_opened_at || nowIso;

    await dbExec(
      `UPDATE letters
       SET open_count = ?, first_opened_at = ?, last_opened_at = ?
       WHERE id = ?`,
      [nextCount, firstOpened, nowIso, row.id]
    );

    await createNotification(
      row.user_id,
      'letter_opened',
      'Brief wurde geöffnet',
      `${row.recipient_name} hat das Wachssiegel von „${row.title}“ gebrochen (${nextCount}. Öffnung).`,
      row.id
    );

    const owner = row.user_id ? await getUserById(row.user_id) : undefined;
    const notifyEmail = row.sender_email || owner?.email || '';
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
    const [photos, replies] = await Promise.all([
      getPhotosByIds(design.photoIds, row.user_id || undefined),
      getRepliesForLetter(row.id),
    ]);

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
      photos,
      replies,
    };

    res.json({ letter: opened });
  } catch (err) {
    console.error('Brief-Öffnen Fehler:', err);
    res.status(500).json({ error: 'Brief konnte nicht geöffnet werden.' });
  }
});

app.post('/api/public/letters/:token/reply', async (req, res) => {
  try {
    const row = await getRawLetterByToken(req.params.token);
    if (!row) {
      res.status(404).json({ error: 'Brief nicht gefunden.' });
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
      if (isPinRateLimited(req, row.share_token)) {
        res.status(429).json({
          error: 'Zu viele falsche PIN-Versuche. Bitte warte einige Minuten.',
        });
        return;
      }
      const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
      if (!pin || !verifySecret(pin, row.pin_hash)) {
        recordPinFailure(req, row.share_token);
        res.status(403).json({
          error: 'Bitte entsperre den Brief zuerst mit der gültigen PIN.',
        });
        return;
      }
      clearPinFailures(req, row.share_token);
    }

    const message = sanitizeString(req.body?.message, 2000);
    if (!message) {
      res.status(400).json({ error: 'Bitte schreibe eine kurze Antwort.' });
      return;
    }
    const authorName =
      sanitizeString(req.body?.authorName, 80) || row.recipient_name;
    const reaction = sanitizeString(req.body?.reaction, 20) || '♥';
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    await dbExec(
      'INSERT INTO replies (id, letter_id, author_name, reaction, message, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, row.id, authorName, reaction, message, createdAt]
    );

    await createNotification(
      row.user_id,
      'partner_reply',
      'Neue Antwort im Postkasten',
      `${authorName} (${reaction}) hat auf „${row.title}“ geantwortet: „${message.slice(0, 90)}${message.length > 90 ? '…' : ''}“`,
      row.id
    );

    const owner = row.user_id ? await getUserById(row.user_id) : undefined;
    const notifyEmail = row.sender_email || owner?.email || '';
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
  } catch (err) {
    console.error('Antwort-Fehler:', err);
    res.status(500).json({ error: 'Antwort konnte nicht gesendet werden.' });
  }
});

// ============================================================================
// Background Delivery Scheduler (every 30s)
// ============================================================================

async function processScheduledLetters(): Promise<void> {
  try {
    prunePendingChallenges();
    await pruneExpiredSessions();
    const nowIso = new Date().toISOString();
    const due = await dbAll<{ id: string }>(
      `SELECT id FROM letters WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= ?`,
      [nowIso]
    );

    for (const item of due) {
      await deliverLetterById(item.id, getBaseUrl());
    }
  } catch (err) {
    console.error('Fehler im Zustell-Scheduler:', err);
  }
}

let lastOccasionCheckMs = 0;

async function processOccasionReminders(): Promise<void> {
  const now = new Date();
  if (Date.now() - lastOccasionCheckMs < 15 * 60 * 1000) return;
  lastOccasionCheckMs = Date.now();

  try {
    const occasions = await listAllOccasionsRaw();
    const currentYear = now.getFullYear();
    const todayMidnight = new Date(currentYear, now.getMonth(), now.getDate()).getTime();

    for (const occ of occasions) {
      if (occ.last_reminded_year === currentYear) continue;
      const parts = occ.date_mmdd.split('-').map(Number);
      if (parts.length !== 2 || !Number.isFinite(parts[0]) || !Number.isFinite(parts[1])) {
        continue;
      }
      const [month, day] = parts;
      const targetMidnight = new Date(currentYear, month - 1, day).getTime();
      const daysUntil = Math.round((targetMidnight - todayMidnight) / (24 * 60 * 60 * 1000));
      const leadDays = Math.max(0, Math.min(30, Number(occ.lead_days ?? 3)));

      if (daysUntil >= 0 && daysUntil <= leadDays) {
        const owner = occ.user_id ? await getUserById(occ.user_id) : undefined;
        if (!owner) continue;

        const dateFormatted = `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${currentYear}`;
        const whenText =
          daysUntil === 0
            ? 'heute'
            : daysUntil === 1
              ? 'morgen'
              : `in ${daysUntil} Tagen`;

        await createNotification(
          owner.id,
          'occasion_reminder',
          `Anlass-Erinnerung: ${occ.title}`,
          `${occ.title}${occ.person_name ? ` (${occ.person_name})` : ''} ist ${whenText} (${dateFormatted}). Zeit für einen Liebesbrief!`,
          null
        );

        if (owner.email) {
          const mailboxUrl = getBaseUrl();
          const html = buildOccasionReminderEmailHtml({
            displayName: owner.display_name,
            occasionTitle: occ.title,
            personName: occ.person_name,
            dateFormatted,
            daysUntil,
            notes: occ.notes,
            mailboxUrl,
          });
          await sendMail({
            to: owner.email,
            subject: `Liebespost-Erinnerung: ${occ.title} (${whenText})`,
            html,
            text: `Hallo ${owner.display_name},\n\n${occ.title} ist ${whenText} (${dateFormatted}). Öffne Liebespost: ${mailboxUrl}`,
          });
        }

        await markOccasionReminded(occ.id, currentYear);
      }
    }
  } catch (err) {
    console.error('Fehler im Anlass-Erinnerungs-Scheduler:', err);
  }
}

setInterval(() => {
  void processScheduledLetters();
}, 30_000);

setInterval(() => {
  void probeMariaDbHealth();
  void runScheduledBackupIfDue();
  void processOccasionReminders();
}, 60_000);

// ============================================================================
// Frontend Serving (Vite Dev Middleware or Production Static Bundle)
// ============================================================================

async function startServer(): Promise<void> {
  await initDatabase();
  const savedPublicUrl = ((await getSetting('detected_public_url')) || '')
    .trim()
    .replace(/\/+$/, '');
  if (savedPublicUrl && !isLocalhostUrl(savedPublicUrl)) {
    detectedPublicUrl = savedPublicUrl;
  }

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
