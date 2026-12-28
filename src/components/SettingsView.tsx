import {
  Check,
  Clock,
  Copy,
  Cpu,
  Database,
  Download,
  KeyRound,
  Lock,
  Mail,
  Moon,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { THEMES } from '../data/catalog.ts';
import { api } from '../lib/api.ts';
import type {
  AppSettingsResponse,
  BackupScheduleMode,
  RecoveryCodesBundle,
  ThemeId,
} from '../types.ts';

interface SettingsViewProps {
  settings: AppSettingsResponse | null;
  activeTheme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  onSettingsUpdated: (settings: AppSettingsResponse) => void;
  onShowToast: (message: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function downloadRecoveryCodesTxt(username: string, codes: string[]) {
  const lines = [
    'Liebespost – 2FA-Wiederherstellungscodes',
    `Konto: @${username}`,
    `Erstellt am: ${new Date().toLocaleString('de-DE')}`,
    '',
    'Jeder Code kann genau EINMAL statt der Authenticator-App verwendet werden.',
    'Bitte sicher aufbewahren (z. B. Passwortmanager oder ausgedruckt):',
    '',
    ...codes.map((c, idx) => `${String(idx + 1).padStart(2, '0')}. ${c}`),
    '',
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `liebespost-2fa-codes-${username.replace(/[^a-z0-9_-]/gi, '') || 'konto'}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function SettingsView({
  settings,
  activeTheme,
  onThemeChange,
  onSettingsUpdated,
  onShowToast,
}: SettingsViewProps) {
  const isAdmin = settings?.user.role === 'admin';

  const [senderName, setSenderName] = useState(settings?.defaultSenderName || '');
  const [senderEmail, setSenderEmail] = useState(settings?.defaultSenderEmail || '');
  const [postmarkCity, setPostmarkCity] = useState(settings?.defaultPostmarkCity || 'Wien');
  const [registrationOpen, setRegistrationOpen] = useState(
    settings?.registrationOpen ?? true
  );

  const [smtpHost, setSmtpHost] = useState(settings?.smtp.host || '');
  const [smtpPort, setSmtpPort] = useState(String(settings?.smtp.port || 587));
  const [smtpSecure, setSmtpSecure] = useState(Boolean(settings?.smtp.secure));
  const [smtpUser, setSmtpUser] = useState(settings?.smtp.user || '');
  const [smtpPass, setSmtpPass] = useState('');
  const [smtpFrom, setSmtpFrom] = useState(settings?.smtp.from || '');

  // Scheduled SQLite backup config
  const [backupEnabled, setBackupEnabled] = useState(
    settings?.database.backupSchedule?.enabled ?? true
  );
  const [backupMode, setBackupMode] = useState<BackupScheduleMode>(
    settings?.database.backupSchedule?.mode ?? 'daily'
  );
  const [backupTime, setBackupTime] = useState(
    settings?.database.backupSchedule?.time ?? '03:00'
  );
  const [backupKeep, setBackupKeep] = useState(
    String(settings?.database.backupSchedule?.keepSnapshots ?? 7)
  );

  // Recovery codes regeneration state
  const [regenTotp, setRegenTotp] = useState('');
  const [regenLoading, setRegenLoading] = useState(false);
  const [regenBundle, setRegenBundle] = useState<RecoveryCodesBundle | null>(null);
  const [copiedRecovery, setCopiedRecovery] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [testEmailTo, setTestEmailTo] = useState(settings?.defaultSenderEmail || '');

  const [saving, setSaving] = useState(false);
  const [testingMail, setTestingMail] = useState(false);
  const [syncingBackup, setSyncingBackup] = useState(false);
  const [sleepingLlm, setSleepingLlm] = useState(false);
  const [downloadingBackup, setDownloadingBackup] = useState<string | null>(null);
  const [adminBusyUserId, setAdminBusyUserId] = useState<string | null>(null);
  const [resetResult, setResetResult] = useState<{
    username: string;
    tempPassword: string;
    emailed: boolean;
    emailTarget: string;
    emailError?: string | null;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!settings) return;
    setSenderName(settings.defaultSenderName);
    setSenderEmail(settings.defaultSenderEmail);
    setPostmarkCity(settings.defaultPostmarkCity);
    setRegistrationOpen(settings.registrationOpen);
    setSmtpHost(settings.smtp.host);
    setSmtpPort(String(settings.smtp.port || 587));
    setSmtpSecure(settings.smtp.secure);
    setSmtpUser(settings.smtp.user);
    setSmtpFrom(settings.smtp.from);
    if (settings.database.backupSchedule) {
      setBackupEnabled(settings.database.backupSchedule.enabled);
      setBackupMode(settings.database.backupSchedule.mode);
      setBackupTime(settings.database.backupSchedule.time);
      setBackupKeep(String(settings.database.backupSchedule.keepSnapshots));
    }
    if (!testEmailTo && settings.defaultSenderEmail) {
      setTestEmailTo(settings.defaultSenderEmail);
    }
  }, [settings]);

  const smtpLockedByEnv = settings?.smtp.source === 'env';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const updated = await api.updateSettings({
        defaultSenderName: senderName,
        defaultSenderEmail: senderEmail,
        defaultPostmarkCity: postmarkCity,
        preferredTheme: activeTheme,
        registrationOpen: isAdmin ? registrationOpen : undefined,
        smtp:
          isAdmin && !smtpLockedByEnv
            ? {
                host: smtpHost,
                port: Number(smtpPort) || 587,
                secure: smtpSecure,
                user: smtpUser,
                from: smtpFrom,
                pass: smtpPass || undefined,
              }
            : undefined,
        backupSchedule: isAdmin
          ? {
              enabled: backupEnabled,
              mode: backupMode,
              time: backupTime,
              keepSnapshots: Math.min(30, Math.max(1, Number(backupKeep) || 7)),
            }
          : undefined,
        newPassword: newPassword.trim() ? newPassword.trim() : undefined,
      });
      onSettingsUpdated(updated);
      setSmtpPass('');
      setNewPassword('');
      onShowToast('Einstellungen wurden gespeichert.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Speichern fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    if (!testEmailTo.trim()) {
      onShowToast('Bitte gib eine E-Mail-Adresse für den Test ein.');
      return;
    }
    setTestingMail(true);
    setErrorMsg(null);
    try {
      const res = await api.sendTestEmail(testEmailTo.trim());
      onShowToast(res.message);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Test-E-Mail konnte nicht gesendet werden.'
      );
    } finally {
      setTestingMail(false);
    }
  };

  const handleBackupSync = async () => {
    setSyncingBackup(true);
    setErrorMsg(null);
    try {
      const res = await api.syncBackup();
      if (settings) {
        onSettingsUpdated({ ...settings, database: res.database });
      }
      onShowToast(
        res.snapshot
          ? `SQLite-Sicherung „${res.snapshot.filename}“ erstellt (${res.counts.letters} Briefe, ${res.counts.photos} Fotos).`
          : 'SQLite-Sicherung wurde aktualisiert.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Backup-Erstellung fehlgeschlagen.'
      );
    } finally {
      setSyncingBackup(false);
    }
  };

  const handleDownloadBackup = async (snapshotFilename?: string) => {
    const key = snapshotFilename || '__live__';
    setDownloadingBackup(key);
    setErrorMsg(null);
    try {
      await api.downloadBackupFile(snapshotFilename);
      onShowToast(
        snapshotFilename
          ? `Backup „${snapshotFilename}“ wird heruntergeladen.`
          : 'Aktuelle SQLite-Datenbank wird heruntergeladen.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Backup-Download fehlgeschlagen.'
      );
    } finally {
      setDownloadingBackup(null);
    }
  };

  const handleSleepLocalLlm = async () => {
    setSleepingLlm(true);
    setErrorMsg(null);
    try {
      const res = await api.sleepLocalLlm();
      if (settings) {
        onSettingsUpdated({ ...settings, localLlm: res.localLlm });
      }
      onShowToast('Lokale KI wurde in den Schlafmodus versetzt (0 % CPU/RAM).');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'KI konnte nicht gestoppt werden.');
    } finally {
      setSleepingLlm(false);
    }
  };

  const handleRegenerateRecoveryCodes = async () => {
    if (regenTotp.replace(/\D/g, '').length < 6) {
      setErrorMsg('Bitte gib zuerst deinen aktuellen 6-stelligen Authenticator-Code ein.');
      return;
    }
    setRegenLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.regenerateRecoveryCodes(regenTotp.trim());
      setRegenBundle(res.recoveryCodes);
      setRegenTotp('');
      if (settings) {
        onSettingsUpdated({
          ...settings,
          remainingRecoveryCodes: res.remainingRecoveryCodes,
        });
      }
      onShowToast(
        res.recoveryCodes.emailed
          ? `8 neue 2FA-Notfallcodes erstellt und an ${res.recoveryCodes.emailTarget} gesendet.`
          : '8 neue 2FA-Notfallcodes erstellt – bitte jetzt als .txt herunterladen.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Wiederherstellungscodes konnten nicht neu erzeugt werden.'
      );
    } finally {
      setRegenLoading(false);
    }
  };

  const handleCopyRecoveryCodes = () => {
    if (!regenBundle) return;
    void navigator.clipboard.writeText(regenBundle.codes.join('\n'));
    setCopiedRecovery(true);
    setTimeout(() => setCopiedRecovery(false), 2200);
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-4xl font-medium">Einstellungen &amp; Familie</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
          Verwalte dein persönliches Konto, 2FA-Wiederherstellungscodes, die visuelle Stimmung
          sowie als Familien-Admin den E-Mail-Versand und den SQLite-Backup-Zeitplan.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-lg border border-red-500/40 bg-red-500/10 text-sm text-red-700 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {/* Account & Mandatory 2FA Summary */}
      {settings?.user && (
        <section
          className="rounded-xl border p-6 flex flex-wrap items-center justify-between gap-4"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="space-y-1">
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              Angemeldet als · {isAdmin ? 'Familien-Admin' : 'Familienmitglied'}
            </p>
            <h2 className="font-display text-2xl font-medium">
              {settings.user.displayName}{' '}
              <span className="text-base font-ui font-normal" style={{ color: 'var(--ink-muted)' }}>
                (@{settings.user.username})
              </span>
            </h2>
          </div>
          <div
            className="flex items-center gap-2 text-xs font-medium px-3.5 py-2 rounded-lg border"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>Pflicht-2FA per Authenticator aktiv</span>
          </div>
        </section>
      )}

      {/* 2FA Recovery Codes Management */}
      <section
        className="rounded-xl border p-6 space-y-4"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <h2 className="font-display text-2xl font-medium">
                2FA-Wiederherstellungscodes
              </h2>
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
              Einmalige Notfallcodes, falls dein Smartphone verloren geht. Neue Codes werden
              automatisch an deine hinterlegte E-Mail gesendet und stehen sofort als .txt-Download
              bereit.
            </p>
          </div>
          <span
            className="text-xs font-medium tabular-nums px-3 py-1.5 rounded-lg border"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            Noch {settings?.remainingRecoveryCodes ?? 0} von 8 Codes verfügbar
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
          <div className="sm:w-56">
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--ink-muted)' }}
            >
              Aktueller 6-stelliger 2FA-Code
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={8}
              value={regenTotp}
              onChange={(e) => setRegenTotp(e.target.value.replace(/[^0-9\s-]/g, ''))}
              placeholder="123 456"
              className="w-full px-3.5 py-2 rounded-lg border text-sm font-mono tracking-widest bg-transparent"
              style={{ borderColor: 'var(--border)' }}
            />
          </div>
          <button
            type="button"
            disabled={regenLoading || regenTotp.replace(/\D/g, '').length < 6}
            onClick={handleRegenerateRecoveryCodes}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-medium disabled:opacity-50 cursor-pointer"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--surface)',
              color: 'var(--ink)',
            }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${regenLoading ? 'animate-spin' : ''}`} />
            {regenLoading
              ? 'Erstelle neue Codes …'
              : '8 neue Codes erstellen & per E-Mail senden'}
          </button>
        </div>

        {regenBundle && (
          <div
            className="rounded-xl border p-4 space-y-3"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <div className="text-xs leading-relaxed">
              {regenBundle.emailed ? (
                <p>
                  <strong>Automatisch versendet:</strong> Eine Kopie ging an{' '}
                  <strong>{regenBundle.emailTarget}</strong>. Alle vorherigen Notfallcodes wurden
                  ungültig gemacht.
                </p>
              ) : (
                <p style={{ color: 'var(--ink-muted)' }}>
                  {regenBundle.emailError ||
                    'Kein automatischer E-Mail-Versand möglich – bitte lade die neuen Codes jetzt direkt herunter.'}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {regenBundle.codes.map((code) => (
                <code
                  key={code}
                  className="text-center text-xs font-mono font-semibold py-2 px-2 rounded-md border select-all"
                  style={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--border)',
                  }}
                >
                  {code}
                </code>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadRecoveryCodesTxt(settings?.user.username || 'konto', regenBundle.codes)
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                <Download className="w-3.5 h-3.5" />
                Als .txt herunterladen
              </button>
              <button
                type="button"
                onClick={handleCopyRecoveryCodes}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--card)',
                }}
              >
                {copiedRecovery ? (
                  <>
                    <Check className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    Kopiert
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Alle kopieren
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 3 Themes Picker */}
      <section
        className="rounded-xl border p-6 space-y-4"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div>
          <h2 className="font-display text-2xl font-medium">Visuelle Stimmung (3 Designs)</h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
            Wechsle jederzeit zwischen allen drei kuratierten Stilen für dein persönliches Atelier.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {THEMES.map((t) => {
            const selected = activeTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onThemeChange(t.id)}
                className="p-4 rounded-xl border text-left transition-all space-y-3 cursor-pointer"
                style={{
                  borderColor: selected ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: selected ? 'var(--surface)' : 'transparent',
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {t.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-5 h-5 rounded-full border border-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {selected && <Check className="w-4 h-4" style={{ color: 'var(--accent)' }} />}
                </div>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    {t.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Default Sender Details */}
      <section
        className="rounded-xl border p-6 space-y-4"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <h2 className="font-display text-2xl font-medium">
          Dein Absendername &amp; Poststempel
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--ink-muted)' }}
            >
              Dein Anzeigename
            </label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="z. B. Christian"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
              style={{ borderColor: 'var(--border)' }}
            />
          </div>
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--ink-muted)' }}
            >
              Deine E-Mail (für 2FA-Notfallcodes &amp; Hinweise)
            </label>
            <input
              type="email"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="du@beispiel.de"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
              style={{ borderColor: 'var(--border)' }}
            />
          </div>
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--ink-muted)' }}
            >
              Standard-Ort im Poststempel
            </label>
            <input
              type="text"
              value={postmarkCity}
              onChange={(e) => setPostmarkCity(e.target.value)}
              placeholder="Wien"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
              style={{ borderColor: 'var(--border)' }}
            />
          </div>
        </div>
      </section>

      {/* Private Gmail Notice + Admin SMTP Configuration */}
      <section
        className="rounded-xl border p-6 space-y-5"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <h2 className="font-display text-2xl font-medium">
                E-Mail-Versand (SMTP &amp; Absender-Hinweis)
              </h2>
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
              {isAdmin
                ? smtpLockedByEnv
                  ? 'Aktiv über Docker-Umgebungsvariablen (SMTP_HOST) konfiguriert.'
                  : settings?.smtp.configured
                    ? 'Über die Server-Einstellungen konfiguriert – bereit für Sofort- und Terminversand.'
                    : 'Noch nicht konfiguriert – trage deinen SMTP-Server hier oder in der docker-compose.yml ein.'
                : 'Der zentrale E-Mail-Versand wird vom Familien-Admin verwaltet.'}
            </p>
          </div>
        </div>

        {/* Always visible private Gmail sender notice */}
        {settings?.gmailNotice && (
          <div
            className="rounded-lg border p-3.5 text-xs leading-relaxed flex items-start gap-2.5"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink)',
            }}
          >
            <Mail className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
            <span>{settings.gmailNotice}</span>
          </div>
        )}

        {isAdmin && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  SMTP-Host
                </label>
                <input
                  type="text"
                  disabled={smtpLockedByEnv}
                  value={smtpHost}
                  onChange={(e) => setSmtpHost(e.target.value)}
                  placeholder="z. B. smtp.gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent disabled:opacity-60"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Port
                  </label>
                  <input
                    type="number"
                    disabled={smtpLockedByEnv}
                    value={smtpPort}
                    onChange={(e) => setSmtpPort(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent tabular-nums disabled:opacity-60"
                    style={{ borderColor: 'var(--border)' }}
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={smtpLockedByEnv}
                      checked={smtpSecure}
                      onChange={(e) => setSmtpSecure(e.target.checked)}
                      className="accent-[var(--accent)]"
                    />
                    SSL/TLS (Port 465)
                  </label>
                </div>
              </div>

              <div>
                <label
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  SMTP-Benutzername
                </label>
                <input
                  type="text"
                  disabled={smtpLockedByEnv}
                  value={smtpUser}
                  onChange={(e) => setSmtpUser(e.target.value)}
                  placeholder="dein.name@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent disabled:opacity-60"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>

              <div>
                <label
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  SMTP-Passwort / Gmail App-Passwort
                </label>
                <input
                  type="password"
                  disabled={smtpLockedByEnv}
                  value={smtpPass}
                  onChange={(e) => setSmtpPass(e.target.value)}
                  placeholder={
                    settings?.smtp.hasPassword
                      ? 'Hinterlegt – leer lassen zum Beibehalten'
                      : 'App-Passwort eingeben'
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent disabled:opacity-60"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Absender-Anzeige (From)
                </label>
                <input
                  type="text"
                  disabled={smtpLockedByEnv}
                  value={smtpFrom}
                  onChange={(e) => setSmtpFrom(e.target.value)}
                  placeholder="Liebespost <deine.adresse@gmail.com>"
                  className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent disabled:opacity-60"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>
            </div>

            {/* Test Email Row */}
            <div
              className="pt-4 border-t flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex-1">
                <label
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  SMTP-Verbindung prüfen (Test-E-Mail senden)
                </label>
                <input
                  type="email"
                  value={testEmailTo}
                  onChange={(e) => setTestEmailTo(e.target.value)}
                  placeholder="deine@email.de"
                  className="w-full px-3.5 py-2 rounded-lg border text-sm bg-transparent"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>
              <button
                type="button"
                disabled={testingMail}
                onClick={handleTestEmail}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-medium whitespace-nowrap disabled:opacity-50 cursor-pointer"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
              >
                <Send className="w-3.5 h-3.5" />
                {testingMail ? 'Sendet Test …' : 'Test-E-Mail senden'}
              </button>
            </div>
          </>
        )}
      </section>

      {/* Admin-only: Family Members & Registration Control */}
      {isAdmin && (
        <section
          className="rounded-xl border p-6 space-y-5"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <h2 className="font-display text-2xl font-medium">
                  Familien-Konten &amp; Registrierung
                </h2>
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
                Jedes Familienmitglied hat einen eigenen, strikt getrennten Postkasten mit
                Pflicht-2FA.
              </p>
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={registrationOpen}
                onChange={(e) => setRegistrationOpen(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              Neue Familienmitglieder dürfen sich registrieren
            </label>
          </div>

          {settings?.familyMembers && settings.familyMembers.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr
                    className="border-b"
                    style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
                  >
                    <th className="py-2 pr-4 font-medium">Name</th>
                    <th className="py-2 pr-4 font-medium">Benutzername</th>
                    <th className="py-2 pr-4 font-medium">Rolle</th>
                    <th className="py-2 pr-4 font-medium">2FA</th>
                    <th className="py-2 pr-4 font-medium">Zuletzt eingeloggt</th>
                    <th className="py-2 pr-4 font-medium">Erstellt</th>
                    <th className="py-2 font-medium text-right">Aktionen</th>
                  </tr>
                </thead>
                <tbody>
                  {settings.familyMembers.map((member) => {
                    const isSelf = member.id === settings.user.id;
                    const adminCount = settings.familyMembers!.filter((m) => m.role === 'admin').length;
                    const isLastAdmin = member.role === 'admin' && adminCount <= 1;
                    const busy = adminBusyUserId === member.id;
                    return (
                      <tr
                        key={member.id}
                        className="border-b last:border-b-0"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <td className="py-2.5 pr-4 font-medium">{member.displayName}</td>
                        <td className="py-2.5 pr-4" style={{ color: 'var(--ink-muted)' }}>
                          @{member.username}
                          {member.email ? <div className="text-[11px]">{member.email}</div> : null}
                        </td>
                        <td className="py-2.5 pr-4">
                          {member.role === 'admin' ? 'Familien-Admin' : 'Familienmitglied'}
                        </td>
                        <td className="py-2.5 pr-4">
                          {member.totpEnabled ? 'Aktiv (Pflicht)' : 'Ausstehend'}
                        </td>
                        <td className="py-2.5 pr-4 tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                          {member.lastLoginAt
                            ? new Date(member.lastLoginAt).toLocaleString('de-DE')
                            : 'Noch nie'}
                        </td>
                        <td className="py-2.5 pr-4 tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                          {new Date(member.createdAt).toLocaleDateString('de-DE')}
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy || isLastAdmin}
                              title={
                                isLastAdmin
                                  ? 'Letzter Admin kann nicht herabgestuft werden'
                                  : member.role === 'admin'
                                    ? 'Zum Mitglied herabstufen'
                                    : 'Zum Familien-Admin ernennen'
                              }
                              onClick={async () => {
                                const nextRole = member.role === 'admin' ? 'member' : 'admin';
                                setAdminBusyUserId(member.id);
                                try {
                                  const res = await api.adminUpdateUserRole(member.id, nextRole);
                                  onSettingsUpdated(res.settings);
                                  onShowToast(
                                    `@${member.username} ist jetzt ${
                                      nextRole === 'admin' ? 'Familien-Admin' : 'Familienmitglied'
                                    }.`
                                  );
                                } catch (err) {
                                  onShowToast(
                                    err instanceof Error ? err.message : 'Rolle konnte nicht geändert werden.'
                                  );
                                } finally {
                                  setAdminBusyUserId(null);
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium disabled:opacity-40"
                              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
                            >
                              <UserCog className="w-3 h-3" />
                              {member.role === 'admin' ? 'Mitglied' : 'Admin'}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              title="Temporäres Passwort setzen & per E-Mail senden"
                              onClick={async () => {
                                if (
                                  !window.confirm(
                                    `Passwort für @${member.username} wirklich zurücksetzen? Alle aktiven Sitzungen dieses Kontos werden beendet.`
                                  )
                                ) {
                                  return;
                                }
                                setAdminBusyUserId(member.id);
                                try {
                                  const res = await api.adminResetUserPassword(member.id);
                                  onSettingsUpdated(res.settings);
                                  setResetResult({
                                    username: member.username,
                                    tempPassword: res.tempPassword,
                                    emailed: res.emailed,
                                    emailTarget: res.emailTarget,
                                    emailError: res.emailError,
                                  });
                                  onShowToast(
                                    res.emailed
                                      ? `Neues Passwort an ${res.emailTarget} gesendet.`
                                      : 'Neues temporäres Passwort wurde erstellt.'
                                  );
                                } catch (err) {
                                  onShowToast(
                                    err instanceof Error
                                      ? err.message
                                      : 'Passwort konnte nicht zurückgesetzt werden.'
                                  );
                                } finally {
                                  setAdminBusyUserId(null);
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium disabled:opacity-40"
                              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
                            >
                              <KeyRound className="w-3 h-3" />
                              Passwort
                            </button>
                            <button
                              type="button"
                              disabled={busy || isSelf}
                              title={isSelf ? 'Eigenes Admin-Konto nicht löschbar' : 'Konto endgültig löschen'}
                              onClick={async () => {
                                if (
                                  !window.confirm(
                                    `Konto @${member.username} wirklich dauerhaft löschen? Alle Briefe, Fotos und Antworten dieses Kontos werden entfernt.`
                                  )
                                ) {
                                  return;
                                }
                                setAdminBusyUserId(member.id);
                                try {
                                  const res = await api.adminDeleteUser(member.id);
                                  onSettingsUpdated(res.settings);
                                  onShowToast(`Konto @${member.username} wurde gelöscht.`);
                                } catch (err) {
                                  onShowToast(
                                    err instanceof Error ? err.message : 'Benutzer konnte nicht gelöscht werden.'
                                  );
                                } finally {
                                  setAdminBusyUserId(null);
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium disabled:opacity-40"
                              style={{
                                borderColor: 'rgba(156, 31, 59, 0.35)',
                                color: '#9c1f3b',
                                backgroundColor: 'var(--surface)',
                              }}
                            >
                              <Trash2 className="w-3 h-3" />
                              Löschen
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {resetResult && (
            <div
              className="rounded-lg border p-4 text-xs space-y-2"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--accent)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <strong>Neues temporäres Passwort für @{resetResult.username}</strong>
                <button
                  type="button"
                  onClick={() => setResetResult(null)}
                  className="text-[11px] underline"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Schließen
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <code
                  className="px-3 py-1.5 rounded border font-mono text-sm font-semibold"
                  style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
                >
                  {resetResult.tempPassword}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(resetResult.tempPassword);
                    onShowToast('Temporäres Passwort kopiert.');
                  }}
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[11px] font-medium"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
                >
                  <Copy className="w-3 h-3" />
                  Kopieren
                </button>
              </div>
              <p style={{ color: 'var(--ink-muted)' }}>
                {resetResult.emailed
                  ? `Automatische E-Mail erfolgreich an ${resetResult.emailTarget} gesendet.`
                  : resetResult.emailTarget
                    ? `E-Mail-Versand fehlgeschlagen (${resetResult.emailError || 'SMTP prüfen'}) – bitte gib das Passwort manuell weiter.`
                    : 'Für dieses Konto ist keine E-Mail-Adresse hinterlegt – bitte gib das Passwort manuell weiter.'}
              </p>
            </div>
          )}

          {settings?.auditLogs && settings.auditLogs.length > 0 && (
            <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <h3 className="text-sm font-semibold">Login- &amp; Admin-Protokoll</h3>
              </div>
              <div className="overflow-x-auto max-h-64 overflow-y-auto">
                <table className="w-full text-left text-[11px] border-collapse">
                  <thead>
                    <tr
                      className="border-b"
                      style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
                    >
                      <th className="py-1.5 pr-3 font-medium">Zeitpunkt</th>
                      <th className="py-1.5 pr-3 font-medium">Aktion</th>
                      <th className="py-1.5 pr-3 font-medium">Akteur</th>
                      <th className="py-1.5 pr-3 font-medium">Ziel</th>
                      <th className="py-1.5 pr-3 font-medium">Details</th>
                      <th className="py-1.5 font-medium">IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {settings.auditLogs.map((log) => (
                      <tr
                        key={log.id}
                        className="border-b last:border-b-0"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <td className="py-1.5 pr-3 whitespace-nowrap tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                          {new Date(log.createdAt).toLocaleString('de-DE')}
                        </td>
                        <td className="py-1.5 pr-3 font-medium whitespace-nowrap">
                          {log.action === 'login'
                            ? 'Login'
                            : log.action === 'password_reset'
                              ? 'Passwort-Reset'
                              : log.action === 'role_changed'
                                ? 'Rolle geändert'
                                : log.action === 'user_deleted'
                                  ? 'Konto gelöscht'
                                  : log.action}
                        </td>
                        <td className="py-1.5 pr-3">
                          {log.actorUsername ? `@${log.actorUsername}` : '—'}
                        </td>
                        <td className="py-1.5 pr-3">
                          {log.targetUsername ? `@${log.targetUsername}` : '—'}
                        </td>
                        <td className="py-1.5 pr-3" style={{ color: 'var(--ink-muted)' }}>
                          {log.details}
                        </td>
                        <td className="py-1.5 tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                          {log.ip || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* MariaDB Auto-Failover & Scheduled SQLite Backups */}
      <section
        className="rounded-xl border p-6 space-y-5"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <h2 className="font-display text-2xl font-medium">
                MariaDB, Auto-Failover &amp; SQLite-Backup-Zeitplan
              </h2>
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
              Ist MariaDB nicht erreichbar, schaltet Liebespost im laufenden Betrieb automatisch
              auf SQLite um und verbindet sich nach der Wiederherstellung selbstständig neu.
            </p>
          </div>
        </div>

        <div
          className="rounded-lg border p-4 text-xs space-y-1.5"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--ink-muted)',
          }}
        >
          <p>
            Aktive Datenbank:{' '}
            <strong style={{ color: 'var(--ink)' }}>
              {settings?.database.active === 'mariadb'
                ? `MariaDB (${settings.database.mariadbHost}/${settings.database.mariadbDatabase})`
                : settings?.database.mariadbConfigured
                  ? 'SQLite lokal – Automatisches Failover aktiv (MariaDB wird alle 60 Sek. geprüft)'
                  : 'SQLite lokal (/app/data/liebespost.db)'}
            </strong>
          </p>
          <p>
            SQLite-Spiegelung:{' '}
            <strong style={{ color: 'var(--ink)' }}>
              {settings?.database.active === 'mariadb'
                ? 'Live-Spiegelung bei jedem Schreibvorgang aktiv'
                : 'Läuft direkt als lokaler Ausfallschutz'}
            </strong>
          </p>
          {settings?.database.failoverCount ? (
            <p>
              Automatische Umschaltungen seit Start:{' '}
              <strong style={{ color: 'var(--ink)' }}>{settings.database.failoverCount}</strong>
              {settings.database.lastFailoverAt && (
                <> (zuletzt {new Date(settings.database.lastFailoverAt).toLocaleString('de-DE')})</>
              )}
            </p>
          ) : null}
          <p>
            Automatischer Rück-Sync (SQLite → MariaDB):{' '}
            <strong style={{ color: 'var(--ink)' }}>
              {settings?.database.failoverPendingSync
                ? 'Änderungen vorgemerkt – werden bei MariaDB-Rückkehr automatisch übertragen'
                : settings?.database.lastResyncAt
                  ? `Zuletzt synchronisiert am ${new Date(settings.database.lastResyncAt).toLocaleString('de-DE')} (${settings.database.lastResyncCount ?? 0} Datensätze)`
                  : 'Aktiv & synchron'}
            </strong>
          </p>
          {settings?.database.lastError && (
            <p className="text-red-600 dark:text-red-400">
              MariaDB-Hinweis: {settings.database.lastError}
            </p>
          )}
        </div>

        {isAdmin && (
          <>
            {/* Schedule Controls */}
            <div
              className="pt-4 border-t space-y-4"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <h3 className="text-sm font-semibold">Zeitplan für SQLite-Backup-Sicherungen</h3>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={backupEnabled}
                    onChange={(e) => setBackupEnabled(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Automatische Sicherung aktiv
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Intervall
                  </label>
                  <select
                    value={backupMode}
                    disabled={!backupEnabled}
                    onChange={(e) => setBackupMode(e.target.value as BackupScheduleMode)}
                    className="w-full px-3.5 py-2.5 rounded-lg border text-sm disabled:opacity-50"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--card)',
                      color: 'var(--ink)',
                    }}
                  >
                    <option value="daily">Täglich (feste Uhrzeit)</option>
                    <option value="6h">Alle 6 Stunden</option>
                    <option value="12h">Alle 12 Stunden</option>
                    <option value="weekly">Wöchentlich (sonntags)</option>
                  </select>
                </div>

                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Uhrzeit (bei Täglich / Wöchentlich)
                  </label>
                  <input
                    type="time"
                    disabled={!backupEnabled || (backupMode !== 'daily' && backupMode !== 'weekly')}
                    value={backupTime}
                    onChange={(e) => setBackupTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent tabular-nums disabled:opacity-50"
                    style={{ borderColor: 'var(--border)' }}
                  />
                </div>

                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Sicherungen aufbewahren (1–30)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    disabled={!backupEnabled}
                    value={backupKeep}
                    onChange={(e) => setBackupKeep(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent tabular-nums disabled:opacity-50"
                    style={{ borderColor: 'var(--border)' }}
                  />
                </div>
              </div>

              {settings?.database.backupSchedule?.lastRunAt && (
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  Letzte Sicherung:{' '}
                  <strong style={{ color: 'var(--ink)' }}>
                    {new Date(settings.database.backupSchedule.lastRunAt).toLocaleString('de-DE')}
                  </strong>
                  {settings.database.backupSchedule.lastStatus && (
                    <> · {settings.database.backupSchedule.lastStatus}</>
                  )}
                </p>
              )}

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={syncingBackup}
                  onClick={handleBackupSync}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium disabled:opacity-50 cursor-pointer"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--ink)',
                  }}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingBackup ? 'animate-spin' : ''}`} />
                  {syncingBackup ? 'Erstelle Backup …' : 'Jetzt SQLite-Backup erstellen'}
                </button>

                <button
                  type="button"
                  disabled={downloadingBackup === '__live__'}
                  onClick={() => handleDownloadBackup()}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium disabled:opacity-50 cursor-pointer"
                  style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
                >
                  <Download className="w-3.5 h-3.5" />
                  {downloadingBackup === '__live__'
                    ? 'Lädt …'
                    : 'Aktuelles SQLite-Backup (.db) laden'}
                </button>
              </div>
            </div>

            {/* Saved Snapshots List */}
            {settings?.database.snapshots && settings.database.snapshots.length > 0 && (
              <div
                className="pt-4 border-t space-y-2.5"
                style={{ borderColor: 'var(--border)' }}
              >
                <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  Gespeicherte Sicherungspunkte (/app/data/backups)
                </p>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {settings.database.snapshots.map((snap) => (
                    <div
                      key={snap.filename}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border text-xs"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-medium truncate">{snap.filename}</p>
                        <p className="text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                          {new Date(snap.createdAt).toLocaleString('de-DE')} ·{' '}
                          {formatBytes(snap.sizeBytes)}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={downloadingBackup === snap.filename}
                        onClick={() => handleDownloadBackup(snap.filename)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs shrink-0 cursor-pointer"
                        style={{
                          borderColor: 'var(--border-strong)',
                          backgroundColor: 'var(--card)',
                        }}
                      >
                        <Download className="w-3 h-3" />
                        Laden
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* CPU-Friendly Local AI (Gemma 3 4B On-Demand) Status */}
      {settings?.localLlm && (
        <section
          className="rounded-xl border p-6 space-y-4"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <h2 className="font-display text-2xl font-medium">
                  KI-Engine &amp; NAS-CPU-Schutz
                </h2>
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
                Das lokale Gemma-Modell startet nur bei Bedarf mit niedriger Priorität (nice,
                max. {settings.localLlm.threads} Threads, ohne Idle-Spinning) und legt sich nach{' '}
                {Math.round(settings.localLlm.idleTimeoutSec / 60)} Minuten automatisch wieder
                schlafen (0 % CPU &amp; RAM im Leerlauf).
              </p>
            </div>
            {isAdmin && settings.localLlm.state !== 'sleeping' && settings.localLlm.state !== 'unavailable' && (
              <button
                type="button"
                disabled={sleepingLlm}
                onClick={handleSleepLocalLlm}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium disabled:opacity-50 cursor-pointer"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--ink)',
                }}
              >
                <Moon className="w-3.5 h-3.5" />
                {sleepingLlm ? 'Beende …' : 'KI jetzt schlafen legen'}
              </button>
            )}
          </div>

          <div
            className="rounded-lg border p-4 text-xs space-y-1.5"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink-muted)',
            }}
          >
            <p>
              Lokales Modell:{' '}
              <strong style={{ color: 'var(--ink)' }}>
                {settings.localLlm.state === 'sleeping'
                  ? 'Schlafmodus (0 % CPU/RAM – startet automatisch bei Anfrage)'
                  : settings.localLlm.state === 'starting'
                    ? 'Wird gerade geladen …'
                    : settings.localLlm.state === 'running'
                      ? `Aktiv (${settings.localLlm.threads} Threads, Auto-Sleep nach ${Math.round(settings.localLlm.idleTimeoutSec / 60)} Min.)`
                      : 'Nicht installiert (nutzt Cloud-KI oder lokale Vorlagen)'}
              </strong>
            </p>
            <p>
              Cloud-Entlastung (Gemini API):{' '}
              <strong style={{ color: 'var(--ink)' }}>
                {settings.localLlm.geminiConfigured
                  ? 'Aktiv (entlastet deine NAS-CPU auf 0 %)'
                  : 'Nicht konfiguriert – nutzt lokales Modell im Sparmodus'}
              </strong>
            </p>
            {settings.localLlm.lastUsedAt && (
              <p>
                Zuletzt genutzt:{' '}
                <strong style={{ color: 'var(--ink)' }}>
                  {new Date(settings.localLlm.lastUsedAt).toLocaleString('de-DE')}
                </strong>
              </p>
            )}
          </div>
        </section>
      )}

      {/* Password Change */}
      <section
        className="rounded-xl border p-6 space-y-4"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <h2 className="font-display text-2xl font-medium">Dein Passwort ändern</h2>
        </div>
        <div className="max-w-md">
          <label
            className="block text-xs font-medium mb-1.5"
            style={{ color: 'var(--ink-muted)' }}
          >
            Neues Passwort (optional)
          </label>
          <input
            type="password"
            minLength={6}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Mindestens 6 Zeichen"
            className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
            style={{ borderColor: 'var(--border)' }}
          />
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-lg text-sm font-medium transition-opacity disabled:opacity-50 cursor-pointer"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-contrast)',
          }}
        >
          {saving ? 'Wird gespeichert …' : 'Einstellungen speichern'}
        </button>
      </div>
    </form>
  );
}
