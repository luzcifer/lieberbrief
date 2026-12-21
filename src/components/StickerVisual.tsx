import { getStickerById } from '../data/catalog.ts';

interface StickerVisualProps {
  stickerId: string;
  compact?: boolean;
}

export function StickerVisual({ stickerId, compact = false }: StickerVisualProps) {
  const sticker = getStickerById(stickerId);
  if (!sticker) return null;

  if (sticker.kind === 'badge') {
    return (
      <span
        className={`inline-block font-display italic tracking-wide border shadow-sm select-none whitespace-nowrap ${
          compact ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
        }`}
        style={{
          color: sticker.color,
          backgroundColor: sticker.bg,
          borderColor: `${sticker.color}55`,
          borderRadius: '4px',
        }}
      >
        {sticker.displayText}
      </span>
    );
  }

  const size = compact ? 34 : 52;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.16)] select-none"
      aria-label={sticker.label}
    >
      {sticker.id === 'kussabdruck' && (
        <g fill={sticker.color}>
          <path d="M10 31 C18 21 25 21 32 26 C39 21 46 21 54 31 C45 34 38 33 32 32 C26 33 19 34 10 31 Z" />
          <path d="M13 35 C22 47 42 47 51 35 C43 38 36 37 32 36 C28 37 21 38 13 35 Z" opacity="0.88" />
        </g>
      )}

      {sticker.id === 'rose-blüte' && (
        <g fill="none" stroke={sticker.color} strokeWidth="2.4" strokeLinecap="round">
          <circle cx="32" cy="26" r="12" fill={sticker.color} fillOpacity="0.16" />
          <path d="M32 19 C37 19 39 24 37 28 C34 32 28 32 26 27 C24 23 28 20 31 22" />
          <path d="M32 38 L32 54" />
          <path d="M32 47 C25 46 21 42 20 38 C26 39 29 42 32 47 Z" fill={sticker.color} fillOpacity="0.2" />
          <path d="M32 49 C39 48 43 44 44 40 C38 41 35 44 32 49 Z" fill={sticker.color} fillOpacity="0.2" />
        </g>
      )}

      {sticker.id === 'doppelherz' && (
        <g>
          <path
            d="M27 48 C16 40 11 33 11 26 C11 21 15 17 20 17 C23 17 26 19 27 22 C28 19 31 17 34 17 C39 17 43 21 43 26 C43 33 38 40 27 48 Z"
            fill={sticker.color}
            fillOpacity="0.82"
          />
          <path
            d="M42 50 C34 44 30 39 30 34 C30 30 33 27 37 27 C39 27 41 29 42 31 C43 29 45 27 47 27 C51 27 54 30 54 34 C54 39 50 44 42 50 Z"
            fill="none"
            stroke={sticker.color}
            strokeWidth="2.2"
          />
        </g>
      )}

      {sticker.id === 'flammenherz' && (
        <g>
          <path
            d="M32 10 C38 18 44 23 44 32 C44 39 39 45 32 52 C25 45 20 39 20 32 C20 25 24 20 28 16 C27 21 29 24 31 25 C30 19 30 14 32 10 Z"
            fill={sticker.color}
            fillOpacity="0.22"
            stroke={sticker.color}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M32 50 C22 43 17 37 17 31 C17 27 20 24 24 24 C28 24 30 26 32 29 C34 26 36 24 40 24 C44 24 47 27 47 31 C47 37 42 43 32 50 Z"
            fill={sticker.color}
            fillOpacity="0.8"
          />
          <path
            d="M32 22 C35 27 36 30 32 34 C28 30 29 27 32 22 Z"
            fill="#FBE5C8"
          />
        </g>
      )}

      {sticker.id === 'kerze' && (
        <g fill="none" stroke={sticker.color} strokeWidth="2.2" strokeLinecap="round">
          <path d="M32 10 C37 18 39 22 32 28 C25 22 27 18 32 10 Z" fill={sticker.color} fillOpacity="0.85" />
          <rect x="24" y="31" width="16" height="22" rx="2" fill={sticker.color} fillOpacity="0.14" />
          <path d="M18 55 L46 55" />
        </g>
      )}

      {sticker.id === 'champagner' && (
        <g fill="none" stroke={sticker.color} strokeWidth="2.1" strokeLinecap="round">
          <path d="M18 18 L30 18 L27 34 C26 38 22 38 21 34 Z" fill={sticker.color} fillOpacity="0.18" />
          <path d="M24 37 L24 51 M19 51 L29 51" />
          <path d="M34 20 L46 20 L43 36 C42 40 38 40 37 36 Z" fill={sticker.color} fillOpacity="0.18" />
          <path d="M40 39 L40 53 M35 53 L45 53" />
          <circle cx="32" cy="12" r="1.5" fill={sticker.color} />
          <circle cx="37" cy="14" r="1.2" fill={sticker.color} />
        </g>
      )}

      {sticker.id === 'weinglas-kuss' && (
        <g fill="none" stroke={sticker.color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 14 L40 14 L38 27 C37 34 23 34 22 27 Z" fill={sticker.color} fillOpacity="0.14" />
          <path d="M22 23 C26 21 34 25 38 23 L37.5 27 C36.5 33 23.5 33 22.5 27 Z" fill={sticker.color} fillOpacity="0.68" />
          <path d="M30 33 L30 51 M22 51 L38 51" />
          <path d="M40 24 C44 20 48 20 52 24 C48 26 44 26 40 24 Z" fill={sticker.color} />
          <path d="M41 25 C44 29 48 29 51 25" fill={sticker.color} />
        </g>
      )}

      {sticker.id === 'erdbeere-schoko' && (
        <g>
          <path
            d="M32 54 C21 47 16 36 18 26 C20 20 26 18 32 19 C38 18 44 20 46 26 C48 36 43 47 32 54 Z"
            fill={sticker.color}
            fillOpacity="0.86"
          />
          <path
            d="M21 38 C25 35 28 40 32 37 C36 34 39 39 43 36 C41 44 37 50 32 54 C27 50 23 44 21 38 Z"
            fill="#3B1D1A"
          />
          <path
            d="M32 18 L26 12 M32 18 L32 10 M32 18 L38 12"
            stroke="#5D7A4E"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="26" cy="28" r="1.2" fill="#FDE6D4" />
          <circle cx="33" cy="26" r="1.2" fill="#FDE6D4" />
          <circle cx="38" cy="30" r="1.2" fill="#FDE6D4" />
        </g>
      )}

      {sticker.id === 'mond-sterne' && (
        <g fill={sticker.color}>
          <path d="M38 14 C27 16 20 26 22 38 C24 49 35 55 46 51 C36 51 29 44 29 33 C29 24 33 18 38 14 Z" />
          <path d="M46 18 L48 23 L53 25 L48 27 L46 32 L44 27 L39 25 L44 23 Z" opacity="0.85" />
          <circle cx="49" cy="39" r="2" opacity="0.7" />
        </g>
      )}

      {sticker.id === 'schluessel-herz' && (
        <g fill="none" stroke={sticker.color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M32 30 C24 25 20 20 20 15 C20 11 23 9 26 9 C29 9 31 11 32 13 C33 11 35 9 38 9 C41 9 44 11 44 15 C44 20 40 25 32 30 Z"
            fill={sticker.color}
            fillOpacity="0.2"
          />
          <path d="M32 30 L32 54 M32 45 L40 45 M32 51 L38 51" />
        </g>
      )}

      {sticker.id === 'korsett' && (
        <g fill="none" stroke={sticker.color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M17 16 C22 14 27 17 32 21 C37 17 42 14 47 16 C45 25 42 32 42 37 C44 43 46 47 47 51 C40 48 36 47 32 51 C28 47 24 48 17 51 C18 47 20 43 22 37 C22 32 19 25 17 16 Z"
            fill={sticker.color}
            fillOpacity="0.18"
          />
          <path d="M27 24 L37 30 M37 24 L27 30 M27 33 L37 39 M37 33 L27 39 M28 42 L36 46" strokeWidth="1.7" />
          <circle cx="32" cy="48" r="1.5" fill={sticker.color} />
        </g>
      )}

      {sticker.id === 'high-heel' && (
        <g fill={sticker.color} stroke={sticker.color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M12 20 C16 28 21 36 28 40 C35 44 44 43 52 46 C55 47 55 50 50 51 C40 52 31 49 24 41 C20 37 18 37 17 41 L16 51 L13 51 L14 33 C13 28 11 24 12 20 Z"
            fillOpacity="0.88"
          />
          <path d="M24 27 C27 31 32 34 38 35" fill="none" stroke="#FFF4F4" strokeWidth="1.4" opacity="0.65" />
        </g>
      )}

      {sticker.id === 'augenbinde' && (
        <g>
          <path
            d="M10 30 C16 22 25 22 32 27 C39 22 48 22 54 30 C52 39 44 44 36 41 C34 40 33 38 32 38 C31 38 30 40 28 41 C20 44 12 39 10 30 Z"
            fill={sticker.color}
            fillOpacity="0.9"
          />
          <path
            d="M11 31 C6 33 6 39 10 43 M53 31 C58 33 58 39 54 43"
            fill="none"
            stroke="#9E2240"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M16 30 C21 26 26 27 29 30 M35 30 C38 27 43 26 48 30"
            fill="none"
            stroke="#E5C09A"
            strokeWidth="1.2"
            opacity="0.65"
          />
        </g>
      )}

      {sticker.id === 'handschellen-seide' && (
        <g fill="none" stroke={sticker.color} strokeWidth="2.5" strokeLinecap="round">
          <circle cx="20" cy="37" r="10" fill={sticker.color} fillOpacity="0.14" />
          <circle cx="44" cy="27" r="10" fill={sticker.color} fillOpacity="0.14" />
          <path d="M28 31 L36 28" strokeDasharray="3 2" />
          <path d="M20 27 C20 23 24 21 27 23" strokeWidth="1.6" opacity="0.7" />
          <path d="M44 17 C44 13 48 11 51 13" strokeWidth="1.6" opacity="0.7" />
        </g>
      )}

      {sticker.id === 'spitzenband' && (
        <g fill="none" stroke={sticker.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="10" y="25" width="44" height="14" rx="7" fill={sticker.color} fillOpacity="0.18" />
          <path d="M12 25 Q16 20 20 25 Q24 20 28 25 Q32 20 36 25 Q40 20 44 25 Q48 20 52 25" strokeWidth="1.5" />
          <path d="M12 39 Q16 44 20 39 Q24 44 28 39 Q32 44 36 39 Q40 44 44 39 Q48 44 52 39" strokeWidth="1.5" />
          <path d="M32 32 C26 27 22 32 26 35 C29 37 31 35 32 32 C33 35 35 37 38 35 C42 32 38 27 32 32 Z" fill={sticker.color} />
          <path d="M31 35 L27 47 M33 35 L37 47" />
        </g>
      )}

      {sticker.id === 'kirschen' && (
        <g>
          <path
            d="M32 12 C28 24 24 31 21 38 M33 12 C38 23 42 30 44 37"
            fill="none"
            stroke="#5C774B"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path d="M33 12 C39 9 46 11 49 15 C43 18 37 16 33 12 Z" fill="#5C774B" />
          <circle cx="21" cy="44" r="10" fill={sticker.color} />
          <circle cx="43" cy="43" r="10" fill={sticker.color} fillOpacity="0.9" />
          <path d="M17 41 C18 38 20 37 22 37 M39 40 C40 37 42 36 44 36" stroke="#FFF" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.6" />
        </g>
      )}

      {sticker.id === 'seidenband' && (
        <g fill="none" stroke={sticker.color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M32 30 C23 20 12 22 14 31 C16 37 25 36 32 30 Z" fill={sticker.color} fillOpacity="0.2" />
          <path d="M32 30 C41 20 52 22 50 31 C48 37 39 36 32 30 Z" fill={sticker.color} fillOpacity="0.2" />
          <path d="M31 32 C26 42 22 48 18 54" />
          <path d="M33 32 C38 42 42 48 46 54" />
        </g>
      )}

      {sticker.id === 'feder' && (
        <g fill="none" stroke={sticker.color} strokeWidth="2.1" strokeLinecap="round">
          <path d="M16 52 C22 36 34 22 50 12 C48 26 39 40 22 47" fill={sticker.color} fillOpacity="0.16" />
          <path d="M14 54 L46 18" />
        </g>
      )}
    </svg>
  );
}
