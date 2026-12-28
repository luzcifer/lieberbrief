import nodemailer from 'nodemailer';
import { decryptAtRest, getSetting } from './db.ts';

export interface SmtpResolvedConfig {
  source: 'env' | 'db' | 'none';
  configured: boolean;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

export function getGmailSenderNotice(): string {
  const custom = process.env.GMAIL_SENDER_NOTICE?.trim();
  if (custom) return custom;
  return 'Hinweis zum E-Mail-Versand: Alle E-Mails (Liebesbriefe & Benachrichtigungen) dieser Familien-App werden zentral über meine private Gmail-Adresse versendet.';
}

export async function getSmtpConfig(): Promise<SmtpResolvedConfig> {
  const envHost = process.env.SMTP_HOST?.trim();
  if (envHost) {
    const port = Number(process.env.SMTP_PORT || '587');
    const secure =
      process.env.SMTP_SECURE === 'true' ||
      process.env.SMTP_SECURE === '1' ||
      port === 465;
    const user = process.env.SMTP_USER?.trim() || '';
    const pass = process.env.SMTP_PASS || '';
    const from = process.env.SMTP_FROM?.trim() || user || 'liebespost@localhost';
    return {
      source: 'env',
      configured: true,
      host: envHost,
      port: Number.isFinite(port) ? port : 587,
      secure,
      user,
      pass,
      from,
    };
  }

  const dbHost = (await getSetting('smtp_host'))?.trim() || '';
  if (dbHost) {
    const port = Number((await getSetting('smtp_port')) || '587');
    const secure = (await getSetting('smtp_secure')) === 'true' || port === 465;
    const user = (await getSetting('smtp_user'))?.trim() || '';
    const pass = decryptAtRest((await getSetting('smtp_pass')) || '');
    const from = (await getSetting('smtp_from'))?.trim() || user || 'liebespost@localhost';
    return {
      source: 'db',
      configured: true,
      host: dbHost,
      port: Number.isFinite(port) ? port : 587,
      secure,
      user,
      pass,
      from,
    };
  }

  return {
    source: 'none',
    configured: false,
    host: '',
    port: 587,
    secure: false,
    user: '',
    pass: '',
    from: '',
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateGerman(iso: string): string {
  try {
    return new Intl.DateTimeFormat('de-DE', {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function buildLetterEmailHtml(params: {
  recipientName: string;
  senderName: string;
  title: string;
  shareUrl: string;
  hasPin: boolean;
  unlockAt: string | null;
  postmarkCity: string;
}): string {
  const recipient = escapeHtml(params.recipientName || 'Lieblingsmensch');
  const sender = escapeHtml(params.senderName || 'Jemand Besonderes');
  const title = escapeHtml(params.title || 'Ein geheimer Liebesbrief');
  const shareUrl = escapeHtml(params.shareUrl);
  const city = escapeHtml(params.postmarkCity || 'Liebespost');
  const gmailNotice = escapeHtml(getGmailSenderNotice());

  const pinNote = params.hasPin
    ? `<p style="margin:16px 0 0;font-size:13px;color:#7a655c;">Dieser Brief ist mit einer privaten Brief-PIN geschützt.</p>`
    : '';
  const unlockNote = params.unlockAt
    ? `<p style="margin:12px 0 0;font-size:13px;color:#7a655c;">Das Wachssiegel lässt sich ab <strong>${escapeHtml(formatDateGerman(params.unlockAt))}</strong> brechen.</p>`
    : '';

  return `<!doctype html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${title}</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#faf6f0;font-family:Georgia,'Times New Roman',serif;color:#241a18;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#fffdf9;border:1px solid #e4d8c8;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:28px 36px 20px;border-bottom:1px solid #efe5d8;text-align:center;">
          <div style="font-size:12px;letter-spacing:0.18em;color:#8c6a4a;text-transform:uppercase;font-family:Arial,sans-serif;">
            Liebespost · ${city}
          </div>
          <h1 style="margin:14px 0 6px;font-size:28px;font-weight:500;color:#241a18;line-height:1.25;">
            ${title}
          </h1>
          <p style="margin:0;font-size:15px;color:#6c5850;font-style:italic;">
            Für ${recipient}, versiegelt von ${sender}
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:32px 36px;text-align:center;">
          <div style="width:68px;height:68px;margin:0 auto 22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#a32c43,#6c1728);border:2px solid #b89352;line-height:68px;color:#f6e9d7;font-size:24px;">
            ♥
          </div>
          <p style="margin:0 0 24px;font-size:16px;line-height:1.7;color:#3d2e2a;">
            In deinem privaten Postkasten wartet ein persönlich gestalteter Liebesbrief mit Wachssiegel auf dich.
          </p>
          <a href="${shareUrl}" style="display:inline-block;padding:14px 30px;background-color:#7a1f30;color:#fffaf4;text-decoration:none;border-radius:8px;font-family:Arial,sans-serif;font-size:14px;font-weight:600;letter-spacing:0.03em;">
            Wachssiegel brechen &amp; Brief öffnen
          </a>
          ${pinNote}
          ${unlockNote}
        </td>
      </tr>
      <tr>
        <td style="padding:18px 36px;background-color:#f6efe6;text-align:center;font-family:Arial,sans-serif;font-size:12px;color:#7e6b62;line-height:1.55;">
          Falls der Button nicht funktioniert, öffne diesen Link direkt:<br />
          <a href="${shareUrl}" style="color:#7a1f30;word-break:break-all;">${shareUrl}</a>
          <div style="margin-top:12px;padding-top:10px;border-top:1px solid #e4d8c8;font-size:11px;color:#8e7a70;">
            ${gmailNotice}
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildOpenNotificationEmailHtml(params: {
  recipientName: string;
  title: string;
  openedAt: string;
  openCount: number;
  mailboxUrl: string;
}): string {
  const recipient = escapeHtml(params.recipientName || 'Dein Partner');
  const title = escapeHtml(params.title || 'Dein Liebesbrief');
  const openedAt = escapeHtml(formatDateGerman(params.openedAt));
  const mailboxUrl = escapeHtml(params.mailboxUrl);
  const gmailNotice = escapeHtml(getGmailSenderNotice());

  return `<!doctype html>
<html lang="de">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:32px 16px;background-color:#faf6f0;font-family:Georgia,'Times New Roman',serif;color:#241a18;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background-color:#fffdf9;border:1px solid #e4d8c8;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:30px 32px;text-align:center;">
          <div style="font-size:12px;letter-spacing:0.16em;color:#8c6a4a;text-transform:uppercase;font-family:Arial,sans-serif;">
            Liebespost · Öffnungs-Hinweis
          </div>
          <h2 style="margin:14px 0 10px;font-size:24px;font-weight:500;color:#241a18;">
            Das Wachssiegel wurde gebrochen
          </h2>
          <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:#4a3833;">
            <strong>${recipient}</strong> hat deinen Brief <em>„${title}“</em> am ${openedAt} geöffnet
            (${params.openCount}. Öffnung).
          </p>
          <a href="${mailboxUrl}" style="display:inline-block;padding:12px 24px;background-color:#7a1f30;color:#fffaf4;text-decoration:none;border-radius:8px;font-family:Arial,sans-serif;font-size:13px;font-weight:600;">
            Zum Postkasten
          </a>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 28px;background-color:#f6efe6;text-align:center;font-family:Arial,sans-serif;font-size:11px;color:#8e7a70;">
          ${gmailNotice}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildPartnerReplyEmailHtml(params: {
  authorName: string;
  title: string;
  reaction: string;
  message: string;
  mailboxUrl: string;
}): string {
  const author = escapeHtml(params.authorName || 'Dein Lieblingsmensch');
  const title = escapeHtml(params.title || 'Dein Liebesbrief');
  const reaction = escapeHtml(params.reaction || '♥');
  const message = escapeHtml(params.message).replace(/\n/g, '<br />');
  const mailboxUrl = escapeHtml(params.mailboxUrl);
  const gmailNotice = escapeHtml(getGmailSenderNotice());

  return `<!doctype html>
<html lang="de">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:32px 16px;background-color:#faf6f0;font-family:Georgia,'Times New Roman',serif;color:#241a18;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background-color:#fffdf9;border:1px solid #e4d8c8;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:30px 32px;text-align:center;">
          <div style="font-size:12px;letter-spacing:0.16em;color:#8c6a4a;text-transform:uppercase;font-family:Arial,sans-serif;">
            Liebespost · Neue Antwort
          </div>
          <h2 style="margin:14px 0 8px;font-size:24px;font-weight:500;color:#241a18;">
            ${author} hat geantwortet ${reaction}
          </h2>
          <p style="margin:0 0 18px;font-size:14px;color:#6c5850;">
            Zu deinem Brief „${title}“
          </p>
          <div style="padding:18px 20px;background-color:#f9f3eb;border-radius:8px;text-align:left;font-size:15px;line-height:1.65;color:#2d211e;margin-bottom:22px;">
            ${message}
          </div>
          <a href="${mailboxUrl}" style="display:inline-block;padding:12px 24px;background-color:#7a1f30;color:#fffaf4;text-decoration:none;border-radius:8px;font-family:Arial,sans-serif;font-size:13px;font-weight:600;">
            Antwort im Postkasten lesen
          </a>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 28px;background-color:#f6efe6;text-align:center;font-family:Arial,sans-serif;font-size:11px;color:#8e7a70;">
          ${gmailNotice}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildRecoveryCodesEmailHtml(params: {
  displayName: string;
  username: string;
  codes: string[];
  mailboxUrl: string;
}): string {
  const name = escapeHtml(params.displayName || params.username);
  const username = escapeHtml(params.username);
  const mailboxUrl = escapeHtml(params.mailboxUrl);
  const gmailNotice = escapeHtml(getGmailSenderNotice());
  const codeItems = params.codes
    .map(
      (c) =>
        `<td style="padding:8px 12px;background:#f7efe4;border:1px solid #e4d8c8;border-radius:6px;font-family:'Courier New',monospace;font-size:15px;font-weight:700;letter-spacing:0.1em;color:#241a18;text-align:center;">${escapeHtml(c)}</td>`
    );

  const rows: string[] = [];
  for (let i = 0; i < codeItems.length; i += 2) {
    rows.push(
      `<tr>${codeItems[i]}${codeItems[i + 1] ? `<td style="width:12px;"></td>${codeItems[i + 1]}` : ''}</tr>`
    );
  }

  return `<!doctype html>
<html lang="de">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:32px 16px;background-color:#faf6f0;font-family:Georgia,'Times New Roman',serif;color:#241a18;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;margin:0 auto;background-color:#fffdf9;border:1px solid #e4d8c8;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:30px 32px;text-align:center;">
          <div style="font-size:12px;letter-spacing:0.16em;color:#8c6a4a;text-transform:uppercase;font-family:Arial,sans-serif;">
            Liebespost · 2FA-Wiederherstellungscodes
          </div>
          <h2 style="margin:14px 0 8px;font-size:24px;font-weight:500;color:#241a18;">
            Deine Notfall-Codes für @${username}
          </h2>
          <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#5a4943;font-family:Arial,sans-serif;">
            Hallo ${name}, bewahre diese 8 Einmal-Wiederherstellungscodes sicher auf. Falls du keinen Zugriff mehr auf deine Authenticator-App hast, kannst du jeden Code genau einmal bei der 2FA-Anmeldung verwenden.
          </p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="margin:0 auto 22px;">
            ${rows.join('')}
          </table>
          <a href="${mailboxUrl}" style="display:inline-block;padding:12px 24px;background-color:#7a1f30;color:#fffaf4;text-decoration:none;border-radius:8px;font-family:Arial,sans-serif;font-size:13px;font-weight:600;">
            Zu Liebespost
          </a>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 28px;background-color:#f6efe6;text-align:center;font-family:Arial,sans-serif;font-size:11px;color:#8e7a70;">
          ${gmailNotice}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildPasswordResetEmailHtml(params: {
  displayName: string;
  username: string;
  tempPassword: string;
  adminName: string;
  mailboxUrl: string;
}): string {
  const name = escapeHtml(params.displayName || params.username);
  const username = escapeHtml(params.username);
  const tempPassword = escapeHtml(params.tempPassword);
  const adminName = escapeHtml(params.adminName || 'Familien-Admin');
  const mailboxUrl = escapeHtml(params.mailboxUrl);
  const gmailNotice = escapeHtml(getGmailSenderNotice());

  return `<!doctype html>
<html lang="de">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:32px 16px;background-color:#faf6f0;font-family:Georgia,'Times New Roman',serif;color:#241a18;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background-color:#fffdf9;border:1px solid #e4d8c8;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:30px 32px;text-align:center;">
          <div style="font-size:12px;letter-spacing:0.16em;color:#8c6a4a;text-transform:uppercase;font-family:Arial,sans-serif;">
            Liebespost · Passwort zurückgesetzt
          </div>
          <h2 style="margin:14px 0 8px;font-size:24px;font-weight:500;color:#241a18;">
            Neues Passwort für @${username}
          </h2>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#5a4943;font-family:Arial,sans-serif;">
            Hallo ${name}, ${adminName} hat dein Passwort für Liebespost zurückgesetzt. Alle bisherigen Sitzungen wurden aus Sicherheitsgründen beendet.
          </p>
          <div style="margin:0 auto 18px;padding:14px 18px;background-color:#f9f3eb;border:1px solid #e4d8c8;border-radius:8px;font-family:'Courier New',monospace;font-size:16px;font-weight:700;color:#241a18;letter-spacing:0.06em;">
            ${tempPassword}
          </div>
          <p style="margin:0 0 22px;font-size:12px;line-height:1.55;color:#7a655c;font-family:Arial,sans-serif;">
            Bitte melde dich mit diesem temporären Passwort und deinem 2FA-Code an.
          </p>
          <a href="${mailboxUrl}" style="display:inline-block;padding:12px 24px;background-color:#7a1f30;color:#fffaf4;text-decoration:none;border-radius:8px;font-family:Arial,sans-serif;font-size:13px;font-weight:600;">
            Zu Liebespost
          </a>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 28px;background-color:#f6efe6;text-align:center;font-family:Arial,sans-serif;font-size:11px;color:#8e7a70;">
          ${gmailNotice}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildOccasionReminderEmailHtml(params: {
  displayName: string;
  occasionTitle: string;
  personName: string;
  dateFormatted: string;
  daysUntil: number;
  notes: string;
  mailboxUrl: string;
}): string {
  const name = escapeHtml(params.displayName || 'Lieblingsmensch');
  const occasion = escapeHtml(params.occasionTitle);
  const person = escapeHtml(params.personName);
  const dateStr = escapeHtml(params.dateFormatted);
  const notes = escapeHtml(params.notes);
  const mailboxUrl = escapeHtml(params.mailboxUrl);
  const gmailNotice = escapeHtml(getGmailSenderNotice());
  const countdownText =
    params.daysUntil <= 0
      ? 'Heute ist es soweit!'
      : params.daysUntil === 1
        ? 'Morgen ist es soweit!'
        : `In ${params.daysUntil} Tagen ist es soweit!`;

  return `<!doctype html>
<html lang="de">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:32px 16px;background-color:#faf6f0;font-family:Georgia,'Times New Roman',serif;color:#241a18;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background-color:#fffdf9;border:1px solid #e4d8c8;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:30px 32px;text-align:center;">
          <div style="font-size:12px;letter-spacing:0.16em;color:#8c6a4a;text-transform:uppercase;font-family:Arial,sans-serif;">
            Liebespost · Anlass-Erinnerung
          </div>
          <h2 style="margin:14px 0 8px;font-size:24px;font-weight:500;color:#241a18;">
            ${occasion}${person ? ` (${person})` : ''}
          </h2>
          <p style="margin:0 0 12px;font-size:14px;font-weight:600;color:#7a1f30;font-family:Arial,sans-serif;">
            ${countdownText} · ${dateStr}
          </p>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#5a4943;font-family:Arial,sans-serif;">
            Hallo ${name}, ein kleiner Wink aus deinem Postkasten: Vielleicht möchtest du rechtzeitig einen persönlichen Liebesbrief vorbereiten oder zum Wunschtermin planen.
          </p>
          ${
            notes
              ? `<div style="margin:0 auto 20px;padding:12px 16px;background-color:#f9f3eb;border:1px solid #e4d8c8;border-radius:8px;font-size:13px;color:#5a4943;font-family:Arial,sans-serif;">${notes}</div>`
              : ''
          }
          <a href="${mailboxUrl}" style="display:inline-block;padding:12px 24px;background-color:#7a1f30;color:#fffaf4;text-decoration:none;border-radius:8px;font-family:Arial,sans-serif;font-size:13px;font-weight:600;">
            Liebesbrief schreiben
          </a>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 28px;background-color:#f6efe6;text-align:center;font-family:Arial,sans-serif;font-size:11px;color:#8e7a70;">
          ${gmailNotice}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendMail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ ok: boolean; status: 'sent' | 'skipped_no_smtp' | 'failed'; error?: string }> {
  const cfg = await getSmtpConfig();
  if (!cfg.configured || !cfg.host) {
    return {
      ok: false,
      status: 'skipped_no_smtp',
      error: 'Kein SMTP-Server konfiguriert.',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
    });

    const fullText = `${params.text}\n\n---\n${getGmailSenderNotice()}`;

    await transporter.sendMail({
      from: cfg.from,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: fullText,
    });

    return { ok: true, status: 'sent' };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unbekannter SMTP-Fehler';
    return { ok: false, status: 'failed', error: message };
  }
}
