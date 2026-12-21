import {
  Check,
  Database,
  Lock,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { THEMES } from '../data/catalog.ts';
import { api } from '../lib/api.ts';
import type { AppSettingsResponse, ThemeId } from '../types.ts';

interface SettingsViewProps {
  settings: AppSettingsResponse | null;
  activeTheme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  onSettingsUpdated: (settings: AppSettingsResponse) => void;
  onShowToast: (message: string) => void;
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

  const [newPassword, setNewPassword] = useState('');
  const [testEmailTo, setTestEmailTo] = useState(settings?.defaultSenderEmail || '');

  const [saving, setSaving] = useState(false);
  const [testingMail, setTestingMail] = useState(false);
  const [syncingBackup, setSyncingBackup] = useState(false);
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
        res.synced
          ? `MariaDB erfolgreich in SQLite gesichert (${res.counts.users} Konten, ${res.counts.letters} Briefe, ${res.counts.photos} Fotos).`
          : 'Aktuell läuft SQLite direkt als Primärdatenbank.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Backup-Synchronisierung fehlgeschlagen.'
      );
    } finally {
      setSyncingBackup(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-4xl font-medium">Einstellungen &amp; Familie</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
          Verwalte dein persönliches Konto, die visuelle Stimmung sowie als Familien-Admin den
          E-Mail-Versand und das Datenbank-Backup.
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
              Deine E-Mail (für Öffnungs-Hinweise)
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
                    <th className="py-2 font-medium">Erstellt</th>
                  </tr>
                </thead>
                <tbody>
                  {settings.familyMembers.map((member) => (
                    <tr
                      key={member.id}
                      className="border-b last:border-b-0"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <td className="py-2.5 pr-4 font-medium">{member.displayName}</td>
                      <td className="py-2.5 pr-4" style={{ color: 'var(--ink-muted)' }}>
                        @{member.username}
                      </td>
                      <td className="py-2.5 pr-4">
                        {member.role === 'admin' ? 'Familien-Admin' : 'Familienmitglied'}
                      </td>
                      <td className="py-2.5 pr-4">
                        {member.totpEnabled ? 'Aktiv (Pflicht)' : 'Ausstehend'}
                      </td>
                      <td className="py-2.5 tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                        {new Date(member.createdAt).toLocaleDateString('de-DE')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Password & Database Backup Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section
          className="rounded-xl border p-6 space-y-4"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-2xl font-medium">Dein Passwort ändern</h2>
          </div>
          <div>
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

        <section
          className="rounded-xl border p-6 space-y-3"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-2xl font-medium">MariaDB &amp; SQLite-Backup</h2>
          </div>

          <div className="text-xs space-y-1.5" style={{ color: 'var(--ink-muted)' }}>
            <p>
              Aktive Datenbank:{' '}
              <strong style={{ color: 'var(--ink)' }}>
                {settings?.database.active === 'mariadb'
                  ? `MariaDB (${settings.database.mariadbHost}/${settings.database.mariadbDatabase})`
                  : 'SQLite lokal (/app/data/liebespost.db)'}
              </strong>
            </p>
            <p>
              SQLite-Backup:{' '}
              <strong style={{ color: 'var(--ink)' }}>
                {settings?.database.active === 'mariadb'
                  ? 'Live-Spiegelung bei jedem Schreibvorgang aktiv'
                  : 'Läuft direkt als lokaler Ausfallschutz'}
              </strong>
            </p>
            {settings?.database.lastError && (
              <p className="text-red-600 dark:text-red-400">
                MariaDB-Hinweis: {settings.database.lastError}
              </p>
            )}
          </div>

          {isAdmin && settings?.database.active === 'mariadb' && (
            <button
              type="button"
              disabled={syncingBackup}
              onClick={handleBackupSync}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium disabled:opacity-50 cursor-pointer"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingBackup ? 'animate-spin' : ''}`} />
              {syncingBackup ? 'Synchronisiert …' : 'Jetzt vollständig in SQLite sichern'}
            </button>
          )}
        </section>
      </div>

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
