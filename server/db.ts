import crypto from 'crypto';
import fs from 'fs';
import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import type {
  LetterDesign,
  LetterRecord,
  LetterReply,
  LetterStatus,
  LovePhoto,
  NotificationRecord,
  ThemeId,
} from '../src/types.ts';

export const DATA_DIR = path.resolve(process.env.DATA_DIR || './data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(path.resolve(DATA_DIR, 'liebespost.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS letters (
    id TEXT PRIMARY KEY,
    share_token TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    recipient_name TEXT NOT NULL,
    recipient_email TEXT NOT NULL DEFAULT '',
    sender_name TEXT NOT NULL,
    sender_email TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    poem TEXT NOT NULL DEFAULT '',
    design_json TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    scheduled_at TEXT,
    unlock_at TEXT,
    pin_hash TEXT,
    sent_at TEXT,
    last_email_status TEXT NOT NULL DEFAULT 'none',
    last_email_error TEXT,
    open_count INTEGER NOT NULL DEFAULT 0,
    first_opened_at TEXT,
    last_opened_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS photos (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    caption TEXT NOT NULL DEFAULT '',
    frame_id TEXT NOT NULL DEFAULT 'polaroid',
    filter_id TEXT NOT NULL DEFAULT 'warm',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    letter_id TEXT,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS replies (
    id TEXT PRIMARY KEY,
    letter_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    reaction TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (letter_id) REFERENCES letters(id) ON DELETE CASCADE
  );
`);

export const DEFAULT_DESIGN: LetterDesign = {
  themeId: 'atelier',
  paperId: 'buetten-creme',
  backgroundId: 'kerzenlicht-samt',
  frameId: 'gold-doppellinie',
  stampId: 'kuss-rose',
  postmarkCity: 'Wien',
  sealColorId: 'bordeaux',
  sealMotifId: 'herz',
  sealInitials: 'L&D',
  fontStyle: 'serif',
  stickers: [],
  envelopeStickers: [],
  photoIds: [],
};

export function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(secret, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function constantTimeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getSetting(key: string): string | null {
  const row = db
    .prepare('SELECT value FROM settings WHERE key = ?')
    .get(key) as { value: string } | undefined;
  return row ? row.value : null;
}

export function setSetting(key: string, value: string): void {
  db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  ).run(key, value);
}

export function deleteSetting(key: string): void {
  db.prepare('DELETE FROM settings WHERE key = ?').run(key);
}

export function getPasswordSource(): 'env' | 'db' | 'none' {
  const envPass = process.env.MAILBOX_PASSWORD?.trim();
  if (envPass) return 'env';
  const dbHash = getSetting('mailbox_password_hash');
  if (dbHash) return 'db';
  return 'none';
}

export function verifyMailboxPassword(candidate: string): boolean {
  const envPass = process.env.MAILBOX_PASSWORD?.trim();
  if (envPass) {
    return constantTimeCompare(candidate, envPass);
  }
  const dbHash = getSetting('mailbox_password_hash');
  if (!dbHash) return false;
  return verifySecret(candidate, dbHash);
}

export function createSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7); // 7 days
  db.prepare(
    'INSERT INTO sessions (token, created_at, expires_at) VALUES (?, ?, ?)'
  ).run(token, now.toISOString(), expires.toISOString());
  return token;
}

export function isValidSession(token: string | undefined): boolean {
  if (!token) return false;
  const row = db
    .prepare('SELECT expires_at FROM sessions WHERE token = ?')
    .get(token) as { expires_at: string } | undefined;
  if (!row) return false;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return false;
  }
  return true;
}

export function deleteSession(token: string): void {
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export function pruneExpiredSessions(): void {
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(
    new Date().toISOString()
  );
}

interface RawLetterRow {
  id: string;
  share_token: string;
  title: string;
  recipient_name: string;
  recipient_email: string;
  sender_name: string;
  sender_email: string;
  body: string;
  poem: string;
  design_json: string;
  status: string;
  scheduled_at: string | null;
  unlock_at: string | null;
  pin_hash: string | null;
  sent_at: string | null;
  last_email_status: string;
  last_email_error: string | null;
  open_count: number;
  first_opened_at: string | null;
  last_opened_at: string | null;
  created_at: string;
  updated_at: string;
}

interface RawPhotoRow {
  id: string;
  filename: string;
  caption: string;
  frame_id: string;
  filter_id: string;
  created_at: string;
}

interface RawReplyRow {
  id: string;
  letter_id: string;
  author_name: string;
  reaction: string;
  message: string;
  created_at: string;
}

interface RawNotificationRow {
  id: string;
  letter_id: string | null;
  type: string;
  title: string;
  message: string;
  is_read: number;
  created_at: string;
}

export function mapPhotoRow(row: RawPhotoRow): LovePhoto {
  return {
    id: row.id,
    filename: row.filename,
    url: `/api/uploads/${encodeURIComponent(row.filename)}`,
    caption: row.caption,
    frameId: row.frame_id,
    filterId: row.filter_id,
    createdAt: row.created_at,
  };
}

export function mapReplyRow(row: RawReplyRow): LetterReply {
  return {
    id: row.id,
    letterId: row.letter_id,
    authorName: row.author_name,
    reaction: row.reaction,
    message: row.message,
    createdAt: row.created_at,
  };
}

export function parseDesign(jsonStr: string): LetterDesign {
  try {
    const parsed = JSON.parse(jsonStr);
    return {
      ...DEFAULT_DESIGN,
      ...parsed,
      stickers: Array.isArray(parsed?.stickers) ? parsed.stickers : [],
      envelopeStickers: Array.isArray(parsed?.envelopeStickers)
        ? parsed.envelopeStickers
        : [],
      photoIds: Array.isArray(parsed?.photoIds) ? parsed.photoIds : [],
    };
  } catch {
    return { ...DEFAULT_DESIGN };
  }
}

export function getPhotosByIds(ids: string[]): LovePhoto[] {
  if (!ids.length) return [];
  const placeholders = ids.map(() => '?').join(',');
  const rows = db
    .prepare(`SELECT * FROM photos WHERE id IN (${placeholders})`)
    .all(...ids) as unknown as RawPhotoRow[];
  const byId = new Map(rows.map((r) => [r.id, mapPhotoRow(r)]));
  return ids.map((id) => byId.get(id)).filter((p): p is LovePhoto => Boolean(p));
}

export function getRepliesForLetter(letterId: string): LetterReply[] {
  const rows = db
    .prepare(
      'SELECT * FROM replies WHERE letter_id = ? ORDER BY created_at DESC'
    )
    .all(letterId) as unknown as RawReplyRow[];
  return rows.map(mapReplyRow);
}

export function mapLetterRow(
  row: RawLetterRow,
  includeExtras = false
): LetterRecord {
  const design = parseDesign(row.design_json);
  const record: LetterRecord = {
    id: row.id,
    shareToken: row.share_token,
    title: row.title,
    recipientName: row.recipient_name,
    recipientEmail: row.recipient_email,
    senderName: row.sender_name,
    senderEmail: row.sender_email,
    body: row.body,
    poem: row.poem,
    design,
    status: row.status as LetterStatus,
    scheduledAt: row.scheduled_at,
    unlockAt: row.unlock_at,
    hasPin: Boolean(row.pin_hash),
    sentAt: row.sent_at,
    lastEmailStatus: row.last_email_status as LetterRecord['lastEmailStatus'],
    lastEmailError: row.last_email_error,
    openCount: row.open_count,
    firstOpenedAt: row.first_opened_at,
    lastOpenedAt: row.last_opened_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (includeExtras) {
    record.replies = getRepliesForLetter(row.id);
    record.photos = getPhotosByIds(design.photoIds);
  }
  return record;
}

export function listLetters(): LetterRecord[] {
  const rows = db
    .prepare('SELECT * FROM letters ORDER BY updated_at DESC')
    .all() as unknown as RawLetterRow[];
  return rows.map((r) => mapLetterRow(r, true));
}

export function getRawLetterById(id: string): RawLetterRow | undefined {
  return db.prepare('SELECT * FROM letters WHERE id = ?').get(id) as
    | RawLetterRow
    | undefined;
}

export function getRawLetterByToken(token: string): RawLetterRow | undefined {
  return db.prepare('SELECT * FROM letters WHERE share_token = ?').get(token) as
    | RawLetterRow
    | undefined;
}

export function createNotification(
  type: NotificationRecord['type'],
  title: string,
  message: string,
  letterId: string | null = null
): NotificationRecord {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  db.prepare(
    'INSERT INTO notifications (id, letter_id, type, title, message, is_read, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)'
  ).run(id, letterId, type, title, message, createdAt);
  return {
    id,
    letterId,
    type,
    title,
    message,
    isRead: false,
    createdAt,
  };
}

export function listNotifications(): NotificationRecord[] {
  const rows = db
    .prepare('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 60')
    .all() as unknown as RawNotificationRow[];
  return rows.map((r) => ({
    id: r.id,
    letterId: r.letter_id,
    type: r.type as NotificationRecord['type'],
    title: r.title,
    message: r.message,
    isRead: Boolean(r.is_read),
    createdAt: r.created_at,
  }));
}

export function getPreferredTheme(): ThemeId {
  const saved = getSetting('preferred_theme');
  if (saved === 'atelier' || saved === 'nacht' || saved === 'editorial') {
    return saved;
  }
  return 'atelier';
}
