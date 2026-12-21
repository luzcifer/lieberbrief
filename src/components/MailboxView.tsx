import {
  Bell,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Mail,
  MessageCircleHeart,
  Plus,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { HERO_STATIONERY_IMAGE } from '../data/catalog.ts';
import type { LetterRecord, NotificationRecord } from '../types.ts';
import { StampVisual } from './StampVisual.tsx';
import { WaxSealVisual } from './WaxSealVisual.tsx';

interface MailboxViewProps {
  letters: LetterRecord[];
  notifications: NotificationRecord[];
  onNewLetter: () => void;
  onEditLetter: (letter: LetterRecord) => void;
  onDeleteLetter: (id: string) => void;
  onOpenEmailPreview: (letterId: string) => void;
  onMarkAllNotificationsRead: () => void;
  onShowToast: (message: string) => void;
}

type MailboxFilter = 'all' | 'sent' | 'scheduled' | 'opened' | 'draft';

function formatGermanDate(iso: string | null): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function statusLabel(letter: LetterRecord): string {
  if (letter.status === 'scheduled') {
    return `Geplant für ${formatGermanDate(letter.scheduledAt)}`;
  }
  if (letter.status === 'sent') {
    if (letter.lastEmailStatus === 'sent') return 'Per E-Mail zugestellt';
    if (letter.lastEmailStatus === 'failed') return 'Link bereit (E-Mail-Fehler)';
    return 'Versiegelt & teilbar';
  }
  return 'Entwurf';
}

export function MailboxView({
  letters,
  notifications,
  onNewLetter,
  onEditLetter,
  onDeleteLetter,
  onOpenEmailPreview,
  onMarkAllNotificationsRead,
  onShowToast,
}: MailboxViewProps) {
  const [filter, setFilter] = useState<MailboxFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredLetters = letters.filter((letter) => {
    if (filter === 'sent') return letter.status === 'sent';
    if (filter === 'scheduled') return letter.status === 'scheduled';
    if (filter === 'opened') return letter.openCount > 0;
    if (filter === 'draft') return letter.status === 'draft';
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const totalOpened = letters.filter((l) => l.openCount > 0).length;
  const totalScheduled = letters.filter((l) => l.status === 'scheduled').length;
  const totalReplies = letters.reduce((acc, l) => acc + (l.replies?.length || 0), 0);

  const handleCopy = async (letter: LetterRecord) => {
    const url = `${window.location.origin}/brief/${letter.shareToken}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(letter.id);
      onShowToast('Brief-Link in die Zwischenablage kopiert.');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      onShowToast('Link konnte nicht kopiert werden.');
    }
  };

  return (
    <div className="space-y-10">
      {/* Split Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div
          className="lg:col-span-7 rounded-xl border p-7 sm:p-10 flex flex-col justify-between gap-6"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="space-y-4">
            <p className="text-xs tracking-wide" style={{ color: 'var(--ink-muted)' }}>
              Privater Liebesbrief-Postkasten · Selbst gehostet
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium leading-[1.12] tracking-tight">
              Worte, die man aufbewahrt – versiegelt nur für euch zwei.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed max-w-xl" style={{ color: 'var(--ink-muted)' }}>
              Verfasse persönliche Liebesbriefe mit KI-Gedichten, Briefmarken-Vorschau,
              virtuellem Wachssiegel und gestalteten Liebesfotos. Zustellung sofort, zum
              Wunschtermin per E-Mail oder direkt als geheimer Link.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onNewLetter}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-medium transition-opacity hover:opacity-95 whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
              }}
            >
              <Plus className="w-4 h-4" />
              Neuen Liebesbrief gestalten
            </button>
          </div>
        </div>

        <div
          className="lg:col-span-5 rounded-xl overflow-hidden border relative min-h-[240px]"
          style={{ borderColor: 'var(--border)' }}
        >
          <img
            src={HERO_STATIONERY_IMAGE}
            alt="Handgeschöpfte Liebesbriefe mit Samtband und Wachssiegel im Kerzenlicht"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 text-white">
            <p className="font-display italic text-xl leading-snug">
              „Jedes gebrochene Wachssiegel meldet sich leise zurück.“
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Quiet Summary Row */}
      <section
        className="grid grid-cols-2 md:grid-cols-4 gap-6 py-5 border-y"
        style={{ borderColor: 'var(--border)' }}
      >
        <div>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Briefe im Postkasten
          </p>
          <p className="font-display text-3xl font-medium tabular-nums mt-1">
            {letters.length}
          </p>
        </div>
        <div>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Geöffnete Briefe
          </p>
          <p className="font-display text-3xl font-medium tabular-nums mt-1">
            {totalOpened}
          </p>
        </div>
        <div>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Geplante Zustellungen
          </p>
          <p className="font-display text-3xl font-medium tabular-nums mt-1">
            {totalScheduled}
          </p>
        </div>
        <div>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Partner-Antworten
          </p>
          <p className="font-display text-3xl font-medium tabular-nums mt-1">
            {totalReplies}
          </p>
        </div>
      </section>

      {/* Main Content Split: Letters List + Open Notifications Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Letters Column */}
        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-3xl font-medium">Deine Briefe</h2>
            <div
              className="inline-flex items-center gap-1 p-1 rounded-lg overflow-x-auto max-w-full"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              {(
                [
                  { id: 'all', label: 'Alle' },
                  { id: 'sent', label: 'Zugestellt' },
                  { id: 'scheduled', label: 'Geplant' },
                  { id: 'opened', label: 'Geöffnet' },
                  { id: 'draft', label: 'Entwürfe' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  style={
                    filter === tab.id
                      ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                      : { color: 'var(--ink-muted)' }
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredLetters.length === 0 ? (
            <div
              className="rounded-xl border p-12 text-center space-y-3"
              style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
            >
              <p className="font-display text-2xl">
                {letters.length === 0
                  ? 'Dein Postkasten wartet auf den ersten Brief'
                  : 'Keine Briefe in dieser Ansicht'}
              </p>
              <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--ink-muted)' }}>
                {letters.length === 0
                  ? 'Wähle Briefpapier, Briefmarke und Wachssiegel, lass die KI ein Gedicht dichten und versende deinen ersten Liebesbrief.'
                  : 'Wechsle den Filter oder gestalte einen neuen Brief.'}
              </p>
              {letters.length === 0 && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onNewLetter}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-contrast)',
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Ersten Brief schreiben
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLetters.map((letter) => (
                <article
                  key={letter.id}
                  className="rounded-xl border p-5 sm:p-6 transition-colors space-y-4"
                  style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="min-w-0 space-y-1.5 flex-1">
                      <h3 className="font-display text-2xl font-medium leading-snug">
                        {letter.title}
                      </h3>
                      <div
                        className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        <span>Für {letter.recipientName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{statusLabel(letter)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {letter.openCount > 0
                            ? `${letter.openCount}× geöffnet (zuletzt ${formatGermanDate(letter.lastOpenedAt)})`
                            : 'Noch ungeöffnet'}
                        </span>
                        {letter.hasPin && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>PIN-geschützt</span>
                          </>
                        )}
                      </div>
                      {letter.body && (
                        <p
                          className="text-sm line-clamp-2 pt-1 leading-relaxed"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          {letter.body}
                        </p>
                      )}
                    </div>

                    {/* Tactile miniature stamp & wax seal preview */}
                    <div className="flex items-center gap-3 shrink-0 self-start">
                      <StampVisual stampId={letter.design.stampId} size="sm" />
                      <WaxSealVisual
                        colorId={letter.design.sealColorId}
                        motifId={letter.design.sealMotifId}
                        initials={letter.design.sealInitials}
                        size="sm"
                      />
                    </div>
                  </div>

                  {/* Partner Replies inline if present */}
                  {letter.replies && letter.replies.length > 0 && (
                    <div
                      className="pt-3 border-t space-y-2"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <p className="text-xs font-medium inline-flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
                        <MessageCircleHeart className="w-3.5 h-3.5" />
                        Antwort von {letter.replies[0].authorName} ({letter.replies[0].reaction})
                      </p>
                      <p className="text-sm italic font-display text-base">
                        „{letter.replies[0].message}“
                      </p>
                    </div>
                  )}

                  {/* Actions Row */}
                  <div
                    className="pt-3 border-t flex flex-wrap items-center justify-between gap-2"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditLetter(letter)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap"
                        style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Bearbeiten
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(letter)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap"
                        style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}
                      >
                        {copiedId === letter.id ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedId === letter.id ? 'Kopiert' : 'Link teilen'}
                      </button>
                      <a
                        href={`/brief/${letter.shareToken}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap"
                        style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Ansicht öffnen
                      </a>
                      <button
                        type="button"
                        onClick={() => onOpenEmailPreview(letter.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap"
                        style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}
                      >
                        <Mail className="w-3.5 h-3.5" />
                        E-Mail-Vorschau
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteLetter(letter.id)}
                      aria-label="Brief löschen"
                      className="p-2 rounded-lg opacity-65 hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Notifications Column */}
        <aside
          className="lg:col-span-4 rounded-xl border p-5 sm:p-6 space-y-4"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <h2 className="font-display text-2xl font-medium">Benachrichtigungen</h2>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllNotificationsRead}
                className="text-xs underline underline-offset-4 cursor-pointer whitespace-nowrap"
                style={{ color: 'var(--accent)' }}
              >
                Alle gelesen ({unreadCount})
              </button>
            )}
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            Sobald dein Partner ein Wachssiegel bricht oder antwortet, erscheint hier sofort
            ein Hinweis – zusätzlich zur E-Mail-Benachrichtigung.
          </p>

          {notifications.length === 0 ? (
            <div
              className="py-8 text-center border-t"
              style={{ borderColor: 'var(--border)' }}
            >
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                Noch keine Ereignisse vorhanden.
              </p>
            </div>
          ) : (
            <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {notifications.slice(0, 12).map((n) => (
                <li
                  key={n.id}
                  className="py-3.5 first:pt-2 space-y-1"
                  style={{ opacity: n.isRead ? 0.72 : 1 }}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-semibold">{n.title}</p>
                    <span
                      className="text-[11px] tabular-nums shrink-0"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {formatGermanDate(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                    {n.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
