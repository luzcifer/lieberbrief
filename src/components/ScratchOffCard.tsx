import { RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface ScratchOffCardProps {
  label: string;
  secretText: string;
  theme?: 'gold' | 'rose' | 'midnight';
  accentColor?: string;
  previewMode?: boolean;
}

const FOIL_THEMES: Record<
  'gold' | 'rose' | 'midnight',
  { stops: [string, string, string]; text: string; border: string; bg: string }
> = {
  gold: {
    stops: ['#DFC178', '#B88D3D', '#E8CF8C'],
    text: '#4C360F',
    border: '#B88D3D',
    bg: 'rgba(184, 141, 61, 0.1)',
  },
  rose: {
    stops: ['#EAB7BE', '#C9788A', '#F2C6CD'],
    text: '#581E2C',
    border: '#C9788A',
    bg: 'rgba(201, 120, 138, 0.1)',
  },
  midnight: {
    stops: ['#49527A', '#262C47', '#5E6894'],
    text: '#F5E8C8',
    border: '#49527A',
    bg: 'rgba(54, 62, 98, 0.12)',
  },
};

export function ScratchOffCard({
  label,
  secretText,
  theme = 'gold',
  accentColor,
  previewMode = false,
}: ScratchOffCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);

  const [revealed, setRevealed] = useState(false);

  const palette = FOIL_THEMES[theme] || FOIL_THEMES.gold;

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(260, Math.round(rect.width));
    const height = Math.max(108, Math.round(rect.height));

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, palette.stops[0]);
    grad.addColorStop(0.5, palette.stops[1]);
    grad.addColorStop(1, palette.stops[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle metallic diagonal shimmer lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    for (let x = -height; x < width + height; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height * 0.65, height);
      ctx.stroke();
    }

    // Center prompt label
    ctx.fillStyle = palette.text;
    ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦ Hier mit Finger oder Maus freirubbeln ✦', width / 2, height / 2);

    strokeCountRef.current = 0;
  }, [palette]);

  useEffect(() => {
    if (!revealed) {
      paintFoil();
    }
  }, [revealed, paintFoil, secretText, theme]);

  const checkRevealRatio = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    if (width === 0 || height === 0) return;

    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    const step = 16; // sample every 4th pixel for speed
    let sampled = 0;
    for (let i = 3; i < data.length; i += step) {
      sampled += 1;
      if (data[i] < 40) cleared += 1;
    }
    if (sampled > 0 && cleared / sampled >= 0.44) {
      setRevealed(true);
    }
  }, []);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 10 === 0) {
      checkRevealRatio();
    }
  };

  return (
    <div
      className="relative z-10 mt-8 rounded-lg border p-4 sm:p-5 space-y-3"
      style={{
        borderColor: `${palette.border}70`,
        backgroundColor: palette.bg,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wide">
          <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor || palette.border }} />
          <span>{label || 'Geheim-P.S. zum Freirubbeln'}</span>
        </div>
        <div className="flex items-center gap-2 no-print">
          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="text-[11px] underline underline-offset-4 opacity-80 hover:opacity-100 cursor-pointer"
            >
              Sofort aufdecken
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setRevealed(false)}
              className="inline-flex items-center gap-1 text-[11px] underline underline-offset-4 opacity-80 hover:opacity-100 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              {previewMode ? 'Folie neu testen' : 'Nochmal verdecken'}
            </button>
          )}
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative rounded-md overflow-hidden border min-h-[108px] flex items-center justify-center px-5 py-4 text-center select-none"
        style={{
          borderColor: `${palette.border}55`,
          backgroundColor: 'rgba(255, 253, 249, 0.85)',
        }}
      >
        <p className="font-display italic text-lg sm:text-xl leading-relaxed whitespace-pre-wrap text-[#241A18]">
          {secretText}
        </p>

        {!revealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              e.stopPropagation();
              isDrawingRef.current = true;
              (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current) return;
              e.stopPropagation();
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (!isDrawingRef.current) return;
              e.stopPropagation();
              isDrawingRef.current = false;
              checkRevealRatio();
            }}
            onPointerCancel={() => {
              isDrawingRef.current = false;
            }}
            className="no-print absolute inset-0 w-full h-full touch-none cursor-crosshair"
            aria-label="Rubbelfeld zum Freirubbeln"
          />
        )}
      </div>
    </div>
  );
}
