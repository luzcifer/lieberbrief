import { useState } from 'react';
import { getStampById } from '../data/catalog.ts';

interface StampVisualProps {
  stampId: string;
  size?: 'sm' | 'md' | 'lg';
  postmarkCity?: string;
  showPostmark?: boolean;
  dateLabel?: string;
}

function StampSvgArtwork({
  svgKey,
  ink,
}: {
  svgKey: NonNullable<ReturnType<typeof getStampById>['svgKey']>;
  ink: string;
}) {
  switch (svgKey) {
    case 'heartbeat':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <path
            d="M50 76 C28 61 18 47 18 35 C18 24 27 17 36 17 C43 17 48 21 50 26 C52 21 57 17 64 17 C73 17 82 24 82 35 C82 47 72 61 50 76 Z"
            fill="none"
            stroke={ink}
            strokeWidth="2"
            opacity="0.88"
          />
          <path
            d="M12 50 L32 50 L39 36 L47 64 L55 42 L61 50 L88 50"
            fill="none"
            stroke={ink}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'forbidden':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <path
            d="M46 22 C44 38 38 50 35 58 M48 22 C56 36 63 46 66 56"
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M46 22 C54 17 64 18 68 24 C60 28 52 27 46 22 Z"
            fill={ink}
            opacity="0.7"
          />
          <circle cx="34" cy="67" r="14" fill={ink} opacity="0.88" />
          <circle cx="65" cy="65" r="14" fill={ink} opacity="0.78" />
          <path
            d="M29 63 C30 59 33 58 35 58 M60 61 C61 57 64 56 66 56"
            stroke="#fff"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.6"
          />
        </svg>
      );
    case 'hands':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <path
            d="M12 66 C26 60 36 48 47 48 C52 48 54 52 49 55 C45 58 37 62 34 66"
            fill="none"
            stroke={ink}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M88 38 C74 44 64 56 53 56 C48 56 46 52 51 49 C56 45 64 41 68 37"
            fill="none"
            stroke={ink}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="50" cy="30" r="3" fill={ink} opacity="0.65" />
          <path
            d="M50 18 L50 23 M38 25 L42 28 M62 25 L58 28"
            stroke={ink}
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.6"
          />
        </svg>
      );
    case 'candle':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <path
            d="M50 16 C56 26 59 32 50 40 C41 32 44 26 50 16 Z"
            fill={ink}
            opacity="0.92"
          />
          <rect
            x="40"
            y="44"
            width="20"
            height="36"
            rx="3"
            fill="none"
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M40 50 C44 54 46 50 50 53 C54 56 57 51 60 52"
            fill="none"
            stroke={ink}
            strokeWidth="1.6"
          />
          <ellipse cx="50" cy="83" rx="22" ry="4" fill="none" stroke={ink} strokeWidth="1.6" />
        </svg>
      );
    case 'keyhole':
    default:
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <ellipse cx="50" cy="50" rx="30" ry="37" fill="none" stroke={ink} strokeWidth="1.8" />
          <ellipse
            cx="50"
            cy="50"
            rx="24"
            ry="31"
            fill="none"
            stroke={ink}
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <circle cx="50" cy="42" r="8" fill={ink} />
          <path d="M46 47 L43 68 L57 68 L54 47 Z" fill={ink} />
        </svg>
      );
  }
}

export function StampVisual({
  stampId,
  size = 'md',
  postmarkCity,
  showPostmark = false,
  dateLabel,
}: StampVisualProps) {
  const stamp = getStampById(stampId);
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-[74px] h-[90px]'
      : size === 'lg'
        ? 'w-[172px] h-[208px]'
        : 'w-[104px] h-[126px]';

  const dateText =
    dateLabel ||
    new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    }).format(new Date());

  return (
    <div className="relative inline-flex items-center justify-center select-none">
      <div
        className={`${dims} relative rounded-[3px] p-[5px] shadow-[0_6px_18px_rgba(18,10,8,0.18)] transition-transform duration-200`}
        style={{
          backgroundColor: '#FAF5EB',
          backgroundImage:
            'radial-gradient(circle, transparent 48%, #FAF5EB 52%)',
          border: '1px dashed rgba(90, 68, 52, 0.42)',
        }}
      >
        <div
          className="relative w-full h-full overflow-hidden flex flex-col justify-between border"
          style={{
            backgroundColor: stamp.accentBg,
            borderColor: 'rgba(130, 102, 76, 0.35)',
          }}
        >
          {stamp.imageUrl && !imgFailed ? (
            <img
              src={stamp.imageUrl}
              alt={stamp.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 p-2 flex items-center justify-center">
              <StampSvgArtwork
                svgKey={stamp.svgKey || 'heartbeat'}
                ink={stamp.accentInk}
              />
            </div>
          )}

          {/* Subtle postage denomination & atelier mark */}
          <div
            className="relative z-10 flex items-center justify-between px-1.5 pt-1"
            style={{
              background: stamp.imageUrl
                ? 'linear-gradient(180deg, rgba(16,10,12,0.58) 0%, transparent 100%)'
                : 'transparent',
            }}
          >
            <span
              className={`font-ui font-semibold tracking-wider tabular-nums ${
                size === 'sm' ? 'text-[7px]' : size === 'lg' ? 'text-[11px]' : 'text-[8px]'
              }`}
              style={{ color: stamp.imageUrl ? '#FAF4EA' : stamp.accentInk }}
            >
              LIEBESPOST
            </span>
            <span
              className={`font-ui font-bold tabular-nums ${
                size === 'sm' ? 'text-[7px]' : size === 'lg' ? 'text-[11px]' : 'text-[8px]'
              }`}
              style={{ color: stamp.imageUrl ? '#F3D6A4' : stamp.accentInk }}
            >
              {stamp.valueLabel}
            </span>
          </div>

          <div
            className="relative z-10 px-1.5 pb-1 text-center"
            style={{
              background: stamp.imageUrl
                ? 'linear-gradient(0deg, rgba(16,10,12,0.68) 0%, transparent 100%)'
                : 'transparent',
            }}
          >
            <span
              className={`font-display italic block truncate ${
                size === 'sm' ? 'text-[8px]' : size === 'lg' ? 'text-[13px]' : 'text-[9px]'
              }`}
              style={{ color: stamp.imageUrl ? '#FDF6EC' : stamp.accentInk }}
            >
              {stamp.name}
            </span>
          </div>
        </div>
      </div>

      {/* Optional circular postal cancellation mark */}
      {showPostmark && (
        <div
          className={`pointer-events-none absolute -left-8 -bottom-3 rounded-full border border-dashed flex flex-col items-center justify-center -rotate-12 opacity-75 ${
            size === 'lg' ? 'w-20 h-20 text-[9px]' : 'w-14 h-14 text-[7px]'
          }`}
          style={{
            borderColor: '#4A3631',
            color: '#4A3631',
            backgroundColor: 'rgba(255, 250, 244, 0.35)',
          }}
        >
          <span className="font-ui font-semibold tracking-widest uppercase truncate max-w-[85%]">
            {postmarkCity || 'WIEN'}
          </span>
          <span className="w-8 h-[1px] bg-current my-0.5 opacity-60" />
          <span className="font-ui tabular-nums">{dateText}</span>
        </div>
      )}
    </div>
  );
}
