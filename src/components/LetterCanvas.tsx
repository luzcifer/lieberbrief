import { X } from 'lucide-react';
import { useRef, useState } from 'react';
import { getBackgroundById, getPaperById } from '../data/catalog.ts';
import type { LetterDesign, LovePhoto } from '../types.ts';
import { StampVisual } from './StampVisual.tsx';
import { StickerVisual } from './StickerVisual.tsx';
import { WaxSealVisual } from './WaxSealVisual.tsx';

interface LetterCanvasProps {
  mode: 'letter' | 'envelope';
  title: string;
  recipientName: string;
  senderName: string;
  body: string;
  poem: string;
  design: LetterDesign;
  photos: LovePhoto[];
  dateLabel?: string;
  editableStickers?: boolean;
  onMoveSticker?: (id: string, x: number, y: number) => void;
  onRemoveSticker?: (id: string) => void;
  onSealClick?: () => void;
  sealBreaking?: boolean;
}

function FrameOverlay({ frameId, color }: { frameId: string; color: string }) {
  if (frameId === 'rahmenlos') return null;

  if (frameId === 'gold-doppellinie') {
    return (
      <>
        <div
          className="pointer-events-none absolute inset-3.5 border rounded-[2px]"
          style={{ borderColor: `${color}66` }}
        />
        <div
          className="pointer-events-none absolute inset-5 border rounded-[1px]"
          style={{ borderColor: `${color}38` }}
        />
      </>
    );
  }

  if (frameId === 'samt-borduere') {
    return (
      <div
        className="pointer-events-none absolute inset-4 border border-dashed rounded-[4px]"
        style={{ borderColor: `${color}70` }}
      />
    );
  }

  if (frameId === 'botanik-linie') {
    return (
      <div
        className="pointer-events-none absolute inset-4 border"
        style={{ borderColor: `${color}45` }}
      >
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 text-sm font-display"
          style={{ color }}
        >
          ❦
        </div>
        <div
          className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-3 text-sm font-display"
          style={{ color }}
        >
          ❦
        </div>
      </div>
    );
  }

  // jugendstil-ecken
  return (
    <div className="pointer-events-none absolute inset-4">
      <div
        className="absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2"
        style={{ borderColor: `${color}85` }}
      />
      <div
        className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2"
        style={{ borderColor: `${color}85` }}
      />
      <div
        className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2"
        style={{ borderColor: `${color}85` }}
      />
      <div
        className="absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2"
        style={{ borderColor: `${color}85` }}
      />
      <div
        className="absolute inset-2 border"
        style={{ borderColor: `${color}30` }}
      />
    </div>
  );
}

export function LetterCanvas({
  mode,
  title,
  recipientName,
  senderName,
  body,
  poem,
  design,
  photos,
  dateLabel,
  editableStickers = false,
  onMoveSticker,
  onRemoveSticker,
  onSealClick,
  sealBreaking = false,
}: LetterCanvasProps) {
  const paper = getPaperById(design.paperId);
  const bg = getBackgroundById(design.backgroundId);
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !editableStickers || !onMoveSticker || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(6, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));
    onMoveSticker(draggingId, Math.round(x), Math.round(y));
  };

  const formattedDate =
    dateLabel ||
    new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date());

  const bodyFontClass =
    design.fontStyle === 'italic'
      ? 'font-display italic text-[19px] leading-[1.75]'
      : design.fontStyle === 'sans'
        ? 'font-ui text-[15px] leading-[1.8]'
        : 'font-display text-[19px] leading-[1.75]';

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden p-6 sm:p-10 flex items-center justify-center min-h-[540px]"
      style={{
        background: bg.styleBg,
      }}
    >
      {bg.imageUrl && (
        <img
          src={bg.imageUrl}
          alt={bg.name}
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
        />
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: bg.isDark
            ? 'radial-gradient(circle at center, transparent 30%, rgba(10,5,7,0.45) 100%)'
            : 'radial-gradient(circle at center, transparent 45%, rgba(45,30,20,0.08) 100%)',
        }}
      />

      {mode === 'envelope' ? (
        <div
          className="relative z-10 w-full max-w-[540px] aspect-[1.52/1] rounded-md shadow-[0_24px_60px_rgba(12,6,6,0.42)] border overflow-hidden flex flex-col justify-between p-6 sm:p-8"
          style={{
            background: paper.textureGradient,
            color: paper.textColor,
            borderColor: paper.borderColor,
          }}
        >
          {/* Decorative envelope flap V-fold lines */}
          <svg
            className="pointer-events-none absolute inset-0 w-full h-full"
            viewBox="0 0 540 355"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 0 L270 176 L540 0"
              fill="none"
              stroke={paper.borderColor}
              strokeWidth="1.5"
            />
            <path
              d="M0 355 L205 190 M540 355 L335 190"
              fill="none"
              stroke={paper.borderColor}
              strokeWidth="1.2"
              opacity="0.7"
            />
          </svg>

          {/* Top row: sender & stamp with postmark */}
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="text-xs leading-relaxed">
              <p
                className="font-ui text-[11px] tracking-wider uppercase"
                style={{ color: paper.mutedColor }}
              >
                Von
              </p>
              <p className="font-display text-lg font-medium">
                {senderName || 'Dein Lieblingsmensch'}
              </p>
            </div>
            <StampVisual
              stampId={design.stampId}
              size="md"
              postmarkCity={design.postmarkCity}
              showPostmark
            />
          </div>

          {/* Center wax seal */}
          <div className="relative z-20 flex flex-col items-center justify-center my-1">
            <WaxSealVisual
              colorId={design.sealColorId}
              motifId={design.sealMotifId}
              initials={design.sealInitials}
              size="lg"
              interactive={Boolean(onSealClick)}
              breaking={sealBreaking}
              onClick={onSealClick}
              ariaLabel="Wachssiegel brechen und Brief öffnen"
            />
          </div>

          {/* Bottom recipient address */}
          <div className="relative z-10 flex items-end justify-between gap-4">
            <div>
              <p
                className="font-ui text-[11px] tracking-wider uppercase"
                style={{ color: paper.mutedColor }}
              >
                Für
              </p>
              <p className="font-display text-2xl sm:text-3xl font-medium leading-tight">
                {recipientName || 'Mein Herz'}
              </p>
              <p
                className="font-display italic text-sm mt-0.5"
                style={{ color: paper.mutedColor }}
              >
                {title || 'Ein geheimer Liebesbrief'}
              </p>
            </div>
            <div
              className="text-right font-ui text-[11px] tabular-nums"
              style={{ color: paper.mutedColor }}
            >
              {design.postmarkCity || 'Wien'} · {formattedDate}
            </div>
          </div>
        </div>
      ) : (
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDraggingId(null)}
          onPointerLeave={() => setDraggingId(null)}
          className="relative z-10 w-full max-w-[650px] rounded-md shadow-[0_24px_60px_rgba(12,6,6,0.36)] border px-8 sm:px-14 py-12 sm:py-16"
          style={{
            background: paper.textureGradient,
            color: paper.textColor,
            borderColor: paper.borderColor,
          }}
        >
          <FrameOverlay frameId={design.frameId} color={paper.accentColor} />

          {/* Header with date & compact stamp */}
          <div className="relative z-10 flex items-start justify-between gap-6 mb-8">
            <div>
              <p
                className="font-ui text-xs tracking-wide tabular-nums"
                style={{ color: paper.mutedColor }}
              >
                {design.postmarkCity || 'Wien'} · {formattedDate}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium mt-2 leading-tight">
                {title || 'Für meinen Lieblingsmenschen'}
              </h2>
            </div>
            <div className="shrink-0">
              <StampVisual stampId={design.stampId} size="sm" />
            </div>
          </div>

          {/* Salutation */}
          <p
            className="relative z-10 font-display italic text-xl mb-5"
            style={{ color: paper.accentColor }}
          >
            Liebste/r {recipientName || 'Schatz'},
          </p>

          {/* Letter prose */}
          <div className={`relative z-10 whitespace-pre-wrap ${bodyFontClass}`}>
            {body ||
              'Hier stehen deine persönlichen Worte voller Liebe, Nähe und gemeinsamer Erinnerungen …'}
          </div>

          {/* Optional AI / Personal Poem block */}
          {poem.trim() && (
            <div
              className="relative z-10 my-9 py-6 px-6 rounded-sm border text-center"
              style={{
                borderColor: `${paper.accentColor}38`,
                backgroundColor: `${paper.accentColor}09`,
              }}
            >
              <p
                className="font-ui text-[11px] tracking-widest uppercase mb-3"
                style={{ color: paper.mutedColor }}
              >
                Dein persönliches Gedicht
              </p>
              <p className="font-display italic text-xl leading-[1.85] whitespace-pre-wrap">
                {poem}
              </p>
            </div>
          )}

          {/* Attached Love Photos tucked into the letter */}
          {photos.length > 0 && (
            <div className="relative z-10 mt-10 mb-8">
              <p
                className="font-ui text-xs mb-4"
                style={{ color: paper.mutedColor }}
              >
                Beigelegte Liebesfotos
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {photos.map((photo, idx) => (
                  <figure
                    key={photo.id}
                    className="bg-white p-2.5 pb-4 rounded-[3px] shadow-[0_8px_22px_rgba(18,10,8,0.18)] border border-black/10"
                    style={{
                      transform: idx % 2 === 0 ? 'rotate(-1.2deg)' : 'rotate(1.2deg)',
                    }}
                  >
                    <img
                      src={photo.url}
                      alt={photo.caption || 'Liebesfoto'}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[4/3] object-cover rounded-[1px]"
                    />
                    {photo.caption && (
                      <figcaption className="mt-2.5 text-center font-display italic text-base text-[#2b1f1c]">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </div>
          )}

          {/* Signature & miniature wax seal */}
          <div className="relative z-10 mt-12 pt-6 border-t flex items-end justify-between gap-4" style={{ borderColor: `${paper.borderColor}` }}>
            <div>
              <p className="font-display italic text-lg" style={{ color: paper.mutedColor }}>
                In Liebe &amp; Leidenschaft,
              </p>
              <p className="font-display text-2xl font-medium mt-1">
                {senderName || 'Dein Herz'}
              </p>
            </div>
            <WaxSealVisual
              colorId={design.sealColorId}
              motifId={design.sealMotifId}
              initials={design.sealInitials}
              size="sm"
            />
          </div>

          {/* Placed Stickers Overlay */}
          {design.stickers.map((item) => (
            <div
              key={item.id}
              onPointerDown={(e) => {
                if (!editableStickers) return;
                e.stopPropagation();
                setDraggingId(item.id);
              }}
              className={`absolute z-20 group ${
                editableStickers ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
              }`}
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                transform: `translate(-50%, -50%) scale(${item.scale}) rotate(${item.rotation}deg)`,
              }}
            >
              <StickerVisual stickerId={item.stickerId} />
              {editableStickers && onRemoveSticker && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveSticker(item.id);
                  }}
                  aria-label="Sticker entfernen"
                  className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity absolute -top-2 -right-2 w-5 h-5 rounded-full bg-black/80 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
