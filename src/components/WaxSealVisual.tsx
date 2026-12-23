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
    case 'lovecraft-cthulhu':
      return (
        <g fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M35 46 C26 42 25 51 31 55 M65 46 C74 42 75 51 69 55" />
          <ellipse cx="50" cy="43" rx="14" ry="12" fill={color} fillOpacity="0.16" />
          <circle cx="45" cy="42" r="2" fill={color} stroke="none" />
          <circle cx="55" cy="42" r="2" fill={color} stroke="none" />
          <path d="M40 52 C38 61 36 66 40 69 M46 54 C46 63 45 68 48 70 M54 54 C54 63 55 68 52 70 M60 52 C62 61 64 66 60 69" />
        </g>
      );
    case 'lovecraft-stern':
      return (
        <g fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M50 26 L56 44 L73 44 L59 54 L64 71 L50 61 L36 71 L41 54 L27 44 L44 44 Z" fill={color} fillOpacity="0.14" />
          <path d="M50 38 C53 45 53 55 50 62 C47 55 47 45 50 38 Z" fill={color} fillOpacity="0.32" />
        </g>
      );
    case 'yoga-lotus':
      return (
        <g fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M50 30 C44 41 44 53 50 63 C56 53 56 41 50 30 Z" fill={color} fillOpacity="0.2" />
          <path d="M50 63 C38 60 31 50 33 39 C41 42 47 50 50 63 Z" fill={color} fillOpacity="0.14" />
          <path d="M50 63 C62 60 69 50 67 39 C59 42 53 50 50 63 Z" fill={color} fillOpacity="0.14" />
          <path d="M50 63 C34 66 26 60 25 53 M50 63 C66 66 74 60 75 53" />
          <line x1="30" y1="69" x2="70" y2="69" />
        </g>
      );
    case 'yoga-om':
      return (
        <text
          x="50"
          y="61"
          textAnchor="middle"
          fill={color}
          fontFamily="Georgia, serif"
          fontSize="36"
          fontWeight="600"
        >
          ॐ
        </text>
      );
    case 'weihnachten-stern':
      return (
        <g fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M50 25 L54 44 L73 50 L54 56 L50 75 L46 56 L27 50 L46 44 Z" fill={color} fillOpacity="0.2" />
          <path d="M36 36 L64 64 M64 36 L36 64" strokeWidth="1.5" opacity="0.8" />
        </g>
      );
    case 'weihnachten-tanne':
      return (
        <g fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M50 27 L37 44 L43 44 L33 59 L67 59 L57 44 L63 44 Z" fill={color} fillOpacity="0.18" />
          <path d="M50 59 L50 70 M44 70 L56 70" />
        </g>
      );
    case 'fruehling-bluete':
      return (
        <g fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M50 50 C44 39 46 30 50 28 C54 30 56 39 50 50 Z"
              fill={color}
              fillOpacity="0.18"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="4" fill={color} />
        </g>
      );
    case 'sommer-sonne':
      return (
        <g fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <circle cx="50" cy="50" r="11" fill={color} fillOpacity="0.2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="27"
              x2="50"
              y2="34"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
        </g>
      );
    case 'herbst-blatt':
      return (
        <g fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M50 27 L55 39 L67 35 L62 47 L72 52 L60 59 L62 66 L51 62 L50 73 L49 62 L38 66 L40 59 L28 52 L38 47 L33 35 L45 39 Z"
            fill={color}
            fillOpacity="0.2"
          />
          <path d="M50 36 L50 72" strokeWidth="1.5" />
        </g>
      );
    case 'winter-flocke':
      return (
        <g fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          {[0, 60, 120].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 50 50)`}>
              <line x1="50" y1="26" x2="50" y2="74" />
              <path d="M45 33 L50 38 L55 33 M45 67 L50 62 L55 67" />
            </g>
          ))}
        </g>
      );
    case 'anime-sakura':
      return (
        <g fill={color} fillOpacity="0.2" stroke={color} strokeWidth="2" strokeLinejoin="round">
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M50 48 C44 37 44 27 48.5 25 L50 29.5 L51.5 25 C56 27 56 37 50 48 Z"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="4.5" fill={color} />
        </g>
      );
    case 'mustang-pony':
      return (
        <g fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="39" y1="26" x2="39" y2="74" strokeOpacity="0.45" />
          <line x1="50" y1="26" x2="50" y2="74" strokeOpacity="0.45" />
          <line x1="61" y1="26" x2="61" y2="74" strokeOpacity="0.45" />
          <path
            d="M27 56 C33 48 41 46 50 46 C59 46 66 42 71 37 C73 41 71 47 66 50 C69 54 72 59 73 63 L67 63 L62 56 C55 57 46 57 40 55 L33 63 L28 61 L35 53 L25 58 Z"
            fill={color}
            fillOpacity="0.28"
          />
        </g>
      );
    case 'motorrad-fluegel':
      return (
        <g fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M28 32 L50 26 L72 32 L69 57 C66 66 57 71 50 74 C43 71 34 66 31 57 Z" fill={color} fillOpacity="0.16" />
          <rect x="23" y="44" width="54" height="12" rx="1.5" fill={color} fillOpacity="0.26" />
          <line x1="30" y1="50" x2="70" y2="50" strokeWidth="1.5" />
        </g>
      );
    case 'hdr-ring':
      return (
        <g fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <circle cx="50" cy="50" r="22" strokeWidth="5" strokeOpacity="0.26" />
          <circle cx="50" cy="50" r="24.5" strokeWidth="1.6" />
          <circle cx="50" cy="50" r="19.5" strokeWidth="1.6" />
          <path d="M36 45 Q50 38 64 45 M36 55 Q50 62 64 55" strokeWidth="1.5" strokeDasharray="3 2" />
        </g>
      );
    case 'avatar-elemente':
      return (
        <g fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="50" cy="50" r="23" strokeOpacity="0.55" />
          <path d="M33 43 Q39 38 45 43" />
          <rect x="55" y="36" width="10" height="10" rx="1.5" />
          <path d="M39 66 C34 61 36 55 40 52 C42 56 45 58 44 63 C43 65 41 66 39 66 Z" fill={color} fillOpacity="0.24" />
          <path d="M54 61 C57 55 64 56 64 60 C64 63 60 65 58 63" />
        </g>
      );
    case 'disney-schloss':
      return (
        <g fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M26 42 Q50 22 74 38" strokeDasharray="3 2.5" strokeWidth="1.5" />
          <rect x="34" y="52" width="32" height="19" fill={color} fillOpacity="0.18" />
          <rect x="45" y="38" width="10" height="33" fill={color} fillOpacity="0.24" />
          <polygon points="50,26 44,38 56,38" fill={color} fillOpacity="0.3" />
          <polygon points="37,42 32,52 42,52" />
          <polygon points="63,42 58,52 68,52" />
          <path d="M47 71 L47 62 C47 59 53 59 53 62 L53 71" />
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
