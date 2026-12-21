import { Download, Heart, ImagePlus, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PHOTO_FILTERS, PHOTO_FRAMES, STICKERS } from '../data/catalog.ts';
import { api } from '../lib/api.ts';
import type { LovePhoto } from '../types.ts';

interface PhotoStudioViewProps {
  photos: LovePhoto[];
  onPhotoCreated: (photo: LovePhoto) => void;
  onPhotoDeleted: (id: string) => void;
  onAttachToNewLetter: (photoId: string) => void;
  onShowToast: (message: string) => void;
}

const PHOTO_STICKER_BADGES = STICKERS.filter((s) => s.kind === 'badge');

export function PhotoStudioView({
  photos,
  onPhotoCreated,
  onPhotoDeleted,
  onAttachToNewLetter,
  onShowToast,
}: PhotoStudioViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [frameId, setFrameId] = useState('polaroid');
  const [filterId, setFilterId] = useState('kerzenlicht');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(104);
  const [warmth, setWarmth] = useState(14);
  const [caption, setCaption] = useState('Nur wir zwei');
  const [showDate, setShowDate] = useState(true);
  const [stickerBadgeId, setStickerBadgeId] = useState<string>('badge-nur-fuer-dich');
  const [saving, setSaving] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<LovePhoto | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onShowToast('Bitte wähle eine Bilddatei (JPG, PNG oder WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setSourceImage(img);
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Render composed Love Photo onto Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 900;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;

    const isDarkFrame = frameId === 'samt-polaroid' || frameId === 'filmstreifen';
    const bgHex =
      frameId === 'samt-polaroid'
        ? '#1A1116'
        : frameId === 'filmstreifen'
          ? '#121010'
          : frameId === 'gold-atelier'
            ? '#FAF4EA'
            : '#FFFDF9';

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, W, H);

    // Compute image viewport by frame preset
    let padX = 54;
    let padTop = 58;
    let imgW = W - padX * 2;
    let imgH = 770;

    if (frameId === 'filmstreifen') {
      padX = 86;
      padTop = 76;
      imgW = W - padX * 2;
      imgH = 760;
      // Sprocket holes
      ctx.fillStyle = '#2B2527';
      for (let y = 36; y < H - 36; y += 54) {
        ctx.fillRect(24, y, 32, 24);
        ctx.fillRect(W - 56, y, 32, 24);
      }
    } else if (frameId === 'postkarte') {
      padX = 42;
      padTop = 42;
      imgW = W - padX * 2;
      imgH = 820;
    }

    // Draw gold double border for gold-atelier
    if (frameId === 'gold-atelier') {
      ctx.strokeStyle = 'rgba(184, 147, 82, 0.72)';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 24, W - 48, H - 48);
      ctx.strokeStyle = 'rgba(184, 147, 82, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(34, 34, W - 68, H - 68);
    }

    // Draw image area
    ctx.save();
    ctx.beginPath();
    ctx.rect(padX, padTop, imgW, imgH);
    ctx.clip();

    if (sourceImage) {
      const preset = PHOTO_FILTERS.find((f) => f.id === filterId) || PHOTO_FILTERS[0];
      const baseFilter = preset.cssFilter === 'none' ? '' : preset.cssFilter;
      ctx.filter = `${baseFilter} brightness(${brightness}%) contrast(${contrast}%) sepia(${warmth}%)`.trim();

      // Cover crop
      const scale = Math.max(imgW / sourceImage.width, imgH / sourceImage.height);
      const drawW = sourceImage.width * scale;
      const drawH = sourceImage.height * scale;
      const offsetX = padX + (imgW - drawW) / 2;
      const offsetY = padTop + (imgH - drawH) / 2;
      ctx.drawImage(sourceImage, offsetX, offsetY, drawW, drawH);
      ctx.filter = 'none';

      if (preset.tintColor) {
        ctx.fillStyle = preset.tintColor;
        ctx.fillRect(padX, padTop, imgW, imgH);
      }
    } else {
      const grad = ctx.createLinearGradient(padX, padTop, padX + imgW, padTop + imgH);
      grad.addColorStop(0, isDarkFrame ? '#2B1620' : '#EFE5D8');
      grad.addColorStop(1, isDarkFrame ? '#180D12' : '#E2D3C1');
      ctx.fillStyle = grad;
      ctx.fillRect(padX, padTop, imgW, imgH);

      ctx.fillStyle = isDarkFrame ? 'rgba(246,239,234,0.65)' : 'rgba(74,56,50,0.65)';
      ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Lade ein eigenes Foto hoch', W / 2, padTop + imgH / 2 - 8);
      ctx.font = '18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Polaroid, Rahmen, Filter & Sticker erscheinen live', W / 2, padTop + imgH / 2 + 32);
    }

    // Subtle vignette inside photo
    const vig = ctx.createRadialGradient(
      padX + imgW / 2,
      padTop + imgH / 2,
      imgW * 0.3,
      padX + imgW / 2,
      padTop + imgH / 2,
      imgW * 0.75
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(18,8,10,0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(padX, padTop, imgW, imgH);

    // Optional sticker stamp inside bottom-right of photo
    const badge = PHOTO_STICKER_BADGES.find((b) => b.id === stickerBadgeId);
    if (badge && badge.displayText) {
      ctx.save();
      ctx.font = 'italic 600 26px "Cormorant Garamond", Georgia, serif';
      const measured = ctx.measureText(badge.displayText).width;
      const bw = Math.max(190, Math.min(imgW - 40, measured + 48));
      const bh = 54;
      ctx.translate(padX + imgW - bw / 2 - 26, padTop + imgH - 54);
      ctx.rotate(-0.07);
      ctx.fillStyle = badge.bg || '#2A1019';
      ctx.strokeStyle = badge.color;
      ctx.lineWidth = 2;
      ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
      ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
      ctx.fillStyle = badge.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge.displayText, 0, 1);
      ctx.restore();
    }

    ctx.restore();

    // Caption & date in bottom margin
    const textPrimary = isDarkFrame ? '#F4E9E0' : '#261C19';
    const textMuted = isDarkFrame ? '#B8A09A' : '#7A675E';

    if (caption.trim()) {
      ctx.fillStyle = textPrimary;
      ctx.font = 'italic 46px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(caption.trim().slice(0, 46), W / 2, padTop + imgH + 92);
    }

    if (showDate) {
      const dateStr = new Intl.DateTimeFormat('de-DE', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }).format(new Date());
      ctx.fillStyle = textMuted;
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(dateStr, W / 2, padTop + imgH + 144);
    }

    if (frameId === 'postkarte') {
      ctx.strokeStyle = 'rgba(122, 31, 48, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(W - 92, H - 96, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(122, 31, 48, 0.7)';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LIEBESPOST', W - 92, H - 92);
    }
  }, [sourceImage, frameId, filterId, brightness, contrast, warmth, caption, showDate, stickerBadgeId]);

  const handleSaveToGallery = async () => {
    if (!sourceImage || !canvasRef.current) {
      onShowToast('Bitte lade zuerst ein eigenes Foto hoch.');
      return;
    }
    setSaving(true);
    try {
      const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.9);
      const res = await api.uploadPhoto({
        imageDataUrl: dataUrl,
        caption: caption.trim(),
        frameId,
        filterId,
      });
      onPhotoCreated(res.photo);
      onShowToast('Liebesfoto wurde gespeichert und steht für Briefe bereit.');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Speichern fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPng = () => {
    if (!sourceImage || !canvasRef.current) {
      onShowToast('Bitte lade zuerst ein eigenes Foto hoch.');
      return;
    }
    const link = document.createElement('a');
    link.download = `liebesfoto-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deletePhoto(id);
      onPhotoDeleted(id);
      if (lightboxPhoto?.id === id) setLightboxPhoto(null);
      onShowToast('Foto wurde entfernt.');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Löschen fehlgeschlagen.');
    }
  };

  return (
    <div className="space-y-12">
      {/* Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Canvas Stage */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files[0]);
            }}
            className="w-full rounded-xl border p-6 sm:p-8 flex flex-col items-center justify-center"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <canvas
              ref={canvasRef}
              onClick={() => !sourceImage && fileInputRef.current?.click()}
              className={`w-full max-w-[400px] h-auto rounded-[4px] shadow-[0_20px_50px_rgba(14,8,8,0.28)] ${
                !sourceImage ? 'cursor-pointer' : ''
              }`}
            />

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--card)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink)',
                }}
              >
                <Upload className="w-3.5 h-3.5" />
                {sourceImage ? 'Anderes Foto wählen' : 'Foto hochladen'}
              </button>
              <button
                type="button"
                disabled={!sourceImage}
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-medium disabled:opacity-45 cursor-pointer"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <Download className="w-3.5 h-3.5" />
                PNG laden
              </button>
            </div>
          </div>
        </div>

        {/* Studio Controls */}
        <div
          className="lg:col-span-6 rounded-xl border p-6 space-y-6"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div>
            <h2 className="font-display text-3xl font-medium">Liebesfoto-Studio</h2>
            <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
              Verwandle gemeinsame Momente in sinnliche Polaroids, Filmstreifen oder Erinnerungskarten für deine Briefe.
            </p>
          </div>

          {/* Frames */}
          <div>
            <p className="text-xs font-semibold mb-2.5">Rahmen-Stil</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PHOTO_FRAMES.map((frame) => {
                const selected = frameId === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setFrameId(frame.id)}
                    className="p-2.5 rounded-lg border text-left cursor-pointer"
                    style={{
                      borderColor: selected ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: selected ? 'var(--surface)' : 'transparent',
                    }}
                  >
                    <p className="text-xs font-medium">{frame.name}</p>
                    <p className="text-[11px] truncate" style={{ color: 'var(--ink-muted)' }}>
                      {frame.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mood Filters */}
          <div>
            <p className="text-xs font-semibold mb-2.5">Stimmungs-Filter</p>
            <div className="flex flex-wrap gap-2">
              {PHOTO_FILTERS.map((f) => {
                const selected = filterId === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterId(f.id)}
                    className="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
                    style={{
                      borderColor: selected ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: selected ? 'var(--surface)' : 'transparent',
                    }}
                  >
                    {f.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fine Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                <span>Helligkeit</span>
                <span className="tabular-nums">{brightness}%</span>
              </div>
              <input
                type="range"
                min={70}
                max={130}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                <span>Kontrast</span>
                <span className="tabular-nums">{contrast}%</span>
              </div>
              <input
                type="range"
                min={75}
                max={140}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--ink-muted)' }}>
                <span>Wärme</span>
                <span className="tabular-nums">{warmth}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={55}
                value={warmth}
                onChange={(e) => setWarmth(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
          </div>

          {/* Caption & Sticker stamp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                Handschrift-Notiz auf dem Rahmen
              </label>
              <input
                type="text"
                maxLength={46}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="z. B. Unsere schönste Nacht"
                className="w-full px-3.5 py-2 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--border)' }}
              />
              <label className="inline-flex items-center gap-2 mt-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={showDate}
                  onChange={(e) => setShowDate(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                Heutiges Datum mit aufdrucken
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                Aufkleber / Stempel auf dem Foto
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setStickerBadgeId('')}
                  className="px-2.5 py-1 rounded-md border text-xs cursor-pointer"
                  style={{
                    borderColor: stickerBadgeId === '' ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: stickerBadgeId === '' ? 'var(--surface)' : 'transparent',
                  }}
                >
                  Keiner
                </button>
                {PHOTO_STICKER_BADGES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setStickerBadgeId(b.id)}
                    className="px-2.5 py-1 rounded-md border text-xs cursor-pointer"
                    style={{
                      borderColor: stickerBadgeId === b.id ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: stickerBadgeId === b.id ? 'var(--surface)' : 'transparent',
                    }}
                  >
                    {b.displayText}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!sourceImage || saving}
            onClick={handleSaveToGallery}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-medium transition-opacity disabled:opacity-45 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            <ImagePlus className="w-4 h-4" />
            {saving ? 'Wird gespeichert …' : 'In Liebesfoto-Galerie speichern'}
          </button>
        </div>
      </div>

      {/* Saved Love Photos Gallery */}
      <section className="space-y-4">
        <div className="flex items-end justify-between border-b pb-3" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h3 className="font-display text-2xl font-medium">Deine Liebesfoto-Galerie</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              {photos.length} gespeicherte Erinnerungen · Bereit zum Einlegen in deine Liebesbriefe
            </p>
          </div>
        </div>

        {photos.length === 0 ? (
          <div
            className="rounded-xl border p-10 text-center"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
          >
            <p className="font-display text-xl">Noch keine Liebesfotos gespeichert</p>
            <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
              Lade oben ein Foto hoch, wähle deinen Lieblingsrahmen und speichere es direkt hier.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="rounded-xl border overflow-hidden flex flex-col"
                style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
              >
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="aspect-[5/6] overflow-hidden cursor-pointer bg-black/5"
                >
                  <img
                    src={photo.url}
                    alt={photo.caption || 'Liebesfoto'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </button>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {photo.caption || 'Ohne Titel'}
                    </p>
                    <p className="text-xs tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                      {new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium' }).format(
                        new Date(photo.createdAt)
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onAttachToNewLetter(photo.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer whitespace-nowrap"
                      style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}
                    >
                      <Heart className="w-3 h-3" />
                      In Brief
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(photo.id)}
                      aria-label="Foto löschen"
                      className="p-1.5 rounded-md border opacity-75 hover:opacity-100 cursor-pointer"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="max-w-lg w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.caption || 'Liebesfoto'}
              referrerPolicy="no-referrer"
              className="w-full max-h-[78vh] object-contain rounded-md shadow-2xl"
            />
            <div className="flex items-center justify-between text-white text-sm">
              <span className="font-display italic text-xl">
                {lightboxPhoto.caption || 'Liebesfoto'}
              </span>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs cursor-pointer"
              >
                Schließen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
