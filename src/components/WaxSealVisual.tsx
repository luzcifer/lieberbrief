import { getSealColorById } from '../data/catalog.ts';

interface WaxSealVisualProps {
  colorId: string;
  motifId: string;
  initials?: string;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  breaking?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

function SealMotifPath({
  motifId,
  color,
  initials,
}: {
  motifId: string;
  color: string;
  initials: string;
}) {
  switch (motifId) {
    case 'lippen':
      return (
        <g fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M27 50 C34 42 42 41 50 45 C58 41 66 42 73 50 C64 53 57 52 50 51 C43 52 36 53 27 50 Z" fill={color} fillOpacity="0.22" />
          <path d="M29 51 C37 61 63 61 71 51" />
        </g>
      );
    case 'rose':
      return (
        <g fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="50" cy="46" r="11" />
          <path d="M50 38 C55 38 58 42 56 47 C54 51 47 52 44 48 C42 45 45 41 49 42" />
          <path d="M50 57 L50 71" />
          <path d="M50 64 C44 63 40 60 39 56 C44 56 48 59 50 64 Z" />
          <path d="M50 66 C56 65 60 62 61 58 C56 58 52 61 50 66 Z" />
        </g>
      );
    case 'flamme':
      return (
        <path
          d="M50 27 C58 37 65 46 65 55 C65 64 58 71 50 71 C42 71 35 64 35 55 C35 48 39 42 44 37 C43 43 46 46 49 47 C47 41 48 33 50 27 Z"
          fill={color}
          fillOpacity="0.25"
          stroke={color}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
      );
    case 'schluessel':
      return (
        <g fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="50" cy="39" r="9" />
          <path d="M50 48 L50 71 M50 62 L58 62 M50 68 L56 68" />
        </g>
      );
    case 'unendlich':
      return (
        <path
          d="M35 50 C35 42 43 42 50 50 C57 58 65 58 65 50 C65 42 57 42 50 50 C43 58 35 58 35 50 Z"
          fill="none"
          stroke={color}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      );
    case 'initialen':
      return (
        <text
          x="50"
          y="56"
          textAnchor="middle"
          fill={color}
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontSize="22"
          fontWeight="600"
          letterSpacing="1.5"
        >
          {(initials || 'L&D').slice(0, 4).toUpperCase()}
        </text>
      );
    case 'herz':
    default:
      return (
        <path
          d="M50 68 C35 58 28 49 28 40 C28 33 34 28 40 28 C45 28 48 31 50 35 C52 31 55 28 60 28 C66 28 72 33 72 40 C72 49 65 58 50 68 Z"
          fill={color}
          fillOpacity="0.26"
          stroke={color}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      );
  }
}

export function WaxSealVisual({
  colorId,
  motifId,
  initials = 'L&D',
  size = 'md',
  interactive = false,
  breaking = false,
  onClick,
  ariaLabel = 'Wachssiegel',
}: WaxSealVisualProps) {
  const wax = getSealColorById(colorId);
  const pixelSize = size === 'sm' ? 54 : size === 'lg' ? 108 : 78;
  const gradId = `wax-grad-${colorId}-${size}-${motifId}`;

  const svg = (
    <svg
      width={pixelSize}
      height={pixelSize}
      viewBox="0 0 100 100"
      className={`drop-shadow-[0_6px_12px_rgba(12,6,6,0.38)] ${
        breaking ? 'animate-seal-crack' : ''
      }`}
      aria-hidden={interactive ? undefined : true}
    >
      <defs>
        <radialGradient id={gradId} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor={wax.highlight} />
          <stop offset="58%" stopColor={wax.base} />
          <stop offset="100%" stopColor={wax.shadow} />
        </radialGradient>
      </defs>
      {/* Organic hand-pressed wax blob */}
      <path
        d="M50 5 C62 4 74 9 82 18 C91 27 96 39 94 52 C92 65 88 77 78 85 C68 93 55 96 42 94 C29 92 17 86 11 74 C5 62 4 47 9 34 C14 21 25 11 38 7 C42 6 46 5 50 5 Z"
        fill={`url(#${gradId})`}
      />
      {/* Raised outer lip highlight */}
      <circle
        cx="50"
        cy="50"
        r="36"
        fill="none"
        stroke={wax.highlight}
        strokeWidth="2.2"
        opacity="0.65"
      />
      {/* Recessed stamp rim */}
      <circle
        cx="50"
        cy="50"
        r="32"
        fill={wax.shadow}
        fillOpacity="0.22"
        stroke={wax.shadow}
        strokeWidth="1.8"
      />
      <circle
        cx="50"
        cy="50"
        r="28"
        fill="none"
        stroke={wax.emboss}
        strokeWidth="0.9"
        strokeDasharray="2 3"
        opacity="0.55"
      />
      <SealMotifPath motifId={motifId} color={wax.emboss} initials={initials} />
    </svg>
  );

  if (interactive && onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className="group relative inline-flex items-center justify-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 cursor-pointer"
      >
        {svg}
      </button>
    );
  }

  return <div className="inline-flex items-center justify-center">{svg}</div>;
}
