import { LogOut, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AuthGate } from './components/AuthGate.tsx';
import { LetterEditorView } from './components/LetterEditorView.tsx';
import { MailboxView } from './components/MailboxView.tsx';
import { PhotoStudioView } from './components/PhotoStudioView.tsx';
import { RecipientLetterView } from './components/RecipientLetterView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { THEMES } from './data/catalog.ts';
import { api, setAuthToken } from './lib/api.ts';
import type {
  AppSettingsResponse,
  AuthStatusResponse,
  LetterRecord,
  LovePhoto,
  NotificationRecord,
  OccasionRecord,
  ThemeId,
} from './types.ts';

type WorkspaceTab = 'mailbox' | 'editor' | 'photos' | 'settings';

function getPublicLetterTokenFromPath(): string | null {
  const match = window.location.pathname.match(/^\/brief\/([a-zA-Z0-9_-]+)\/?$/);
  return match ? match[1] : null;
}

export default function App() {
  const publicToken = getPublicLetterTokenFromPath();
  if (publicToken) {
    return <RecipientLetterView token={publicToken} />;
  }

  return <PrivateAtelierApp />;
}

function PrivateAtelierApp() {
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [activeTheme, setActiveTheme] = useState<ThemeId>('atelier');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('mailbox');

  const [letters, setLetters] = useState<LetterRecord[]>([]);
  const [photos, setPhotos] = useState<LovePhoto[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [occasions, setOccasions] = useState<OccasionRecord[]>([]);
  const [settings, setSettings] = useState<AppSettingsResponse | null>(null);
  const [editingLetter, setEditingLetter] = useState<LetterRecord | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const [emailPreview, setEmailPreview] = useState<{ html: string; shareUrl: string } | null>(
    null
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const applyTheme = useCallback((theme: ThemeId) => {
    setActiveTheme(theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, []);

  const loadWorkspaceData = useCallback(async () => {
    try {
      const [lettersRes, photosRes, notifRes, settingsRes, occasionsRes] = await Promise.all([
        api.listLetters(),
        api.listPhotos(),
        api.listNotifications(),
        api.getSettings(),
        api.listOccasions().catch(() => ({ occasions: [] as OccasionRecord[] })),
      ]);
      setLetters(lettersRes.letters);
      setPhotos(photosRes.photos);
      setNotifications(notifRes.notifications);
      setOccasions(occasionsRes.occasions);
      setSettings(settingsRes);
      if (settingsRes.preferredTheme) {
        applyTheme(settingsRes.preferredTheme);
      }
    } catch (err) {
      if ((err as Error & { status?: number })?.status === 401) {
        setAuthToken(null);
        setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : prev));
      }
    }
  }, [applyTheme]);

  useEffect(() => {
    api
      .getAuthStatus()
      .then((status) => {
        setAuthStatus(status);
        if (status.authenticated) {
          void loadWorkspaceData();
        }
      })
      .catch(() => {
        setAuthStatus({
          hasUsers: false,
          authenticated: false,
          user: null,
          registrationOpen: true,
          gmailNotice:
            'Hinweis: Ausgehende E-Mails dieser App werden über die private Gmail-Adresse des Betreibers versendet.',
          database: {
            active: 'sqlite',
            mariadbConfigured: false,
            mariadbHost: '',
            mariadbDatabase: '',
            sqliteBackupActive: true,
            lastError: null,
          },
        });
      });
  }, [loadWorkspaceData]);

  // Poll notifications & letters softly every 25s while authenticated
  useEffect(() => {
    if (!authStatus?.authenticated) return;
    const interval = setInterval(() => {
      void Promise.all([api.listLetters(), api.listNotifications()])
        .then(([l, n]) => {
          setLetters(l.letters);
          setNotifications(n.notifications);
        })
        .catch(() => {});
    }, 25_000);
    return () => clearInterval(interval);
  }, [authStatus?.authenticated]);

  const handleThemeSwitch = (theme: ThemeId) => {
    applyTheme(theme);
    if (authStatus?.authenticated) {
      void api.updateSettings({ preferredTheme: theme }).then(setSettings).catch(() => {});
    }
  };

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    setAuthToken(null);
    setLetters([]);
    setPhotos([]);
    setNotifications([]);
    setOccasions([]);
    setSettings(null);
    setEditingLetter(null);
    setAuthStatus((prev) =>
      prev ? { ...prev, authenticated: false, user: null, hasUsers: true } : prev
    );
  };

  const handleStartNewLetter = () => {
    setEditingLetter(null);
    setActiveTab('editor');
  };

  const handleDuplicateLetter = (letter: LetterRecord) => {
    const clonedDesign = JSON.parse(JSON.stringify(letter.design));
    setEditingLetter({
      ...letter,
      id: '',
      shareToken: '',
      title: letter.title.endsWith('(Kopie)') ? letter.title : `${letter.title} (Kopie)`,
      design: clonedDesign,
      status: 'draft',
      scheduledAt: null,
      unlockAt: null,
      hasPin: false,
      sentAt: null,
      lastEmailStatus: 'none',
      lastEmailError: null,
      openCount: 0,
      firstOpenedAt: null,
      lastOpenedAt: null,
      replies: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setActiveTab('editor');
    showToast('Brief als neue Vorlage dupliziert – du kannst ihn jetzt anpassen.');
  };

  const handleAttachPhotoToNewLetter = (photoId: string) => {
    setEditingLetter({
      id: '',
      shareToken: '',
      title: '',
      recipientName: '',
      recipientEmail: '',
      senderName: settings?.defaultSenderName || '',
      senderEmail: settings?.defaultSenderEmail || '',
      body: '',
      poem: '',
      design: {
        themeId: activeTheme,
        paperId: activeTheme === 'nacht' ? 'samtschwarz-gold' : 'buetten-creme',
        backgroundId:
          activeTheme === 'editorial' ? 'morgenlicht-leinen' : 'kerzenlicht-samt',
        frameId: 'gold-doppellinie',
        stampId: 'kuss-rose',
        postmarkCity: settings?.defaultPostmarkCity || 'Wien',
        sealColorId: 'bordeaux',
        sealMotifId: 'herz',
        sealInitials: 'L&D',
        fontStyle: 'serif',
        stickers: [],
        envelopeStickers: [],
        photoIds: [photoId],
      },
      status: 'draft',
      scheduledAt: null,
      unlockAt: null,
      hasPin: false,
      sentAt: null,
      lastEmailStatus: 'none',
      lastEmailError: null,
      openCount: 0,
      firstOpenedAt: null,
      lastOpenedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setActiveTab('editor');
    showToast('Liebesfoto wurde dem neuen Brief beigelegt.');
  };

  const handleLetterSaved = (saved: LetterRecord) => {
    setLetters((prev) => {
      const exists = prev.some((l) => l.id === saved.id);
      return exists
        ? prev.map((l) => (l.id === saved.id ? saved : l))
        : [saved, ...prev];
    });
    setEditingLetter(saved);
    void api
      .listNotifications()
      .then((res) => setNotifications(res.notifications))
      .catch(() => {});
  };

  const handleDeleteLetter = async (id: string) => {
    try {
      await api.deleteLetter(id);
      setLetters((prev) => prev.filter((l) => l.id !== id));
      if (editingLetter?.id === id) setEditingLetter(null);
      showToast('Brief wurde aus dem Postkasten entfernt.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Löschen fehlgeschlagen.');
    }
  };

  const handleOpenEmailPreview = async (letterId: string) => {
    try {
      const res = await api.getEmailPreview(letterId);
      setEmailPreview(res);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'E-Mail-Vorschau konnte nicht geladen werden.'
      );
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      showToast('Konnte Benachrichtigungen nicht aktualisieren.');
    }
  };

  if (!authStatus) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
      >
        <p className="font-display italic text-2xl">Liebespost wird geladen …</p>
      </div>
    );
  }

  if (!authStatus.authenticated) {
    return (
      <AuthGate
        authStatus={authStatus}
        activeTheme={activeTheme}
        onThemeChange={applyTheme}
        onAuthenticated={(user) => {
          setAuthStatus((prev) =>
            prev
              ? { ...prev, hasUsers: true, authenticated: true, user }
              : {
                  hasUsers: true,
                  authenticated: true,
                  user,
                  registrationOpen: true,
                  gmailNotice:
                    'Hinweis: Ausgehende E-Mails dieser App werden über die private Gmail-Adresse des Betreibers versendet.',
                  database: {
                    active: 'sqlite',
                    mariadbConfigured: false,
                    mariadbHost: '',
                    mariadbDatabase: '',
                    sqliteBackupActive: true,
                    lastError: null,
                  },
                }
          );
          void loadWorkspaceData();
        }}
      />
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      {/* Strict 3-Zone Top Bar Contract */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 92%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element display wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('mailbox')}
            className="font-display text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
          >
            Liebespost
          </button>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {(
              [
                { id: 'mailbox', label: unreadCount > 0 ? `Postkasten (${unreadCount})` : 'Postkasten' },
                { id: 'editor', label: 'Brief schreiben' },
                { id: 'photos', label: 'Foto-Studio' },
                { id: 'settings', label: 'Einstellungen' },
              ] as const
            ).map((nav) => {
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveTab(nav.id)}
                  className="py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'transparent',
                    color: active ? 'var(--ink)' : 'var(--ink-muted)',
                  }}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleStartNewLetter}
              className="px-4 py-2 rounded-lg text-xs font-medium transition-opacity hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
              }}
            >
              Neuer Brief
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Mobile Nav + Calm Workspace Theme/Lock Strip */}
      <div
        className="border-b no-print"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Mobile quick tabs */}
          <div className="flex md:hidden items-center gap-3 text-xs font-medium overflow-x-auto">
            {(
              [
                { id: 'mailbox', label: 'Postkasten' },
                { id: 'editor', label: 'Brief' },
                { id: 'photos', label: 'Fotos' },
                { id: 'settings', label: 'Einstellungen' },
              ] as const
            ).map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id)}
                className="whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  color: activeTab === nav.id ? 'var(--accent)' : 'var(--ink-muted)',
                }}
              >
                {nav.label}
              </button>
            ))}
          </div>

          {/* 3-Theme quick switcher + Lock */}
          <div className="flex items-center gap-4 ml-auto text-xs">
            <div className="flex items-center gap-1.5">
              <span className="hidden sm:inline" style={{ color: 'var(--ink-muted)' }}>
                Stimmung:
              </span>
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleThemeSwitch(t.id)}
                  className="px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap cursor-pointer"
                  style={{
                    borderColor: activeTheme === t.id ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: activeTheme === t.id ? 'var(--card)' : 'transparent',
                    color: activeTheme === t.id ? 'var(--ink)' : 'var(--ink-muted)',
                  }}
                >
                  {t.id === 'atelier' ? 'Atelier' : t.id === 'nacht' ? 'Nacht' : 'Editorial'}
                </button>
              ))}
            </div>
            {authStatus.user && (
              <span className="hidden sm:inline" style={{ color: 'var(--ink-muted)' }}>
                {authStatus.user.displayName}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 opacity-75 hover:opacity-100 whitespace-nowrap cursor-pointer"
              style={{ color: 'var(--ink-muted)' }}
            >
              <LogOut className="w-3.5 h-3.5" />
              Abmelden
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-10">
        {activeTab === 'mailbox' && (
          <MailboxView
            letters={letters}
            notifications={notifications}
            occasions={occasions}
            onOccasionsChange={setOccasions}
            onNewLetter={handleStartNewLetter}
            onEditLetter={(letter) => {
              setEditingLetter(letter);
              setActiveTab('editor');
            }}
            onDuplicateLetter={handleDuplicateLetter}
            onDeleteLetter={handleDeleteLetter}
            onOpenEmailPreview={handleOpenEmailPreview}
            onMarkAllNotificationsRead={handleMarkAllRead}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'editor' && (
          <LetterEditorView
            letter={editingLetter}
            photos={photos}
            settings={settings}
            activeTheme={activeTheme}
            onSaved={handleLetterSaved}
            onOpenPhotoStudio={() => setActiveTab('photos')}
            onShowToast={showToast}
            onOpenEmailPreview={handleOpenEmailPreview}
          />
        )}

        {activeTab === 'photos' && (
          <PhotoStudioView
            photos={photos}
            onPhotoCreated={(photo) => setPhotos((prev) => [photo, ...prev])}
            onPhotoDeleted={(id) => setPhotos((prev) => prev.filter((p) => p.id !== id))}
            onAttachToNewLetter={handleAttachPhotoToNewLetter}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            activeTheme={activeTheme}
            onThemeChange={handleThemeSwitch}
            onSettingsUpdated={setSettings}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer
        className="border-t py-6 mt-8"
        style={{ borderColor: 'var(--border)' }}
      >
        <div
          className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{ color: 'var(--ink-muted)' }}
        >
          <span>Liebespost · Selbst-hostbares Liebesbrief- &amp; Foto-Atelier</span>
          <span>Alle Briefe &amp; Fotos bleiben lokal in deinem Container</span>
        </div>
      </footer>

      {/* Sandboxed Email HTML Preview Modal */}
      {emailPreview && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setEmailPreview(null)}
        >
          <div
            className="w-full max-w-2xl rounded-xl border overflow-hidden shadow-2xl flex flex-col max-h-[88vh]"
            style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-5 py-3.5 border-b flex items-center justify-between"
              style={{ borderColor: 'var(--border)' }}
            >
              <div>
                <h3 className="font-display text-xl font-medium">E-Mail-Vorschau</h3>
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  So sieht die automatische Zustell-E-Mail im Postfach deines Partners aus
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEmailPreview(null)}
                aria-label="Vorschau schließen"
                className="p-1.5 rounded-lg opacity-75 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <iframe
              title="E-Mail-Vorschau"
              srcDoc={emailPreview.html}
              sandbox=""
              className="w-full h-[540px] bg-[#faf6f0]"
            />
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-lg border shadow-lg text-xs font-medium"
          style={{
            backgroundColor: 'var(--card)',
            borderColor: 'var(--accent)',
            color: 'var(--ink)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
