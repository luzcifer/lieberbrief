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
    case 'hp-owl':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          {/* Stars */}
          <path d="M20 26 L22 30 L26 32 L22 34 L20 38 L18 34 L14 32 L18 30 Z" fill={ink} opacity="0.8" />
          <circle cx="80" cy="28" r="2.2" fill={ink} opacity="0.7" />
          <circle cx="76" cy="40" r="1.4" fill={ink} opacity="0.55" />
          {/* Cute Owl Silhouette */}
          <ellipse cx="50" cy="54" rx="20" ry="23" fill="#FAF6EE" stroke={ink} strokeWidth="2" />
          <circle cx="50" cy="36" r="15" fill="#FFFDF8" stroke={ink} strokeWidth="2" />
          <path d="M35 51 C27 55 27 66 36 69 M65 51 C73 55 73 66 64 69" fill="#EFE4D2" stroke={ink} strokeWidth="1.8" />
          {/* Eyes & Beak */}
          <circle cx="44" cy="36" r="3" fill="#231829" />
          <circle cx="56" cy="36" r="3" fill="#231829" />
          <circle cx="45" cy="35" r="1" fill="#FFF" />
          <circle cx="57" cy="35" r="1" fill="#FFF" />
          <circle cx="39" cy="40" r="2.6" fill="#F28FA8" opacity="0.75" />
          <circle cx="61" cy="40" r="2.6" fill="#F28FA8" opacity="0.75" />
          <path d="M47 41 L50 45 L53 41 Z" fill="#D99438" />
          {/* Tiny Love Letter */}
          <rect x="38" y="52" width="24" height="16" rx="2" fill="#FBF2DE" stroke="#8C1D35" strokeWidth="1.5" />
          <path d="M38 53 L50 61 L62 53" fill="none" stroke="#8C1D35" strokeWidth="1.4" />
          <circle cx="50" cy="60" r="2.6" fill="#B51E37" />
        </svg>
      );
    case 'hp-potion':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          {/* Floating Heart Vapor */}
          <path d="M42 26 C39 23 39 19 42 19 C44 19 45 20 46 22 C47 20 48 19 50 19 C53 19 53 23 50 26 L46 30 Z" fill="#F7A7C2" />
          <path d="M58 22 C56 20 56 17 58 17 C59.5 17 60.5 18 61 19 C61.5 18 62.5 17 64 17 C66 17 66 20 64 22 L61 25 Z" fill={ink} opacity="0.85" />
          {/* Cork & Bottle Neck */}
          <rect x="44" y="29" width="12" height="7" rx="1.5" fill="#C9985A" />
          <rect x="42" y="35" width="16" height="6" rx="2" fill="none" stroke={ink} strokeWidth="2" />
          {/* Heart-shaped Potion Flask */}
          <path
            d="M50 78 C31 67 24 57 24 47 C24 40 30 35 37 35 C42 35 46 38 50 42 C54 38 58 35 63 35 C70 35 76 40 76 47 C76 57 69 67 50 78 Z"
            fill="#E34F83"
            fillOpacity="0.65"
            stroke={ink}
            strokeWidth="2.2"
          />
          <path d="M33 48 C34 43 38 41 42 42" fill="none" stroke="#FFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'pk-loveball':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          {/* Top Pink Half */}
          <path d="M22 50 A28 28 0 0 1 78 50 Z" fill="#F2729B" stroke="#2D1E28" strokeWidth="2.4" />
          {/* Bottom White Half */}
          <path d="M22 50 A28 28 0 0 0 78 50 Z" fill="#FFFFFF" stroke="#2D1E28" strokeWidth="2.4" />
          {/* Heart on Top */}
          <path d="M50 42 C44 37 40 34 40 30 C40 27 42.5 25 45.5 25 C47.5 25 49 26.2 50 28 C51 26.2 52.5 25 54.5 25 C57.5 25 60 27 60 30 C60 34 56 37 50 42 Z" fill="#FFE6EE" />
          {/* Center Band & Heart Button */}
          <line x1="22" y1="50" x2="78" y2="50" stroke="#2D1E28" strokeWidth="3.6" />
          <circle cx="50" cy="50" r="9.5" fill="#FFFFFF" stroke="#2D1E28" strokeWidth="2.8" />
          <circle cx="50" cy="50" r="4.8" fill="#E94A78" />
          {/* Sparkles */}
          <path d="M22 25 L24 29 L28 31 L24 33 L22 37 L20 33 L16 31 L20 29 Z" fill="#F4B731" />
          <circle cx="79" cy="27" r="2.2" fill="#E94A78" />
        </svg>
      );
    case 'pk-pikachu':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          {/* Ears */}
          <path d="M34 40 L22 18 L43 32 Z" fill="#F7C932" stroke="#3B2412" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M22 18 L31 24 L27 30 Z" fill="#2A201B" />
          <path d="M66 40 L78 18 L57 32 Z" fill="#F7C932" stroke="#3B2412" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M78 18 L69 24 L73 30 Z" fill="#2A201B" />
          {/* Round Chibi Head */}
          <ellipse cx="50" cy="55" rx="25" ry="22" fill="#F7C932" stroke="#3B2412" strokeWidth="2.2" />
          {/* Eyes */}
          <circle cx="40" cy="51" r="3.8" fill="#2A1D15" />
          <circle cx="60" cy="51" r="3.8" fill="#2A1D15" />
          <circle cx="41.2" cy="49.6" r="1.4" fill="#FFF" />
          <circle cx="61.2" cy="49.6" r="1.4" fill="#FFF" />
          {/* Red Cheeks */}
          <circle cx="32" cy="59" r="5" fill="#EE4B4B" />
          <circle cx="68" cy="59" r="5" fill="#EE4B4B" />
          {/* Cute Smile */}
          <path d="M46 57 Q50 61 54 57" fill="none" stroke="#3B2412" strokeWidth="1.9" strokeLinecap="round" />
          {/* Floating Heart */}
          <path d="M50 32 C46 29 44 26.5 44 24.5 C44 22.8 45.4 21.5 47 21.5 C48.2 21.5 49.3 22.2 50 23.3 C50.7 22.2 51.8 21.5 53 21.5 C54.6 21.5 56 22.8 56 24.5 C56 26.5 54 29 50 32 Z" fill="#E63956" />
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
