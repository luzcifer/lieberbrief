import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  KeyRound,
  Mail,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { HERO_STATIONERY_IMAGE, THEMES } from '../data/catalog.ts';
import { api, setAuthToken } from '../lib/api.ts';
import type {
  AuthStatusResponse,
  RecoveryCodesBundle,
  ThemeId,
  TwoFactorSetupPayload,
  UserProfile,
} from '../types.ts';

interface AuthGateProps {
  authStatus: AuthStatusResponse;
  activeTheme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  onAuthenticated: (user: UserProfile) => void;
}

type AuthStep = 'credentials' | 'setup2fa' | 'recoveryCodes' | 'verify2fa';

function BuyMeACoffeeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5.5 8.5h11.2l-1.1 10.1a2 2 0 0 1-2 1.8H8.6a2 2 0 0 1-2-1.8L5.5 8.5Z"
        fill="#FFFFFF"
        stroke="#1A1A1A"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M16.4 10.4h1.7a2.1 2.1 0 0 1 0 4.2h-2.1"
        stroke="#1A1A1A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M4.6 8.5h13"
        stroke="#1A1A1A"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M9.1 5.6c0-.9.8-1.4.8-2.2M12.2 5.6c0-.9.8-1.4.8-2.2"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M11.1 16.2c-1.1-.8-1.7-1.4-1.7-2.2 0-.6.5-1.1 1.1-1.1.4 0 .7.2.9.5.2-.3.5-.5.9-.5.6 0 1.1.5 1.1 1.1 0 .8-.6 1.4-1.7 2.2l-.3.2-.3-.2Z"
        fill="#E03131"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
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

export function AuthGate({
  authStatus,
  activeTheme,
  onThemeChange,
  onAuthenticated,
}: AuthGateProps) {
  const canRegister = !authStatus.hasUsers || authStatus.registrationOpen;
  const [mode, setMode] = useState<'login' | 'register'>(
    authStatus.hasUsers ? 'login' : 'register'
  );
  const [step, setStep] = useState<AuthStep>('credentials');

  // Credentials form
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 2FA setup / verify state
  const [setupPayload, setSetupPayload] = useState<TwoFactorSetupPayload | null>(null);
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [challengeDisplayName, setChallengeDisplayName] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [useRecoveryMode, setUseRecoveryMode] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  // Recovery codes after fresh 2FA activation
  const [pendingSession, setPendingSession] = useState<{
    token: string;
    user: UserProfile;
    bundle: RecoveryCodesBundle;
  } | null>(null);
  const [copiedRecovery, setCopiedRecovery] = useState(false);
  const [downloadedRecovery, setDownloadedRecovery] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resetToCredentials = () => {
    setStep('credentials');
    setSetupPayload(null);
    setChallengeToken(null);
    setPendingSession(null);
    setTotpCode('');
    setUseRecoveryMode(false);
    setErrorMsg(null);
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mode === 'register') {
      if (password !== confirmPassword) {
        setErrorMsg('Die beiden Passwörter stimmen nicht überein.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Bitte wähle ein Passwort mit mindestens 6 Zeichen.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await api.register({
          username: username.trim(),
          displayName: displayName.trim() || username.trim(),
          email: email.trim() || undefined,
          password,
        });
        setSetupPayload(res.setup);
        setTotpCode('');
        setStep('setup2fa');
      } else {
        const res = await api.login({
          username: username.trim(),
          password,
        });
        if (res.requires2faSetup && res.setup) {
          setSetupPayload(res.setup);
          setTotpCode('');
          setStep('setup2fa');
        } else if (res.requires2fa && res.challengeToken) {
          setChallengeToken(res.challengeToken);
          setChallengeDisplayName(res.displayName || res.username || username.trim());
          setTotpCode('');
          setUseRecoveryMode(false);
          setStep('verify2fa');
        } else {
          setErrorMsg('Unerwartete Antwort vom Server. Bitte erneut versuchen.');
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Anmeldung fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm2faSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupPayload) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await api.confirm2faSetup({
        setupToken: setupPayload.setupToken,
        code: totpCode.trim(),
      });
      if (res.recoveryCodes && res.recoveryCodes.codes.length > 0) {
        setPendingSession({
          token: res.token,
          user: res.user,
          bundle: res.recoveryCodes,
        });
        setStep('recoveryCodes');
      } else {
        setAuthToken(res.token);
        onAuthenticated(res.user);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '2FA-Code ungültig.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinishRecoveryStep = () => {
    if (!pendingSession) return;
    setAuthToken(pendingSession.token);
    onAuthenticated(pendingSession.user);
  };

  const handleVerify2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeToken) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await api.verify2fa({
        challengeToken,
        code: totpCode.trim(),
      });
      setAuthToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : useRecoveryMode
            ? 'Wiederherstellungscode ungültig oder bereits verwendet.'
            : '2FA-Code ungültig.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyManualKey = () => {
    if (!setupPayload) return;
    void navigator.clipboard.writeText(setupPayload.manualKey.replace(/\s+/g, ''));
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2200);
  };

  const handleCopyRecoveryCodes = () => {
    if (!pendingSession) return;
    void navigator.clipboard.writeText(pendingSession.bundle.codes.join('\n'));
    setCopiedRecovery(true);
    setTimeout(() => setCopiedRecovery(false), 2200);
  };

  const handleDownloadRecoveryCodes = () => {
    if (!pendingSession) return;
    downloadRecoveryCodesTxt(pendingSession.user.username, pendingSession.bundle.codes);
    setDownloadedRecovery(true);
  };

  const dbSummary =
    authStatus.database.active === 'mariadb'
      ? 'MariaDB + SQLite-Backup'
      : authStatus.database.mariadbConfigured
        ? 'SQLite-Notbetrieb (Auto-Failover aktiv)'
        : 'SQLite';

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
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />
        <div className="relative z-10 h-full flex flex-col justify-between p-12 text-[#FAF5EE]">
          <p className="font-display text-3xl tracking-wide">Liebespost</p>
          <div className="max-w-lg space-y-3">
            <h1 className="font-display text-5xl font-medium leading-[1.1]">
              Euer privates Familien-Atelier für Liebesbriefe &amp; Erinnerungen.
            </h1>
            <p className="text-sm leading-relaxed opacity-85">
              Jedes Familienmitglied erhält einen eigenen geschützten Postkasten mit
              verpflichtender Zwei-Faktor-Authentifizierung, Wachssiegeln, Briefmarken,
              KI-Gedichten und Terminversand.
            </p>
          </div>
        </div>
      </div>

      {/* Right auth panel */}
      <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-10 overflow-y-auto">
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

        <div className="w-full max-w-sm mx-auto my-auto py-8 space-y-6">
          {/* STEP 1: LOGIN / REGISTER */}
          {step === 'credentials' && (
            <>
              <div className="space-y-2">
                <div
                  className="w-10 h-10 rounded-full border flex items-center justify-center mb-3"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--surface)',
                  }}
                >
                  {mode === 'register' ? (
                    <UserPlus className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  ) : (
                    <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  )}
                </div>

                {authStatus.hasUsers && canRegister && (
                  <div
                    className="grid grid-cols-2 gap-1 p-1 rounded-lg mb-3"
                    style={{ backgroundColor: 'var(--surface)' }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setErrorMsg(null);
                      }}
                      className="py-1.5 text-xs font-medium rounded-md cursor-pointer"
                      style={
                        mode === 'login'
                          ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                          : { color: 'var(--ink-muted)' }
                      }
                    >
                      Anmelden
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('register');
                        setErrorMsg(null);
                      }}
                      className="py-1.5 text-xs font-medium rounded-md cursor-pointer"
                      style={
                        mode === 'register'
                          ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                          : { color: 'var(--ink-muted)' }
                      }
                    >
                      Konto erstellen
                    </button>
                  </div>
                )}

                <h2 className="font-display text-4xl font-medium leading-tight">
                  {!authStatus.hasUsers
                    ? 'Familien-Admin einrichten'
                    : mode === 'register'
                      ? 'Familienkonto erstellen'
                      : 'Postkasten öffnen'}
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {!authStatus.hasUsers
                    ? 'Das erste Konto wird automatisch Familien-Admin (verwaltet SMTP, Registrierungen und das Datenbank-Backup). Danach richtest du deine Pflicht-2FA per Authenticator-App ein.'
                    : mode === 'register'
                      ? 'Erstelle dein eigenes privates Konto mit getrenntem Postkasten. Im nächsten Schritt aktivierst du verpflichtend die 2FA per Authenticator-App.'
                      : 'Melde dich mit Benutzername, Passwort und deinem 6-stelligen 2FA-Code aus der Authenticator-App an.'}
                </p>
              </div>

              <form onSubmit={handleCredentialsSubmit} className="space-y-3.5">
                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Benutzername
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="z. B. christian oder anna"
                    className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                    style={{ borderColor: 'var(--border)' }}
                  />
                </div>

                {mode === 'register' && (
                  <>
                    <div>
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        Anzeigename (für Briefe)
                      </label>
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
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
                        Deine E-Mail (für 2FA-Notfallcodes &amp; Öffnungs-Hinweise)
                      </label>
                      <input
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="du@beispiel.de"
                        className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                        style={{ borderColor: 'var(--border)' }}
                      />
                    </div>
                  </>
                )}

                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Passwort
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mindestens 6 Zeichen"
                    className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                    style={{ borderColor: 'var(--border)' }}
                  />
                </div>

                {mode === 'register' && (
                  <div>
                    <label
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      Passwort bestätigen
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Passwort wiederholen"
                      className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                      style={{ borderColor: 'var(--border)' }}
                    />
                  </div>
                )}

                {errorMsg && (
                  <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>
                )}

                {/* Primary CTA + Buy Me a Coffee & GitHub buttons side by side */}
                <div className="flex items-stretch gap-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-opacity disabled:opacity-50 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-contrast)',
                    }}
                  >
                    {loading
                      ? 'Bitte warten …'
                      : mode === 'register'
                        ? 'Weiter zur Pflicht-2FA'
                        : 'Weiter zur 2FA-Prüfung'}
                  </button>

                  <a
                    href="https://buymeacoffee.com/christianlehner"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Buy Me a Coffee – Projekt unterstützen"
                    aria-label="Buy Me a Coffee öffnen"
                    className="w-11 shrink-0 rounded-lg border flex items-center justify-center transition-transform hover:scale-[1.03] active:scale-[0.98]"
                    style={{
                      backgroundColor: '#FFDD00',
                      borderColor: '#E5C400',
                      color: '#1A1A1A',
                    }}
                  >
                    <BuyMeACoffeeIcon />
                  </a>

                  <a
                    href="https://github.com/luzcifer/lieberbrief"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="GitHub-Projekt: luzcifer/lieberbrief"
                    aria-label="GitHub-Projekt öffnen"
                    className="w-11 shrink-0 rounded-lg border flex items-center justify-center transition-transform hover:scale-[1.03] active:scale-[0.98]"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--ink)',
                    }}
                  >
                    <GitHubIcon />
                  </a>
                </div>
              </form>

              {/* Private Gmail Sender Notice */}
              <div
                className="rounded-lg border p-3.5 flex items-start gap-2.5 text-xs leading-relaxed"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--ink-muted)',
                }}
              >
                <Mail
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'var(--accent)' }}
                />
                <span>{authStatus.gmailNotice}</span>
              </div>
            </>
          )}

          {/* STEP 2A: MANDATORY 2FA SETUP (QR CODE + CONFIRM) */}
          {step === 'setup2fa' && setupPayload && (
            <form onSubmit={handleConfirm2faSetup} className="space-y-5">
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={resetToCredentials}
                  className="inline-flex items-center gap-1.5 text-xs mb-1 opacity-75 hover:opacity-100 cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Zurück
                </button>
                <h2 className="font-display text-3xl font-medium leading-tight">
                  2FA-Pflicht einrichten
                </h2>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  Scanne den QR-Code mit Google Authenticator, Apple Passwörter, Authy oder
                  1Password und gib anschließend den 6-stelligen Code ein, um dein Konto{' '}
                  <strong>@{setupPayload.username}</strong> freizuschalten.
                </p>
              </div>

              <div
                className="rounded-xl border p-4 flex flex-col items-center gap-3"
                style={{
                  backgroundColor: 'var(--card)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="p-2.5 bg-white rounded-lg border border-black/10">
                  <img
                    src={setupPayload.qrCodeDataUrl}
                    alt="2FA QR-Code für Authenticator-App"
                    className="w-44 h-44 block"
                  />
                </div>
                <div className="w-full space-y-1">
                  <p
                    className="text-[11px] text-center"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Oder Schlüssel manuell eingeben:
                  </p>
                  <div className="flex items-center gap-2">
                    <code
                      className="flex-1 text-center text-xs px-2.5 py-2 rounded-md border font-mono select-all"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      {setupPayload.manualKey}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyManualKey}
                      aria-label="Schlüssel kopieren"
                      className="p-2 rounded-md border cursor-pointer"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      {copiedKey ? (
                        <Check className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  6-stelliger Bestätigungscode aus deiner Authenticator-App
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  maxLength={8}
                  autoFocus
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9\s-]/g, ''))}
                  placeholder="123 456"
                  className="w-full px-4 py-3 rounded-lg border text-center text-xl tracking-[0.35em] font-mono bg-transparent"
                  style={{ borderColor: 'var(--border-strong)' }}
                />
              </div>

              {errorMsg && (
                <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={loading || totpCode.replace(/\D/g, '').length < 6}
                className="w-full py-3 px-5 rounded-lg text-sm font-medium transition-opacity disabled:opacity-50 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                {loading ? 'Wird geprüft …' : '2FA aktivieren & Notfallcodes anzeigen'}
              </button>
            </form>
          )}

          {/* STEP 2A-2: RECOVERY CODES DISPLAY & DOWNLOAD */}
          {step === 'recoveryCodes' && pendingSession && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div
                  className="w-10 h-10 rounded-full border flex items-center justify-center mb-2"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--surface)',
                  }}
                >
                  <KeyRound className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                </div>
                <h2 className="font-display text-3xl font-medium leading-tight">
                  Deine 2FA-Notfallcodes
                </h2>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  Falls dein Smartphone verloren geht oder gewechselt wird, kannst du dich mit
                  jedem dieser 8 Codes einmalig anmelden. Sie werden aus Sicherheitsgründen nur
                  jetzt im Klartext angezeigt.
                </p>
              </div>

              {pendingSession.bundle.emailed ? (
                <div
                  className="rounded-lg border p-3 flex items-start gap-2 text-xs leading-relaxed"
                  style={{
                    borderColor: 'var(--accent)',
                    backgroundColor: 'var(--surface)',
                  }}
                >
                  <Mail className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                  <span>
                    Automatisch per E-Mail an{' '}
                    <strong>{pendingSession.bundle.emailTarget}</strong> gesendet.
                  </span>
                </div>
              ) : (
                <div
                  className="rounded-lg border p-3 text-xs leading-relaxed"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--ink-muted)',
                  }}
                >
                  {pendingSession.bundle.emailError ||
                    'Kein automatischer E-Mail-Versand (hinterlege deine E-Mail & SMTP in den Einstellungen). Bitte lade die Codes jetzt herunter.'}
                </div>
              )}

              <div
                className="grid grid-cols-2 gap-2 p-3.5 rounded-xl border"
                style={{
                  backgroundColor: 'var(--card)',
                  borderColor: 'var(--border)',
                }}
              >
                {pendingSession.bundle.codes.map((code) => (
                  <code
                    key={code}
                    className="text-center text-xs font-mono font-semibold py-2 px-2 rounded-md border select-all"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    {code}
                  </code>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadRecoveryCodes}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border text-xs font-medium cursor-pointer"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--surface)',
                  }}
                >
                  <Download className="w-3.5 h-3.5" />
                  {downloadedRecovery ? 'Heruntergeladen' : 'Als .txt laden'}
                </button>
                <button
                  type="button"
                  onClick={handleCopyRecoveryCodes}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border text-xs font-medium cursor-pointer"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--surface)',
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

              <button
                type="button"
                onClick={handleFinishRecoveryStep}
                className="w-full py-3 px-5 rounded-lg text-sm font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                Codes gesichert – Postkasten öffnen
              </button>
            </div>
          )}

          {/* STEP 2B: MANDATORY 2FA LOGIN VERIFICATION (TOTP OR RECOVERY CODE) */}
          {step === 'verify2fa' && challengeToken && (
            <form onSubmit={handleVerify2fa} className="space-y-5">
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={resetToCredentials}
                  className="inline-flex items-center gap-1.5 text-xs mb-1 opacity-75 hover:opacity-100 cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Anderes Konto wählen
                </button>
                <div
                  className="w-10 h-10 rounded-full border flex items-center justify-center mb-2"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--surface)',
                  }}
                >
                  {useRecoveryMode ? (
                    <KeyRound className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  ) : (
                    <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  )}
                </div>
                <h2 className="font-display text-3xl font-medium leading-tight">
                  Hallo {challengeDisplayName}
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {useRecoveryMode
                    ? 'Gib einen deiner 8-stelligen Wiederherstellungscodes (z. B. ABCD-EFGH) ein. Jeder Code ist einmalig gültig.'
                    : 'Gib deinen aktuellen 6-stelligen Code aus der Authenticator-App ein, um deinen Postkasten zu entsperren.'}
                </p>
              </div>

              <div>
                <label
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {useRecoveryMode ? 'Wiederherstellungscode' : '6-stelliger 2FA-Code'}
                </label>
                {useRecoveryMode ? (
                  <input
                    type="text"
                    autoComplete="off"
                    required
                    maxLength={12}
                    autoFocus
                    value={totpCode}
                    onChange={(e) =>
                      setTotpCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))
                    }
                    placeholder="XXXX-XXXX"
                    className="w-full px-4 py-3 rounded-lg border text-center text-lg tracking-[0.25em] font-mono bg-transparent"
                    style={{ borderColor: 'var(--border-strong)' }}
                  />
                ) : (
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={8}
                    autoFocus
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9\s-]/g, ''))}
                    placeholder="123 456"
                    className="w-full px-4 py-3 rounded-lg border text-center text-xl tracking-[0.35em] font-mono bg-transparent"
                    style={{ borderColor: 'var(--border-strong)' }}
                  />
                )}
              </div>

              {errorMsg && (
                <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={
                  loading ||
                  (useRecoveryMode
                    ? totpCode.replace(/[^A-Z0-9]/g, '').length < 8
                    : totpCode.replace(/\D/g, '').length < 6)
                }
                className="w-full py-3 px-5 rounded-lg text-sm font-medium transition-opacity disabled:opacity-50 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                {loading ? 'Wird geprüft …' : 'Anmelden'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setUseRecoveryMode((prev) => !prev);
                  setTotpCode('');
                  setErrorMsg(null);
                }}
                className="w-full text-center text-xs underline underline-offset-4 opacity-80 hover:opacity-100 cursor-pointer"
                style={{ color: 'var(--ink-muted)' }}
              >
                {useRecoveryMode
                  ? 'Zurück zum 6-stelligen Authenticator-Code'
                  : 'Authenticator nicht griffbereit? Wiederherstellungscode nutzen'}
              </button>
            </form>
          )}
        </div>

        <p className="text-xs text-center lg:text-left" style={{ color: 'var(--ink-muted)' }}>
          Pflicht-2FA aktiv · Daten lokal auf deinem NAS ({dbSummary}).
        </p>
      </div>
    </div>
  );
}
