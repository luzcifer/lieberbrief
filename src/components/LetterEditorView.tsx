import {
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Feather,
  Image as ImageIcon,
  Lock,
  Mail,
  Mic,
  Music,
  Printer,
  RotateCcw,
  RotateCw,
  Send,
  Sparkles,
  SpellCheck,
  Square,
  Stamp,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  BACKGROUNDS,
  DESIGN_PRESETS,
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
  type DesignPreset,
  type StickerCategory,
} from '../data/catalog.ts';
import { api } from '../lib/api.ts';
import type {
  AppSettingsResponse,
  LetterDesign,
  LetterRecord,
  LovePhoto,
  PlacedSticker,
  SpellcheckResult,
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

function getDefaultScheduleDateTime(): string {
  const next = new Date(Date.now() + 60 * 60 * 1000);
  next.setMinutes(0, 0, 0);
  return toLocalDateTimeInput(next.toISOString());
}

function buildQuickSchedule(dayOffset: number, hours: number, minutes = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hours, minutes, 0, 0);
  return toLocalDateTimeInput(d.toISOString());
}

function splitDateTime(value: string): { date: string; time: string } {
  if (!value || !value.includes('T')) {
    return { date: '', time: '' };
  }
  const [date, time] = value.split('T');
  return { date: date || '', time: (time || '').slice(0, 5) };
}

function combineDateTime(date: string, time: string): string {
  if (!date) return '';
  return `${date}T${time || '20:00'}`;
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
    letter?.design
      ? {
          ...letter.design,
          envelopeStickers: letter.design.envelopeStickers || [],
        }
      : {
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
          closingText: 'In Liebe & Leidenschaft,',
          stickers: [],
          envelopeStickers: [],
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

  // Spellcheck state
  const [spellLoading, setSpellLoading] = useState(false);
  const [spellError, setSpellError] = useState<string | null>(null);
  const [spellResult, setSpellResult] = useState<SpellcheckResult | null>(null);

  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [stickerFilter, setStickerFilter] = useState<'Alle' | StickerCategory>('Alle');

  // Auto-save tracking
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastAutoSavedAt, setLastAutoSavedAt] = useState<string | null>(null);
  const syncedLetterKeyRef = useRef<string>(
    `${letter?.id || 'new'}::${letter?.updatedAt || ''}`
  );
  const lastSavedDigestRef = useRef<string>('');
  const autoSaveInFlightRef = useRef(false);

  // Voice recording & audio upload state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);
  const recordingSecRef = useRef(0);

  const CLOSING_PRESETS = [
    'In Liebe & Leidenschaft,',
    'In ewiger Liebe,',
    'Alles Liebe,',
    'Für immer dein,',
    'Für immer deine,',
    'Mit ganzem Herzen,',
    'Bis ganz bald,',
  ];

  const handleRunSpellcheck = async () => {
    if (!title.trim() && !body.trim() && !poem.trim()) {
      onShowToast('Schreibe zuerst einen Text, bevor die Rechtschreibung geprüft wird.');
      return;
    }
    setSpellLoading(true);
    setSpellError(null);
    try {
      const res = await api.checkSpelling({ title, body, poem });
      setSpellResult(res);
      if (res.issues.length === 0) {
        onShowToast('Rechtschreibung geprüft – keine Fehler gefunden.');
      }
    } catch (err) {
      setSpellError(
        err instanceof Error ? err.message : 'Rechtschreibprüfung fehlgeschlagen.'
      );
    } finally {
      setSpellLoading(false);
    }
  };

  const handleApplySpellcheck = () => {
    if (!spellResult) return;
    if (title.trim()) setTitle(spellResult.correctedTitle);
    if (body.trim()) setBody(spellResult.correctedBody);
    if (poem.trim()) setPoem(spellResult.correctedPoem);
    setSpellResult(null);
    onShowToast('Korrekturen wurden in deinen Brief übernommen.');
  };

  // Sync only when switching to a different letter (or duplicate), never on our own auto-save
  useEffect(() => {
    const incomingKey = `${letter?.id || 'new'}::${letter?.updatedAt || ''}`;
    if (incomingKey === syncedLetterKeyRef.current) return;
    syncedLetterKeyRef.current = incomingKey;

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
      setDesign({
        ...letter.design,
        closingText: letter.design.closingText ?? 'In Liebe & Leidenschaft,',
        envelopeStickers: letter.design.envelopeStickers || [],
      });
    }
    setSelectedStickerId(null);
    setSpellResult(null);
    setSpellError(null);
    setErrorMsg(null);
    setAutoSaveStatus('idle');
    setLastAutoSavedAt(null);
    lastSavedDigestRef.current = '';
  }, [letter?.id, letter?.updatedAt]);

  // Clean up any active microphone stream on unmount
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) window.clearInterval(recordingTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const attachedPhotos = photos.filter((p) => design.photoIds.includes(p.id));
  const activeStamp = getStampById(design.stampId);
  const shareUrl = shareToken ? `${window.location.origin}/brief/${shareToken}` : null;

  const updateDesign = (patch: Partial<LetterDesign>) => {
    setDesign((prev) => ({ ...prev, ...patch }));
  };

  const activeStickerList: PlacedSticker[] =
    previewMode === 'envelope'
      ? design.envelopeStickers || []
      : design.stickers || [];

  const selectedSticker =
    activeStickerList.find((s) => s.id === selectedStickerId) || null;

  const applyDesignPreset = (preset: DesignPreset) => {
    updateDesign({
      paperId: preset.paperId,
      backgroundId: preset.backgroundId,
      frameId: preset.frameId,
      stampId: preset.stampId,
      sealColorId: preset.sealColorId,
      sealMotifId: preset.sealMotifId,
      fontStyle: preset.fontStyle,
      ...(preset.postmarkCity ? { postmarkCity: preset.postmarkCity } : {}),
    });
    onShowToast(`Design „${preset.name}“ angewendet.`);
  };

  const handleAddSticker = (stickerId: string) => {
    const isEnvelope = previewMode === 'envelope';
    const newItem: PlacedSticker = {
      id: `${stickerId}-${Date.now()}`,
      stickerId,
      x: isEnvelope
        ? 18 + Math.round(Math.random() * 64)
        : 20 + Math.round(Math.random() * 60),
      y: isEnvelope
        ? 24 + Math.round(Math.random() * 52)
        : 22 + Math.round(Math.random() * 52),
      scale: 1,
      rotation: Math.round((Math.random() - 0.5) * 16),
    };
    if (isEnvelope) {
      updateDesign({
        envelopeStickers: [...(design.envelopeStickers || []), newItem],
      });
    } else {
      updateDesign({ stickers: [...design.stickers, newItem] });
    }
    setSelectedStickerId(newItem.id);
  };

  const handleUpdateSticker = (
    id: string,
    patch: Partial<Pick<PlacedSticker, 'x' | 'y' | 'rotation' | 'scale'>>
  ) => {
    setDesign((prev) => {
      if (previewMode === 'envelope') {
        return {
          ...prev,
          envelopeStickers: (prev.envelopeStickers || []).map((s) =>
            s.id === id ? { ...s, ...patch } : s
          ),
        };
      }
      return {
        ...prev,
        stickers: prev.stickers.map((s) =>
          s.id === id ? { ...s, ...patch } : s
        ),
      };
    });
  };

  const handleRemoveSticker = (id: string) => {
    setDesign((prev) => {
      if (previewMode === 'envelope') {
        return {
          ...prev,
          envelopeStickers: (prev.envelopeStickers || []).filter(
            (s) => s.id !== id
          ),
        };
      }
      return {
        ...prev,
        stickers: prev.stickers.filter((s) => s.id !== id),
      };
    });
    if (selectedStickerId === id) {
      setSelectedStickerId(null);
    }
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

  const buildSaveDigest = () =>
    JSON.stringify({
      title,
      recipientName,
      recipientEmail,
      senderName,
      senderEmail,
      body,
      poem,
      design,
      deliveryMode,
      scheduledAt,
      unlockAt,
      activeTheme,
    });

  const persistLetter = async (silent = false): Promise<LetterRecord | null> => {
    if (!silent) setErrorMsg(null);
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

    const res = !letterId
      ? await api.createLetter(payload)
      : await api.updateLetter(letterId, payload);

    syncedLetterKeyRef.current = `${res.letter.id}::${res.letter.updatedAt}`;
    lastSavedDigestRef.current = buildSaveDigest();
    setLetterId(res.letter.id);
    setShareToken(res.letter.shareToken);
    setHasPin(res.letter.hasPin);
    if (!silent) {
      setPinInput('');
      setClearPin(false);
    }
    onSaved(res.letter);
    setLastAutoSavedAt(
      new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' }).format(new Date())
    );
    setAutoSaveStatus('saved');
    return res.letter;
  };

  // Debounced auto-save every 3.5 seconds when content or design changes
  useEffect(() => {
    const hasContent = Boolean(title.trim() || body.trim() || poem.trim());
    if (!hasContent || saving || sending || showSendModal) return;

    const currentDigest = buildSaveDigest();
    if (!lastSavedDigestRef.current) {
      // Seed initial snapshot so opening an existing letter does not immediately trigger a save
      lastSavedDigestRef.current = currentDigest;
      return;
    }
    if (currentDigest === lastSavedDigestRef.current) return;

    const timer = window.setTimeout(async () => {
      if (autoSaveInFlightRef.current || saving || sending) return;
      autoSaveInFlightRef.current = true;
      setAutoSaveStatus('saving');
      try {
        await persistLetter(true);
      } catch {
        setAutoSaveStatus('idle');
      } finally {
        autoSaveInFlightRef.current = false;
      }
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [
    title,
    recipientName,
    recipientEmail,
    senderName,
    senderEmail,
    body,
    poem,
    design,
    deliveryMode,
    scheduledAt,
    unlockAt,
    activeTheme,
    saving,
    sending,
    showSendModal,
  ]);

  const handleStartVoiceRecording = async () => {
    setAudioError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setAudioError('Dein Browser unterstützt keine direkte Mikrofon-Aufnahme – du kannst stattdessen eine Audiodatei hochladen.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      audioChunksRef.current = [];
      recordingSecRef.current = 0;
      setRecordingSec(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        if (recordingTimerRef.current) {
          window.clearInterval(recordingTimerRef.current);
          recordingTimerRef.current = null;
        }
        setIsRecording(false);
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (blob.size < 500) return;

        setUploadingAudio(true);
        try {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('Audio konnte nicht gelesen werden.'));
            reader.readAsDataURL(blob);
          });
          const res = await api.uploadAudio({
            audioDataUrl: dataUrl,
            title: 'Persönliche Sprachnachricht',
            kind: 'voice',
            durationSec: recordingSecRef.current,
          });
          updateDesign({ audioAttachment: res.audio });
          onShowToast('Sprachnachricht wurde dem Brief beigelegt.');
        } catch (err) {
          setAudioError(
            err instanceof Error ? err.message : 'Sprachnachricht konnte nicht hochgeladen werden.'
          );
        } finally {
          setUploadingAudio(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      recordingTimerRef.current = window.setInterval(() => {
        recordingSecRef.current += 1;
        setRecordingSec(recordingSecRef.current);
        if (recordingSecRef.current >= 120) {
          recorder.stop();
        }
      }, 1000);
    } catch {
      setAudioError('Mikrofon-Zugriff wurde verweigert oder kein Mikrofon gefunden.');
    }
  };

  const handleStopVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAudioError(null);
    if (file.size > 8 * 1024 * 1024) {
      setAudioError('Die Audiodatei ist größer als 8 MB. Bitte wähle einen kürzeren Ausschnitt.');
      return;
    }
    setUploadingAudio(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Datei konnte nicht gelesen werden.'));
        reader.readAsDataURL(file);
      });
      const cleanTitle = file.name.replace(/\.[^.]+$/, '').slice(0, 80) || 'Musik-Gruß';
      const res = await api.uploadAudio({
        audioDataUrl: dataUrl,
        title: cleanTitle,
        kind: 'music',
      });
      updateDesign({ audioAttachment: res.audio });
      onShowToast(`Audiodatei „${res.audio.title}“ dem Brief beigelegt.`);
    } catch (err) {
      setAudioError(
        err instanceof Error ? err.message : 'Audiodatei konnte nicht hochgeladen werden.'
      );
    } finally {
      setUploadingAudio(false);
    }
  };

  const handlePrintLetter = () => {
    if (previewMode !== 'letter') {
      setPreviewMode('letter');
      window.setTimeout(() => window.print(), 120);
    } else {
      window.print();
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await persistLetter(false);
      onShowToast('Entwurf wurde im Postkasten gespeichert.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Speichern fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeliver = async () => {
    setErrorMsg(null);

    if (deliveryMode === 'scheduled') {
      if (!scheduledAt) {
        setErrorMsg('Bitte wähle ein Datum und eine Uhrzeit für die Zustellung.');
        return;
      }
      const parsed = new Date(scheduledAt);
      if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now() + 15000) {
        setErrorMsg('Bitte wähle einen Zeitpunkt in der Zukunft.');
        return;
      }
    }

    setSending(true);
    try {
      const saved = await persistLetter();
      if (!saved) return;

      const scheduleIso =
        deliveryMode === 'scheduled' && scheduledAt
          ? new Date(scheduledAt).toISOString()
          : null;

      const res = await api.sendLetter(saved.id, scheduleIso);
      onSaved(res.letter);
      setPreviewMode('envelope');
      setShowSendModal(false);

      if (res.mode === 'scheduled') {
        const formatted = scheduleIso
          ? new Intl.DateTimeFormat('de-DE', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }).format(new Date(scheduleIso))
          : '';
        onShowToast(`Automatische Zustellung für ${formatted} Uhr geplant.`);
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

  const openSendDialog = () => {
    setErrorMsg(null);
    if (deliveryMode === 'scheduled' && !scheduledAt) {
      setScheduledAt(getDefaultScheduleDateTime());
    }
    setShowSendModal(true);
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
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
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

          <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--ink-muted)' }}>
            {autoSaveStatus === 'saving' && <span>Speichert Entwurf …</span>}
            {autoSaveStatus === 'saved' && lastAutoSavedAt && (
              <span>Automatisch gespeichert ({lastAutoSavedAt})</span>
            )}
            <button
              type="button"
              onClick={handlePrintLetter}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium whitespace-nowrap cursor-pointer"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--card)',
                color: 'var(--ink)',
              }}
            >
              <Printer className="w-3.5 h-3.5" />
              Als PDF drucken
            </button>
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
          editableStickers
          selectedStickerId={selectedStickerId}
          onSelectSticker={setSelectedStickerId}
          onUpdateSticker={handleUpdateSticker}
          onRemoveSticker={handleRemoveSticker}
          onSealClick={
            previewMode === 'envelope' ? () => setPreviewMode('letter') : undefined
          }
        />

        {shareUrl && (
          <div
            className="no-print flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg border text-sm"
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
        className="no-print lg:col-span-5 rounded-xl border p-5 sm:p-6 space-y-6"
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
              { id: 'stickers', label: 'Extras & Fotos', icon: ImageIcon },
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
                lang="de"
                spellCheck={true}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="z. B. Für heute Nacht – nur zwischen uns"
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--border)' }}
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  Dein Liebesbrief
                </label>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={spellLoading}
                    onClick={handleRunSpellcheck}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium transition-opacity disabled:opacity-50 cursor-pointer"
                    style={{
                      borderColor: 'var(--border-strong)',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--ink)',
                    }}
                  >
                    <SpellCheck className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    {spellLoading ? 'Prüft …' : 'Rechtschreibung prüfen'}
                  </button>
                  <span className="text-xs tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                    {body.length} Zeichen
                  </span>
                </div>
              </div>
              <textarea
                rows={6}
                lang="de"
                spellCheck={true}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Schreibe aus dem Herzen – zärtlich, ehrlich oder verführerisch …"
                className="w-full px-3.5 py-3 rounded-lg border text-sm bg-transparent leading-relaxed resize-y"
                style={{ borderColor: 'var(--border)' }}
              />

              {spellError && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-2">{spellError}</p>
              )}

              {spellResult && (
                <div
                  className="mt-3 rounded-xl border p-4 space-y-3"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-strong)',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold flex items-center gap-1.5">
                        <SpellCheck className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                        Ergebnis der Rechtschreibprüfung
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {spellResult.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSpellResult(null)}
                      aria-label="Rechtschreibprüfung schließen"
                      className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {spellResult.issues.length > 0 && (
                    <ul className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                      {spellResult.issues.map((issue, idx) => (
                        <li
                          key={`${issue.original}-${idx}`}
                          className="text-xs rounded-lg border px-2.5 py-2"
                          style={{
                            backgroundColor: 'var(--card)',
                            borderColor: 'var(--border)',
                          }}
                        >
                          <span className="line-through opacity-70">{issue.original}</span>{' '}
                          <span aria-hidden="true">→</span>{' '}
                          <strong style={{ color: 'var(--accent)' }}>{issue.suggestion}</strong>
                          {issue.reason && (
                            <span className="block text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                              {issue.reason}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {spellResult.issues.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleApplySpellcheck}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: 'var(--accent-contrast)',
                        }}
                      >
                        <Check className="w-3.5 h-3.5" />
                        Alle Korrekturen übernehmen
                      </button>
                      <button
                        type="button"
                        onClick={() => setSpellResult(null)}
                        className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                        style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
                      >
                        Beibehalten
                      </button>
                    </div>
                  )}
                </div>
              )}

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

            {/* Editable Closing Line ("In Liebe & Leidenschaft," etc.) */}
            <div>
              <label
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'var(--ink-muted)' }}
              >
                Grußformel vor deiner Unterschrift
              </label>
              <input
                type="text"
                lang="de"
                spellCheck={true}
                maxLength={120}
                value={design.closingText ?? 'In Liebe & Leidenschaft,'}
                onChange={(e) => updateDesign({ closingText: e.target.value })}
                placeholder="z. B. In Liebe & Leidenschaft,"
                className="w-full px-3.5 py-2 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--border)' }}
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {CLOSING_PRESETS.map((preset) => {
                  const active = (design.closingText ?? 'In Liebe & Leidenschaft,') === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateDesign({ closingText: preset })}
                      className="px-2 py-1 text-[11px] rounded-md border transition-colors whitespace-nowrap cursor-pointer"
                      style={{
                        borderColor: active ? 'var(--accent)' : 'var(--border)',
                        backgroundColor: active ? 'var(--surface)' : 'transparent',
                        color: active ? 'var(--ink)' : 'var(--ink-muted)',
                      }}
                    >
                      {preset}
                    </button>
                  );
                })}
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
                  lang="de"
                  spellCheck={true}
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
              <h3 className="text-sm font-semibold mb-1">Komplett-Designs (1-Klick)</h3>
              <p className="text-xs mb-3" style={{ color: 'var(--ink-muted)' }}>
                Setzt Papier, Hintergrund, Rahmen, Briefmarke &amp; Siegel passend zusammen
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {DESIGN_PRESETS.map((preset) => {
                  const selected =
                    design.paperId === preset.paperId &&
                    design.sealMotifId === preset.sealMotifId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyDesignPreset(preset)}
                      className="text-left p-3 rounded-lg border transition-all cursor-pointer"
                      style={{
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        backgroundColor: selected ? 'var(--surface)' : 'transparent',
                        boxShadow: selected ? '0 0 0 1px var(--accent)' : 'none',
                      }}
                    >
                      <div className="flex items-center gap-1.5 mb-2">
                        {preset.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <p className="text-xs font-semibold truncate">{preset.name}</p>
                      <p className="text-[11px] truncate" style={{ color: 'var(--ink-muted)' }}>
                        {preset.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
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
                    { id: 'lovecraft', label: 'Lovecraft', sample: 'Aa', cls: 'font-lovecraft' },
                    { id: 'disney', label: 'Disney', sample: 'Aa', cls: 'font-disney' },
                    { id: 'comic', label: 'Comic', sample: 'Aa', cls: 'font-comic-head' },
                    { id: 'harley', label: 'Harley', sample: 'Aa', cls: 'font-harley-head' },
                    { id: 'hdr', label: 'Herr der Ringe', sample: 'Aa', cls: 'font-hdr-head' },
                    { id: 'anime', label: 'Anime Style', sample: 'Aa', cls: 'font-anime font-bold' },
                  ] as const
                ).map((font) => (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => updateDesign({ fontStyle: font.id })}
                    className="p-2.5 rounded-lg border text-center cursor-pointer"
                    style={{
                      borderColor:
                        design.fontStyle === font.id ? 'var(--accent)' : 'var(--border)',
                      backgroundColor:
                        design.fontStyle === font.id ? 'var(--surface)' : 'transparent',
                    }}
                  >
                    <span className={`block text-xl leading-tight ${font.cls}`}>{font.sample}</span>
                    <span className="text-[11px] block mt-1 truncate" style={{ color: 'var(--ink-muted)' }}>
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
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">Sticker für Brief &amp; Kuvert</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    Anklicken zum Aufkleben – direkt verschieben &amp; frei drehen
                  </p>
                </div>
                {activeStickerList.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (previewMode === 'envelope') {
                        updateDesign({ envelopeStickers: [] });
                      } else {
                        updateDesign({ stickers: [] });
                      }
                      setSelectedStickerId(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs underline opacity-75 hover:opacity-100 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3 h-3" />
                    Leeren
                  </button>
                )}
              </div>

              {/* Target surface switch: Brief vs Kuvert */}
              <div
                className="grid grid-cols-2 gap-1 p-1 rounded-lg"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setPreviewMode('letter');
                    setSelectedStickerId(null);
                  }}
                  className="py-1.5 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  style={
                    previewMode === 'letter'
                      ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                      : { color: 'var(--ink-muted)' }
                  }
                >
                  Auf den Brief ({design.stickers.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewMode('envelope');
                    setSelectedStickerId(null);
                  }}
                  className="py-1.5 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  style={
                    previewMode === 'envelope'
                      ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                      : { color: 'var(--ink-muted)' }
                  }
                >
                  Auf das Kuvert ({(design.envelopeStickers || []).length})
                </button>
              </div>

              {/* Selected sticker rotation & size fine-tuner */}
              {selectedSticker && (
                <div
                  className="p-3 rounded-lg border space-y-2.5"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--accent)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium">
                      Ausgewählter Sticker ({previewMode === 'envelope' ? 'Kuvert' : 'Brief'})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSticker(selectedSticker.id)}
                      className="text-xs underline opacity-75 hover:opacity-100 cursor-pointer"
                    >
                      Entfernen
                    </button>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      <span>Drehung</span>
                      <span className="tabular-nums font-medium">{selectedSticker.rotation}°</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateSticker(selectedSticker.id, {
                            rotation: Math.max(-180, selectedSticker.rotation - 15),
                          })
                        }
                        className="p-1.5 rounded-md border cursor-pointer"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
                        aria-label="15 Grad nach links"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        step={1}
                        value={selectedSticker.rotation}
                        onChange={(e) =>
                          handleUpdateSticker(selectedSticker.id, {
                            rotation: Number(e.target.value),
                          })
                        }
                        className="flex-1 accent-[var(--accent)] cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateSticker(selectedSticker.id, {
                            rotation: Math.min(180, selectedSticker.rotation + 15),
                          })
                        }
                        className="p-1.5 rounded-md border cursor-pointer"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
                        aria-label="15 Grad nach rechts"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateSticker(selectedSticker.id, { rotation: 0 })
                        }
                        className="px-2 py-1 text-[11px] rounded-md border cursor-pointer whitespace-nowrap"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
                      >
                        0°
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      <span>Größe</span>
                      <span className="tabular-nums font-medium">
                        {Math.round(selectedSticker.scale * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.6}
                      max={2}
                      step={0.05}
                      value={selectedSticker.scale}
                      onChange={(e) =>
                        handleUpdateSticker(selectedSticker.id, {
                          scale: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* Category filter */}
              <div
                className="flex items-center gap-1 p-1 rounded-lg overflow-x-auto"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                {(
                  [
                    'Alle',
                    'Anime',
                    'Autos',
                    'Motorrad',
                    'Herr der Ringe',
                    'Avatar',
                    'Disney',
                    'H.P. Lovecraft',
                    'Yoga',
                    'Weihnachten',
                    'Jahreszeiten',
                    'Harry Potter',
                    'Pokémon',
                    'Lust & Sexy',
                    'Leidenschaft',
                    'Liebe',
                    'Botschaft',
                  ] as const
                ).map((cat) => (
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
                ))}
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

            {/* Sprachnachricht & Musik-Clip */}
            <div
              className="pt-5 border-t space-y-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <div>
                  <h3 className="text-sm font-semibold">Sprachnachricht oder Musik-Gruß</h3>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    Direkt aufnehmen (bis 2 Min.) oder MP3/M4A/OGG/WAV (max. 8 MB) beilegen
                  </p>
                </div>
              </div>

              {design.audioAttachment ? (
                <div
                  className="rounded-lg border p-3.5 space-y-3"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-strong)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    {design.audioAttachment.kind === 'music' ? (
                      <Music className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                    ) : (
                      <Mic className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                    )}
                    <input
                      type="text"
                      maxLength={120}
                      value={design.audioAttachment.title}
                      onChange={(e) =>
                        updateDesign({
                          audioAttachment: {
                            ...design.audioAttachment!,
                            title: e.target.value,
                          },
                        })
                      }
                      placeholder="Titel der Sprachnachricht / Musik"
                      className="flex-1 px-2.5 py-1.5 rounded-md border text-xs bg-transparent"
                      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
                    />
                    <button
                      type="button"
                      onClick={() => updateDesign({ audioAttachment: null })}
                      aria-label="Audio entfernen"
                      className="p-1.5 rounded-md opacity-70 hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <audio
                    controls
                    preload="metadata"
                    src={design.audioAttachment.url}
                    className="w-full h-9"
                  />
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  {!isRecording ? (
                    <button
                      type="button"
                      disabled={uploadingAudio}
                      onClick={handleStartVoiceRecording}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium disabled:opacity-50 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-contrast)',
                      }}
                    >
                      <Mic className="w-3.5 h-3.5" />
                      {uploadingAudio ? 'Wird gespeichert …' : 'Sprachnachricht aufnehmen'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStopVoiceRecording}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-red-600 text-white cursor-pointer"
                    >
                      <Square className="w-3 h-3 fill-current" />
                      Aufnahme beenden ({String(Math.floor(recordingSec / 60)).padStart(2, '0')}:
                      {String(recordingSec % 60).padStart(2, '0')})
                    </button>
                  )}

                  <label
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer"
                    style={{
                      borderColor: 'var(--border-strong)',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--ink)',
                    }}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Audiodatei wählen
                    <input
                      type="file"
                      accept="audio/mpeg,audio/mp3,audio/mp4,audio/m4a,audio/ogg,audio/webm,audio/wav,.mp3,.m4a,.ogg,.webm,.wav"
                      disabled={uploadingAudio || isRecording}
                      onChange={handleAudioFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              )}

              {audioError && (
                <p className="text-xs text-red-600 dark:text-red-400">{audioError}</p>
              )}
            </div>

            {/* Interaktives Rubbelfeld (Geheim-P.S.) */}
            <div
              className="pt-5 border-t space-y-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <div>
                    <h3 className="text-sm font-semibold">Geheim-P.S. zum Freirubbeln</h3>
                    <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                      Versteckt eine Überraschung unter goldener Rubbelfolie im Brief
                    </p>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={Boolean(design.scratchSecret?.enabled)}
                    onChange={(e) =>
                      updateDesign({
                        scratchSecret: {
                          enabled: e.target.checked,
                          label:
                            design.scratchSecret?.label || 'Geheim-P.S. zum Freirubbeln',
                          secretText: design.scratchSecret?.secretText || '',
                          theme: design.scratchSecret?.theme || 'gold',
                        },
                      })
                    }
                    className="accent-[var(--accent)]"
                  />
                  Aktiv
                </label>
              </div>

              {design.scratchSecret?.enabled && (
                <div className="space-y-3">
                  <div>
                    <label
                      className="block text-xs mb-1"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      Überschrift über dem Rubbelfeld
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={design.scratchSecret.label}
                      onChange={(e) =>
                        updateDesign({
                          scratchSecret: {
                            ...design.scratchSecret!,
                            label: e.target.value,
                          },
                        })
                      }
                      placeholder="z. B. Rubbel dein Geheim-P.S. frei"
                      className="w-full px-3 py-2 rounded-lg border text-xs bg-transparent"
                      style={{ borderColor: 'var(--border)' }}
                    />
                  </div>
                  <div>
                    <label
                      className="block text-xs mb-1"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      Versteckte Nachricht (wird freigerubbelt)
                    </label>
                    <textarea
                      rows={3}
                      maxLength={600}
                      lang="de"
                      spellCheck={true}
                      value={design.scratchSecret.secretText}
                      onChange={(e) =>
                        updateDesign({
                          scratchSecret: {
                            ...design.scratchSecret!,
                            secretText: e.target.value,
                          },
                        })
                      }
                      placeholder="z. B. Gutschein für ein Candle-Light-Dinner heute Abend – nur wir zwei ♥"
                      className="w-full px-3 py-2 rounded-lg border text-xs bg-transparent leading-relaxed"
                      style={{ borderColor: 'var(--border)' }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                      Rubbelfolie:
                    </span>
                    {(
                      [
                        { id: 'gold', label: 'Gold' },
                        { id: 'rose', label: 'Roségold' },
                        { id: 'midnight', label: 'Mitternacht' },
                      ] as const
                    ).map((t) => {
                      const active = (design.scratchSecret?.theme || 'gold') === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            updateDesign({
                              scratchSecret: {
                                ...design.scratchSecret!,
                                theme: t.id,
                              },
                            })
                          }
                          className="px-2.5 py-1 rounded-md border text-xs cursor-pointer"
                          style={{
                            borderColor: active ? 'var(--accent)' : 'var(--border)',
                            backgroundColor: active ? 'var(--surface)' : 'transparent',
                            color: active ? 'var(--ink)' : 'var(--ink-muted)',
                          }}
                        >
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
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
                  onClick={() => {
                    setDeliveryMode('scheduled');
                    if (!scheduledAt) setScheduledAt(getDefaultScheduleDateTime());
                  }}
                  className="py-2 text-xs font-medium rounded-md cursor-pointer"
                  style={
                    deliveryMode === 'scheduled'
                      ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                      : { color: 'var(--ink-muted)' }
                  }
                >
                  Zu Datum &amp; Uhrzeit
                </button>
              </div>

              {deliveryMode === 'scheduled' && (
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                        Zustell-Datum
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60 pointer-events-none" />
                        <input
                          type="date"
                          value={splitDateTime(scheduledAt).date}
                          onChange={(e) =>
                            setScheduledAt(
                              combineDateTime(
                                e.target.value,
                                splitDateTime(scheduledAt).time || '20:00'
                              )
                            )
                          }
                          className="w-full pl-9 pr-3 py-2.5 rounded-lg border text-sm bg-transparent tabular-nums"
                          style={{ borderColor: 'var(--border)' }}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                        Uhrzeit
                      </label>
                      <div className="relative">
                        <Clock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60 pointer-events-none" />
                        <input
                          type="time"
                          value={splitDateTime(scheduledAt).time}
                          onChange={(e) =>
                            setScheduledAt(
                              combineDateTime(
                                splitDateTime(scheduledAt).date ||
                                  splitDateTime(getDefaultScheduleDateTime()).date,
                                e.target.value
                              )
                            )
                          }
                          className="w-full pl-9 pr-3 py-2.5 rounded-lg border text-sm bg-transparent tabular-nums"
                          style={{ borderColor: 'var(--border)' }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'Heute 20:00', val: () => buildQuickSchedule(0, 20, 0) },
                      { label: 'Heute 22:00', val: () => buildQuickSchedule(0, 22, 0) },
                      { label: 'Morgen 08:00', val: () => buildQuickSchedule(1, 8, 0) },
                      { label: 'Morgen 20:00', val: () => buildQuickSchedule(1, 20, 0) },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setScheduledAt(preset.val())}
                        className="px-2.5 py-1 text-xs rounded-md border cursor-pointer whitespace-nowrap"
                        style={{
                          borderColor: 'var(--border)',
                          backgroundColor: 'var(--surface)',
                          color: 'var(--ink)',
                        }}
                      >
                        {preset.label}
                      </button>
                    ))}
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

              {settings?.gmailNotice && (
                <div
                  className="rounded-lg border p-3 flex items-start gap-2 text-xs leading-relaxed"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--ink-muted)',
                  }}
                >
                  <Mail
                    className="w-3.5 h-3.5 shrink-0 mt-0.5"
                    style={{ color: 'var(--accent)' }}
                  />
                  <span>{settings.gmailNotice}</span>
                </div>
              )}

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
            onClick={openSendDialog}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity whitespace-nowrap disabled:opacity-50 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            <Send className="w-4 h-4" />
            {sending ? 'Wird versiegelt …' : 'Versiegeln & Zustellen'}
          </button>
        </div>
      </div>

      {/* Zustell-Dialog: Empfänger-E-Mail & Zustell-Uhrzeit direkt beim Senden wählen */}
      {showSendModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6"
          onClick={() => !sending && setShowSendModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <WaxSealVisual
                  colorId={design.sealColorId}
                  motifId={design.sealMotifId}
                  initials={design.sealInitials}
                  size="sm"
                />
                <div>
                  <h3 className="font-display text-2xl font-medium leading-tight">
                    Brief versiegeln &amp; zustellen
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    {title.trim() || 'Für meinen Lieblingsmenschen'} · Für{' '}
                    {recipientName.trim() || 'Schatz'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={sending}
                onClick={() => setShowSendModal(false)}
                aria-label="Schließen"
                className="p-1.5 rounded-lg opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                  An welche E-Mail-Adresse soll der Brief gehen?
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60 pointer-events-none" />
                  <input
                    type="email"
                    autoFocus
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="partner@beispiel.de (optional – sonst nur als Link)"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                    style={{ borderColor: 'var(--border-strong)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                  Deine E-Mail für die Öffnungs-Benachrichtigung
                </label>
                <input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="deine@email.de"
                  className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  Wann soll der Brief zugestellt werden?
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
                    onClick={() => {
                      setDeliveryMode('scheduled');
                      if (!scheduledAt) setScheduledAt(getDefaultScheduleDateTime());
                    }}
                    className="py-2 text-xs font-medium rounded-md cursor-pointer"
                    style={
                      deliveryMode === 'scheduled'
                        ? { backgroundColor: 'var(--card)', color: 'var(--ink)' }
                        : { color: 'var(--ink-muted)' }
                    }
                  >
                    Datum &amp; Uhrzeit wählen
                  </button>
                </div>

                {deliveryMode === 'scheduled' && (
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                          Datum
                        </label>
                        <div className="relative">
                          <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60 pointer-events-none" />
                          <input
                            type="date"
                            value={splitDateTime(scheduledAt).date}
                            onChange={(e) =>
                              setScheduledAt(
                                combineDateTime(
                                  e.target.value,
                                  splitDateTime(scheduledAt).time || '20:00'
                                )
                              )
                            }
                            className="w-full pl-9 pr-3 py-2.5 rounded-lg border text-sm bg-transparent tabular-nums"
                            style={{ borderColor: 'var(--border)' }}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                          Uhrzeit
                        </label>
                        <div className="relative">
                          <Clock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60 pointer-events-none" />
                          <input
                            type="time"
                            value={splitDateTime(scheduledAt).time}
                            onChange={(e) =>
                              setScheduledAt(
                                combineDateTime(
                                  splitDateTime(scheduledAt).date ||
                                    splitDateTime(getDefaultScheduleDateTime()).date,
                                  e.target.value
                                )
                              )
                            }
                            className="w-full pl-9 pr-3 py-2.5 rounded-lg border text-sm bg-transparent tabular-nums"
                            style={{ borderColor: 'var(--border)' }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: 'Heute 20:00', val: () => buildQuickSchedule(0, 20, 0) },
                        { label: 'Heute 22:00', val: () => buildQuickSchedule(0, 22, 0) },
                        { label: 'Morgen 08:00', val: () => buildQuickSchedule(1, 8, 0) },
                        { label: 'Morgen 20:00', val: () => buildQuickSchedule(1, 20, 0) },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setScheduledAt(preset.val())}
                          className="px-2.5 py-1 text-xs rounded-md border cursor-pointer whitespace-nowrap"
                          style={{
                            borderColor: 'var(--border)',
                            backgroundColor: 'var(--surface)',
                            color: 'var(--ink)',
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {settings?.gmailNotice && (
              <div
                className="rounded-lg border p-3 flex items-start gap-2 text-xs leading-relaxed"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--ink-muted)',
                }}
              >
                <Mail
                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                  style={{ color: 'var(--accent)' }}
                />
                <span>{settings.gmailNotice}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-700 dark:text-red-300">
                {errorMsg}
              </div>
            )}

            <div
              className="pt-4 border-t flex items-center justify-end gap-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <button
                type="button"
                disabled={sending}
                onClick={() => setShowSendModal(false)}
                className="px-4 py-2.5 rounded-lg border text-sm font-medium cursor-pointer"
                style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                Abbrechen
              </button>
              <button
                type="button"
                disabled={sending}
                onClick={handleDeliver}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                <Send className="w-4 h-4" />
                {sending
                  ? 'Wird versiegelt …'
                  : deliveryMode === 'scheduled'
                    ? 'Zustellung planen'
                    : 'Jetzt versiegeln & senden'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
