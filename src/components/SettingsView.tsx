import { Check, Lock, Mail, Send, Server } from 'lucide-react';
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
  const [senderName, setSenderName] = useState(settings?.defaultSenderName || '');
  const [senderEmail, setSenderEmail] = useState(settings?.defaultSenderEmail || '');
  const [postmarkCity, setPostmarkCity] = useState(settings?.defaultPostmarkCity || 'Wien');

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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!settings) return;
    setSenderName(settings.defaultSenderName);
    setSenderEmail(settings.defaultSenderEmail);
    setPostmarkCity(settings.defaultPostmarkCity);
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
  const passwordLockedByEnv = settings?.passwordSource === 'env';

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
        smtp: smtpLockedByEnv
          ? undefined
          : {
              host: smtpHost,
              port: Number(smtpPort) || 587,
              secure: smtpSecure,
              user: smtpUser,
              from: smtpFrom,
              pass: smtpPass || undefined,
            },
        newPassword: !passwordLockedByEnv && newPassword.trim() ? newPassword.trim() : undefined,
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

  return (
    <form onSubmit={handleSave} className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-4xl font-medium">Einstellungen &amp; Self-Hosting</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
          Wähle deine visuelle Stimmung, hinterlege deinen SMTP-Mailserver für automatische
          Zustellungen und verwalte den Zugang zum Postkasten.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-lg border border-red-500/40 bg-red-500/10 text-sm text-red-700 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {/* 3 Themes Picker */}
      <section
        className="rounded-xl border p-6 space-y-4"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div>
          <h2 className="font-display text-2xl font-medium">Visuelle Stimmung (3 Designs)</h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
            Wechsle jederzeit zwischen allen drei kuratierten Stilen für dein Atelier.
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
        <h2 className="font-display text-2xl font-medium">Standard-Absender &amp; Poststempel</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              Dein Name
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
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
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
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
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

      {/* SMTP Configuration */}
      <section
        className="rounded-xl border p-6 space-y-5"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <h2 className="font-display text-2xl font-medium">
                E-Mail-Versand im Hintergrund (SMTP)
              </h2>
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
              {smtpLockedByEnv
                ? 'Aktiv über Docker-Umgebungsvariablen (SMTP_HOST) konfiguriert.'
                : settings?.smtp.configured
                  ? 'Über die Server-Einstellungen konfiguriert – bereit für Sofort- und Terminversand.'
                  : 'Noch nicht konfiguriert – trage deinen SMTP-Server hier oder in der docker-compose.yml ein.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              SMTP-Host
            </label>
            <input
              type="text"
              disabled={smtpLockedByEnv}
              value={smtpHost}
              onChange={(e) => setSmtpHost(e.target.value)}
              placeholder="z. B. smtp.gmail.com oder mail.deinedomain.de"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent disabled:opacity-60"
              style={{ borderColor: 'var(--border)' }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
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
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              SMTP-Benutzername
            </label>
            <input
              type="text"
              disabled={smtpLockedByEnv}
              value={smtpUser}
              onChange={(e) => setSmtpUser(e.target.value)}
              placeholder="dein.name@beispiel.de"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent disabled:opacity-60"
              style={{ borderColor: 'var(--border)' }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              SMTP-Passwort / App-Passwort
            </label>
            <input
              type="password"
              disabled={smtpLockedByEnv}
              value={smtpPass}
              onChange={(e) => setSmtpPass(e.target.value)}
              placeholder={
                settings?.smtp.hasPassword
                  ? 'Hinterlegt – leer lassen zum Beibehalten'
                  : 'SMTP-Passwort eingeben'
              }
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent disabled:opacity-60"
              style={{ borderColor: 'var(--border)' }}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
              Absender-Anzeige (From)
            </label>
            <input
              type="text"
              disabled={smtpLockedByEnv}
              value={smtpFrom}
              onChange={(e) => setSmtpFrom(e.target.value)}
              placeholder="Liebespost <briefe@deinedomain.de>"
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
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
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
      </section>

      {/* Password & Docker Reference */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section
          className="rounded-xl border p-6 space-y-4"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-2xl font-medium">Postkasten-Passwort</h2>
          </div>
          {passwordLockedByEnv ? (
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              Das Passwort wird aktuell über die Umgebungsvariable <code>MAILBOX_PASSWORD</code> im
              Docker-Container verwaltet.
            </p>
          ) : (
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                Neues Passwort setzen (optional)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mindestens 4 Zeichen"
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--border)' }}
              />
            </div>
          )}
        </section>

        <section
          className="rounded-xl border p-6 space-y-3"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-2xl font-medium">Docker Self-Hosting</h2>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            Enthält fertige <code>Dockerfile</code> &amp; <code>docker-compose.yml</code> mit
            persistentem Volume unter <code>/app/data</code> für Briefe, SQLite-Datenbank und
            Liebesfotos. Start auf deinem Server:
          </p>
          <pre
            className="text-xs p-3 rounded-lg border overflow-x-auto"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <code>docker compose up -d --build</code>
          </pre>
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
