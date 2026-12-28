import { Clock, Heart, Lock, Printer, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getBackgroundById } from '../data/catalog.ts';
import { api } from '../lib/api.ts';
import type { PublicEnvelopePreview, PublicOpenedLetter } from '../types.ts';
import { LetterCanvas } from './LetterCanvas.tsx';

interface RecipientLetterViewProps {
  token: string;
}

const REACTIONS = [
  { id: '♥', label: 'Herz' },
  { id: '💋', label: 'Kuss' },
  { id: '🌹', label: 'Rose' },
  { id: '🔥', label: 'Leidenschaft' },
];

export function RecipientLetterView({ token }: RecipientLetterViewProps) {
  const [envelope, setEnvelope] = useState<PublicEnvelopePreview | null>(null);
  const [openedLetter, setOpenedLetter] = useState<PublicOpenedLetter | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [pin, setPin] = useState('');
  const [opening, setOpening] = useState(false);
  const [breakingSeal, setBreakingSeal] = useState(false);

  // Reply state
  const [replyName, setReplyName] = useState('');
  const [replyReaction, setReplyReaction] = useState('♥');
  const [replyMessage, setReplyMessage] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [replySent, setReplySent] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getPublicEnvelope(token)
      .then((res) => {
        if (!active) return;
        setEnvelope(res.envelope);
        setReplyName(res.envelope.recipientName);
        document.documentElement.setAttribute(
          'data-theme',
          res.envelope.design.themeId || 'atelier'
        );
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err instanceof Error ? err.message : 'Brief konnte nicht geladen werden.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleBreakSeal = async () => {
    if (!envelope || opening) return;
    if (envelope.isLockedByDate) return;
    setErrorMsg(null);
    setOpening(true);
    try {
      const res = await api.openPublicLetter(token, pin);
      setBreakingSeal(true);
      setTimeout(() => {
        setOpenedLetter(res.letter);
        setBreakingSeal(false);
      }, 480);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Brief konnte nicht geöffnet werden.');
    } finally {
      setOpening(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || sendingReply) return;
    setSendingReply(true);
    setErrorMsg(null);
    try {
      const res = await api.replyPublicLetter(token, {
        authorName: replyName.trim() || openedLetter?.recipientName || 'Dein Herz',
        reaction: replyReaction,
        message: replyMessage.trim(),
        pin: pin || undefined,
      });
      setOpenedLetter((prev) =>
        prev ? { ...prev, replies: [res.reply, ...prev.replies] } : prev
      );
      setReplyMessage('');
      setReplySent(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Antwort konnte nicht gesendet werden.');
    } finally {
      setSendingReply(false);
    }
  };

  const bg = getBackgroundById(
    openedLetter?.design.backgroundId || envelope?.design.backgroundId || 'kerzenlicht-samt'
  );

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ background: bg.styleBg, color: bg.isDark ? '#f6efea' : '#241a18' }}
      >
        <p className="font-display italic text-2xl">Dein Liebesbrief wird vorbereitet …</p>
      </div>
    );
  }

  if (!envelope && errorMsg) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4"
        style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
      >
        <h1 className="font-display text-4xl">Dieser Brief ist nicht auffindbar</h1>
        <p className="text-sm max-w-md" style={{ color: 'var(--ink-muted)' }}>
          {errorMsg}
        </p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen relative py-10 px-4 sm:px-6 flex flex-col items-center justify-center"
      style={{
        background: bg.styleBg,
        color: bg.isDark ? '#F6EFEA' : '#241A18',
      }}
    >
      {bg.imageUrl && (
        <img
          src={bg.imageUrl}
          alt={bg.name}
          referrerPolicy="no-referrer"
          className="no-print pointer-events-none fixed inset-0 w-full h-full object-cover opacity-50"
        />
      )}

      <div className="relative z-10 w-full max-w-3xl space-y-8">
        <header className="no-print text-center space-y-1">
          <p className="font-display text-2xl tracking-wide opacity-90">Liebespost</p>
          <p className="text-xs opacity-75">
            {openedLetter
              ? `Von ${openedLetter.senderName} für ${openedLetter.recipientName}`
              : `Ein versiegelter Brief von ${envelope?.senderName}`}
          </p>
        </header>

        {!openedLetter && envelope ? (
          <div className="space-y-6">
            <LetterCanvas
              mode="envelope"
              title={envelope.title}
              recipientName={envelope.recipientName}
              senderName={envelope.senderName}
              body=""
              poem=""
              design={{
                ...envelope.design,
                paperId: envelope.design.paperId || 'buetten-creme',
                frameId: 'gold-doppellinie',
                fontStyle: 'serif',
                stickers: [],
                envelopeStickers: envelope.design.envelopeStickers || [],
                photoIds: [],
              }}
              photos={[]}
              onSealClick={
                !envelope.isLockedByDate && !envelope.requiresPin
                  ? handleBreakSeal
                  : undefined
              }
              sealBreaking={breakingSeal}
            />

            <div className="max-w-md mx-auto text-center space-y-4">
              {envelope.isLockedByDate && envelope.unlockAt ? (
                <div className="p-5 rounded-xl bg-black/35 backdrop-blur-sm border border-white/15 space-y-2 text-[#FAF5EE]">
                  <div className="inline-flex items-center gap-2 text-xs font-medium">
                    <Clock className="w-4 h-4" />
                    Zeitkapsel-Brief
                  </div>
                  <p className="font-display text-2xl">
                    Noch ein kleines bisschen Geduld
                  </p>
                  <p className="text-xs opacity-85 tabular-nums">
                    Dieses Wachssiegel lässt sich erst ab{' '}
                    {new Intl.DateTimeFormat('de-DE', {
                      dateStyle: 'long',
                      timeStyle: 'short',
                    }).format(new Date(envelope.unlockAt))}{' '}
                    brechen.
                  </p>
                </div>
              ) : (
                <div className="p-5 rounded-xl bg-black/30 backdrop-blur-sm border border-white/15 space-y-4 text-[#FAF5EE]">
                  {envelope.requiresPin && (
                    <div className="text-left space-y-1.5">
                      <label className="text-xs flex items-center gap-1.5 opacity-90">
                        <Lock className="w-3.5 h-3.5" />
                        Dieser Brief ist mit einer Brief-PIN geschützt
                      </label>
                      <input
                        type="password"
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void handleBreakSeal();
                        }}
                        placeholder="Brief-PIN eingeben"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
                      />
                    </div>
                  )}

                  {errorMsg && (
                    <p className="text-xs text-rose-200">{errorMsg}</p>
                  )}

                  <button
                    type="button"
                    disabled={opening || breakingSeal}
                    onClick={handleBreakSeal}
                    className="w-full py-3 px-6 rounded-lg text-sm font-medium transition-transform hover:scale-[1.01] disabled:opacity-60 cursor-pointer"
                    style={{
                      backgroundColor: '#7A1F30',
                      color: '#FFFAF4',
                    }}
                  >
                    {opening || breakingSeal
                      ? 'Wachssiegel wird gebrochen …'
                      : 'Wachssiegel brechen & Brief öffnen'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : openedLetter ? (
          <div className="space-y-8 animate-letter-unfold">
            <div className="no-print flex justify-end max-w-[650px] mx-auto">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium backdrop-blur-sm transition-opacity hover:opacity-100 opacity-90 cursor-pointer"
                style={{
                  backgroundColor: bg.isDark ? 'rgba(26, 17, 21, 0.72)' : 'rgba(255, 253, 249, 0.85)',
                  borderColor: bg.isDark ? 'rgba(255,255,255,0.2)' : 'rgba(36,26,24,0.16)',
                  color: bg.isDark ? '#F6EFEA' : '#241A18',
                }}
              >
                <Printer className="w-3.5 h-3.5" />
                Als PDF drucken / speichern
              </button>
            </div>

            <LetterCanvas
              mode="letter"
              title={openedLetter.title}
              recipientName={openedLetter.recipientName}
              senderName={openedLetter.senderName}
              body={openedLetter.body}
              poem={openedLetter.poem}
              design={openedLetter.design}
              photos={openedLetter.photos}
              dateLabel={
                openedLetter.sentAt
                  ? new Intl.DateTimeFormat('de-DE', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    }).format(new Date(openedLetter.sentAt))
                  : undefined
              }
            />

            {/* Partner Reply Card */}
            <section
              className="no-print max-w-[650px] mx-auto rounded-xl border p-6 space-y-4"
              style={{
                backgroundColor: bg.isDark ? 'rgba(26, 17, 21, 0.88)' : 'rgba(255, 253, 249, 0.94)',
                borderColor: bg.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(36,26,24,0.12)',
                color: bg.isDark ? '#F6EFEA' : '#241A18',
              }}
            >
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-500" />
                <h3 className="font-display text-2xl font-medium">
                  Eine kleine Antwort zurücksenden
                </h3>
              </div>

              <form onSubmit={handleSendReply} className="space-y-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  {REACTIONS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setReplyReaction(r.id)}
                      className="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
                      style={{
                        borderColor:
                          replyReaction === r.id
                            ? '#B8294B'
                            : bg.isDark
                              ? 'rgba(255,255,255,0.16)'
                              : 'rgba(36,26,24,0.15)',
                        backgroundColor:
                          replyReaction === r.id ? 'rgba(184,41,75,0.18)' : 'transparent',
                      }}
                    >
                      {r.id} {r.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  value={replyMessage}
                  onChange={(e) => {
                    setReplyMessage(e.target.value);
                    setReplySent(false);
                  }}
                  placeholder={`Schreibe ${openedLetter.senderName} ein paar liebe Worte zurück …`}
                  className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                  style={{
                    borderColor: bg.isDark
                      ? 'rgba(255,255,255,0.18)'
                      : 'rgba(36,26,24,0.16)',
                  }}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <input
                    type="text"
                    value={replyName}
                    onChange={(e) => setReplyName(e.target.value)}
                    placeholder="Dein Name"
                    className="px-3 py-2 rounded-lg border text-xs bg-transparent w-44"
                    style={{
                      borderColor: bg.isDark
                        ? 'rgba(255,255,255,0.18)'
                        : 'rgba(36,26,24,0.16)',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={sendingReply || !replyMessage.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium disabled:opacity-50 cursor-pointer"
                    style={{ backgroundColor: '#7A1F30', color: '#FFFAF4' }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    {sendingReply ? 'Wird gesendet …' : 'Antwort senden'}
                  </button>
                </div>

                {replySent && (
                  <p className="text-xs opacity-85">
                    Deine Antwort wurde liebevoll im Postkasten zugestellt.
                  </p>
                )}
                {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}
              </form>

              {openedLetter.replies.length > 0 && (
                <div
                  className="pt-4 border-t space-y-3"
                  style={{
                    borderColor: bg.isDark
                      ? 'rgba(255,255,255,0.12)'
                      : 'rgba(36,26,24,0.1)',
                  }}
                >
                  <p className="text-xs opacity-70">Gesendete Antworten</p>
                  {openedLetter.replies.map((rep) => (
                    <div key={rep.id} className="text-sm space-y-0.5">
                      <p className="text-xs font-medium opacity-80">
                        {rep.authorName} · {rep.reaction}
                      </p>
                      <p className="font-display italic text-lg leading-snug">
                        „{rep.message}“
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
