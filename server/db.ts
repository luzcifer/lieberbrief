import crypto from 'crypto';
import fs from 'fs';
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import path from 'path';
import type {
  DatabaseStatusInfo,
  LetterDesign,
  LetterRecord,
  LetterReply,
  LetterStatus,
  LovePhoto,
  NotificationRecord,
  ThemeId,
  UserProfile,
  UserRole,
} from '../src/types.ts';

export const DATA_DIR = path.resolve(process.env.DATA_DIR || './data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Always keep local SQLite database open as automatic backup & zero-downtime fallback
const sqliteDb = new DatabaseSync(path.resolve(DATA_DIR, 'liebespost.db'));
sqliteDb.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

let mariaPool: Pool | null = null;
let activeBackend: 'mariadb' | 'sqlite' = 'sqlite';
let mariaLastError: string | null = null;

function initSqliteSchema(): void {
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      totp_secret TEXT NOT NULL,
      totp_enabled INTEGER NOT NULL DEFAULT 0,
      totp_last_step INTEGER,
      default_postmark_city TEXT NOT NULL DEFAULT 'Wien',
      preferred_theme TEXT NOT NULL DEFAULT 'atelier',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS letters (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL DEFAULT '',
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
      user_id TEXT NOT NULL DEFAULT '',
      filename TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      frame_id TEXT NOT NULL DEFAULT 'polaroid',
      filter_id TEXT NOT NULL DEFAULT 'warm',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL DEFAULT '',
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

  // Safe schema upgrades for existing single-user SQLite databases
  const ensureColumn = (table: string, column: string, definition: string) => {
    const cols = sqliteDb
      .prepare(`PRAGMA table_info(${table})`)
      .all() as unknown as Array<{ name: string }>;
    if (!cols.some((c) => c.name === column)) {
      sqliteDb.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
  };

  ensureColumn('sessions', 'user_id', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('letters', 'user_id', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('photos', 'user_id', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('notifications', 'user_id', "TEXT NOT NULL DEFAULT ''");
}

async function initMariaDbSchema(pool: Pool): Promise<void> {
  const statements = [
    `CREATE TABLE IF NOT EXISTS settings (
      \`key\` VARCHAR(120) PRIMARY KEY,
      \`value\` TEXT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(64) PRIMARY KEY,
      username VARCHAR(80) UNIQUE NOT NULL,
      display_name VARCHAR(120) NOT NULL,
      email VARCHAR(180) NOT NULL DEFAULT '',
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'member',
      totp_secret VARCHAR(128) NOT NULL,
      totp_enabled TINYINT(1) NOT NULL DEFAULT 0,
      totp_last_step BIGINT NULL,
      default_postmark_city VARCHAR(80) NOT NULL DEFAULT 'Wien',
      preferred_theme VARCHAR(32) NOT NULL DEFAULT 'atelier',
      created_at VARCHAR(40) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS sessions (
      token VARCHAR(128) PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL DEFAULT '',
      created_at VARCHAR(40) NOT NULL,
      expires_at VARCHAR(40) NOT NULL,
      INDEX idx_sessions_user (user_id),
      INDEX idx_sessions_expires (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS letters (
      id VARCHAR(64) PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL DEFAULT '',
      share_token VARCHAR(64) UNIQUE NOT NULL,
      title VARCHAR(200) NOT NULL,
      recipient_name VARCHAR(120) NOT NULL,
      recipient_email VARCHAR(180) NOT NULL DEFAULT '',
      sender_name VARCHAR(120) NOT NULL,
      sender_email VARCHAR(180) NOT NULL DEFAULT '',
      body MEDIUMTEXT NOT NULL,
      poem TEXT NOT NULL,
      design_json MEDIUMTEXT NOT NULL,
      status VARCHAR(24) NOT NULL DEFAULT 'draft',
      scheduled_at VARCHAR(40) NULL,
      unlock_at VARCHAR(40) NULL,
      pin_hash VARCHAR(255) NULL,
      sent_at VARCHAR(40) NULL,
      last_email_status VARCHAR(32) NOT NULL DEFAULT 'none',
      last_email_error TEXT NULL,
      open_count INT NOT NULL DEFAULT 0,
      first_opened_at VARCHAR(40) NULL,
      last_opened_at VARCHAR(40) NULL,
      created_at VARCHAR(40) NOT NULL,
      updated_at VARCHAR(40) NOT NULL,
      INDEX idx_letters_user (user_id),
      INDEX idx_letters_scheduled (status, scheduled_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS photos (
      id VARCHAR(64) PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL DEFAULT '',
      filename VARCHAR(180) NOT NULL,
      caption VARCHAR(255) NOT NULL DEFAULT '',
      frame_id VARCHAR(64) NOT NULL DEFAULT 'polaroid',
      filter_id VARCHAR(64) NOT NULL DEFAULT 'warm',
      created_at VARCHAR(40) NOT NULL,
      INDEX idx_photos_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS notifications (
      id VARCHAR(64) PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL DEFAULT '',
      letter_id VARCHAR(64) NULL,
      type VARCHAR(40) NOT NULL,
      title VARCHAR(180) NOT NULL,
      message TEXT NOT NULL,
      is_read TINYINT(1) NOT NULL DEFAULT 0,
      created_at VARCHAR(40) NOT NULL,
      INDEX idx_notifications_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS replies (
      id VARCHAR(64) PRIMARY KEY,
      letter_id VARCHAR(64) NOT NULL,
      author_name VARCHAR(120) NOT NULL,
      reaction VARCHAR(32) NOT NULL,
      message TEXT NOT NULL,
      created_at VARCHAR(40) NOT NULL,
      INDEX idx_replies_letter (letter_id),
      CONSTRAINT fk_replies_letter FOREIGN KEY (letter_id) REFERENCES letters(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ];

  for (const sql of statements) {
    await pool.execute(sql);
  }
}

initSqliteSchema();

export async function initDatabase(): Promise<void> {
  const host = process.env.MARIADB_HOST?.trim();
  if (!host) {
    activeBackend = 'sqlite';
    mariaLastError = null;
    console.log('Datenbank: SQLite aktiv (keine MARIADB_HOST gesetzt).');
    return;
  }

  const port = Number(process.env.MARIADB_PORT || '3306');
  const user = process.env.MARIADB_USER?.trim() || 'root';
  const password = process.env.MARIADB_PASSWORD || '';
  const database = process.env.MARIADB_DATABASE?.trim() || 'liebespost';

  try {
    const pool = mysql.createPool({
      host,
      port: Number.isFinite(port) ? port : 3306,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      connectTimeout: 8000,
      charset: 'utf8mb4',
    });

    await pool.query('SELECT 1');
    await initMariaDbSchema(pool);
    mariaPool = pool;
    activeBackend = 'mariadb';
    mariaLastError = null;
    console.log(
      `Datenbank: MariaDB (${host}:${port}/${database}) aktiv + automatisches SQLite-Backup.`
    );
    // Sync current MariaDB state into local SQLite backup on boot
    void syncMariaDbToSqliteBackup().catch((err) => {
      console.warn('Initiales SQLite-Backup aus MariaDB übersprungen:', err);
    });
  } catch (err) {
    mariaPool = null;
    activeBackend = 'sqlite';
    mariaLastError =
      err instanceof Error ? err.message : 'Verbindung zu MariaDB fehlgeschlagen';
    console.warn(
      `MariaDB nicht erreichbar (${mariaLastError}) – automatischer Fallback auf lokales SQLite-Backup aktiv.`
    );
  }
}

export function getDatabaseStatus(): DatabaseStatusInfo {
  const host = process.env.MARIADB_HOST?.trim() || '';
  const database = process.env.MARIADB_DATABASE?.trim() || 'liebespost';
  return {
    active: activeBackend,
    mariadbConfigured: Boolean(host),
    mariadbHost: host,
    mariadbDatabase: database,
    sqliteBackupActive: true,
    lastError: mariaLastError,
  };
}

function toSqliteSql(sql: string): string {
  return sql
    .replace(/`key`/g, 'key')
    .replace(/`value`/g, 'value');
}

export async function dbAll<T>(
  sql: string,
  params: SQLInputValue[] = []
): Promise<T[]> {
  if (activeBackend === 'mariadb' && mariaPool) {
    const [rows] = await mariaPool.execute<RowDataPacket[]>(sql, params);
    return rows as unknown as T[];
  }
  return sqliteDb
    .prepare(toSqliteSql(sql))
    .all(...params) as unknown as T[];
}

export async function dbGet<T>(
  sql: string,
  params: SQLInputValue[] = []
): Promise<T | undefined> {
  const rows = await dbAll<T>(sql, params);
  return rows[0];
}

export async function dbExec(
  mariaSql: string,
  params: SQLInputValue[] = [],
  sqliteSqlOverride?: string
): Promise<{ changes: number }> {
  const sqliteSql = sqliteSqlOverride || toSqliteSql(mariaSql);

  if (activeBackend === 'mariadb' && mariaPool) {
    const [result] = await mariaPool.execute<ResultSetHeader>(mariaSql, params);
    // Mirror write to local SQLite backup (best effort so MariaDB remains authoritative)
    try {
      sqliteDb.prepare(sqliteSql).run(...params);
    } catch (backupErr) {
      console.warn('SQLite-Backup-Spiegelung Hinweis:', backupErr);
    }
    return { changes: Number(result.affectedRows || 0) };
  }

  const res = sqliteDb.prepare(sqliteSql).run(...params);
  return { changes: Number(res.changes || 0) };
}

export async function syncMariaDbToSqliteBackup(): Promise<{
  synced: boolean;
  counts: { users: number; letters: number; photos: number; replies: number };
}> {
  if (activeBackend !== 'mariadb' || !mariaPool) {
    const u = sqliteDb.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number };
    const l = sqliteDb.prepare('SELECT COUNT(*) as c FROM letters').get() as { c: number };
    const p = sqliteDb.prepare('SELECT COUNT(*) as c FROM photos').get() as { c: number };
    const r = sqliteDb.prepare('SELECT COUNT(*) as c FROM replies').get() as { c: number };
    return {
      synced: false,
      counts: {
        users: Number(u?.c || 0),
        letters: Number(l?.c || 0),
        photos: Number(p?.c || 0),
        replies: Number(r?.c || 0),
      },
    };
  }

  const [settingsRows] = await mariaPool.query<RowDataPacket[]>(
    'SELECT `key`, `value` FROM settings'
  );
  const [userRows] = await mariaPool.query<RowDataPacket[]>('SELECT * FROM users');
  const [letterRows] = await mariaPool.query<RowDataPacket[]>('SELECT * FROM letters');
  const [photoRows] = await mariaPool.query<RowDataPacket[]>('SELECT * FROM photos');
  const [notifRows] = await mariaPool.query<RowDataPacket[]>('SELECT * FROM notifications');
  const [replyRows] = await mariaPool.query<RowDataPacket[]>('SELECT * FROM replies');

  sqliteDb.exec('PRAGMA foreign_keys = OFF; BEGIN TRANSACTION;');
  try {
    sqliteDb.exec(
      'DELETE FROM replies; DELETE FROM notifications; DELETE FROM photos; DELETE FROM letters; DELETE FROM users; DELETE FROM settings;'
    );

    const insSetting = sqliteDb.prepare(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)'
    );
    for (const s of settingsRows) {
      insSetting.run(String(s.key), String(s.value));
    }

    const insUser = sqliteDb.prepare(
      `INSERT OR REPLACE INTO users (
        id, username, display_name, email, password_hash, role,
        totp_secret, totp_enabled, totp_last_step, default_postmark_city, preferred_theme, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const u of userRows) {
      insUser.run(
        u.id,
        u.username,
        u.display_name,
        u.email || '',
        u.password_hash,
        u.role || 'member',
        u.totp_secret,
        Number(u.totp_enabled ? 1 : 0),
        u.totp_last_step ?? null,
        u.default_postmark_city || 'Wien',
        u.preferred_theme || 'atelier',
        u.created_at
      );
    }

    const insLetter = sqliteDb.prepare(
      `INSERT OR REPLACE INTO letters (
        id, user_id, share_token, title, recipient_name, recipient_email, sender_name, sender_email,
        body, poem, design_json, status, scheduled_at, unlock_at, pin_hash, sent_at,
        last_email_status, last_email_error, open_count, first_opened_at, last_opened_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const l of letterRows) {
      insLetter.run(
        l.id,
        l.user_id || '',
        l.share_token,
        l.title,
        l.recipient_name,
        l.recipient_email || '',
        l.sender_name,
        l.sender_email || '',
        l.body,
        l.poem || '',
        l.design_json,
        l.status,
        l.scheduled_at ?? null,
        l.unlock_at ?? null,
        l.pin_hash ?? null,
        l.sent_at ?? null,
        l.last_email_status || 'none',
        l.last_email_error ?? null,
        Number(l.open_count || 0),
        l.first_opened_at ?? null,
        l.last_opened_at ?? null,
        l.created_at,
        l.updated_at
      );
    }

    const insPhoto = sqliteDb.prepare(
      `INSERT OR REPLACE INTO photos (id, user_id, filename, caption, frame_id, filter_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    for (const p of photoRows) {
      insPhoto.run(
        p.id,
        p.user_id || '',
        p.filename,
        p.caption || '',
        p.frame_id || 'polaroid',
        p.filter_id || 'warm',
        p.created_at
      );
    }

    const insNotif = sqliteDb.prepare(
      `INSERT OR REPLACE INTO notifications (id, user_id, letter_id, type, title, message, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const n of notifRows) {
      insNotif.run(
        n.id,
        n.user_id || '',
        n.letter_id ?? null,
        n.type,
        n.title,
        n.message,
        Number(n.is_read ? 1 : 0),
        n.created_at
      );
    }

    const insReply = sqliteDb.prepare(
      `INSERT OR REPLACE INTO replies (id, letter_id, author_name, reaction, message, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    for (const r of replyRows) {
      insReply.run(r.id, r.letter_id, r.author_name, r.reaction, r.message, r.created_at);
    }

    sqliteDb.exec('COMMIT; PRAGMA foreign_keys = ON;');
  } catch (err) {
    sqliteDb.exec('ROLLBACK; PRAGMA foreign_keys = ON;');
    throw err;
  }

  return {
    synced: true,
    counts: {
      users: userRows.length,
      letters: letterRows.length,
      photos: photoRows.length,
      replies: replyRows.length,
    },
  };
}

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

export async function getSetting(key: string): Promise<string | null> {
  const row = await dbGet<{ value: string }>(
    'SELECT `value` FROM settings WHERE `key` = ?',
    [key]
  );
  return row ? row.value : null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await dbExec(
    'INSERT INTO settings (`key`, `value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)',
    [key, value],
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
}

export async function deleteSetting(key: string): Promise<void> {
  await dbExec('DELETE FROM settings WHERE `key` = ?', [key]);
}

export async function isRegistrationOpen(): Promise<boolean> {
  const val = await getSetting('registration_open');
  if (val === 'false') return false;
  return true;
}

export interface RawUserRow {
  id: string;
  username: string;
  display_name: string;
  email: string;
  password_hash: string;
  role: string;
  totp_secret: string;
  totp_enabled: number;
  totp_last_step: number | null;
  default_postmark_city: string;
  preferred_theme: string;
  created_at: string;
}

export function mapUserRow(row: RawUserRow): UserProfile {
  const theme: ThemeId =
    row.preferred_theme === 'nacht' || row.preferred_theme === 'editorial'
      ? row.preferred_theme
      : 'atelier';
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    email: row.email || '',
    role: row.role === 'admin' ? 'admin' : 'member',
    totpEnabled: Boolean(row.totp_enabled),
    defaultPostmarkCity: row.default_postmark_city || 'Wien',
    preferredTheme: theme,
    createdAt: row.created_at,
  };
}

export async function countUsers(): Promise<number> {
  const row = await dbGet<{ cnt: number }>('SELECT COUNT(*) AS cnt FROM users');
  return Number(row?.cnt || 0);
}

export async function findUserByUsernameOrEmail(
  identifier: string
): Promise<RawUserRow | undefined> {
  const normalized = identifier.trim().toLowerCase();
  if (!normalized) return undefined;
  return dbGet<RawUserRow>(
    'SELECT * FROM users WHERE LOWER(username) = ? OR (email <> ? AND LOWER(email) = ?) LIMIT 1',
    [normalized, '', normalized]
  );
}

export async function getUserById(id: string): Promise<RawUserRow | undefined> {
  return dbGet<RawUserRow>('SELECT * FROM users WHERE id = ?', [id]);
}

export async function listUsers(): Promise<UserProfile[]> {
  const rows = await dbAll<RawUserRow>(
    'SELECT * FROM users ORDER BY created_at ASC'
  );
  return rows.map(mapUserRow);
}

export async function createUser(params: {
  username: string;
  displayName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  totpSecret: string;
}): Promise<RawUserRow> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await dbExec(
    `INSERT INTO users (
      id, username, display_name, email, password_hash, role,
      totp_secret, totp_enabled, totp_last_step, default_postmark_city, preferred_theme, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, NULL, 'Wien', 'atelier', ?)`,
    [
      id,
      params.username.toLowerCase(),
      params.displayName,
      params.email.toLowerCase(),
      params.passwordHash,
      params.role,
      params.totpSecret,
      createdAt,
    ]
  );

  // If this is the first user (admin), adopt any legacy pre-multi-user rows seamlessly
  if (params.role === 'admin') {
    await dbExec("UPDATE letters SET user_id = ? WHERE user_id = ''", [id]);
    await dbExec("UPDATE photos SET user_id = ? WHERE user_id = ''", [id]);
    await dbExec("UPDATE notifications SET user_id = ? WHERE user_id = ''", [id]);
  }

  return (await getUserById(id))!;
}

export async function enableUserTotp(
  userId: string,
  step: number
): Promise<void> {
  await dbExec(
    'UPDATE users SET totp_enabled = 1, totp_last_step = ? WHERE id = ?',
    [step, userId]
  );
}

export async function recordUserTotpStep(
  userId: string,
  step: number
): Promise<void> {
  await dbExec('UPDATE users SET totp_last_step = ? WHERE id = ?', [
    step,
    userId,
  ]);
}

export async function updateUserProfile(
  userId: string,
  patch: {
    displayName?: string;
    email?: string;
    defaultPostmarkCity?: string;
    preferredTheme?: ThemeId;
    passwordHash?: string;
  }
): Promise<void> {
  const fields: string[] = [];
  const params: SQLInputValue[] = [];

  if (patch.displayName !== undefined) {
    fields.push('display_name = ?');
    params.push(patch.displayName);
  }
  if (patch.email !== undefined) {
    fields.push('email = ?');
    params.push(patch.email.toLowerCase());
  }
  if (patch.defaultPostmarkCity !== undefined) {
    fields.push('default_postmark_city = ?');
    params.push(patch.defaultPostmarkCity);
  }
  if (patch.preferredTheme !== undefined) {
    fields.push('preferred_theme = ?');
    params.push(patch.preferredTheme);
  }
  if (patch.passwordHash !== undefined) {
    fields.push('password_hash = ?');
    params.push(patch.passwordHash);
  }

  if (!fields.length) return;
  params.push(userId);
  await dbExec(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);
}

export async function createSession(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7); // 7 days
  await dbExec(
    'INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)',
    [token, userId, now.toISOString(), expires.toISOString()]
  );
  return token;
}

export async function getSessionUser(
  token: string | undefined
): Promise<RawUserRow | null> {
  if (!token) return null;
  const session = await dbGet<{ user_id: string; expires_at: string }>(
    'SELECT user_id, expires_at FROM sessions WHERE token = ?',
    [token]
  );
  if (!session || !session.user_id) return null;
  if (new Date(session.expires_at).getTime() < Date.now()) {
    await dbExec('DELETE FROM sessions WHERE token = ?', [token]);
    return null;
  }
  const user = await getUserById(session.user_id);
  if (!user || !user.totp_enabled) return null;
  return user;
}

export async function deleteSession(token: string): Promise<void> {
  await dbExec('DELETE FROM sessions WHERE token = ?', [token]);
}

export async function pruneExpiredSessions(): Promise<void> {
  await dbExec('DELETE FROM sessions WHERE expires_at < ?', [
    new Date().toISOString(),
  ]);
}

export interface RawLetterRow {
  id: string;
  user_id: string;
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

export interface RawPhotoRow {
  id: string;
  user_id: string;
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
  user_id: string;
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

export async function getPhotosByIds(
  ids: string[],
  ownerUserId?: string
): Promise<LovePhoto[]> {
  if (!ids.length) return [];
  const placeholders = ids.map(() => '?').join(',');
  const sql = ownerUserId
    ? `SELECT * FROM photos WHERE user_id = ? AND id IN (${placeholders})`
    : `SELECT * FROM photos WHERE id IN (${placeholders})`;
  const params: SQLInputValue[] = ownerUserId ? [ownerUserId, ...ids] : ids;
  const rows = await dbAll<RawPhotoRow>(sql, params);
  const byId = new Map(rows.map((r) => [r.id, mapPhotoRow(r)]));
  return ids.map((id) => byId.get(id)).filter((p): p is LovePhoto => Boolean(p));
}

export async function getRepliesForLetter(
  letterId: string
): Promise<LetterReply[]> {
  const rows = await dbAll<RawReplyRow>(
    'SELECT * FROM replies WHERE letter_id = ? ORDER BY created_at DESC',
    [letterId]
  );
  return rows.map(mapReplyRow);
}

export async function mapLetterRow(
  row: RawLetterRow,
  includeExtras = false
): Promise<LetterRecord> {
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
    openCount: Number(row.open_count || 0),
    firstOpenedAt: row.first_opened_at,
    lastOpenedAt: row.last_opened_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (includeExtras) {
    record.replies = await getRepliesForLetter(row.id);
    record.photos = await getPhotosByIds(design.photoIds, row.user_id || undefined);
  }
  return record;
}

export async function listLettersForUser(
  userId: string
): Promise<LetterRecord[]> {
  const rows = await dbAll<RawLetterRow>(
    'SELECT * FROM letters WHERE user_id = ? ORDER BY updated_at DESC',
    [userId]
  );
  return Promise.all(rows.map((r) => mapLetterRow(r, true)));
}

export async function getRawLetterById(
  id: string
): Promise<RawLetterRow | undefined> {
  return dbGet<RawLetterRow>('SELECT * FROM letters WHERE id = ?', [id]);
}

export async function getRawLetterByIdForUser(
  id: string,
  userId: string
): Promise<RawLetterRow | undefined> {
  return dbGet<RawLetterRow>(
    'SELECT * FROM letters WHERE id = ? AND user_id = ?',
    [id, userId]
  );
}

export async function getRawLetterByToken(
  token: string
): Promise<RawLetterRow | undefined> {
  return dbGet<RawLetterRow>('SELECT * FROM letters WHERE share_token = ?', [
    token,
  ]);
}

export async function createNotification(
  userId: string,
  type: NotificationRecord['type'],
  title: string,
  message: string,
  letterId: string | null = null
): Promise<NotificationRecord> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await dbExec(
    'INSERT INTO notifications (id, user_id, letter_id, type, title, message, is_read, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)',
    [id, userId, letterId, type, title, message, createdAt]
  );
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

export async function listNotificationsForUser(
  userId: string
): Promise<NotificationRecord[]> {
  const rows = await dbAll<RawNotificationRow>(
    'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 60',
    [userId]
  );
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
