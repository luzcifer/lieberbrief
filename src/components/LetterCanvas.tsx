import { Mic, Minus, Music, Plus, RotateCcw, RotateCw, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { getBackgroundById, getPaperById } from '../data/catalog.ts';
import type { LetterDesign, LovePhoto, PlacedSticker } from '../types.ts';
import { ScratchOffCard } from './ScratchOffCard.tsx';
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
  selectedStickerId?: string | null;
  onSelectSticker?: (id: string | null) => void;
  onMoveSticker?: (id: string, x: number, y: number) => void;
  onUpdateSticker?: (
    id: string,
    patch: Partial<Pick<PlacedSticker, 'x' | 'y' | 'rotation' | 'scale'>>
  ) => void;
  onRemoveSticker?: (id: string) => void;
  onSealClick?: () => void;
  sealBreaking?: boolean;
}

function normalizeRotation(deg: number): number {
  let angle = Math.round(deg) % 360;
  if (angle > 180) angle -= 360;
  if (angle < -180) angle += 360;
  return angle;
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

  if (frameId === 'zauber-pergament') {
    const gold = '#B68934';
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-[3px]"
          style={{ borderColor: `${gold}78` }}
        />
        <div
          className="absolute inset-1.5 border rounded-[2px]"
          style={{ borderColor: `${color}45` }}
        />
        {/* Four magical golden corner stars */}
        {[
          'top-1 left-1',
          'top-1 right-1',
          'bottom-1 left-1',
          'bottom-1 right-1',
        ].map((pos) => (
          <svg
            key={pos}
            viewBox="0 0 24 24"
            className={`absolute ${pos} w-4 h-4`}
            aria-hidden="true"
          >
            <path
              d="M12 2 L14.2 9.2 L21.5 11.5 L14.2 13.8 L12 21 L9.8 13.8 L2.5 11.5 L9.8 9.2 Z"
              fill={gold}
              opacity="0.88"
            />
          </svg>
        ))}
        <div
          className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 text-xs font-display tracking-widest"
          style={{ color: gold }}
        >
          ✦ ✧ ✦
        </div>
        <div
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 text-xs font-display tracking-widest"
          style={{ color: gold }}
        >
          ✦ ✧ ✦
        </div>
      </div>
    );
  }

  if (frameId === 'poke-herzrahmen') {
    const rose = '#E64B6C';
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-lg"
          style={{ borderColor: `${rose}55` }}
        />
        <div
          className="absolute inset-1.5 border border-dashed rounded-md"
          style={{ borderColor: '#E5AE2288' }}
        />
        {[
          '-top-1.5 -left-1.5',
          '-top-1.5 -right-1.5',
          '-bottom-1.5 -left-1.5',
          '-bottom-1.5 -right-1.5',
        ].map((pos) => (
          <svg
            key={pos}
            viewBox="0 0 24 24"
            className={`absolute ${pos} w-5 h-5`}
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" fill="#FFFDF7" stroke={rose} strokeWidth="1.6" />
            <path d="M3 12 A9 9 0 0 1 21 12 Z" fill={rose} opacity="0.78" />
            <line x1="3" y1="12" x2="21" y2="12" stroke="#36222B" strokeWidth="1.6" />
            <circle cx="12" cy="12" r="3.2" fill="#FFF" stroke="#36222B" strokeWidth="1.4" />
            <circle cx="12" cy="12" r="1.4" fill={rose} />
          </svg>
        ))}
      </div>
    );
  }

  if (frameId === 'lovecraft-eldritch') {
    const eldritch = '#1F4D3F';
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-[2px]"
          style={{ borderColor: `${eldritch}88` }}
        />
        <div
          className="absolute inset-2 border border-dashed rounded-[1px]"
          style={{ borderColor: `${eldritch}55` }}
        />
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 text-xs font-lovecraft tracking-[0.22em]"
          style={{ color: eldritch }}
        >
          ✦ ✶ ✦
        </div>
        <div
          className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2 text-xs font-lovecraft tracking-[0.22em]"
          style={{ color: eldritch }}
        >
          ✦ ✶ ✦
        </div>
      </div>
    );
  }

  if (frameId === 'yoga-lotusrahmen') {
    const sage = '#4D7B6A';
    return (
      <div className="pointer-events-none absolute inset-4">
        <div
          className="absolute inset-0 border rounded-lg"
          style={{ borderColor: `${sage}66` }}
        />
        <div
          className="absolute inset-2 border rounded-md"
          style={{ borderColor: `${sage}33` }}
        />
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 text-xs tracking-widest"
          style={{ color: sage }}
        >
          ❁ ॐ ❁
        </div>
        <div
          className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-3 text-xs tracking-widest"
          style={{ color: sage }}
        >
          ❁ ✦ ❁
        </div>
      </div>
    );
  }

  if (frameId === 'weihnachten-mistel') {
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-[3px]"
          style={{ borderColor: '#8E1B2488' }}
        />
        <div
          className="absolute inset-1.5 border rounded-[2px]"
          style={{ borderColor: '#C59A4688' }}
        />
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 text-xs tracking-[0.2em]"
          style={{ color: '#B5842A' }}
        >
          ★ ❄ ★
        </div>
        <div
          className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2 text-xs tracking-[0.2em]"
          style={{ color: '#1E4F37' }}
        >
          ✦ ♥ ✦
        </div>
      </div>
    );
  }

  if (frameId === 'fruehling-blueten') {
    const blossom = '#C85A7C';
    return (
      <div className="pointer-events-none absolute inset-4">
        <div
          className="absolute inset-0 border rounded-md"
          style={{ borderColor: `${blossom}66` }}
        />
        {['top-1 left-1.5', 'top-1 right-1.5', 'bottom-1 left-1.5', 'bottom-1 right-1.5'].map((pos) => (
          <span
            key={pos}
            className={`absolute ${pos} text-xs`}
            style={{ color: blossom }}
          >
            ✿
          </span>
        ))}
      </div>
    );
  }

  if (frameId === 'sommer-sonnenstrahl') {
    const sun = '#D97822';
    return (
      <div className="pointer-events-none absolute inset-4">
        <div
          className="absolute inset-0 border-2 rounded-md"
          style={{ borderColor: `${sun}66` }}
        />
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 text-xs tracking-widest"
          style={{ color: sun }}
        >
          ☀ ✦ ☀
        </div>
        <div
          className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2 text-xs tracking-widest"
          style={{ color: '#2F8CB5' }}
        >
          〰 ♥ 〰
        </div>
      </div>
    );
  }

  if (frameId === 'herbst-laubrahmen') {
    const copper = '#A8491D';
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-[3px]"
          style={{ borderColor: `${copper}77` }}
        />
        <div
          className="absolute inset-1.5 border border-dashed rounded-[2px]"
          style={{ borderColor: '#C98A3266' }}
        />
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 text-xs tracking-widest"
          style={{ color: copper }}
        >
          ❦ ✦ ❦
        </div>
      </div>
    );
  }

  if (frameId === 'winter-eisblume') {
    const ice = '#3A6E9E';
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-[3px]"
          style={{ borderColor: `${ice}66` }}
        />
        <div
          className="absolute inset-1.5 border rounded-[2px]"
          style={{ borderColor: `${ice}38` }}
        />
        {['top-1 left-1.5', 'top-1 right-1.5', 'bottom-1 left-1.5', 'bottom-1 right-1.5'].map((pos) => (
          <span
            key={pos}
            className={`absolute ${pos} text-xs`}
            style={{ color: ice }}
          >
            ❄
          </span>
        ))}
      </div>
    );
  }

  if (frameId === 'anime-sternrahmen') {
    const pink = '#DF4884';
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-lg"
          style={{ borderColor: `${pink}66` }}
        />
        <div
          className="absolute inset-1.5 border border-dashed rounded-md"
          style={{ borderColor: '#7682D966' }}
        />
        {['top-1 left-1.5', 'top-1 right-1.5', 'bottom-1 left-1.5', 'bottom-1 right-1.5'].map((pos) => (
          <span
            key={pos}
            className={`absolute ${pos} text-xs`}
            style={{ color: pink }}
          >
            ✿
          </span>
        ))}
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 text-xs tracking-widest"
          style={{ color: '#6E79D6' }}
        >
          ✦ ★ ✦
        </div>
      </div>
    );
  }

  if (frameId === 'mustang-chrom') {
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-[3px]"
          style={{ borderColor: '#1A2D4F99' }}
        />
        <div
          className="absolute inset-1.5 border rounded-[2px]"
          style={{ borderColor: '#B81D2488' }}
        />
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 text-[10px] font-harley-body tracking-[0.26em] uppercase"
          style={{ color: '#B81D24' }}
        >
          ★ GT · V8 ★
        </div>
      </div>
    );
  }

  if (frameId === 'motorrad-nieten') {
    const orange = '#E57424';
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-[4px]"
          style={{ borderColor: `${orange}88` }}
        />
        <div
          className="absolute inset-2 border border-dashed rounded-[2px]"
          style={{ borderColor: '#C7A15A66' }}
        />
        {['top-1 left-1', 'top-1 right-1', 'bottom-1 left-1', 'bottom-1 right-1'].map((pos) => (
          <span
            key={pos}
            className={`absolute ${pos} w-2.5 h-2.5 rounded-full border`}
            style={{ backgroundColor: '#D6CFC7', borderColor: '#5C4D43' }}
          />
        ))}
      </div>
    );
  }

  if (frameId === 'hdr-elbenranke') {
    const gold = '#9A6F26';
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-[3px]"
          style={{ borderColor: `${gold}88` }}
        />
        <div
          className="absolute inset-1.5 border rounded-[2px]"
          style={{ borderColor: '#2C4A3466' }}
        />
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 text-xs font-hdr-head tracking-[0.24em]"
          style={{ color: gold }}
        >
          ✦ ◯ ✦
        </div>
        <div
          className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2 text-xs font-hdr-head tracking-[0.24em]"
          style={{ color: '#2C4A34' }}
        >
          ❦ ✦ ❦
        </div>
      </div>
    );
  }

  if (frameId === 'avatar-vier-elemente') {
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-[4px]"
          style={{ borderColor: '#2A7CA866' }}
        />
        <div
          className="absolute inset-1.5 border rounded-[2px]"
          style={{ borderColor: '#D96B2748' }}
        />
        <span className="absolute top-1 left-2 text-xs" style={{ color: '#3996C8' }}>〰</span>
        <span className="absolute top-1 right-2 text-xs" style={{ color: '#D96B27' }}>🔥</span>
        <span className="absolute bottom-1 left-2 text-xs" style={{ color: '#4E8F52' }}>◆</span>
        <span className="absolute bottom-1 right-2 text-xs" style={{ color: '#C89B42' }}>🌀</span>
      </div>
    );
  }

  if (frameId === 'disney-sternenstaub') {
    const gold = '#D9A426';
    return (
      <div className="pointer-events-none absolute inset-3.5">
        <div
          className="absolute inset-0 border-2 rounded-xl"
          style={{ borderColor: '#3A58B866' }}
        />
        <div
          className="absolute inset-1.5 border rounded-lg"
          style={{ borderColor: `${gold}77` }}
        />
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 text-xs tracking-[0.25em]"
          style={{ color: gold }}
        >
          ✧ ★ ✧
        </div>
        <div
          className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2 text-xs tracking-[0.25em]"
          style={{ color: '#3A58B8' }}
        >
          ✦ ♥ ✦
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
  selectedStickerId = null,
  onSelectSticker,
  onMoveSticker,
  onUpdateSticker,
  onRemoveSticker,
  onSealClick,
  sealBreaking = false,
}: LetterCanvasProps) {
  const paper = getPaperById(design.paperId);
  const bg = getBackgroundById(design.backgroundId);
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [rotatingState, setRotatingState] = useState<{
    id: string;
    centerX: number;
    centerY: number;
    startPointerAngle: number;
    startRotation: number;
  } | null>(null);

  const activeStickers: PlacedSticker[] =
    mode === 'envelope'
      ? design.envelopeStickers || []
      : design.stickers || [];

  const handleStickerPatch = (
    id: string,
    patch: Partial<Pick<PlacedSticker, 'x' | 'y' | 'rotation' | 'scale'>>
  ) => {
    if (onUpdateSticker) {
      onUpdateSticker(id, patch);
    } else if (
      onMoveSticker &&
      typeof patch.x === 'number' &&
      typeof patch.y === 'number'
    ) {
      onMoveSticker(id, patch.x, patch.y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!editableStickers || !containerRef.current) return;

    if (rotatingState) {
      const currentAngle =
        (Math.atan2(
          e.clientY - rotatingState.centerY,
          e.clientX - rotatingState.centerX
        ) *
          180) /
        Math.PI;
      const nextRotation = normalizeRotation(
        rotatingState.startRotation +
          (currentAngle - rotatingState.startPointerAngle)
      );
      handleStickerPatch(rotatingState.id, { rotation: nextRotation });
      return;
    }

    if (!draggingId) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(
      5,
      Math.min(95, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const y = Math.max(
      5,
      Math.min(95, ((e.clientY - rect.top) / rect.height) * 100)
    );
    handleStickerPatch(draggingId, { x: Math.round(x), y: Math.round(y) });
  };

  const stopInteractions = () => {
    setDraggingId(null);
    setRotatingState(null);
  };

  const startRotateDrag = (
    e: React.PointerEvent<HTMLButtonElement>,
    item: PlacedSticker
  ) => {
    if (!editableStickers || !containerRef.current) return;
    e.stopPropagation();
    e.preventDefault();
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + (item.x / 100) * rect.width;
    const centerY = rect.top + (item.y / 100) * rect.height;
    const startPointerAngle =
      (Math.atan2(e.clientY - centerY, e.clientX - centerX) * 180) / Math.PI;
    onSelectSticker?.(item.id);
    setRotatingState({
      id: item.id,
      centerX,
      centerY,
      startPointerAngle,
      startRotation: item.rotation,
    });
  };

  const renderStickerLayer = () =>
    activeStickers.map((item) => {
      const isSelected = editableStickers && selectedStickerId === item.id;
      const isActive =
        isSelected || draggingId === item.id || rotatingState?.id === item.id;

      return (
        <div
          key={item.id}
          onPointerDown={(e) => {
            if (!editableStickers) return;
            e.stopPropagation();
            onSelectSticker?.(item.id);
            setDraggingId(item.id);
          }}
          onClick={(e) => {
            if (!editableStickers) return;
            e.stopPropagation();
            onSelectSticker?.(item.id);
          }}
          className={`absolute group touch-none ${
            editableStickers
              ? 'z-30 cursor-grab active:cursor-grabbing'
              : 'z-20 pointer-events-none'
          }`}
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {/* Rotated & scaled sticker artwork */}
          <div
            className={`relative transition-shadow ${
              isActive
                ? 'ring-2 ring-dashed ring-rose-500/80 rounded-lg p-1'
                : editableStickers
                  ? 'hover:ring-1 hover:ring-rose-400/60 rounded-lg p-1'
                  : ''
            }`}
            style={{
              transform: `scale(${item.scale}) rotate(${item.rotation}deg)`,
            }}
          >
            <StickerVisual stickerId={item.stickerId} />
          </div>

          {/* Direct Drag-to-Rotate Handle (top center, stays upright) */}
          {editableStickers && (
            <button
              type="button"
              onPointerDown={(e) => startRotateDrag(e, item)}
              title="Ziehen zum Drehen"
              aria-label="Sticker drehen"
              className={`${
                isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              } focus-visible:opacity-100 transition-opacity absolute -top-7 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-neutral-900/90 text-white shadow-md border border-white/25 flex items-center justify-center cursor-grab active:cursor-grabbing`}
            >
              <RotateCw className="w-3 h-3" />
            </button>
          )}

          {/* Compact Upright Quick-Controls Bar for Selected Sticker */}
          {editableStickers && isActive && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="absolute -bottom-9 left-1/2 -translate-x-1/2 flex items-center gap-0.5 px-1.5 py-1 rounded-full bg-neutral-900/92 text-white shadow-lg border border-white/15 whitespace-nowrap"
            >
              <button
                type="button"
                onClick={() =>
                  handleStickerPatch(item.id, {
                    rotation: normalizeRotation(item.rotation - 15),
                  })
                }
                title="15° nach links drehen"
                aria-label="Nach links drehen"
                className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <span className="text-[10px] font-ui tabular-nums px-1 opacity-85">
                {item.rotation}°
              </span>
              <button
                type="button"
                onClick={() =>
                  handleStickerPatch(item.id, {
                    rotation: normalizeRotation(item.rotation + 15),
                  })
                }
                title="15° nach rechts drehen"
                aria-label="Nach rechts drehen"
                className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <RotateCw className="w-3 h-3" />
              </button>
              <span className="w-px h-3 bg-white/20 mx-0.5" aria-hidden="true" />
              <button
                type="button"
                onClick={() =>
                  handleStickerPatch(item.id, {
                    scale: Math.max(0.6, Number((item.scale - 0.15).toFixed(2))),
                  })
                }
                title="Verkleinern"
                aria-label="Sticker verkleinern"
                className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() =>
                  handleStickerPatch(item.id, {
                    scale: Math.min(2, Number((item.scale + 0.15).toFixed(2))),
                  })
                }
                title="Vergrößern"
                aria-label="Sticker vergrößern"
                className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
              {onRemoveSticker && (
                <>
                  <span className="w-px h-3 bg-white/20 mx-0.5" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => onRemoveSticker(item.id)}
                    title="Sticker entfernen"
                    aria-label="Sticker entfernen"
                    className="w-6 h-6 rounded-full hover:bg-rose-600/80 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
          )}

          {/* Quick hover remove button when not selected */}
          {editableStickers && !isActive && onRemoveSticker && (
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
      );
    });

  const formattedDate =
    dateLabel ||
    new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date());

  const headingFontClass =
    design.fontStyle === 'lovecraft'
      ? 'font-lovecraft'
      : design.fontStyle === 'disney'
        ? 'font-disney'
        : design.fontStyle === 'comic'
          ? 'font-comic-head'
          : design.fontStyle === 'harley'
            ? 'font-harley-head'
            : design.fontStyle === 'hdr'
              ? 'font-hdr-head'
              : design.fontStyle === 'anime'
                ? 'font-anime'
                : 'font-display';

  const bodyFontClass =
    design.fontStyle === 'lovecraft'
      ? 'font-lovecraft text-[18px] leading-[1.82]'
      : design.fontStyle === 'disney'
        ? 'font-disney text-[18px] leading-[1.82]'
        : design.fontStyle === 'comic'
          ? 'font-comic-body text-[17px] leading-[1.78] font-medium'
          : design.fontStyle === 'harley'
            ? 'font-harley-body text-[16px] leading-[1.82]'
            : design.fontStyle === 'hdr'
              ? 'font-hdr-body text-[15.5px] leading-[1.9]'
              : design.fontStyle === 'anime'
                ? 'font-anime text-[15.5px] leading-[1.85]'
                : design.fontStyle === 'italic'
                  ? 'font-display italic text-[19px] leading-[1.75]'
                  : design.fontStyle === 'sans'
                    ? 'font-ui text-[15px] leading-[1.8]'
                    : 'font-display text-[19px] leading-[1.75]';

  const closingLabel =
    typeof design.closingText === 'string' && design.closingText.trim().length > 0
      ? design.closingText.trim()
      : 'In Liebe & Leidenschaft,';

  return (
    <div
      className="print-letter-stage relative w-full rounded-xl overflow-hidden p-6 sm:p-10 flex items-center justify-center min-h-[540px]"
      style={{
        background: bg.styleBg,
      }}
      onClick={() => {
        if (editableStickers) onSelectSticker?.(null);
      }}
    >
      {bg.imageUrl && (
        <img
          src={bg.imageUrl}
          alt={bg.name}
          referrerPolicy="no-referrer"
          className="no-print pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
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
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onPointerUp={stopInteractions}
          onPointerLeave={stopInteractions}
          onClick={(e) => {
            e.stopPropagation();
            if (editableStickers) onSelectSticker?.(null);
          }}
          className="relative z-10 w-full max-w-[540px] aspect-[1.52/1] rounded-md shadow-[0_24px_60px_rgba(12,6,6,0.42)] border flex flex-col justify-between p-6 sm:p-8"
          style={{
            background: paper.textureGradient,
            color: paper.textColor,
            borderColor: paper.borderColor,
          }}
        >
          {/* Decorative envelope flap V-fold lines (confined inside rounded border) */}
          <div className="pointer-events-none absolute inset-0 rounded-md overflow-hidden">
            <svg
              className="w-full h-full"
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
          </div>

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
          <div
            className={`relative flex flex-col items-center justify-center my-1 ${
              editableStickers ? 'z-20' : 'z-30'
            }`}
          >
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

          {/* Envelope Stickers Overlay */}
          {renderStickerLayer()}
        </div>
      ) : (
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onPointerUp={stopInteractions}
          onPointerLeave={stopInteractions}
          onClick={(e) => {
            e.stopPropagation();
            if (editableStickers) onSelectSticker?.(null);
          }}
          className="print-letter-sheet relative z-10 w-full max-w-[650px] rounded-md shadow-[0_24px_60px_rgba(12,6,6,0.36)] border px-8 sm:px-14 py-12 sm:py-16"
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
              <h2 className={`${headingFontClass} text-3xl sm:text-4xl font-medium mt-2 leading-tight`}>
                {title || 'Für meinen Lieblingsmenschen'}
              </h2>
            </div>
            <div className="shrink-0">
              <StampVisual stampId={design.stampId} size="sm" />
            </div>
          </div>

          {/* Salutation */}
          <p
            className={`relative z-10 ${headingFontClass} italic text-xl mb-5`}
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

          {/* Optional Attached Voice Note or Music Clip */}
          {design.audioAttachment?.url && (
            <div
              className="no-print relative z-10 mt-9 rounded-lg border p-4 space-y-2.5"
              style={{
                borderColor: `${paper.accentColor}44`,
                backgroundColor: `${paper.accentColor}0D`,
              }}
            >
              <div className="flex items-center gap-2 text-xs font-medium">
                {design.audioAttachment.kind === 'music' ? (
                  <Music className="w-4 h-4 shrink-0" style={{ color: paper.accentColor }} />
                ) : (
                  <Mic className="w-4 h-4 shrink-0" style={{ color: paper.accentColor }} />
                )}
                <span className="truncate">
                  {design.audioAttachment.title ||
                    (design.audioAttachment.kind === 'music'
                      ? 'Musik-Gruß für dich'
                      : 'Persönliche Sprachnachricht')}
                </span>
              </div>
              <audio
                controls
                preload="metadata"
                src={design.audioAttachment.url}
                className="w-full h-10"
              />
            </div>
          )}

          {/* Signature & miniature wax seal */}
          <div
            className="relative z-10 mt-12 pt-6 border-t flex items-end justify-between gap-4"
            style={{ borderColor: `${paper.borderColor}` }}
          >
            <div>
              <p
                className={`${headingFontClass} italic text-lg`}
                style={{ color: paper.mutedColor }}
              >
                {closingLabel}
              </p>
              <p className={`${headingFontClass} text-2xl font-medium mt-1`}>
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

          {/* Optional Interactive Scratch-Off Secret P.S. */}
          {design.scratchSecret?.enabled && design.scratchSecret.secretText.trim() && (
            <ScratchOffCard
              label={design.scratchSecret.label || 'Geheim-P.S. zum Freirubbeln'}
              secretText={design.scratchSecret.secretText}
              theme={design.scratchSecret.theme || 'gold'}
              accentColor={paper.accentColor}
              previewMode={editableStickers}
            />
          )}

          {/* Placed Letter Stickers Overlay */}
          {renderStickerLayer()}
        </div>
      )}
    </div>
  );
}
