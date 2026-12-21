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
    case 'zauber-wappen':
      return (
        <g fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          {/* Shield */}
          <path
            d="M32 31 L68 31 L68 50 C68 62 59 69 50 73 C41 69 32 62 32 50 Z"
            fill={color}
            fillOpacity="0.14"
          />
          {/* Classic Crest H */}
          <path d="M42 40 L42 60 M58 40 L58 60 M42 50 L58 50" strokeWidth="2.6" />
          {/* Little Star & Heart Top */}
          <path d="M50 23 L51.4 26.2 L54.8 27 L51.4 27.8 L50 31 L48.6 27.8 L45.2 27 L48.6 26.2 Z" fill={color} stroke="none" />
        </g>
      );
    case 'zauber-brille':
      return (
        <g fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          {/* Lightning Scar */}
          <path d="M51 27 L46 37 L53 37 L48 45" strokeWidth="2.4" />
          {/* Round Glasses */}
          <circle cx="38" cy="56" r="10" fill={color} fillOpacity="0.14" />
          <circle cx="62" cy="56" r="10" fill={color} fillOpacity="0.14" />
          <path d="M48 56 Q50 53 52 56" />
          {/* Small Heart Inside Bridge */}
          <path
            d="M50 69 C46 66 44 64 44 62 C44 60.5 45.2 59.5 46.8 59.5 C48 59.5 49.2 60.2 50 61.3 C50.8 60.2 52 59.5 53.2 59.5 C54.8 59.5 56 60.5 56 62 C56 64 54 66 50 69 Z"
            fill={color}
            stroke="none"
          />
        </g>
      );
    case 'zauber-herz':
      return (
        <g fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Magical Triangle + Circle + Wand */}
          <path d="M50 27 L71 66 L29 66 Z" fill={color} fillOpacity="0.12" />
          <circle cx="50" cy="54" r="11" />
          <path d="M50 27 L50 66" />
          {/* Tiny Heart Center */}
          <path
            d="M50 58 C47 55.8 45.5 54 45.5 52.5 C45.5 51.2 46.5 50.2 47.8 50.2 C48.7 50.2 49.5 50.7 50 51.6 C50.5 50.7 51.3 50.2 52.2 50.2 C53.5 50.2 54.5 51.2 54.5 52.5 C54.5 54 53 55.8 50 58 Z"
            fill={color}
            stroke="none"
          />
        </g>
      );
    case 'poke-herzball':
      return (
        <g fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          {/* Outer Pokeball Circle */}
          <circle cx="50" cy="50" r="22" fill={color} fillOpacity="0.12" />
          {/* Middle Split Line */}
          <path d="M28 50 L41 50 M59 50 L72 50" strokeWidth="2.6" />
          {/* Center Ring */}
          <circle cx="50" cy="50" r="9" />
          {/* Heart Button */}
          <path
            d="M50 54.5 C46.8 52.2 45 50.4 45 48.8 C45 47.4 46.1 46.4 47.5 46.4 C48.5 46.4 49.4 47 50 47.9 C50.6 47 51.5 46.4 52.5 46.4 C53.9 46.4 55 47.4 55 48.8 C55 50.4 53.2 52.2 50 54.5 Z"
            fill={color}
            stroke="none"
          />
        </g>
      );
    case 'poke-pikachu':
      return (
        <g fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Pikachu Ears */}
          <path d="M39 42 L30 25 L46 37" fill={color} fillOpacity="0.18" />
          <path d="M61 42 L70 25 L54 37" fill={color} fillOpacity="0.18" />
          {/* Cute Round Face */}
          <ellipse cx="50" cy="53" rx="17" ry="15" fill={color} fillOpacity="0.14" />
          {/* Eyes & Cheeks */}
          <circle cx="43.5" cy="50" r="2.2" fill={color} stroke="none" />
          <circle cx="56.5" cy="50" r="2.2" fill={color} stroke="none" />
          <circle cx="38" cy="56" r="2.8" fill={color} fillOpacity="0.55" stroke="none" />
          <circle cx="62" cy="56" r="2.8" fill={color} fillOpacity="0.55" stroke="none" />
          {/* Cute Smile */}
          <path d="M47 55 Q50 58 53 55" strokeWidth="1.9" />
          {/* Small Heart Above */}
          <path
            d="M50 35 C47.5 33 46.2 31.5 46.2 30.2 C46.2 29.1 47.1 28.2 48.2 28.2 C49 28.2 49.6 28.7 50 29.4 C50.4 28.7 51 28.2 51.8 28.2 C52.9 28.2 53.8 29.1 53.8 30.2 C53.8 31.5 52.5 33 50 35 Z"
            fill={color}
            stroke="none"
          />
        </g>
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
