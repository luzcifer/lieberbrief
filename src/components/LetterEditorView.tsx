import {
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Feather,
  Image as ImageIcon,
  Lock,
  Mail,
  Send,
  Sparkles,
  Stamp,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  BACKGROUNDS,
  FRAMES,
  PAPERS,
  POEM_MOODS,
  POEM_STYLES,
  SEAL_COLORS,
  SEAL_MOTIFS,
  STAMPS,
  STICKERS,
  WRITING_PROMPTS,
  getStampById,
} from '../data/catalog.ts';
import { api } from '../lib/api.ts';
import type {
  AppSettingsResponse,
  LetterDesign,
  LetterRecord,
  LovePhoto,
  ThemeId,
} from '../types.ts';
import { LetterCanvas } from './LetterCanvas.tsx';
import { StampVisual } from './StampVisual.tsx';
import { StickerVisual } from './StickerVisual.tsx';
import { WaxSealVisual } from './WaxSealVisual.tsx';

interface LetterEditorViewProps {
  letter: LetterRecord | null;
  photos: LovePhoto[];
  settings: AppSettingsResponse | null;
  activeTheme: ThemeId;
  onSaved: (letter: LetterRecord) => void;
  onOpenPhotoStudio: () => void;
  onShowToast: (message: string) => void;
  onOpenEmailPreview: (letterId: string) => void;
}

type EditorTab = 'content' | 'style' | 'stamp' | 'stickers' | 'delivery';

function toLocalDateTimeInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export function LetterEditorView({
  letter,
  photos,
  settings,
  activeTheme,
  onSaved,
  onOpenPhotoStudio,
  onShowToast,
  onOpenEmailPreview,
}: LetterEditorViewProps) {
  const [tab, setTab] = useState<EditorTab>('content');
  const [previewMode, setPreviewMode] = useState<'letter' | 'envelope'>('letter');

  const [letterId, setLetterId] = useState<string | null>(letter?.id || null);
  const [shareToken, setShareToken] = useState<string | null>(letter?.shareToken || null);
  const [title, setTitle] = useState(letter?.title || '');
  const [recipientName, setRecipientName] = useState(letter?.recipientName || '');
  const [recipientEmail, setRecipientEmail] = useState(letter?.recipientEmail || '');
  const [senderName, setSenderName] = useState(
    letter?.senderName || settings?.defaultSenderName || ''
  );
  const [senderEmail, setSenderEmail] = useState(
    letter?.senderEmail || settings?.defaultSenderEmail || ''
  );
  const [body, setBody] = useState(letter?.body || '');
  const [poem, setPoem] = useState(letter?.poem || '');
  const [hasPin, setHasPin] = useState(letter?.hasPin || false);
  const [pinInput, setPinInput] = useState('');
  const [clearPin, setClearPin] = useState(false);
  const [deliveryMode, setDeliveryMode] = useState<'now' | 'scheduled'>(
    letter?.status === 'scheduled' && letter.scheduledAt ? 'scheduled' : 'now'
  );
  const [scheduledAt, setScheduledAt] = useState(
    toLocalDateTimeInput(letter?.scheduledAt || null)
  );
  const [unlockAt, setUnlockAt] = useState(
    toLocalDateTimeInput(letter?.unlockAt || null)
  );

  const [design, setDesign] = useState<LetterDesign>(
    letter?.design || {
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
      photoIds: [],
    }
  );

  // AI poem assistant state
  const [poemMood, setPoemMood] = useState(POEM_MOODS[0]);
  const [poemStyle, setPoemStyle] = useState(POEM_STYLES[0]);
  const [poemLength, setPoemLength] = useState<'kurz' | 'mittel' | 'lang'>('mittel');
  const [poemOccasion, setPoemOccasion] = useState('');
  const [poemMemories, setPoemMemories] = useState('');
  const [poemLoading, setPoemLoading] = useState(false);
  const [poemError, setPoemError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [stickerFilter, setStickerFilter] = useState<
    'Alle' | 'Liebe' | 'Lust & Sexy' | 'Leidenschaft' | 'Botschaft'
  >('Alle');

  // Sync when switching which letter is being edited
  useEffect(() => {
    setLetterId(letter?.id || null);
    setShareToken(letter?.shareToken || null);
    setTitle(letter?.title || '');
    setRecipientName(letter?.recipientName || '');
    setRecipientEmail(letter?.recipientEmail || '');
    setSenderName(letter?.senderName || settings?.defaultSenderName || '');
    setSenderEmail(letter?.senderEmail || settings?.defaultSenderEmail || '');
    setBody(letter?.body || '');
    setPoem(letter?.poem || '');
    setHasPin(letter?.hasPin || false);
    setPinInput('');
    setClearPin(false);
    setDeliveryMode(
      letter?.status === 'scheduled' && letter.scheduledAt ? 'scheduled' : 'now'
    );
    setScheduledAt(toLocalDateTimeInput(letter?.scheduledAt || null));
    setUnlockAt(toLocalDateTimeInput(letter?.unlockAt || null));
    if (letter?.design) {
      setDesign(letter.design);
    }
    setErrorMsg(null);
  }, [letter?.id, letter?.updatedAt]);

  const attachedPhotos = photos.filter((p) => design.photoIds.includes(p.id));
  const activeStamp = getStampById(design.stampId);
  const shareUrl = shareToken ? `${window.location.origin}/brief/${shareToken}` : null;

  const updateDesign = (patch: Partial<LetterDesign>) => {
    setDesign((prev) => ({ ...prev, ...patch }));
  };

  const handleAddSticker = (stickerId: string) => {
    const newItem = {
      id: `${stickerId}-${Date.now()}`,
      stickerId,
      x: 20 + Math.round(Math.random() * 60),
      y: 22 + Math.round(Math.random() * 52),
      scale: 1,
      rotation: Math.round((Math.random() - 0.5) * 16),
    };
    updateDesign({ stickers: [...design.stickers, newItem] });
    setPreviewMode('letter');
  };

  const handleMoveSticker = (id: string, x: number, y: number) => {
    setDesign((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) => (s.id === id ? { ...s, x, y } : s)),
    }));
  };

  const handleRemoveSticker = (id: string) => {
    setDesign((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== id),
    }));
  };

  const togglePhotoAttachment = (photoId: string) => {
    const exists = design.photoIds.includes(photoId);
    const next = exists
      ? design.photoIds.filter((id) => id !== photoId)
      : [...design.photoIds, photoId].slice(0, 6);
    updateDesign({ photoIds: next });
  };

  const handleGeneratePoem = async () => {
    setPoemError(null);
    setPoemLoading(true);
    try {
      const res = await api.generatePoem({
        partnerName: recipientName || 'mein Lieblingsmensch',
        mood: poemMood,
        style: poemStyle,
        length: poemLength,
        memories: poemMemories,
        occasion: poemOccasion,
      });
      setPoem(res.poem);
      if (!title.trim() && res.title) {
        setTitle(res.title);
      }
      onShowToast('Dein persönliches Gedicht wurde gedichtet.');
    } catch (err) {
      setPoemError(
        err instanceof Error ? err.message : 'Gedicht konnte nicht erstellt werden.'
      );
    } finally {
      setPoemLoading(false);
    }
  };

  const persistLetter = async (): Promise<LetterRecord | null> => {
    setErrorMsg(null);
    const payload = {
      title: title.trim() || 'Für meinen Lieblingsmenschen',
      recipientName: recipientName.trim() || 'Schatz',
      recipientEmail: recipientEmail.trim(),
      senderName: senderName.trim() || settings?.defaultSenderName || 'In Liebe',
      senderEmail: senderEmail.trim() || settings?.defaultSenderEmail || '',
      body,
      poem,
      design: { ...design, themeId: activeTheme },
      scheduledAt:
        deliveryMode === 'scheduled' && scheduledAt
          ? new Date(scheduledAt).toISOString()
          : null,
      unlockAt: unlockAt ? new Date(unlockAt).toISOString() : null,
      pin: pinInput.trim() || undefined,
      clearPin,
    };

    if (!letterId) {
      const res = await api.createLetter(payload);
      setLetterId(res.letter.id);
      setShareToken(res.letter.shareToken);
      setHasPin(res.letter.hasPin);
      setPinInput('');
      setClearPin(false);
      onSaved(res.letter);
      return res.letter;
    } else {
      const res = await api.updateLetter(letterId, payload);
      setShareToken(res.letter.shareToken);
      setHasPin(res.letter.hasPin);
      setPinInput('');
      setClearPin(false);
      onSaved(res.letter);
      return res.letter;
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await persistLetter();
      onShowToast('Entwurf wurde im Postkasten gespeichert.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Speichern fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeliver = async () => {
    setSending(true);
    setErrorMsg(null);
    try {
      const saved = await persistLetter();
      if (!saved) return;

      const scheduleIso =
        deliveryMode === 'scheduled' && scheduledAt
          ? new Date(scheduledAt).toISOString()
          : null;

      if (deliveryMode === 'scheduled' && !scheduleIso) {
        setErrorMsg('Bitte wähle ein Datum und eine Uhrzeit für den Terminversand.');
        return;
      }

      const res = await api.sendLetter(saved.id, scheduleIso);
      onSaved(res.letter);
      setPreviewMode('envelope');

      if (res.mode === 'scheduled') {
        onShowToast('Automatische Zustellung wurde geplant.');
      } else if (res.letter.lastEmailStatus === 'sent') {
        onShowToast('Liebesbrief versiegelt und per E-Mail zugestellt.');
      } else if (res.letter.lastEmailStatus === 'skipped_no_smtp') {
        onShowToast('Brief ist versiegelt! Teile den Link oder richte SMTP für E-Mail ein.');
      } else if (res.letter.lastEmailStatus === 'failed') {
        onShowToast('Brief ist als Link bereit – E-Mail-Versand bitte in den Einstellungen prüfen.');
      } else {
        onShowToast('Brief wurde versiegelt und ist bereit zum Teilen.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Zustellung fehlgeschlagen.');
    } finally {
      setSending(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onShowToast('Brief-Link wurde kopiert.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onShowToast('Link konnte nicht automatisch kopiert werden.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* LEFT STAGE: Live Letter & Envelope Preview */}
      <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex items-center p-1 rounded-lg border"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <button
              type="button"
              onClick={() => setPreviewMode('letter')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                previewMode === 'letter'
                  ? 'shadow-sm'
                  : 'opacity-70 hover:opacity-100'
              }`}
              style={
                previewMode === 'letter'
                  ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                  : { color: 'var(--ink-muted)' }
              }
            >
              Briefpapier-Ansicht
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('envelope')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                previewMode === 'envelope'
                  ? 'shadow-sm'
                  : 'opacity-70 hover:opacity-100'
              }`}
              style={
                previewMode === 'envelope'
                  ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                  : { color: 'var(--ink-muted)' }
              }
            >
              Umschlag &amp; Siegel
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--ink-muted)' }}>
            {previewMode === 'letter' && design.stickers.length > 0 && (
              <span>Tipp: Sticker direkt auf dem Papier verschieben</span>
            )}
            {shareUrl && (
              <a
                href={`/brief/${shareToken}`}
                className="inline-flex items-center gap-1.5 font-medium underline underline-offset-4 whitespace-nowrap"
                style={{ color: 'var(--accent)' }}
              >
                Empfänger-Ansicht
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        <LetterCanvas
          mode={previewMode}
          title={title}
          recipientName={recipientName}
          senderName={senderName}
          body={body}
          poem={poem}
          design={design}
          photos={attachedPhotos}
          editableStickers={previewMode === 'letter'}
          onMoveSticker={handleMoveSticker}
          onRemoveSticker={handleRemoveSticker}
          onSealClick={
            previewMode === 'envelope' ? () => setPreviewMode('letter') : undefined
          }
        />

        {shareUrl && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg border text-sm"
            style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
          >
            <div className="min-w-0 flex-1">
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                Teilbarer Brief-Link
              </p>
              <p className="truncate font-medium text-xs sm:text-sm mt-0.5">{shareUrl}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {letterId && (
                <button
                  type="button"
                  onClick={() => onOpenEmailPreview(letterId)}
                  className="px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer"
                  style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  E-Mail-Vorschau
                </button>
              )}
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Kopiert' : 'Link kopieren'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT ATELIER CONTROLS */}
      <div
        className="lg:col-span-5 rounded-xl border p-5 sm:p-6 space-y-6"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        {/* Tab Bar */}
        <div
          className="flex items-center gap-1 p-1 rounded-lg overflow-x-auto"
          style={{ backgroundColor: 'var(--surface)' }}
        >
          {(
            [
              { id: 'content', label: 'Text & KI', icon: Feather },
              { id: 'style', label: 'Papier', icon: Sparkles },
              { id: 'stamp', label: 'Marke & Siegel', icon: Stamp },
              { id: 'stickers', label: 'Sticker & Fotos', icon: ImageIcon },
              { id: 'delivery', label: 'Versand', icon: Send },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'shadow-sm' : 'opacity-75 hover:opacity-100'
                }`}
                style={
                  active
                    ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                    : { color: 'var(--ink-muted)' }
                }
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: CONTENT & AI POEM */}
        {tab === 'content' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                  Für (Name / Kosename)
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="z. B. Meine Liebste"
                  className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                  Von (Dein Name)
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
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                Betreff / Überschrift des Briefes
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="z. B. Für heute Nacht – nur zwischen uns"
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--border)' }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  Dein Liebesbrief
                </label>
                <span className="text-xs tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                  {body.length} Zeichen
                </span>
              </div>
              <textarea
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Schreibe aus dem Herzen – zärtlich, ehrlich oder verführerisch …"
                className="w-full px-3.5 py-3 rounded-lg border text-sm bg-transparent leading-relaxed resize-y"
                style={{ borderColor: 'var(--border)' }}
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {WRITING_PROMPTS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setBody((prev) => (prev ? `${prev}\n${p.text}` : p.text))}
                    className="px-2.5 py-1 text-xs rounded-md border transition-colors hover:opacity-100 opacity-80 whitespace-nowrap cursor-pointer"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--ink)',
                    }}
                  >
                    + {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Integrated Gemini AI Poem Studio */}
            <div
              className="pt-5 border-t space-y-3.5"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl font-medium">
                    KI-Gedicht-Atelier
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    Lass ein personalisiertes deutsches Liebesgedicht verfassen
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                    Stimmung
                  </label>
                  <select
                    value={poemMood}
                    onChange={(e) => setPoemMood(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border text-xs"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--card)',
                      color: 'var(--ink)',
                    }}
                  >
                    {POEM_MOODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                    Versform
                  </label>
                  <select
                    value={poemStyle}
                    onChange={(e) => setPoemStyle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border text-xs"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--card)',
                      color: 'var(--ink)',
                    }}
                  >
                    {POEM_STYLES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                    Anlass (optional)
                  </label>
                  <input
                    type="text"
                    value={poemOccasion}
                    onChange={(e) => setPoemOccasion(e.target.value)}
                    placeholder="z. B. Jahrestag, Date-Night"
                    className="w-full px-3 py-2 rounded-lg border text-xs bg-transparent"
                    style={{ borderColor: 'var(--border)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                    Länge
                  </label>
                  <div
                    className="grid grid-cols-3 gap-1 p-1 rounded-lg"
                    style={{ backgroundColor: 'var(--surface)' }}
                  >
                    {(['kurz', 'mittel', 'lang'] as const).map((len) => (
                      <button
                        key={len}
                        type="button"
                        onClick={() => setPoemLength(len)}
                        className="py-1 text-xs rounded-md capitalize cursor-pointer"
                        style={
                          poemLength === len
                            ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                            : { color: 'var(--ink-muted)' }
                        }
                      >
                        {len}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                  Persönliche Stichworte &amp; Erinnerungen
                </label>
                <input
                  type="text"
                  value={poemMemories}
                  onChange={(e) => setPoemMemories(e.target.value)}
                  placeholder="z. B. Rotwein auf dem Balkon, dein Lachen, warme Haut, Paris"
                  className="w-full px-3 py-2 rounded-lg border text-xs bg-transparent"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>

              <button
                type="button"
                disabled={poemLoading}
                onClick={handleGeneratePoem}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-opacity disabled:opacity-60 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                <Sparkles className="w-4 h-4" />
                {poemLoading ? 'Gedicht wird gedichtet …' : 'Personalisiertes Gedicht generieren'}
              </button>

              {poemError && (
                <p className="text-xs text-red-600 dark:text-red-400">{poemError}</p>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                    Gedicht im Brief (frei bearbeitbar)
                  </label>
                  {poem && (
                    <button
                      type="button"
                      onClick={() => setPoem('')}
                      className="text-xs underline opacity-75 hover:opacity-100 cursor-pointer"
                    >
                      Entfernen
                    </button>
                  )}
                </div>
                <textarea
                  rows={4}
                  value={poem}
                  onChange={(e) => setPoem(e.target.value)}
                  placeholder="Das generierte oder selbst geschriebene Gedicht erscheint hier …"
                  className="w-full px-3.5 py-2.5 rounded-lg border text-sm font-display italic bg-transparent leading-relaxed"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PAPER, BACKGROUNDS, FRAMES & TYPOGRAPHY */}
        {tab === 'style' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold mb-3">Briefpapier</h3>
              <div className="grid grid-cols-2 gap-2.5">
                {PAPERS.map((paper) => {
                  const selected = design.paperId === paper.id;
                  return (
                    <button
                      key={paper.id}
                      type="button"
                      onClick={() => updateDesign({ paperId: paper.id })}
                      className="text-left p-3 rounded-lg border transition-all cursor-pointer"
                      style={{
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        boxShadow: selected ? '0 0 0 1px var(--accent)' : 'none',
                      }}
                    >
                      <div
                        className="w-full h-9 rounded mb-2 border"
                        style={{
                          background: paper.textureGradient,
                          borderColor: paper.borderColor,
                        }}
                      />
                      <p className="text-xs font-medium truncate">{paper.name}</p>
                      <p className="text-[11px] truncate" style={{ color: 'var(--ink-muted)' }}>
                        {paper.mood}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3">Umgebungs-Hintergrund</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BACKGROUNDS.map((bg) => {
                  const selected = design.backgroundId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => updateDesign({ backgroundId: bg.id })}
                      className="flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all cursor-pointer"
                      style={{
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        boxShadow: selected ? '0 0 0 1px var(--accent)' : 'none',
                      }}
                    >
                      <div
                        className="w-11 h-11 rounded-md shrink-0 overflow-hidden border border-black/15"
                        style={{ background: bg.styleBg }}
                      >
                        {bg.imageUrl && (
                          <img
                            src={bg.imageUrl}
                            alt={bg.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{bg.name}</p>
                        <p className="text-[11px] truncate" style={{ color: 'var(--ink-muted)' }}>
                          {bg.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3">Brief-Rahmen</h3>
              <div className="grid grid-cols-2 gap-2">
                {FRAMES.map((frame) => {
                  const selected = design.frameId === frame.id;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => updateDesign({ frameId: frame.id })}
                      className="p-2.5 rounded-lg border text-left transition-all cursor-pointer"
                      style={{
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        backgroundColor: selected ? 'var(--surface)' : 'transparent',
                      }}
                    >
                      <p className="text-xs font-medium">{frame.name}</p>
                      <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        {frame.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2.5">Schriftstil im Brief</h3>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'serif', label: 'Klassisch', sample: 'Aa', cls: 'font-display' },
                    { id: 'italic', label: 'Poetisch', sample: 'Aa', cls: 'font-display italic' },
                    { id: 'sans', label: 'Minimal', sample: 'Aa', cls: 'font-ui' },
                  ] as const
                ).map((font) => (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => updateDesign({ fontStyle: font.id })}
                    className="p-3 rounded-lg border text-center cursor-pointer"
                    style={{
                      borderColor:
                        design.fontStyle === font.id ? 'var(--accent)' : 'var(--border)',
                      backgroundColor:
                        design.fontStyle === font.id ? 'var(--surface)' : 'transparent',
                    }}
                  >
                    <span className={`block text-2xl ${font.cls}`}>{font.sample}</span>
                    <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                      {font.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STAMPS (WITH ZOOM PREVIEW) & WAX SEALS */}
        {tab === 'stamp' && (
          <div className="space-y-6">
            {/* Dedicated Large Stamp Preview */}
            <div
              className="rounded-xl border p-5 flex flex-col sm:flex-row items-center gap-6"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="shrink-0 pl-4">
                <StampVisual
                  stampId={design.stampId}
                  size="lg"
                  postmarkCity={design.postmarkCity}
                  showPostmark
                />
              </div>
              <div className="space-y-2 text-center sm:text-left min-w-0">
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  Briefmarken-Vorschau · {activeStamp.category}
                </p>
                <h3 className="font-display text-2xl font-medium">
                  {activeStamp.name}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {activeStamp.subtitle}
                </p>
                <div className="pt-2">
                  <label className="block text-[11px] mb-1" style={{ color: 'var(--ink-muted)' }}>
                    Ort im Poststempel
                  </label>
                  <input
                    type="text"
                    value={design.postmarkCity}
                    onChange={(e) => updateDesign({ postmarkCity: e.target.value })}
                    placeholder="z. B. Wien, Paris, Schlafzimmer"
                    className="w-full px-3 py-1.5 rounded-md border text-xs"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--card)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Stamp Picker Grid */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Briefmarke auswählen</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {STAMPS.map((stamp) => {
                  const selected = design.stampId === stamp.id;
                  return (
                    <button
                      key={stamp.id}
                      type="button"
                      onClick={() => updateDesign({ stampId: stamp.id })}
                      className="flex flex-col items-center p-2.5 rounded-lg border transition-all cursor-pointer"
                      style={{
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        backgroundColor: selected ? 'var(--surface)' : 'transparent',
                      }}
                    >
                      <StampVisual stampId={stamp.id} size="sm" />
                      <span className="text-[11px] font-medium mt-2 text-center leading-tight">
                        {stamp.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wax Seal Atelier */}
            <div
              className="pt-5 border-t space-y-4"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold">Virtuelles Wachssiegel</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    Wird beim Öffnen vom Empfänger gebrochen
                  </p>
                </div>
                <WaxSealVisual
                  colorId={design.sealColorId}
                  motifId={design.sealMotifId}
                  initials={design.sealInitials}
                  size="md"
                />
              </div>

              <div>
                <p className="text-xs mb-2" style={{ color: 'var(--ink-muted)' }}>
                  Wachsfarbe
                </p>
                <div className="flex flex-wrap gap-2">
                  {SEAL_COLORS.map((wax) => {
                    const selected = design.sealColorId === wax.id;
                    return (
                      <button
                        key={wax.id}
                        type="button"
                        onClick={() => {
                          updateDesign({ sealColorId: wax.id });
                          setPreviewMode('envelope');
                        }}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                        style={{
                          borderColor: selected ? 'var(--accent)' : 'var(--border)',
                          backgroundColor: selected ? 'var(--surface)' : 'transparent',
                        }}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: wax.base }}
                        />
                        {wax.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs mb-2" style={{ color: 'var(--ink-muted)' }}>
                  Siegel-Prägung
                </p>
                <div className="flex flex-wrap gap-2">
                  {SEAL_MOTIFS.map((motif) => {
                    const selected = design.sealMotifId === motif.id;
                    return (
                      <button
                        key={motif.id}
                        type="button"
                        onClick={() => {
                          updateDesign({ sealMotifId: motif.id });
                          setPreviewMode('envelope');
                        }}
                        className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                        style={{
                          borderColor: selected ? 'var(--accent)' : 'var(--border)',
                          backgroundColor: selected ? 'var(--surface)' : 'transparent',
                        }}
                      >
                        {motif.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {design.sealMotifId === 'initialen' && (
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                    Eure Initialen (max. 4 Zeichen)
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={design.sealInitials}
                    onChange={(e) => updateDesign({ sealInitials: e.target.value })}
                    placeholder="C&L"
                    className="w-32 px-3 py-2 rounded-lg border text-sm uppercase bg-transparent"
                    style={{ borderColor: 'var(--border)' }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: STICKERS & LOVE PHOTOS */}
        {tab === 'stickers' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Liebe, Lust &amp; Leidenschaft Sticker</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    Anklicken zum Aufkleben, danach direkt auf dem Brief verschieben
                  </p>
                </div>
                {design.stickers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => updateDesign({ stickers: [] })}
                    className="inline-flex items-center gap-1 text-xs underline opacity-75 hover:opacity-100 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Leeren
                  </button>
                )}
              </div>

              {/* Category filter */}
              <div
                className="flex items-center gap-1 p-1 rounded-lg overflow-x-auto"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                {(['Alle', 'Lust & Sexy', 'Leidenschaft', 'Liebe', 'Botschaft'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setStickerFilter(cat)}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      style={
                        stickerFilter === cat
                          ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                          : { color: 'var(--ink-muted)' }
                      }
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                {STICKERS.filter(
                  (s) => stickerFilter === 'Alle' || s.category === stickerFilter
                ).map((sticker) => (
                  <button
                    key={sticker.id}
                    type="button"
                    onClick={() => handleAddSticker(sticker.id)}
                    className="flex flex-col items-center justify-center gap-2 p-3 rounded-lg border transition-colors hover:opacity-100 cursor-pointer"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--surface)',
                    }}
                  >
                    <StickerVisual stickerId={sticker.id} compact />
                    <span className="text-[11px] font-medium truncate max-w-full">
                      {sticker.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div
              className="pt-5 border-t space-y-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">Liebesfotos beilegen</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    Wähle bis zu 6 gestaltete Polaroids aus deinem Foto-Studio
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenPhotoStudio}
                  className="text-xs font-medium underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  style={{ color: 'var(--accent)' }}
                >
                  Zum Foto-Studio
                </button>
              </div>

              {photos.length === 0 ? (
                <div
                  className="p-5 rounded-lg border text-center space-y-2"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
                >
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    Du hast noch keine Liebesfotos gestaltet.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenPhotoStudio}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--card)' }}
                  >
                    Erstes Liebesfoto erstellen
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {photos.map((photo) => {
                    const selected = design.photoIds.includes(photo.id);
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => togglePhotoAttachment(photo.id)}
                        className="relative rounded-lg overflow-hidden border text-left cursor-pointer group"
                        style={{
                          borderColor: selected ? 'var(--accent)' : 'var(--border)',
                          boxShadow: selected ? '0 0 0 1px var(--accent)' : 'none',
                        }}
                      >
                        <img
                          src={photo.url}
                          alt={photo.caption || 'Liebesfoto'}
                          referrerPolicy="no-referrer"
                          className="w-full aspect-square object-cover"
                        />
                        {selected && (
                          <div
                            className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center shadow"
                            style={{
                              backgroundColor: 'var(--accent)',
                              color: 'var(--accent-contrast)',
                            }}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: DELIVERY, SCHEDULE, PIN & TIME CAPSULE */}
        {tab === 'delivery' && (
          <div className="space-y-5">
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                  E-Mail-Adresse deines Partners (für automatische Zustellung)
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60"
                  />
                  <input
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="partner@beispiel.de"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                    style={{ borderColor: 'var(--border)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                  Deine E-Mail-Adresse (für Öffnungs- &amp; Antwort-Benachrichtigungen)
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
            </div>

            {/* Delivery timing */}
            <div className="space-y-2.5">
              <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                Zustellungszeitpunkt
              </p>
              <div
                className="grid grid-cols-2 gap-1 p-1 rounded-lg"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                <button
                  type="button"
                  onClick={() => setDeliveryMode('now')}
                  className="py-2 text-xs font-medium rounded-md cursor-pointer"
                  style={
                    deliveryMode === 'now'
                      ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                      : { color: 'var(--ink-muted)' }
                  }
                >
                  Sofort zustellen
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMode('scheduled')}
                  className="py-2 text-xs font-medium rounded-md cursor-pointer"
                  style={
                    deliveryMode === 'scheduled'
                      ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                      : { color: 'var(--ink-muted)' }
                  }
                >
                  Terminversand planen
                </button>
              </div>

              {deliveryMode === 'scheduled' && (
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                    Datum &amp; Uhrzeit der automatischen Zustellung
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg border text-sm bg-transparent tabular-nums"
                      style={{ borderColor: 'var(--border)' }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Privacy: PIN & Time Capsule */}
            <div
              className="pt-4 border-t space-y-3.5"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 opacity-70" />
                <h3 className="text-sm font-semibold">Privatsphäre &amp; Zeitkapsel</h3>
              </div>

              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                  Optionale Brief-PIN (schützt den geteilten Link, 4–12 Zeichen)
                </label>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setClearPin(false);
                  }}
                  placeholder={
                    hasPin && !clearPin
                      ? 'PIN aktiv – leer lassen zum Beibehalten'
                      : 'z. B. unser Jahrestag 1402'
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                  style={{ borderColor: 'var(--border)' }}
                />
                {hasPin && !clearPin && (
                  <button
                    type="button"
                    onClick={() => setClearPin(true)}
                    className="text-xs underline mt-1 opacity-75 hover:opacity-100 cursor-pointer"
                  >
                    Aktuelle Brief-PIN entfernen
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                  Zeitkapsel: Siegel erst öffnen ab (optional)
                </label>
                <input
                  type="datetime-local"
                  value={unlockAt}
                  onChange={(e) => setUnlockAt(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent tabular-nums"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>

              {!settings?.smtp.configured && (
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  Hinweis: Es ist noch kein SMTP-Server hinterlegt. Du kannst den Brief trotzdem sofort versiegeln und als Link teilen – oder SMTP jederzeit unter Einstellungen eintragen.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Error banner + Persistent Save / Deliver Footer */}
        {errorMsg && (
          <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        <div
          className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <button
            type="button"
            disabled={saving || sending}
            onClick={handleSaveDraft}
            className="px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
          >
            {saving ? 'Speichert …' : 'Entwurf speichern'}
          </button>
          <button
            type="button"
            disabled={saving || sending}
            onClick={handleDeliver}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity whitespace-nowrap disabled:opacity-50 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            <Send className="w-4 h-4" />
            {sending
              ? 'Wird versiegelt …'
              : deliveryMode === 'scheduled'
                ? 'Versiegeln & Planen'
                : 'Versiegeln & Zustellen'}
          </button>
        </div>
      </div>
    </div>
  );
}
