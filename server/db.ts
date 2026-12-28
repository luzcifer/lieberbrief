import crypto from 'crypto';
import fs from 'fs';
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import path from 'path';
import type {
  BackupScheduleConfig,
  BackupScheduleMode,
  BackupSnapshotInfo,
  DatabaseStatusInfo,
  LetterDesign,
  LetterRecord,
  LetterReply,
  LetterStatus,
  LovePhoto,
  NotificationRecord,
  OccasionRecord,
  ThemeId,
  UserProfile,
  UserRole,
} from '../src/types.ts';

export const DATA_DIR = path.resolve(process.env.DATA_DIR || './data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
export const AUDIO_DIR = path.resolve(DATA_DIR, 'audio');
export const BACKUPS_DIR = path.resolve(DATA_DIR, 'backups');
export const SQLITE_DB_PATH = path.resolve(DATA_DIR, 'liebespost.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(AUDIO_DIR, { recursive: true });
fs.mkdirSync(BACKUPS_DIR, { recursive: true });

// Always keep local SQLite database open as automatic backup & zero-downtime fallback
const sqliteDb = new DatabaseSync(SQLITE_DB_PATH);
sqliteDb.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

let mariaPool: Pool | null = null;
let activeBackend: 'mariadb' | 'sqlite' = 'sqlite';
let mariaLastError: string | null = null;
let lastFailoverAt: string | null = null;
let failoverCount = 0;
let failoverDirty = false;
let lastResyncAt: string | null = null;
let lastResyncCount = 0;
let reconnectInFlight = false;

const CONNECTION_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'ENOTFOUND',
  'EPIPE',
  'PROTOCOL_CONNECTION_LOST',
  'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR',
  'PROTOCOL_ENQUEUE_AFTER_QUIT',
  'ER_SERVER_SHUTDOWN',
  'ER_ACCESS_DENIED_ERROR',
  'CR_CONNECTION_ERROR',
  'CR_SERVER_GONE_ERROR',
  'CR_SERVER_LOST',
]);

function isMariaConnectionError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: string; errno?: number; message?: string; fatal?: boolean };
  if (e.code && CONNECTION_ERROR_CODES.has(e.code)) return true;
  if (e.fatal === true) return true;
  const msg = String(e.message || '');
  return /connect|timeout|timed out|lost connection|closed|not connected|server has gone away|broken pipe/i.test(
    msg
  );
}

function triggerMariaFailover(err: unknown): void {
  const message =
    err instanceof Error ? err.message : 'MariaDB-Verbindung unterbrochen';
  if (activeBackend === 'mariadb') {
    failoverCount += 1;
    lastFailoverAt = new Date().toISOString();
    console.warn(
      `MariaDB im laufenden Betrieb nicht erreichbar (${message}) – automatisch auf SQLite umgeschaltet.`
    );
  }
  const oldPool = mariaPool;
  mariaPool = null;
  activeBackend = 'sqlite';
  mariaLastError = message;
  if (oldPool) {
    void oldPool.end().catch(() => {});
  }
}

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

    CREATE TABLE IF NOT EXISTS user_recovery_codes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      used_at TEXT,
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

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      actor_id TEXT NOT NULL DEFAULT '',
      actor_username TEXT NOT NULL DEFAULT '',
      target_user_id TEXT NOT NULL DEFAULT '',
      target_username TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      ip TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS occasions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      person_name TEXT NOT NULL DEFAULT '',
      date_mmdd TEXT NOT NULL,
      lead_days INTEGER NOT NULL DEFAULT 3,
      notes TEXT NOT NULL DEFAULT '',
      last_reminded_year INTEGER,
      created_at TEXT NOT NULL
    );
  `);

  // Safe schema upgrades for existing SQLite databases (never drops data)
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
  ensureColumn('users', 'last_login_at', 'TEXT NULL');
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
    `CREATE TABLE IF NOT EXISTS user_recovery_codes (
      id VARCHAR(64) PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL,
      code_hash VARCHAR(255) NOT NULL,
      used_at VARCHAR(40) NULL,
      created_at VARCHAR(40) NOT NULL,
      INDEX idx_recovery_user (user_id)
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
    `CREATE TABLE IF NOT EXISTS audit_logs (
      id VARCHAR(64) PRIMARY KEY,
      action VARCHAR(64) NOT NULL,
      actor_id VARCHAR(64) NOT NULL DEFAULT '',
      actor_username VARCHAR(80) NOT NULL DEFAULT '',
      target_user_id VARCHAR(64) NOT NULL DEFAULT '',
      target_username VARCHAR(80) NOT NULL DEFAULT '',
      details TEXT NOT NULL,
      ip VARCHAR(80) NOT NULL DEFAULT '',
      created_at VARCHAR(40) NOT NULL,
      INDEX idx_audit_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS occasions (
      id VARCHAR(64) PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL DEFAULT '',
      title VARCHAR(140) NOT NULL,
      person_name VARCHAR(120) NOT NULL DEFAULT '',
      date_mmdd VARCHAR(10) NOT NULL,
      lead_days INT NOT NULL DEFAULT 3,
      notes TEXT NOT NULL,
      last_reminded_year INT NULL,
      created_at VARCHAR(40) NOT NULL,
      INDEX idx_occasions_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ];

  for (const sql of statements) {
    await pool.execute(sql);
  }

  // Safe column migration for existing MariaDB users tables (never drops data)
  try {
    await pool.execute(
      'ALTER TABLE users ADD COLUMN last_login_at VARCHAR(40) NULL'
    );
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code !== 'ER_DUP_FIELDNAME') {
      throw err;
    }
  }
}

initSqliteSchema();

function markFailoverDirty(): void {
  if (!process.env.MARIADB_HOST?.trim()) return;
  failoverDirty = true;
  try {
    sqliteDb
      .prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)')
      .run('mariadb_failover_dirty', 'true');
  } catch {
    // ignore
  }
}

function clearFailoverDirty(): void {
  failoverDirty = false;
  try {
    sqliteDb.prepare('DELETE FROM settings WHERE key = ?').run('mariadb_failover_dirty');
  } catch {
    // ignore
  }
}

function isFailoverDirtyPersisted(): boolean {
  if (failoverDirty) return true;
  try {
    const row = sqliteDb
      .prepare('SELECT value FROM settings WHERE key = ?')
      .get('mariadb_failover_dirty') as { value?: string } | undefined;
    return row?.value === 'true';
  } catch {
    return false;
  }
}

/**
 * Safely merges any records written to SQLite during a MariaDB outage back into
 * MariaDB using idempotent ON DUPLICATE KEY UPDATE statements.
 */
async function resyncSqliteToMariaDb(pool: Pool): Promise<number> {
  let merged = 0;

  const settingsRows = sqliteDb
    .prepare("SELECT key, value FROM settings WHERE key <> 'mariadb_failover_dirty'")
    .all() as Array<{ key: string; value: string }>;
  for (const s of settingsRows) {
    await pool.execute(
      'INSERT INTO settings (`key`, `value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)',
      [s.key, s.value]
    );
    merged += 1;
  }

  const userRows = sqliteDb.prepare('SELECT * FROM users').all() as Array<Record<string, SQLInputValue>>;
  for (const u of userRows) {
    await pool.execute(
      `INSERT INTO users (
        id, username, display_name, email, password_hash, role,
        totp_secret, totp_enabled, totp_last_step, default_postmark_city, preferred_theme, created_at, last_login_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        display_name = VALUES(display_name),
        email = VALUES(email),
        password_hash = VALUES(password_hash),
        role = VALUES(role),
        totp_secret = VALUES(totp_secret),
        totp_enabled = VALUES(totp_enabled),
        totp_last_step = GREATEST(COALESCE(totp_last_step, 0), COALESCE(VALUES(totp_last_step), 0)),
        default_postmark_city = VALUES(default_postmark_city),
        preferred_theme = VALUES(preferred_theme),
        last_login_at = COALESCE(VALUES(last_login_at), last_login_at)`,
      [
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
        u.created_at,
        u.last_login_at ?? null,
      ]
    );
    merged += 1;
  }

  const rcRows = sqliteDb
    .prepare('SELECT * FROM user_recovery_codes')
    .all() as Array<Record<string, SQLInputValue>>;
  for (const rc of rcRows) {
    await pool.execute(
      `INSERT INTO user_recovery_codes (id, user_id, code_hash, used_at, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE used_at = COALESCE(VALUES(used_at), used_at)`,
      [rc.id, rc.user_id, rc.code_hash, rc.used_at ?? null, rc.created_at]
    );
    merged += 1;
  }

  const sessionRows = sqliteDb
    .prepare('SELECT * FROM sessions')
    .all() as Array<Record<string, SQLInputValue>>;
  for (const sess of sessionRows) {
    await pool.execute(
      `INSERT INTO sessions (token, user_id, created_at, expires_at)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE expires_at = VALUES(expires_at)`,
      [sess.token, sess.user_id || '', sess.created_at, sess.expires_at]
    );
  }

  const letterRows = sqliteDb
    .prepare('SELECT * FROM letters')
    .all() as Array<Record<string, SQLInputValue>>;
  for (const l of letterRows) {
    await pool.execute(
      `INSERT INTO letters (
        id, user_id, share_token, title, recipient_name, recipient_email, sender_name, sender_email,
        body, poem, design_json, status, scheduled_at, unlock_at, pin_hash, sent_at,
        last_email_status, last_email_error, open_count, first_opened_at, last_opened_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        title = IF(VALUES(updated_at) >= updated_at, VALUES(title), title),
        recipient_name = IF(VALUES(updated_at) >= updated_at, VALUES(recipient_name), recipient_name),
        recipient_email = IF(VALUES(updated_at) >= updated_at, VALUES(recipient_email), recipient_email),
        sender_name = IF(VALUES(updated_at) >= updated_at, VALUES(sender_name), sender_name),
        sender_email = IF(VALUES(updated_at) >= updated_at, VALUES(sender_email), sender_email),
        body = IF(VALUES(updated_at) >= updated_at, VALUES(body), body),
        poem = IF(VALUES(updated_at) >= updated_at, VALUES(poem), poem),
        design_json = IF(VALUES(updated_at) >= updated_at, VALUES(design_json), design_json),
        status = IF(VALUES(updated_at) >= updated_at, VALUES(status), status),
        scheduled_at = IF(VALUES(updated_at) >= updated_at, VALUES(scheduled_at), scheduled_at),
        unlock_at = IF(VALUES(updated_at) >= updated_at, VALUES(unlock_at), unlock_at),
        pin_hash = IF(VALUES(updated_at) >= updated_at, VALUES(pin_hash), pin_hash),
        sent_at = COALESCE(VALUES(sent_at), sent_at),
        last_email_status = IF(VALUES(updated_at) >= updated_at, VALUES(last_email_status), last_email_status),
        last_email_error = IF(VALUES(updated_at) >= updated_at, VALUES(last_email_error), last_email_error),
        open_count = GREATEST(open_count, VALUES(open_count)),
        first_opened_at = COALESCE(first_opened_at, VALUES(first_opened_at)),
        last_opened_at = COALESCE(VALUES(last_opened_at), last_opened_at),
        updated_at = GREATEST(updated_at, VALUES(updated_at))`,
      [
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
        l.updated_at,
      ]
    );
    merged += 1;
  }

  const photoRows = sqliteDb
    .prepare('SELECT * FROM photos')
    .all() as Array<Record<string, SQLInputValue>>;
  for (const p of photoRows) {
    await pool.execute(
      `INSERT INTO photos (id, user_id, filename, caption, frame_id, filter_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         caption = VALUES(caption),
         frame_id = VALUES(frame_id),
         filter_id = VALUES(filter_id)`,
      [
        p.id,
        p.user_id || '',
        p.filename,
        p.caption || '',
        p.frame_id || 'polaroid',
        p.filter_id || 'warm',
        p.created_at,
      ]
    );
    merged += 1;
  }

  const notifRows = sqliteDb
    .prepare('SELECT * FROM notifications')
    .all() as Array<Record<string, SQLInputValue>>;
  for (const n of notifRows) {
    await pool.execute(
      `INSERT INTO notifications (id, user_id, letter_id, type, title, message, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE is_read = GREATEST(is_read, VALUES(is_read))`,
      [
        n.id,
        n.user_id || '',
        n.letter_id ?? null,
        n.type,
        n.title,
        n.message,
        Number(n.is_read ? 1 : 0),
        n.created_at,
      ]
    );
    merged += 1;
  }

  const replyRows = sqliteDb
    .prepare('SELECT * FROM replies')
    .all() as Array<Record<string, SQLInputValue>>;
  for (const r of replyRows) {
    await pool.execute(
      `INSERT IGNORE INTO replies (id, letter_id, author_name, reaction, message, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [r.id, r.letter_id, r.author_name, r.reaction, r.message, r.created_at]
    );
    merged += 1;
  }

  const occasionRows = sqliteDb
    .prepare('SELECT * FROM occasions')
    .all() as Array<Record<string, SQLInputValue>>;
  for (const o of occasionRows) {
    await pool.execute(
      `INSERT INTO occasions (id, user_id, title, person_name, date_mmdd, lead_days, notes, last_reminded_year, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         person_name = VALUES(person_name),
         date_mmdd = VALUES(date_mmdd),
         lead_days = VALUES(lead_days),
         notes = VALUES(notes),
         last_reminded_year = COALESCE(VALUES(last_reminded_year), last_reminded_year)`,
      [
        o.id,
        o.user_id || '',
        o.title,
        o.person_name || '',
        o.date_mmdd,
        Number(o.lead_days ?? 3),
        o.notes || '',
        o.last_reminded_year ?? null,
        o.created_at,
      ]
    );
    merged += 1;
  }

  const auditRows = sqliteDb
    .prepare('SELECT * FROM audit_logs')
    .all() as Array<Record<string, SQLInputValue>>;
  for (const a of auditRows) {
    await pool.execute(
      `INSERT IGNORE INTO audit_logs (id, action, actor_id, actor_username, target_user_id, target_username, details, ip, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        a.id,
        a.action,
        a.actor_id || '',
        a.actor_username || '',
        a.target_user_id || '',
        a.target_username || '',
        a.details || '',
        a.ip || '',
        a.created_at,
      ]
    );
  }

  return merged;
}

async function connectMariaDbInternal(isBoot: boolean): Promise<boolean> {
  const host = process.env.MARIADB_HOST?.trim();
  if (!host) {
    activeBackend = 'sqlite';
    mariaLastError = null;
    if (isBoot) {
      console.log('Datenbank: SQLite aktiv (keine MARIADB_HOST gesetzt).');
    }
    return false;
  }

  const port = Number(process.env.MARIADB_PORT || '3306');
  const user = process.env.MARIADB_USER?.trim() || 'root';
  const password = process.env.MARIADB_PASSWORD || '';
  const database = process.env.MARIADB_DATABASE?.trim() || 'liebespost';

  let candidatePool: Pool | null = null;
  try {
    candidatePool = mysql.createPool({
      host,
      port: Number.isFinite(port) ? port : 3306,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      connectTimeout: 5000,
      enableKeepAlive: true,
      charset: 'utf8mb4',
    });

    await candidatePool.query('SELECT 1');
    await initMariaDbSchema(candidatePool);

    // If writes happened in SQLite while MariaDB was offline, merge them back FIRST!
    if (isFailoverDirtyPersisted()) {
      try {
        const mergedCount = await resyncSqliteToMariaDb(candidatePool);
        clearFailoverDirty();
        lastResyncAt = new Date().toISOString();
        lastResyncCount = mergedCount;
        console.log(
          `SQLite-Notbetrieb → MariaDB erfolgreich zurücksynchronisiert (${mergedCount} Datensätze abgeglichen).`
        );
      } catch (resyncErr) {
        console.error('Fehler beim Rück-Sync SQLite → MariaDB:', resyncErr);
        throw resyncErr;
      }
    }

    const oldPool = mariaPool;
    mariaPool = candidatePool;
    activeBackend = 'mariadb';
    mariaLastError = null;
    if (oldPool && oldPool !== candidatePool) {
      void oldPool.end().catch(() => {});
    }

    console.log(
      isBoot
        ? `Datenbank: MariaDB (${host}:${port}/${database}) aktiv + automatisches SQLite-Backup.`
        : `MariaDB (${host}:${port}/${database}) wieder erreichbar – automatisch zurückverbunden.`
    );

    void syncMariaDbToSqliteBackup().catch((err) => {
      console.warn('SQLite-Backup-Abgleich aus MariaDB übersprungen:', err);
    });
    return true;
  } catch (err) {
    if (candidatePool) {
      void candidatePool.end().catch(() => {});
    }
    mariaPool = null;
    activeBackend = 'sqlite';
    mariaLastError =
      err instanceof Error ? err.message : 'Verbindung zu MariaDB fehlgeschlagen';
    if (isBoot) {
      console.warn(
        `MariaDB nicht erreichbar (${mariaLastError}) – automatischer Fallback auf lokales SQLite-Backup aktiv.`
      );
    }
    return false;
  }
}

export async function initDatabase(): Promise<void> {
  await connectMariaDbInternal(true);
}

export async function probeMariaDbHealth(): Promise<void> {
  const host = process.env.MARIADB_HOST?.trim();
  if (!host) return;

  if (activeBackend === 'mariadb' && mariaPool) {
    try {
      await mariaPool.query('SELECT 1');
    } catch (err) {
      triggerMariaFailover(err);
    }
    return;
  }

  if (reconnectInFlight) return;
  reconnectInFlight = true;
  try {
    await connectMariaDbInternal(false);
  } finally {
    reconnectInFlight = false;
  }
}

export function listBackupSnapshots(): BackupSnapshotInfo[] {
  try {
    const entries = fs.readdirSync(BACKUPS_DIR, { withFileTypes: true });
    const items: BackupSnapshotInfo[] = [];
    for (const entry of entries) {
      if (!entry.isFile() || !/^liebespost-backup-[0-9_-]+\.db$/.test(entry.name)) {
        continue;
      }
      const fullPath = path.resolve(BACKUPS_DIR, entry.name);
      if (!fullPath.startsWith(BACKUPS_DIR + path.sep)) continue;
      const stat = fs.statSync(fullPath);
      items.push({
        filename: entry.name,
        sizeBytes: stat.size,
        createdAt: stat.mtime.toISOString(),
      });
    }
    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return items;
  } catch {
    return [];
  }
}

export function resolveBackupDownloadPath(requestedFilename?: string): {
  filePath: string;
  downloadName: string;
} | null {
  if (!requestedFilename || requestedFilename === 'latest') {
    try {
      sqliteDb.exec('PRAGMA wal_checkpoint(TRUNCATE);');
    } catch {
      // ignore checkpoint warnings
    }
    return {
      filePath: SQLITE_DB_PATH,
      downloadName: `liebespost-sqlite-${new Date().toISOString().slice(0, 10)}.db`,
    };
  }

  if (!/^liebespost-backup-[0-9_-]+\.db$/.test(requestedFilename)) {
    return null;
  }
  const resolved = path.resolve(BACKUPS_DIR, requestedFilename);
  if (!resolved.startsWith(BACKUPS_DIR + path.sep) || !fs.existsSync(resolved)) {
    return null;
  }
  return { filePath: resolved, downloadName: requestedFilename };
}

function getSqliteSettingSync(key: string): string | null {
  try {
    const row = sqliteDb
      .prepare('SELECT value FROM settings WHERE key = ?')
      .get(key) as { value?: string } | undefined;
    return typeof row?.value === 'string' ? row.value : null;
  } catch {
    return null;
  }
}

export function getBackupScheduleConfigSync(): BackupScheduleConfig {
  const enabled = getSqliteSettingSync('backup_schedule_enabled') === 'true';
  const rawMode = getSqliteSettingSync('backup_schedule_mode') || 'daily';
  const mode: BackupScheduleMode =
    rawMode === '6h' || rawMode === '12h' || rawMode === 'weekly' ? rawMode : 'daily';
  const rawTime = getSqliteSettingSync('backup_schedule_time') || '03:00';
  const time = /^\d{2}:\d{2}$/.test(rawTime) ? rawTime : '03:00';
  const keepRaw = Number(getSqliteSettingSync('backup_keep_snapshots') || '7');
  const keepSnapshots = Number.isFinite(keepRaw)
    ? Math.max(1, Math.min(30, Math.round(keepRaw)))
    : 7;
  const lastRunAt = getSqliteSettingSync('backup_last_run_at');
  const rawStatus = getSqliteSettingSync('backup_last_status') || 'never';
  const lastStatus: BackupScheduleConfig['lastStatus'] =
    rawStatus === 'ok' || rawStatus === 'error' ? rawStatus : 'never';
  const lastError = getSqliteSettingSync('backup_last_error');

  return {
    enabled,
    mode,
    time,
    keepSnapshots,
    lastRunAt,
    lastStatus,
    lastError,
  };
}

export async function saveBackupScheduleConfig(patch: {
  enabled?: boolean;
  mode?: BackupScheduleMode;
  time?: string;
  keepSnapshots?: number;
}): Promise<BackupScheduleConfig> {
  if (typeof patch.enabled === 'boolean') {
    await setSetting('backup_schedule_enabled', patch.enabled ? 'true' : 'false');
  }
  if (patch.mode && ['daily', '6h', '12h', 'weekly'].includes(patch.mode)) {
    await setSetting('backup_schedule_mode', patch.mode);
  }
  if (typeof patch.time === 'string' && /^\d{2}:\d{2}$/.test(patch.time.trim())) {
    await setSetting('backup_schedule_time', patch.time.trim());
  }
  if (typeof patch.keepSnapshots === 'number' && Number.isFinite(patch.keepSnapshots)) {
    const clamped = Math.max(1, Math.min(30, Math.round(patch.keepSnapshots)));
    await setSetting('backup_keep_snapshots', String(clamped));
  }
  return getBackupScheduleConfigSync();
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
    lastFailoverAt,
    failoverCount,
    failoverPendingSync: isFailoverDirtyPersisted(),
    lastResyncAt,
    lastResyncCount,
    backupSchedule: getBackupScheduleConfigSync(),
    snapshots: listBackupSnapshots(),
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
    try {
      const [rows] = await mariaPool.execute<RowDataPacket[]>(sql, params);
      return rows as unknown as T[];
    } catch (err) {
      if (isMariaConnectionError(err)) {
        triggerMariaFailover(err);
      } else {
        throw err;
      }
    }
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
    try {
      const [result] = await mariaPool.execute<ResultSetHeader>(mariaSql, params);
      // Mirror write to local SQLite backup (best effort so MariaDB remains authoritative)
      try {
        sqliteDb.prepare(sqliteSql).run(...params);
      } catch (backupErr) {
        console.warn('SQLite-Backup-Spiegelung Hinweis:', backupErr);
      }
      return { changes: Number(result.affectedRows || 0) };
    } catch (err) {
      if (isMariaConnectionError(err)) {
        triggerMariaFailover(err);
      } else {
        throw err;
      }
    }
  }

  const res = sqliteDb.prepare(sqliteSql).run(...params);
  if (process.env.MARIADB_HOST?.trim() && activeBackend === 'sqlite') {
    markFailoverDirty();
  }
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

  let settingsRows: RowDataPacket[] = [];
  let userRows: RowDataPacket[] = [];
  let recoveryRows: RowDataPacket[] = [];
  let letterRows: RowDataPacket[] = [];
  let photoRows: RowDataPacket[] = [];
  let notifRows: RowDataPacket[] = [];
  let replyRows: RowDataPacket[] = [];
  let occasionRows: RowDataPacket[] = [];

  try {
    [settingsRows] = await mariaPool.query<RowDataPacket[]>(
      'SELECT `key`, `value` FROM settings'
    );
    [userRows] = await mariaPool.query<RowDataPacket[]>('SELECT * FROM users');
    [recoveryRows] = await mariaPool.query<RowDataPacket[]>(
      'SELECT * FROM user_recovery_codes'
    );
    [letterRows] = await mariaPool.query<RowDataPacket[]>('SELECT * FROM letters');
    [photoRows] = await mariaPool.query<RowDataPacket[]>('SELECT * FROM photos');
    [notifRows] = await mariaPool.query<RowDataPacket[]>('SELECT * FROM notifications');
    [replyRows] = await mariaPool.query<RowDataPacket[]>('SELECT * FROM replies');
    [occasionRows] = await mariaPool.query<RowDataPacket[]>('SELECT * FROM occasions');
  } catch (err) {
    if (isMariaConnectionError(err)) {
      triggerMariaFailover(err);
    }
    throw err;
  }

  sqliteDb.exec('PRAGMA foreign_keys = OFF; BEGIN TRANSACTION;');
  try {
    sqliteDb.exec(
      'DELETE FROM replies; DELETE FROM notifications; DELETE FROM occasions; DELETE FROM photos; DELETE FROM letters; DELETE FROM user_recovery_codes; DELETE FROM users; DELETE FROM settings;'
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

    const insRecovery = sqliteDb.prepare(
      `INSERT OR REPLACE INTO user_recovery_codes (id, user_id, code_hash, used_at, created_at)
       VALUES (?, ?, ?, ?, ?)`
    );
    for (const rc of recoveryRows) {
      insRecovery.run(rc.id, rc.user_id, rc.code_hash, rc.used_at ?? null, rc.created_at);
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

    const insOccasion = sqliteDb.prepare(
      `INSERT OR REPLACE INTO occasions (id, user_id, title, person_name, date_mmdd, lead_days, notes, last_reminded_year, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const o of occasionRows) {
      insOccasion.run(
        o.id,
        o.user_id || '',
        o.title,
        o.person_name || '',
        o.date_mmdd,
        Number(o.lead_days ?? 3),
        o.notes || '',
        o.last_reminded_year ?? null,
        o.created_at
      );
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

export async function createSqliteBackupSnapshot(): Promise<{
  synced: boolean;
  counts: { users: number; letters: number; photos: number; replies: number };
  snapshot: BackupSnapshotInfo;
}> {
  const now = new Date();
  try {
    const syncRes = await syncMariaDbToSqliteBackup();
    try {
      sqliteDb.exec('PRAGMA wal_checkpoint(TRUNCATE);');
    } catch {
      // non-fatal checkpoint notice
    }

    const pad = (n: number) => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
    const filename = `liebespost-backup-${stamp}.db`;
    const destPath = path.resolve(BACKUPS_DIR, filename);
    if (!destPath.startsWith(BACKUPS_DIR + path.sep)) {
      throw new Error('Ungültiger Backup-Pfad.');
    }

    fs.copyFileSync(SQLITE_DB_PATH, destPath);
    const stat = fs.statSync(destPath);

    // Prune older snapshots beyond configured retention limit
    const cfg = getBackupScheduleConfigSync();
    const allSnapshots = listBackupSnapshots();
    if (allSnapshots.length > cfg.keepSnapshots) {
      for (const old of allSnapshots.slice(cfg.keepSnapshots)) {
        const oldPath = path.resolve(BACKUPS_DIR, old.filename);
        if (oldPath.startsWith(BACKUPS_DIR + path.sep)) {
          fs.unlink(oldPath, () => {});
        }
      }
    }

    await setSetting('backup_last_run_at', now.toISOString());
    await setSetting('backup_last_status', 'ok');
    await deleteSetting('backup_last_error');

    return {
      synced: syncRes.synced,
      counts: syncRes.counts,
      snapshot: {
        filename,
        sizeBytes: stat.size,
        createdAt: now.toISOString(),
      },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Backup fehlgeschlagen';
    await setSetting('backup_last_run_at', now.toISOString()).catch(() => {});
    await setSetting('backup_last_status', 'error').catch(() => {});
    await setSetting('backup_last_error', msg).catch(() => {});
    throw err;
  }
}

export async function runScheduledBackupIfDue(): Promise<void> {
  const cfg = getBackupScheduleConfigSync();
  if (!cfg.enabled) return;

  const now = new Date();
  const lastRun = cfg.lastRunAt ? new Date(cfg.lastRunAt) : null;
  const elapsedMs = lastRun && !Number.isNaN(lastRun.getTime())
    ? now.getTime() - lastRun.getTime()
    : Number.POSITIVE_INFINITY;

  let isDue = false;

  if (cfg.mode === '6h') {
    isDue = elapsedMs >= 6 * 60 * 60 * 1000;
  } else if (cfg.mode === '12h') {
    isDue = elapsedMs >= 12 * 60 * 60 * 1000;
  } else {
    const [targetHour, targetMin] = cfg.time.split(':').map(Number);
    const scheduledToday = new Date(now);
    scheduledToday.setHours(
      Number.isFinite(targetHour) ? targetHour : 3,
      Number.isFinite(targetMin) ? targetMin : 0,
      0,
      0
    );

    if (now.getTime() >= scheduledToday.getTime()) {
      if (cfg.mode === 'daily') {
        isDue = !lastRun || lastRun.getTime() < scheduledToday.getTime();
      } else if (cfg.mode === 'weekly') {
        isDue = !lastRun || elapsedMs >= 7 * 24 * 60 * 60 * 1000;
      }
    }
  }

  if (!isDue) return;

  try {
    const res = await createSqliteBackupSnapshot();
    console.log(
      `Geplantes SQLite-Backup erfolgreich erstellt: ${res.snapshot.filename} (${res.counts.letters} Briefe).`
    );
  } catch (err) {
    console.error('Geplantes SQLite-Backup fehlgeschlagen:', err);
  }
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
  closingText: 'In Liebe & Leidenschaft,',
  stickers: [],
  envelopeStickers: [],
  photoIds: [],
};

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

const ENC_PREFIX = 'enc:v1:';

function getEncryptionKeyBuffer(): Buffer | null {
  const raw = process.env.ENCRYPTION_KEY?.trim();
  if (!raw) return null;
  return crypto.createHash('sha256').update(raw).digest();
}

export function encryptAtRest(plaintext: string): string {
  if (!plaintext || plaintext.startsWith(ENC_PREFIX)) return plaintext;
  const key = getEncryptionKeyBuffer();
  if (!key) return plaintext;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `${ENC_PREFIX}${iv.toString('hex')}:${tag.toString('hex')}:${ciphertext.toString('hex')}`;
}

export function decryptAtRest(stored: string): string {
  if (!stored || !stored.startsWith(ENC_PREFIX)) return stored;
  const key = getEncryptionKeyBuffer();
  if (!key) {
    console.warn(
      '[security] ENCRYPTION_KEY ist nicht gesetzt, aber ein verschlüsselter DB-Wert wurde gefunden.'
    );
    return stored;
  }
  const rest = stored.slice(ENC_PREFIX.length);
  const parts = rest.split(':');
  if (parts.length !== 3) return stored;
  const [ivHex, tagHex, ctHex] = parts;
  try {
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(ivHex, 'hex')
    );
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const plain = Buffer.concat([
      decipher.update(Buffer.from(ctHex, 'hex')),
      decipher.final(),
    ]);
    return plain.toString('utf8');
  } catch {
    console.error('[security] Entschlüsselung eines DB-Werts fehlgeschlagen.');
    return '';
  }
}

function decryptUserRow(row: RawUserRow | undefined): RawUserRow | undefined {
  if (!row) return undefined;
  return {
    ...row,
    totp_secret: decryptAtRest(row.totp_secret),
  };
}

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

const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRecoveryCodesPlaintext(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const bytes = crypto.randomBytes(8);
    let raw = '';
    for (let j = 0; j < 8; j += 1) {
      raw += RECOVERY_ALPHABET[bytes[j] % RECOVERY_ALPHABET.length];
    }
    codes.push(`${raw.slice(0, 4)}-${raw.slice(4, 8)}`);
  }
  return codes;
}

export function normalizeRecoveryCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export async function replaceUserRecoveryCodes(
  userId: string,
  plainCodes: string[]
): Promise<void> {
  await dbExec('DELETE FROM user_recovery_codes WHERE user_id = ?', [userId]);
  const createdAt = new Date().toISOString();
  for (const code of plainCodes) {
    const normalized = normalizeRecoveryCode(code);
    const id = crypto.randomUUID();
    const codeHash = hashSecret(normalized);
    await dbExec(
      'INSERT INTO user_recovery_codes (id, user_id, code_hash, used_at, created_at) VALUES (?, ?, ?, NULL, ?)',
      [id, userId, codeHash, createdAt]
    );
  }
}

export async function consumeUserRecoveryCode(
  userId: string,
  rawCode: string
): Promise<boolean> {
  const normalized = normalizeRecoveryCode(rawCode);
  if (normalized.length < 6) return false;

  const rows = await dbAll<{ id: string; code_hash: string }>(
    'SELECT id, code_hash FROM user_recovery_codes WHERE user_id = ? AND used_at IS NULL',
    [userId]
  );

  for (const row of rows) {
    if (verifySecret(normalized, row.code_hash)) {
      await dbExec(
        'UPDATE user_recovery_codes SET used_at = ? WHERE id = ? AND used_at IS NULL',
        [new Date().toISOString(), row.id]
      );
      return true;
    }
  }
  return false;
}

export async function countRemainingRecoveryCodes(userId: string): Promise<number> {
  const row = await dbGet<{ cnt: number }>(
    'SELECT COUNT(*) AS cnt FROM user_recovery_codes WHERE user_id = ? AND used_at IS NULL',
    [userId]
  );
  return Number(row?.cnt || 0);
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
  last_login_at?: string | null;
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
    lastLoginAt: row.last_login_at || null,
  };
}

export async function recordUserLogin(userId: string): Promise<void> {
  await dbExec('UPDATE users SET last_login_at = ? WHERE id = ?', [
    new Date().toISOString(),
    userId,
  ]);
}

export async function updateUserRole(
  userId: string,
  role: UserRole
): Promise<void> {
  await dbExec('UPDATE users SET role = ? WHERE id = ?', [role, userId]);
}

export async function updateUserPassword(
  userId: string,
  passwordHash: string
): Promise<void> {
  await dbExec('UPDATE users SET password_hash = ? WHERE id = ?', [
    passwordHash,
    userId,
  ]);
}

export async function deleteUserSessions(userId: string): Promise<void> {
  await dbExec('DELETE FROM sessions WHERE user_id = ?', [userId]);
}

export async function deleteUserAccount(userId: string): Promise<string[]> {
  const photoRows = await dbAll<{ filename: string }>(
    'SELECT filename FROM photos WHERE user_id = ?',
    [userId]
  );
  await dbExec('DELETE FROM sessions WHERE user_id = ?', [userId]);
  await dbExec('DELETE FROM user_recovery_codes WHERE user_id = ?', [userId]);
  await dbExec('DELETE FROM notifications WHERE user_id = ?', [userId]);
  await dbExec(
    'DELETE FROM replies WHERE letter_id IN (SELECT id FROM letters WHERE user_id = ?)',
    [userId]
  );
  await dbExec('DELETE FROM letters WHERE user_id = ?', [userId]);
  await dbExec('DELETE FROM photos WHERE user_id = ?', [userId]);
  await dbExec('DELETE FROM users WHERE id = ?', [userId]);
  return photoRows.map((p) => p.filename);
}

export interface AuditLogRow {
  id: string;
  action: string;
  actor_id: string;
  actor_username: string;
  target_user_id: string;
  target_username: string;
  details: string;
  ip: string;
  created_at: string;
}

export async function recordAuditLog(params: {
  action: string;
  actorId?: string;
  actorUsername?: string;
  targetUserId?: string;
  targetUsername?: string;
  details?: string;
  ip?: string;
}): Promise<void> {
  try {
    await dbExec(
      `INSERT INTO audit_logs (
        id, action, actor_id, actor_username, target_user_id, target_username, details, ip, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        crypto.randomUUID(),
        params.action.slice(0, 64),
        (params.actorId || '').slice(0, 64),
        (params.actorUsername || '').slice(0, 80),
        (params.targetUserId || '').slice(0, 64),
        (params.targetUsername || '').slice(0, 80),
        (params.details || '').slice(0, 500),
        (params.ip || '').slice(0, 80),
        new Date().toISOString(),
      ]
    );
  } catch (err) {
    console.warn('Audit-Log konnte nicht geschrieben werden:', err);
  }
}

export async function listAuditLogs(limit = 50): Promise<
  Array<{
    id: string;
    action: string;
    actorUsername: string;
    targetUsername: string;
    details: string;
    ip: string;
    createdAt: string;
  }>
> {
  const safeLimit = Math.max(1, Math.min(200, Math.floor(limit)));
  const rows = await dbAll<AuditLogRow>(
    `SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ${safeLimit}`
  );
  return rows.map((r) => ({
    id: r.id,
    action: r.action,
    actorUsername: r.actor_username,
    targetUsername: r.target_username,
    details: r.details,
    ip: r.ip,
    createdAt: r.created_at,
  }));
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
  const row = await dbGet<RawUserRow>(
    'SELECT * FROM users WHERE LOWER(username) = ? OR (email <> ? AND LOWER(email) = ?) LIMIT 1',
    [normalized, '', normalized]
  );
  return decryptUserRow(row);
}

export async function getUserById(id: string): Promise<RawUserRow | undefined> {
  const row = await dbGet<RawUserRow>('SELECT * FROM users WHERE id = ?', [id]);
  return decryptUserRow(row);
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
      encryptAtRest(params.totpSecret),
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
  const tokenHash = hashSessionToken(token);
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7); // 7 days
  await dbExec(
    'INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)',
    [tokenHash, userId, now.toISOString(), expires.toISOString()]
  );
  return token;
}

export async function getSessionUser(
  token: string | undefined
): Promise<RawUserRow | null> {
  if (!token) return null;
  const tokenHash = hashSessionToken(token);
  let session = await dbGet<{ token: string; user_id: string; expires_at: string }>(
    'SELECT token, user_id, expires_at FROM sessions WHERE token = ?',
    [tokenHash]
  );
  // Seamless upgrade for legacy plaintext session tokens created before hashing
  if (!session) {
    const legacy = await dbGet<{ token: string; user_id: string; expires_at: string }>(
      'SELECT token, user_id, expires_at FROM sessions WHERE token = ?',
      [token]
    );
    if (legacy) {
      await dbExec('UPDATE sessions SET token = ? WHERE token = ?', [
        tokenHash,
        token,
      ]);
      session = { ...legacy, token: tokenHash };
    }
  }
  if (!session || !session.user_id) return null;
  if (new Date(session.expires_at).getTime() < Date.now()) {
    await dbExec('DELETE FROM sessions WHERE token = ?', [tokenHash]);
    return null;
  }
  const user = await getUserById(session.user_id);
  if (!user || !user.totp_enabled) return null;
  return user;
}

export async function deleteSession(token: string): Promise<void> {
  const tokenHash = hashSessionToken(token);
  await dbExec('DELETE FROM sessions WHERE token = ? OR token = ?', [
    tokenHash,
    token,
  ]);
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
      closingText:
        typeof parsed?.closingText === 'string'
          ? parsed.closingText
          : DEFAULT_DESIGN.closingText,
      audioAttachment:
        parsed?.audioAttachment && typeof parsed.audioAttachment.url === 'string'
          ? parsed.audioAttachment
          : null,
      scratchSecret:
        parsed?.scratchSecret && typeof parsed.scratchSecret.secretText === 'string'
          ? parsed.scratchSecret
          : null,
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

interface RawOccasionRow {
  id: string;
  user_id: string;
  title: string;
  person_name: string;
  date_mmdd: string;
  lead_days: number;
  notes: string;
  last_reminded_year: number | null;
  created_at: string;
}

function mapOccasionRow(row: RawOccasionRow): OccasionRecord {
  return {
    id: row.id,
    title: row.title,
    personName: row.person_name || '',
    dateMmDd: row.date_mmdd,
    leadDays: Number(row.lead_days ?? 3),
    notes: row.notes || '',
    lastRemindedYear:
      row.last_reminded_year !== null && row.last_reminded_year !== undefined
        ? Number(row.last_reminded_year)
        : null,
    createdAt: row.created_at,
  };
}

export async function listOccasionsForUser(userId: string): Promise<OccasionRecord[]> {
  const rows = await dbAll<RawOccasionRow>(
    'SELECT * FROM occasions WHERE user_id = ? ORDER BY date_mmdd ASC',
    [userId]
  );
  return rows.map(mapOccasionRow);
}

export async function createOccasion(params: {
  userId: string;
  title: string;
  personName: string;
  dateMmDd: string;
  leadDays: number;
  notes: string;
}): Promise<OccasionRecord> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const lead = Math.max(0, Math.min(30, Math.round(params.leadDays)));
  await dbExec(
    'INSERT INTO occasions (id, user_id, title, person_name, date_mmdd, lead_days, notes, last_reminded_year, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?)',
    [id, params.userId, params.title, params.personName, params.dateMmDd, lead, params.notes, createdAt]
  );
  return {
    id,
    title: params.title,
    personName: params.personName,
    dateMmDd: params.dateMmDd,
    leadDays: lead,
    notes: params.notes,
    lastRemindedYear: null,
    createdAt,
  };
}

export async function deleteOccasionForUser(id: string, userId: string): Promise<boolean> {
  const res = await dbExec('DELETE FROM occasions WHERE id = ? AND user_id = ?', [id, userId]);
  return res.changes > 0;
}

export async function listAllOccasionsRaw(): Promise<RawOccasionRow[]> {
  return dbAll<RawOccasionRow>('SELECT * FROM occasions', []);
}

export async function markOccasionReminded(id: string, year: number): Promise<void> {
  await dbExec('UPDATE occasions SET last_reminded_year = ? WHERE id = ?', [year, id]);
}

