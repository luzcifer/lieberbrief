import { Lock } from 'lucide-react';
import { useState } from 'react';
import { HERO_STATIONERY_IMAGE, THEMES } from '../data/catalog.ts';
import { api, setAuthToken } from '../lib/api.ts';
import type { AuthStatusResponse, ThemeId } from '../types.ts';

interface AuthGateProps {
  authStatus: AuthStatusResponse;
  activeTheme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  onAuthenticated: () => void;
}

export function AuthGate({
  authStatus,
  activeTheme,
  onThemeChange,
  onAuthenticated,
}: AuthGateProps) {
  const isSetup = !authStatus.configured;
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isSetup && password !== confirmPassword) {
      setErrorMsg('Die beiden Passwörter stimmen nicht überein.');
      return;
    }

    setLoading(true);
    try {
      if (isSetup) {
        const res = await api.setupMailbox({
          password,
          defaultSenderName: senderName.trim() || undefined,
          defaultSenderEmail: senderEmail.trim() || undefined,
        });
        setAuthToken(res.token);
      } else {
        const res = await api.login(password);
        setAuthToken(res.token);
      }
      onAuthenticated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Anmeldung fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen grid grid-cols-1 lg:grid-cols-12"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      {/* Left editorial imagery */}
      <div className="hidden lg:block lg:col-span-7 relative overflow-hidden">
        <img
          src={HERO_STATIONERY_IMAGE}
          alt="Liebesbriefe mit Wachssiegel und Samtband"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/15" />
        <div className="relative z-10 h-full flex flex-col justify-between p-12 text-[#FAF5EE]">
          <p className="font-display text-3xl tracking-wide">Liebespost</p>
          <div className="max-w-lg space-y-3">
            <h1 className="font-display text-5xl font-medium leading-[1.1]">
              Euer privates Atelier für Liebesbriefe &amp; Erinnerungen.
            </h1>
            <p className="text-sm leading-relaxed opacity-85">
              Mit Wachssiegeln, Briefmarken-Vorschau, personalisierten KI-Gedichten,
              Liebesfoto-Studio und automatischer E-Mail-Zustellung im eigenen Docker-Container.
            </p>
          </div>
        </div>
      </div>

      {/* Right auth form */}
      <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-12">
        <div className="flex items-center justify-between gap-4">
          <span className="font-display text-2xl font-medium lg:hidden">Liebespost</span>
          <div className="flex items-center gap-1.5 ml-auto">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onThemeChange(t.id)}
                title={t.name}
                className="px-2.5 py-1 rounded-md border text-xs cursor-pointer whitespace-nowrap"
                style={{
                  borderColor: activeTheme === t.id ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: activeTheme === t.id ? 'var(--surface)' : 'transparent',
                }}
              >
                {t.id === 'atelier' ? 'Atelier' : t.id === 'nacht' ? 'Nacht' : 'Editorial'}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full max-w-sm mx-auto my-auto py-10 space-y-6">
          <div className="space-y-2">
            <div
              className="w-10 h-10 rounded-full border flex items-center justify-center mb-3"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--surface)' }}
            >
              <Lock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            </div>
            <h2 className="font-display text-4xl font-medium">
              {isSetup ? 'Postkasten einrichten' : 'Postkasten öffnen'}
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              {isSetup
                ? 'Lege beim ersten Start dein privates Passwort fest, um eure Briefe und Liebesfotos zu schützen.'
                : 'Gib dein privates Postkasten-Passwort ein, um Briefe zu schreiben und Öffnungen zu verfolgen.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                {isSetup ? 'Postkasten-Passwort festlegen' : 'Passwort'}
              </label>
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mindestens 4 Zeichen"
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--border)' }}
              />
            </div>

            {isSetup && (
              <>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                    Passwort bestätigen
                  </label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Passwort wiederholen"
                    className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                    style={{ borderColor: 'var(--border)' }}
                  />
                </div>
                <div
                  className="pt-2 border-t space-y-3"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--ink-muted)' }}>
                      Dein Name (optional, für Briefe)
                    </label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="z. B. Christian"
                      className="w-full px-3.5 py-2 rounded-lg border text-sm bg-transparent"
                      style={{ borderColor: 'var(--border)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--ink-muted)' }}>
                      Deine E-Mail (optional, für Öffnungs-Hinweise)
                    </label>
                    <input
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="du@beispiel.de"
                      className="w-full px-3.5 py-2 rounded-lg border text-sm bg-transparent"
                      style={{ borderColor: 'var(--border)' }}
                    />
                  </div>
                </div>
              </>
            )}

            {errorMsg && (
              <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-5 rounded-lg text-sm font-medium transition-opacity disabled:opacity-50 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
              }}
            >
              {loading
                ? 'Bitte warten …'
                : isSetup
                  ? 'Passwort speichern & starten'
                  : 'Postkasten entsperren'}
            </button>
          </form>
        </div>

        <p className="text-xs text-center lg:text-left" style={{ color: 'var(--ink-muted)' }}>
          Alle Daten bleiben lokal in deinem eigenen Docker-Container.
        </p>
      </div>
    </div>
  );
}
