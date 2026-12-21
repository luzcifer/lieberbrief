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

  const isCharacterSticker =
    sticker.id.startsWith('hp-') ||
    sticker.id.startsWith('pk-') ||
    sticker.id.startsWith('lc-') ||
    sticker.id.startsWith('yg-') ||
    sticker.id.startsWith('xm-') ||
    sticker.id.startsWith('sn-');
  const size = isCharacterSticker ? (compact ? 44 : 66) : compact ? 34 : 52;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="drop-shadow-[0_3px_6px_rgba(0,0,0,0.2)] select-none"
      aria-label={sticker.label}
    >
      {/* Die-cut white vinyl sticker backing for cute character stickers */}
      {isCharacterSticker && (
        <circle
          cx="32"
          cy="33"
          r="28"
          fill="#FFFDF9"
          stroke="#F3E7DC"
          strokeWidth="1.5"
        />
      )}

      {/* ================= HARRY POTTER — SÜSS & VERLIEBT ================= */}

      {sticker.id === 'hp-harry' && (
        <g>
          {/* Floating hearts */}
          <path d="M51 17 C48.5 14.8 47 13.3 47 11.8 C47 10.6 48 9.8 49.2 9.8 C50 9.8 50.6 10.3 51 11 C51.4 10.3 52 9.8 52.8 9.8 C54 9.8 55 10.6 55 11.8 C55 13.3 53.5 14.8 51 17 Z" fill="#E6395E" />
          <path d="M13 21 C11.4 19.6 10.4 18.6 10.4 17.6 C10.4 16.8 11 16.2 11.8 16.2 C12.4 16.2 12.8 16.5 13 17 C13.2 16.5 13.6 16.2 14.2 16.2 C15 16.2 15.6 16.8 15.6 17.6 C15.6 18.6 14.6 19.6 13 21 Z" fill="#F26B8A" />
          {/* Cloak & Gryffindor Scarf */}
          <path d="M18 54 C19 45 25 42 32 42 C39 42 45 45 46 54 Z" fill="#2A242D" stroke="#1E1820" strokeWidth="1.6" />
          <rect x="22" y="42" width="20" height="5.5" rx="2.5" fill="#9E1B28" stroke="#2B1B18" strokeWidth="1.3" />
          <rect x="26" y="42.5" width="3.2" height="4.5" fill="#EBB434" />
          <rect x="34.8" y="42.5" width="3.2" height="4.5" fill="#EBB434" />
          <rect x="35" y="46" width="5.5" height="9" rx="2" fill="#9E1B28" stroke="#2B1B18" strokeWidth="1.3" />
          <rect x="35.6" y="49.5" width="4.3" height="2.4" fill="#EBB434" />
          {/* Head */}
          <circle cx="32" cy="29" r="14.5" fill="#FCE0C8" stroke="#36221C" strokeWidth="1.7" />
          {/* Messy Black Hair */}
          <path d="M17 28 C16 17 24 11 33 12 C42 12 48 18 47 28 C44 22 40 19 35 20 C31 16 25 18 22 21 C20 22 18 25 17 28 Z" fill="#231D22" stroke="#181317" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M27 13 L25 9 L31 12 M36 12 L40 9 L39 14" fill="#231D22" />
          {/* Lightning Scar */}
          <path d="M35.5 18.5 L33.5 22 L36 22 L34.2 25" fill="none" stroke="#C92A38" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Round Glasses */}
          <circle cx="26.2" cy="30.5" r="5" fill="#FFFFFF" fillOpacity="0.4" stroke="#231D22" strokeWidth="1.7" />
          <circle cx="37.8" cy="30.5" r="5" fill="#FFFFFF" fillOpacity="0.4" stroke="#231D22" strokeWidth="1.7" />
          <line x1="31.2" y1="30.5" x2="32.8" y2="30.5" stroke="#231D22" strokeWidth="1.6" />
          {/* Heart Eyes */}
          <path d="M26.2 32.8 C24.6 31.4 23.8 30.5 23.8 29.6 C23.8 28.9 24.4 28.4 25.1 28.4 C25.6 28.4 26 28.7 26.2 29.1 C26.4 28.7 26.8 28.4 27.3 28.4 C28 28.4 28.6 28.9 28.6 29.6 C28.6 30.5 27.8 31.4 26.2 32.8 Z" fill="#D92B4B" />
          <path d="M37.8 32.8 C36.2 31.4 35.4 30.5 35.4 29.6 C35.4 28.9 36 28.4 36.7 28.4 C37.2 28.4 37.6 28.7 37.8 29.1 C38 28.7 38.4 28.4 38.9 28.4 C39.6 28.4 40.2 28.9 40.2 29.6 C40.2 30.5 39.4 31.4 37.8 32.8 Z" fill="#D92B4B" />
          {/* Rosy Cheeks & Happy Smile */}
          <ellipse cx="21.5" cy="35" rx="2.6" ry="1.6" fill="#F48AA3" opacity="0.85" />
          <ellipse cx="42.5" cy="35" rx="2.6" ry="1.6" fill="#F48AA3" opacity="0.85" />
          <path d="M29.2 36.8 Q32 39.5 34.8 36.8" fill="none" stroke="#3B231E" strokeWidth="1.5" strokeLinecap="round" />
          {/* Little Heart Held */}
          <path d="M26 56 C21.5 52.8 19.5 50.5 19.5 48.2 C19.5 46.5 20.9 45.2 22.6 45.2 C23.9 45.2 25.1 45.9 26 47.1 C26.9 45.9 28.1 45.2 29.4 45.2 C31.1 45.2 32.5 46.5 32.5 48.2 C32.5 50.5 30.5 52.8 26 56 Z" fill="#E6395E" stroke="#FFF" strokeWidth="1.1" />
        </g>
      )}

      {sticker.id === 'hp-hermine' && (
        <g>
          {/* Back Fluffy Wavy Hair */}
          <path d="M16 32 C13 20 21 11 32 11 C43 11 51 20 48 32 C51 39 48 47 42 48 L22 48 C16 47 13 39 16 32 Z" fill="#7D4728" stroke="#452414" strokeWidth="1.6" />
          {/* Cloak & Scarf */}
          <path d="M19 54 C20 46 25 43 32 43 C39 43 44 46 45 54 Z" fill="#2A242D" stroke="#1E1820" strokeWidth="1.5" />
          <rect x="23" y="43" width="18" height="4.8" rx="2" fill="#9E1B28" stroke="#2B1B18" strokeWidth="1.2" />
          <rect x="28" y="43.5" width="3" height="3.8" fill="#EBB434" />
          <rect x="34" y="43.5" width="3" height="3.8" fill="#EBB434" />
          {/* Face */}
          <circle cx="32" cy="30" r="13.5" fill="#FDE3CC" stroke="#452414" strokeWidth="1.6" />
          {/* Front Bangs */}
          <path d="M18.5 28 C21 21 26 19 32 22 C37 19 43 21 45.5 28 C43 20 38 15 32 15 C26 15 21 20 18.5 28 Z" fill="#8C5130" />
          {/* Sparkling Cute Eyes */}
          <circle cx="26.5" cy="31" r="2.7" fill="#3B2318" />
          <circle cx="37.5" cy="31" r="2.7" fill="#3B2318" />
          <circle cx="27.3" cy="30.1" r="1" fill="#FFF" />
          <circle cx="38.3" cy="30.1" r="1" fill="#FFF" />
          {/* Rosy Cheeks & Sweet Smile */}
          <ellipse cx="22.3" cy="34.8" rx="2.5" ry="1.5" fill="#F48AA3" opacity="0.88" />
          <ellipse cx="41.7" cy="34.8" rx="2.5" ry="1.5" fill="#F48AA3" opacity="0.88" />
          <path d="M29.4 36.2 Q32 38.8 34.6 36.2" fill="none" stroke="#452414" strokeWidth="1.5" strokeLinecap="round" />
          {/* Magic Wand Casting Heart Sparkles */}
          <line x1="41" y1="51" x2="53" y2="39" stroke="#6E3B1F" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M53 34 C50.5 32 49.2 30.6 49.2 29.2 C49.2 28.1 50.1 27.3 51.2 27.3 C52 27.3 52.6 27.7 53 28.4 C53.4 27.7 54 27.3 54.8 27.3 C55.9 27.3 56.8 28.1 56.8 29.2 C56.8 30.6 55.5 32 53 34 Z" fill="#E84376" />
          <path d="M51 20 L52 22.5 L54.5 23.5 L52 24.5 L51 27 L50 24.5 L47.5 23.5 L50 22.5 Z" fill="#F4B731" />
        </g>
      )}

      {sticker.id === 'hp-ron' && (
        <g>
          {/* Floating Heart */}
          <path d="M50 18 C47.5 15.8 46.2 14.3 46.2 12.8 C46.2 11.6 47.1 10.8 48.3 10.8 C49.1 10.8 49.7 11.3 50 12 C50.3 11.3 50.9 10.8 51.7 10.8 C52.9 10.8 53.8 11.6 53.8 12.8 C53.8 14.3 52.5 15.8 50 18 Z" fill="#E6395E" />
          {/* Sweater with R */}
          <path d="M18 54 C19 45 25 42 32 42 C39 42 45 45 46 54 Z" fill="#8B2635" stroke="#42121A" strokeWidth="1.5" />
          <text x="32" y="52.5" textAnchor="middle" fill="#F5D378" fontSize="9.5" fontWeight="700" fontFamily="serif">R</text>
          {/* Face */}
          <circle cx="32" cy="29" r="14" fill="#FDE2CA" stroke="#4F2614" strokeWidth="1.6" />
          {/* Bright Ginger Hair */}
          <path d="M17.5 29 C17 17 24 11 33 11.5 C42 12 47.5 18 46.5 29 C43 23 39 20 34 21 C29 19 23 21 17.5 29 Z" fill="#D95D2B" stroke="#7A2D10" strokeWidth="1.4" />
          {/* Happy Sparkling Eyes */}
          <circle cx="26.5" cy="30" r="2.6" fill="#2A3A52" />
          <circle cx="37.5" cy="30" r="2.6" fill="#2A3A52" />
          <circle cx="27.3" cy="29.1" r="0.9" fill="#FFF" />
          <circle cx="38.3" cy="29.1" r="0.9" fill="#FFF" />
          {/* Cute Freckles & Rosy Cheeks */}
          <ellipse cx="22" cy="34.2" rx="2.6" ry="1.5" fill="#F590A3" opacity="0.82" />
          <ellipse cx="42" cy="34.2" rx="2.6" ry="1.5" fill="#F590A3" opacity="0.82" />
          <circle cx="23.5" cy="33.5" r="0.7" fill="#A65532" />
          <circle cx="25.5" cy="34.5" r="0.7" fill="#A65532" />
          <circle cx="40.5" cy="33.5" r="0.7" fill="#A65532" />
          <circle cx="38.5" cy="34.5" r="0.7" fill="#A65532" />
          {/* Big Happy Love Grin */}
          <path d="M28.2 35.8 Q32 39.8 35.8 35.8" fill="none" stroke="#4F2614" strokeWidth="1.6" strokeLinecap="round" />
          {/* Cute Heart Treat */}
          <path d="M17 51 C14 48.6 12.5 47 12.5 45.3 C12.5 44 13.5 43 14.8 43 C15.7 43 16.5 43.5 17 44.3 C17.5 43.5 18.3 43 19.2 43 C20.5 43 21.5 44 21.5 45.3 C21.5 47 20 48.6 17 51 Z" fill="#F26B8A" stroke="#FFF" strokeWidth="1" />
        </g>
      )}

      {sticker.id === 'hp-hedwig' && (
        <g>
          {/* Floating Heart */}
          <path d="M49 16 C46.8 14 45.5 12.6 45.5 11.3 C45.5 10.2 46.4 9.4 47.4 9.4 C48.2 9.4 48.7 9.9 49 10.5 C49.3 9.9 49.8 9.4 50.6 9.4 C51.6 9.4 52.5 10.2 52.5 11.3 C52.5 12.6 51.2 14 49 16 Z" fill="#E6395E" />
          {/* Chibi Snowy Owl Body */}
          <ellipse cx="32" cy="37" rx="15" ry="16" fill="#FFFFFF" stroke="#5A4B42" strokeWidth="1.7" />
          {/* Wings */}
          <path d="M17 34 C12 38 13 46 19 47" fill="#F4EFE9" stroke="#5A4B42" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M47 34 C52 38 51 46 45 47" fill="#F4EFE9" stroke="#5A4B42" strokeWidth="1.6" strokeLinecap="round" />
          {/* Head */}
          <circle cx="32" cy="24" r="12.5" fill="#FFFFFF" stroke="#5A4B42" strokeWidth="1.7" />
          {/* Cute Owl Eyes */}
          <circle cx="27" cy="24" r="3" fill="#F0B429" stroke="#3B2B1E" strokeWidth="1.1" />
          <circle cx="37" cy="24" r="3" fill="#F0B429" stroke="#3B2B1E" strokeWidth="1.1" />
          <circle cx="27" cy="24" r="1.6" fill="#1F1714" />
          <circle cx="37" cy="24" r="1.6" fill="#1F1714" />
          <circle cx="27.7" cy="23.2" r="0.7" fill="#FFF" />
          <circle cx="37.7" cy="23.2" r="0.7" fill="#FFF" />
          {/* Rosy Cheeks & Beak */}
          <ellipse cx="22.5" cy="27.5" rx="2.3" ry="1.4" fill="#F48AA3" opacity="0.82" />
          <ellipse cx="41.5" cy="27.5" rx="2.3" ry="1.4" fill="#F48AA3" opacity="0.82" />
          <path d="M30 27 L32 30.2 L34 27 Z" fill="#E69B38" />
          {/* Love Letter in Talons */}
          <rect x="21" y="37" width="22" height="14" rx="2" fill="#FBF2DE" stroke="#8C1D35" strokeWidth="1.5" />
          <path d="M21 38 L32 45 L43 38" fill="none" stroke="#8C1D35" strokeWidth="1.3" />
          <path d="M32 47.2 C30 45.6 29 44.6 29 43.6 C29 42.8 29.7 42.2 30.5 42.2 C31.1 42.2 31.6 42.5 32 43.1 C32.4 42.5 32.9 42.2 33.5 42.2 C34.3 42.2 35 42.8 35 43.6 C35 44.6 34 45.6 32 47.2 Z" fill="#D12142" />
        </g>
      )}

      {sticker.id === 'hp-dobby' && (
        <g>
          {/* Big Floppy Ears */}
          <path d="M21 27 C12 24 8 28 11 33 C14 36 19 35 22 33 Z" fill="#F2D1B8" stroke="#5A3C2A" strokeWidth="1.5" />
          <path d="M43 27 C52 24 56 28 53 33 C50 36 45 35 42 33 Z" fill="#F2D1B8" stroke="#5A3C2A" strokeWidth="1.5" />
          {/* Tunic */}
          <path d="M22 54 L24 41 L40 41 L42 54 Z" fill="#E6D8C3" stroke="#6E5A46" strokeWidth="1.5" />
          {/* Head */}
          <ellipse cx="32" cy="29" rx="12" ry="11.5" fill="#F5D7C0" stroke="#5A3C2A" strokeWidth="1.6" />
          {/* Huge Sparkling Green Eyes */}
          <circle cx="26.8" cy="28.5" r="3.6" fill="#5CB85C" stroke="#244224" strokeWidth="1.2" />
          <circle cx="37.2" cy="28.5" r="3.6" fill="#5CB85C" stroke="#244224" strokeWidth="1.2" />
          <circle cx="26.8" cy="28.5" r="1.9" fill="#182618" />
          <circle cx="37.2" cy="28.5" r="1.9" fill="#182618" />
          <circle cx="27.8" cy="27.3" r="1" fill="#FFF" />
          <circle cx="38.2" cy="27.3" r="1" fill="#FFF" />
          {/* Blush & Cute Nose & Smile */}
          <ellipse cx="22.8" cy="33" rx="2.2" ry="1.3" fill="#F48AA3" opacity="0.8" />
          <ellipse cx="41.2" cy="33" rx="2.2" ry="1.3" fill="#F48AA3" opacity="0.8" />
          <path d="M31 31.5 L32 33.2 L33 31.5" fill="none" stroke="#5A3C2A" strokeWidth="1.2" />
          <path d="M29.2 35.8 Q32 38.2 34.8 35.8" fill="none" stroke="#5A3C2A" strokeWidth="1.4" strokeLinecap="round" />
          {/* Cute Pink Heart Sock */}
          <path d="M39 42 L45 42 L45 49 C45 52 48 53 47 55 C45 57 40 55 39 52 Z" fill="#F2729B" stroke="#7A2442" strokeWidth="1.3" />
          <path d="M32 15 C29.5 12.8 28 11.4 28 10 C28 8.9 28.9 8.1 30 8.1 C30.8 8.1 31.5 8.6 32 9.3 C32.5 8.6 33.2 8.1 34 8.1 C35.1 8.1 36 8.9 36 10 C36 11.4 34.5 12.8 32 15 Z" fill="#E6395E" />
        </g>
      )}

      {sticker.id === 'hp-luna' && (
        <g>
          {/* Wavy Blonde Hair */}
          <path d="M16 33 C14 19 21 11 32 11 C43 11 50 19 48 33 C49 41 47 49 42 52 L22 52 C17 49 15 41 16 33 Z" fill="#F6E098" stroke="#9E7E36" strokeWidth="1.5" />
          {/* Sweater */}
          <path d="M20 54 C21 46 26 43 32 43 C38 43 43 46 44 54 Z" fill="#5D4B8A" stroke="#332654" strokeWidth="1.4" />
          {/* Face */}
          <circle cx="32" cy="30" r="13" fill="#FDE5D2" stroke="#855E44" strokeWidth="1.5" />
          {/* Heart Spectrespecs Glasses */}
          <path d="M25.5 34.2 C22.2 31.5 20.5 29.8 20.5 28.2 C20.5 26.8 21.7 25.8 23.1 25.8 C24.2 25.8 25 26.4 25.5 27.3 C26 26.4 26.8 25.8 27.9 25.8 C29.3 25.8 30.5 26.8 30.5 28.2 C30.5 29.8 28.8 31.5 25.5 34.2 Z" fill="#F46B9F" fillOpacity="0.6" stroke="#C92A68" strokeWidth="1.6" />
          <path d="M38.5 34.2 C35.2 31.5 33.5 29.8 33.5 28.2 C33.5 26.8 34.7 25.8 36.1 25.8 C37.2 25.8 38 26.4 38.5 27.3 C39 26.4 39.8 25.8 40.9 25.8 C42.3 25.8 43.5 26.8 43.5 28.2 C43.5 29.8 41.8 31.5 38.5 34.2 Z" fill="#6BB8F4" fillOpacity="0.55" stroke="#C92A68" strokeWidth="1.6" />
          <line x1="30.5" y1="29.5" x2="33.5" y2="29.5" stroke="#C92A68" strokeWidth="1.6" />
          {/* Blush & Dreamy Smile */}
          <ellipse cx="22.5" cy="35.5" rx="2.2" ry="1.3" fill="#F48AA3" opacity="0.8" />
          <ellipse cx="41.5" cy="35.5" rx="2.2" ry="1.3" fill="#F48AA3" opacity="0.8" />
          <path d="M29.5 37 Q32 39.2 34.5 37" fill="none" stroke="#6E4438" strokeWidth="1.4" strokeLinecap="round" />
          {/* Radish Earrings & Sparkle */}
          <circle cx="18.5" cy="35" r="2.2" fill="#E65378" />
          <circle cx="45.5" cy="35" r="2.2" fill="#E65378" />
          <path d="M51 16 L52 18.8 L54.8 19.8 L52 20.8 L51 23.6 L50 20.8 L47.2 19.8 L50 18.8 Z" fill="#F4B731" />
        </g>
      )}

      {sticker.id === 'hp-liebestrank' && (
        <g>
          {/* Floating Heart Vapor */}
          <path d="M26 16 C23.8 14 22.6 12.8 22.6 11.5 C22.6 10.5 23.4 9.8 24.4 9.8 C25.1 9.8 25.7 10.2 26 10.8 C26.3 10.2 26.9 9.8 27.6 9.8 C28.6 9.8 29.4 10.5 29.4 11.5 C29.4 12.8 28.2 14 26 16 Z" fill="#F474A0" />
          <path d="M39 14 C37.2 12.5 36.2 11.5 36.2 10.4 C36.2 9.6 36.9 9 37.7 9 C38.3 9 38.7 9.3 39 9.8 C39.3 9.3 39.7 9 40.3 9 C41.1 9 41.8 9.6 41.8 10.4 C41.8 11.5 40.8 12.5 39 14 Z" fill="#E6396F" />
          {/* Cork & Neck */}
          <rect x="28" y="17" width="8" height="5" rx="1.5" fill="#C99655" stroke="#6E4920" strokeWidth="1.2" />
          <rect x="26.5" y="21.5" width="11" height="4.5" rx="1.8" fill="#F9DCE7" stroke="#8C1D42" strokeWidth="1.4" />
          {/* Heart Bottle */}
          <path
            d="M32 54 C18 45 13 38 13 31 C13 26 17.5 22.5 22.5 22.5 C26.5 22.5 29.8 24.8 32 28 C34.2 24.8 37.5 22.5 41.5 22.5 C46.5 22.5 51 26 51 31 C51 38 46 45 32 54 Z"
            fill="#F45D91"
            stroke="#8C1D42"
            strokeWidth="1.8"
          />
          {/* Glossy Potion Shine & Cute Eyes */}
          <path d="M19 31 C20 27.5 23 26 26 27" fill="none" stroke="#FFF" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
          <circle cx="27.5" cy="36.5" r="1.8" fill="#4A1124" />
          <circle cx="36.5" cy="36.5" r="1.8" fill="#4A1124" />
          <path d="M30 39.5 Q32 41.5 34 39.5" fill="none" stroke="#4A1124" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      )}

      {sticker.id === 'hp-schnatz' && (
        <g>
          {/* Fluttering Wings */}
          <path d="M22 33 C11 26 6 20 8 16 C12 16 19 21 25 28 Z" fill="#FFF8E6" stroke="#B58A32" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M21 36 C12 34 8 31 9 27 C13 27 18 30 23 33 Z" fill="#F7E8C1" stroke="#B58A32" strokeWidth="1.2" />
          <path d="M42 33 C53 26 58 20 56 16 C52 16 45 21 39 28 Z" fill="#FFF8E6" stroke="#B58A32" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M43 36 C52 34 56 31 55 27 C51 27 46 30 41 33 Z" fill="#F7E8C1" stroke="#B58A32" strokeWidth="1.2" />
          {/* Golden Snitch Orb */}
          <circle cx="32" cy="36" r="12.5" fill="#F4C542" stroke="#8C6011" strokeWidth="1.8" />
          <circle cx="28" cy="31" r="3" fill="#FFF3B8" opacity="0.75" />
          {/* Ruby Heart Emblem */}
          <path d="M32 43.2 C27.8 40 26 38 26 35.8 C26 34.2 27.3 33 28.9 33 C30.1 33 31.2 33.7 32 34.8 C32.8 33.7 33.9 33 35.1 33 C36.7 33 38 34.2 38 35.8 C38 38 36.2 40 32 43.2 Z" fill="#D92648" stroke="#FFF8E6" strokeWidth="1" />
          {/* Sparkles */}
          <path d="M32 13 L33 16 L36 17 L33 18 L32 21 L31 18 L28 17 L31 16 Z" fill="#E8A920" />
        </g>
      )}

      {/* ================= POKÉMON — SÜSS & VERLIEBT ================= */}

      {sticker.id === 'pk-pikachu' && (
        <g>
          {/* Cute Lightning Tail */}
          <path d="M45 45 L53 38 L49 35 L55 26" fill="none" stroke="#E0A514" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M45 45 L53 38 L49 35 L55 26" fill="none" stroke="#FAD23C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Ears with Black Tips */}
          <path d="M22 25 L14 10 L29 20 Z" fill="#FAD23C" stroke="#4A2E10" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M14 10 L21 15 L18 19 Z" fill="#2A201A" />
          <path d="M42 25 L50 10 L35 20 Z" fill="#FAD23C" stroke="#4A2E10" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M50 10 L43 15 L46 19 Z" fill="#2A201A" />
          {/* Chibi Body */}
          <ellipse cx="32" cy="46" rx="12" ry="9.5" fill="#FAD23C" stroke="#4A2E10" strokeWidth="1.6" />
          {/* Chibi Round Head */}
          <ellipse cx="32" cy="31" rx="14.5" ry="12.5" fill="#FAD23C" stroke="#4A2E10" strokeWidth="1.7" />
          {/* Heart-Sparkle Eyes */}
          <circle cx="26.5" cy="29.5" r="2.8" fill="#261A12" />
          <circle cx="37.5" cy="29.5" r="2.8" fill="#261A12" />
          <circle cx="27.4" cy="28.5" r="1.1" fill="#FFF" />
          <circle cx="38.4" cy="28.5" r="1.1" fill="#FFF" />
          {/* Red Cheeks & Cute Mouth */}
          <circle cx="21.5" cy="34" r="3.4" fill="#F04A4A" />
          <circle cx="42.5" cy="34" r="3.4" fill="#F04A4A" />
          <path d="M29.2 33.8 Q30.8 35.6 32 34.1 Q33.2 35.6 34.8 33.8" fill="none" stroke="#4A2E10" strokeWidth="1.4" strokeLinecap="round" />
          {/* Hugging a Bright Love Heart */}
          <path d="M32 54.5 C26.8 50.6 24.5 48 24.5 45.4 C24.5 43.4 26.1 42 28 42 C29.5 42 30.9 42.8 32 44.2 C33.1 42.8 34.5 42 36 42 C37.9 42 39.5 43.4 39.5 45.4 C39.5 48 37.2 50.6 32 54.5 Z" fill="#E63554" stroke="#FFF" strokeWidth="1.2" />
          {/* Floating Heart Above */}
          <path d="M32 16 C29.8 14.2 28.6 13 28.6 11.7 C28.6 10.7 29.4 10 30.4 10 C31.1 10 31.7 10.4 32 11 C32.3 10.4 32.9 10 33.6 10 C34.6 10 35.4 10.7 35.4 11.7 C35.4 13 34.2 14.2 32 16 Z" fill="#E63554" />
        </g>
      )}

      {sticker.id === 'pk-glumanda' && (
        <g>
          {/* Tail & Heart-Shaped Flame */}
          <path d="M40 46 C48 45 52 40 52 33" fill="none" stroke="#F47A38" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M40 46 C48 45 52 40 52 33" fill="none" stroke="#6B2B14" strokeWidth="1.3" strokeLinecap="round" opacity="0.35" />
          <path d="M52 34 C47.5 30.5 46 28 46 25.5 C46 23.6 47.5 22.2 49.3 22.2 C50.5 22.2 51.4 22.9 52 24 C52.6 22.9 53.5 22.2 54.7 22.2 C56.5 22.2 58 23.6 58 25.5 C58 28 56.5 30.5 52 34 Z" fill="#FF4D3D" stroke="#A61C14" strokeWidth="1.1" />
          <path d="M52 31.5 C49.5 29.5 48.8 28 48.8 26.8 C48.8 25.8 49.6 25.2 50.5 25.2 C51.2 25.2 51.7 25.6 52 26.2 C52.3 25.6 52.8 25.2 53.5 25.2 C54.4 25.2 55.2 25.8 55.2 26.8 C55.2 28 54.5 29.5 52 31.5 Z" fill="#FFE05C" />
          {/* Chibi Orange Body & Cream Belly */}
          <ellipse cx="29" cy="45" rx="12" ry="10.5" fill="#F47A38" stroke="#6B2B14" strokeWidth="1.6" />
          <ellipse cx="29" cy="46.5" rx="7.5" ry="7" fill="#FFF0C4" />
          {/* Cute Chibi Head */}
          <circle cx="29" cy="27" r="13.5" fill="#F47A38" stroke="#6B2B14" strokeWidth="1.7" />
          {/* Sparkling Teal-Dark Eyes */}
          <circle cx="24" cy="26.5" r="2.9" fill="#1F3B4D" />
          <circle cx="34.5" cy="26.5" r="2.9" fill="#1F3B4D" />
          <circle cx="24.9" cy="25.5" r="1.1" fill="#FFF" />
          <circle cx="35.4" cy="25.5" r="1.1" fill="#FFF" />
          {/* Rosy Cheeks & Happy Smile */}
          <ellipse cx="19.5" cy="30.8" rx="2.5" ry="1.5" fill="#FF8AA5" opacity="0.9" />
          <ellipse cx="38.5" cy="30.8" rx="2.5" ry="1.5" fill="#FF8AA5" opacity="0.9" />
          <path d="M26.2 32.5 Q29.2 35.6 32.2 32.5" fill="none" stroke="#6B2B14" strokeWidth="1.5" strokeLinecap="round" />
          {/* Little Heart */}
          <path d="M29 48.8 C26.2 46.5 24.8 45 24.8 43.4 C24.8 42.2 25.8 41.2 27 41.2 C27.9 41.2 28.6 41.7 29 42.5 C29.4 41.7 30.1 41.2 31 41.2 C32.2 41.2 33.2 42.2 33.2 43.4 C33.2 45 31.8 46.5 29 48.8 Z" fill="#E63956" />
        </g>
      )}

      {sticker.id === 'pk-schiggy' && (
        <g>
          {/* Cute Shell Peeking Behind */}
          <ellipse cx="37" cy="44" rx="11" ry="10.5" fill="#B5653B" stroke="#592C16" strokeWidth="1.6" />
          <ellipse cx="35" cy="44" rx="9" ry="9" fill="none" stroke="#F8E7B8" strokeWidth="2.2" />
          {/* Curly Blue Tail */}
          <path d="M46 46 C52 46 54 40 49 38 C46 37 45 40 48 41" fill="none" stroke="#67C2E8" strokeWidth="4.2" strokeLinecap="round" />
          {/* Chibi Body & Yellow Belly */}
          <ellipse cx="30" cy="45" rx="11.5" ry="10" fill="#67C2E8" stroke="#225775" strokeWidth="1.6" />
          <ellipse cx="29" cy="46.5" rx="7.2" ry="6.8" fill="#FBE5A4" />
          {/* Round Cute Blue Head */}
          <circle cx="30" cy="28" r="13.5" fill="#67C2E8" stroke="#225775" strokeWidth="1.7" />
          {/* Big Cute Eyes */}
          <circle cx="24.8" cy="27.5" r="2.9" fill="#4F1E28" />
          <circle cx="35.2" cy="27.5" r="2.9" fill="#4F1E28" />
          <circle cx="25.7" cy="26.5" r="1.1" fill="#FFF" />
          <circle cx="36.1" cy="26.5" r="1.1" fill="#FFF" />
          {/* Blushing Cheeks & Smile */}
          <ellipse cx="20.5" cy="31.5" rx="2.5" ry="1.5" fill="#F586A2" opacity="0.88" />
          <ellipse cx="39.5" cy="31.5" rx="2.5" ry="1.5" fill="#F586A2" opacity="0.88" />
          <path d="M27.2 33 Q30 35.8 32.8 33" fill="none" stroke="#225775" strokeWidth="1.5" strokeLinecap="round" />
          {/* Pink Heart Bubbles Floating */}
          <circle cx="50" cy="22" r="5" fill="#FFD9E6" fillOpacity="0.7" stroke="#E85A8B" strokeWidth="1.2" />
          <path d="M50 24.4 C48.4 23.1 47.6 22.3 47.6 21.4 C47.6 20.7 48.2 20.2 48.8 20.2 C49.4 20.2 49.8 20.5 50 20.9 C50.2 20.5 50.6 20.2 51.2 20.2 C51.8 20.2 52.4 20.7 52.4 21.4 C52.4 22.3 51.6 23.1 50 24.4 Z" fill="#E6396F" />
          <circle cx="14" cy="18" r="3" fill="#FFD9E6" fillOpacity="0.8" stroke="#E85A8B" strokeWidth="1" />
        </g>
      )}

      {sticker.id === 'pk-bisasam' && (
        <g>
          {/* Green Back Bulb */}
          <path d="M20 34 C19 20 26 14 34 14 C42 14 49 20 48 34 Z" fill="#5CB56C" stroke="#235C32" strokeWidth="1.7" />
          <path d="M27 30 C28 22 31 17 34 15 M41 30 C40 22 37 17 34 15" fill="none" stroke="#2D7540" strokeWidth="1.2" opacity="0.65" />
          {/* Blooming Pink Heart Flower on Bulb */}
          <path d="M34 19 C30 15.8 28 13.8 28 11.6 C28 10 29.3 8.8 30.9 8.8 C32.1 8.8 33.2 9.5 34 10.6 C34.8 9.5 35.9 8.8 37.1 8.8 C38.7 8.8 40 10 40 11.6 C40 13.8 38 15.8 34 19 Z" fill="#F25C8B" stroke="#FFF" strokeWidth="1.2" />
          {/* Cute Mint-Teal Body & Ears */}
          <path d="M18 33 L15 26 L23 30 Z" fill="#7ED4BE" stroke="#25665A" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M44 33 L47 26 L39 30 Z" fill="#7ED4BE" stroke="#25665A" strokeWidth="1.5" strokeLinejoin="round" />
          <ellipse cx="31" cy="41" rx="16.5" ry="12.5" fill="#7ED4BE" stroke="#25665A" strokeWidth="1.7" />
          {/* Cute Forehead Spots */}
          <ellipse cx="24" cy="34" rx="2.6" ry="1.6" fill="#3B8C78" opacity="0.7" />
          <circle cx="38" cy="34.5" r="1.8" fill="#3B8C78" opacity="0.7" />
          {/* Big Red-Ruby Sparkling Eyes */}
          <circle cx="24.5" cy="40.5" r="2.9" fill="#B82942" />
          <circle cx="37.5" cy="40.5" r="2.9" fill="#B82942" />
          <circle cx="25.3" cy="39.5" r="1.1" fill="#FFF" />
          <circle cx="38.3" cy="39.5" r="1.1" fill="#FFF" />
          {/* Rosy Cheeks & Wide Cute Smile */}
          <ellipse cx="19.5" cy="44.2" rx="2.5" ry="1.4" fill="#F48AA3" opacity="0.88" />
          <ellipse cx="42.5" cy="44.2" rx="2.5" ry="1.4" fill="#F48AA3" opacity="0.88" />
          <path d="M26.5 45.2 Q31 48.6 35.5 45.2" fill="none" stroke="#25665A" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}

      {sticker.id === 'pk-evoli' && (
        <g>
          {/* Big Cute Fox-like Ears */}
          <path d="M23 27 L12 12 L29 21 Z" fill="#C98A52" stroke="#5E3719" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M21 24 L15 15 L26 21 Z" fill="#6E3F1D" />
          <path d="M41 27 L52 12 L35 21 Z" fill="#C98A52" stroke="#5E3719" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M43 24 L49 15 L38 21 Z" fill="#6E3F1D" />
          {/* Fluffy Cream Mane */}
          <path d="M18 45 C16 39 22 36 26 38 C28 34 36 34 38 38 C42 36 48 39 46 45 C47 51 40 54 32 54 C24 54 17 51 18 45 Z" fill="#FFF5DF" stroke="#8C6B46" strokeWidth="1.5" />
          {/* Head */}
          <circle cx="32" cy="30" r="13" fill="#C98A52" stroke="#5E3719" strokeWidth="1.6" />
          {/* Sparkling Eyes */}
          <circle cx="26.5" cy="29.5" r="2.8" fill="#3B2112" />
          <circle cx="37.5" cy="29.5" r="2.8" fill="#3B2112" />
          <circle cx="27.4" cy="28.5" r="1.1" fill="#FFF" />
          <circle cx="38.4" cy="28.5" r="1.1" fill="#FFF" />
          {/* Rosy Cheeks & Cute Smile */}
          <ellipse cx="22" cy="33.5" rx="2.5" ry="1.4" fill="#F48AA3" opacity="0.88" />
          <ellipse cx="42" cy="33.5" rx="2.5" ry="1.4" fill="#F48AA3" opacity="0.88" />
          <path d="M29.6 34.2 Q32 36.5 34.4 34.2" fill="none" stroke="#5E3719" strokeWidth="1.4" strokeLinecap="round" />
          {/* Heart on Chest */}
          <path d="M32 50 C28.5 47.4 27 45.6 27 43.8 C27 42.4 28.1 41.3 29.5 41.3 C30.5 41.3 31.4 41.9 32 42.8 C32.6 41.9 33.5 41.3 34.5 41.3 C35.9 41.3 37 42.4 37 43.8 C37 45.6 35.5 47.4 32 50 Z" fill="#E6395E" />
        </g>
      )}

      {sticker.id === 'pk-pummeluff' && (
        <g>
          {/* Cat-like Pink Ears */}
          <path d="M18 27 L14 14 L26 21 Z" fill="#F9B5CE" stroke="#8C4260" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M46 27 L50 14 L38 21 Z" fill="#F9B5CE" stroke="#8C4260" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Round Puff Body */}
          <circle cx="32" cy="36" r="17.5" fill="#F9B5CE" stroke="#8C4260" strokeWidth="1.7" />
          {/* Forehead Curl */}
          <path d="M32 19 C37 19 39 24 35 27 C32 29 28 27 29 24 C30 22 33 22 33 24" fill="none" stroke="#8C4260" strokeWidth="1.6" strokeLinecap="round" />
          {/* Giant Sparkling Teal-Blue Eyes */}
          <circle cx="24.5" cy="36" r="4.6" fill="#FFFFFF" stroke="#5C2A3E" strokeWidth="1.2" />
          <circle cx="39.5" cy="36" r="4.6" fill="#FFFFFF" stroke="#5C2A3E" strokeWidth="1.2" />
          <circle cx="25" cy="36" r="3.2" fill="#2BA4B5" />
          <circle cx="39" cy="36" r="3.2" fill="#2BA4B5" />
          <circle cx="26.2" cy="34.5" r="1.4" fill="#FFF" />
          <circle cx="40.2" cy="34.5" r="1.4" fill="#FFF" />
          {/* Cute Blush & Singing Mouth */}
          <ellipse cx="19" cy="40.5" rx="2.4" ry="1.4" fill="#F06595" opacity="0.7" />
          <ellipse cx="45" cy="40.5" rx="2.4" ry="1.4" fill="#F06595" opacity="0.7" />
          <ellipse cx="32" cy="42.5" rx="2.4" ry="2.2" fill="#D9486E" />
          {/* Heart Music Note */}
          <path d="M51 22 L51 13 L56 11" fill="none" stroke="#D93B6E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M49.5 25.2 C47.6 23.7 46.8 22.8 46.8 21.8 C46.8 21 47.4 20.4 48.2 20.4 C48.8 20.4 49.2 20.7 49.5 21.2 C49.8 20.7 50.2 20.4 50.8 20.4 C51.6 20.4 52.2 21 52.2 21.8 C52.2 22.8 51.4 23.7 49.5 25.2 Z" fill="#D93B6E" />
        </g>
      )}

      {sticker.id === 'pk-liebesball' && (
        <g>
          {/* Pink Top Half */}
          <path d="M12 33 A20 20 0 0 1 52 33 Z" fill="#F46E9B" stroke="#36222B" strokeWidth="2" />
          {/* White Bottom Half */}
          <path d="M12 33 A20 20 0 0 0 52 33 Z" fill="#FFFFFF" stroke="#36222B" strokeWidth="2" />
          {/* Cute Pastel Heart on Top */}
          <path d="M32 28 C27.2 24.4 24.5 22 24.5 19.2 C24.5 17.2 26.2 15.8 28.2 15.8 C29.8 15.8 31.1 16.6 32 17.9 C32.9 16.6 34.2 15.8 35.8 15.8 C37.8 15.8 39.5 17.2 39.5 19.2 C39.5 22 36.8 24.4 32 28 Z" fill="#FFE6EE" />
          {/* Center Band & Button */}
          <line x1="12" y1="33" x2="52" y2="33" stroke="#36222B" strokeWidth="3.2" />
          <circle cx="32" cy="33" r="6.8" fill="#FFFFFF" stroke="#36222B" strokeWidth="2.2" />
          <circle cx="32" cy="33" r="3.4" fill="#E6396F" />
          {/* Sparkles */}
          <path d="M14 14 L15 17 L18 18 L15 19 L14 22 L13 19 L10 18 L13 17 Z" fill="#F4B731" />
          <path d="M51 15 L51.8 17.2 L54 18 L51.8 18.8 L51 21 L50.2 18.8 L48 18 L50.2 17.2 Z" fill="#F46E9B" />
        </g>
      )}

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

      {/* ================= H.P. LOVECRAFT — KOSMISCH & VERLIEBT ================= */}

      {sticker.id === 'lc-cthulhu' && (
        <g>
          {/* Little Bat Wings */}
          <path d="M18 35 C9 30 8 40 13 45 C16 42 19 42 21 43 Z" fill="#1F5C4A" stroke="#0F2E25" strokeWidth="1.4" />
          <path d="M46 35 C55 30 56 40 51 45 C48 42 45 42 43 43 Z" fill="#1F5C4A" stroke="#0F2E25" strokeWidth="1.4" />
          {/* Chibi Cthulhu Body & Head */}
          <ellipse cx="32" cy="45" rx="11.5" ry="9" fill="#2F7D64" stroke="#0F2E25" strokeWidth="1.5" />
          <ellipse cx="32" cy="29" rx="14.5" ry="12.5" fill="#358C70" stroke="#0F2E25" strokeWidth="1.6" />
          {/* Cute Tentacles */}
          <path d="M23 36 C21 43 19 46 22 48 M28 38 C27 44 26 48 29 49 M36 38 C37 44 38 48 35 49 M41 36 C43 43 45 46 42 48" fill="none" stroke="#358C70" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M23 36 C21 43 19 46 22 48 M28 38 C27 44 26 48 29 49 M36 38 C37 44 38 48 35 49 M41 36 C43 43 45 46 42 48" fill="none" stroke="#0F2E25" strokeWidth="1.2" strokeLinecap="round" />
          {/* Cute Golden Eyes & Blush */}
          <circle cx="26.5" cy="28" r="2.9" fill="#F4D36B" stroke="#0F2E25" strokeWidth="1" />
          <circle cx="37.5" cy="28" r="2.9" fill="#F4D36B" stroke="#0F2E25" strokeWidth="1" />
          <circle cx="26.5" cy="28" r="1.4" fill="#0D211B" />
          <circle cx="37.5" cy="28" r="1.4" fill="#0D211B" />
          <ellipse cx="22" cy="32" rx="2.3" ry="1.3" fill="#F08AA0" opacity="0.82" />
          <ellipse cx="42" cy="32" rx="2.3" ry="1.3" fill="#F08AA0" opacity="0.82" />
          {/* Hugging a Bright Heart */}
          <path d="M32 54 C27.5 50.5 25.5 48.2 25.5 46 C25.5 44.3 26.9 43 28.6 43 C29.9 43 31 43.7 32 44.9 C33 43.7 34.1 43 35.4 43 C37.1 43 38.5 44.3 38.5 46 C38.5 48.2 36.5 50.5 32 54 Z" fill="#D93256" stroke="#FFF" strokeWidth="1.1" />
          {/* Cosmic Sparkle */}
          <path d="M49 14 L50 17 L53 18 L50 19 L49 22 L48 19 L45 18 L48 17 Z" fill="#D9AE4E" />
        </g>
      )}

      {sticker.id === 'lc-necronomicon' && (
        <g>
          <rect x="17" y="14" width="30" height="37" rx="3.5" fill="#463127" stroke="#1E1410" strokeWidth="1.7" />
          <line x1="22.5" y1="14" x2="22.5" y2="51" stroke="#221712" strokeWidth="1.5" />
          <rect x="20" y="17" width="24" height="31" rx="2" fill="none" stroke="#C9A86A" strokeWidth="1.1" />
          <circle cx="34.5" cy="32.5" r="8.5" fill="#1C3D34" stroke="#C9A86A" strokeWidth="1.3" />
          <path d="M34.5 37.5 C31.2 34.8 29.8 33.2 29.8 31.6 C29.8 30.3 30.8 29.3 32.1 29.3 C33.1 29.3 33.9 29.9 34.5 30.8 C35.1 29.9 35.9 29.3 36.9 29.3 C38.2 29.3 39.2 30.3 39.2 31.6 C39.2 33.2 37.8 34.8 34.5 37.5 Z" fill="#E35675" />
          <path d="M13 18 L14 20.5 L16.5 21.5 L14 22.5 L13 25 L12 22.5 L9.5 21.5 L12 20.5 Z" fill="#C9A86A" />
        </g>
      )}

      {sticker.id === 'lc-tentakel-herz' && (
        <g>
          <path
            d="M32 51 C18 42 13 33 15 24 C17 17 24 15 29 20 C31 22 32 25 32 25 C32 25 33 22 35 20 C40 15 47 17 49 24 C51 33 46 42 32 51 Z"
            fill="#246B57"
            fillOpacity="0.2"
            stroke="#1F5C4E"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Suction Dots */}
          <circle cx="19" cy="28" r="1.4" fill="#9FD6BD" />
          <circle cx="21" cy="35" r="1.4" fill="#9FD6BD" />
          <circle cx="45" cy="28" r="1.4" fill="#9FD6BD" />
          <circle cx="43" cy="35" r="1.4" fill="#9FD6BD" />
          <path d="M32 39 C28.5 36.2 27 34.5 27 32.8 C27 31.4 28.1 30.3 29.5 30.3 C30.5 30.3 31.4 30.9 32 31.8 C32.6 30.9 33.5 30.3 34.5 30.3 C35.9 30.3 37 31.4 37 32.8 C37 34.5 35.5 36.2 32 39 Z" fill="#D93256" />
        </g>
      )}

      {sticker.id === 'lc-laterne' && (
        <g>
          <path d="M27 16 C27 12 37 12 37 16" fill="none" stroke="#36423E" strokeWidth="2" />
          <path d="M22 22 L42 22 L39 17 L25 17 Z" fill="#2A3B36" stroke="#182420" strokeWidth="1.4" />
          <rect x="23" y="22" width="18" height="24" rx="2" fill="#EBF5C6" stroke="#2A3B36" strokeWidth="1.8" />
          <path d="M32 27 C36 33 37 37 32 41 C27 37 28 33 32 27 Z" fill="#4EB88F" />
          <path d="M32 31 C34 34 34 36 32 39 C30 36 30 34 32 31 Z" fill="#FFF7C8" />
          <rect x="21" y="46" width="22" height="5" rx="2" fill="#2A3B36" />
        </g>
      )}

      {sticker.id === 'lc-sternenauge' && (
        <g>
          <path d="M10 33 C18 21 46 21 54 33 C46 45 18 45 10 33 Z" fill="#E9E4CF" stroke="#1D473C" strokeWidth="2" />
          <circle cx="32" cy="33" r="9.5" fill="#296B59" stroke="#13332B" strokeWidth="1.5" />
          <ellipse cx="32" cy="33" rx="3" ry="7.2" fill="#101B19" />
          <circle cx="29.5" cy="29.5" r="1.8" fill="#F5E1A4" />
          <path d="M32 10 L33.5 14 L37.5 15.5 L33.5 17 L32 21 L30.5 17 L26.5 15.5 L30.5 14 Z" fill="#C9A24B" />
          <path d="M32 47 L33.2 50 L36.2 51.2 L33.2 52.4 L32 55.4 L30.8 52.4 L27.8 51.2 L30.8 50 Z" fill="#C9A24B" />
        </g>
      )}

      {/* ================= YOGA — RUHE & ACHTSAMKEIT ================= */}

      {sticker.id === 'yg-lotus' && (
        <g>
          <circle cx="32" cy="22" r="9" fill="#F2C88B" opacity="0.5" />
          <path d="M32 17 C26 26 26 38 32 46 C38 38 38 26 32 17 Z" fill="#E89CB4" stroke="#5E4A52" strokeWidth="1.4" />
          <path d="M32 46 C21 43 15 34 17 24 C24 27 29 34 32 46 Z" fill="#F2B8CB" stroke="#5E4A52" strokeWidth="1.4" />
          <path d="M32 46 C43 43 49 34 47 24 C40 27 35 34 32 46 Z" fill="#F2B8CB" stroke="#5E4A52" strokeWidth="1.4" />
          <path d="M32 46 C19 48 11 43 10 36 C18 36 26 39 32 46 Z" fill="#7EA893" stroke="#3B6350" strokeWidth="1.3" />
          <path d="M32 46 C45 48 53 43 54 36 C46 36 38 39 32 46 Z" fill="#7EA893" stroke="#3B6350" strokeWidth="1.3" />
          <line x1="14" y1="51" x2="50" y2="51" stroke="#4E7D6A" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}

      {sticker.id === 'yg-meditation' && (
        <g>
          <circle cx="32" cy="32" r="21" fill="#E8F0EB" stroke="#8EB3A0" strokeWidth="1.2" />
          {/* Serene Lotus-Pose Silhouette */}
          <circle cx="32" cy="21" r="5.2" fill="#4E7D6A" />
          <path d="M23 38 C24 30 28 28 32 28 C36 28 40 30 41 38" fill="#4E7D6A" />
          <path d="M16 44 C19 39 25 38 32 41 C39 38 45 39 48 44 C43 47 36 47 32 45 C28 47 21 47 16 44 Z" fill="#4E7D6A" />
          {/* Glowing Heart Chakra */}
          <path d="M32 36.2 C29.8 34.4 28.8 33.2 28.8 32 C28.8 31 29.6 30.3 30.5 30.3 C31.2 30.3 31.7 30.7 32 31.3 C32.3 30.7 32.8 30.3 33.5 30.3 C34.4 30.3 35.2 31 35.2 32 C35.2 33.2 34.2 34.4 32 36.2 Z" fill="#F29CB8" />
        </g>
      )}

      {sticker.id === 'yg-om' && (
        <g>
          <circle cx="32" cy="33" r="20" fill="#FAF2E4" stroke="#C99A58" strokeWidth="1.6" />
          <circle cx="32" cy="33" r="16.5" fill="none" stroke="#C99A58" strokeWidth="0.9" strokeDasharray="2 2.5" />
          <text x="32" y="42" textAnchor="middle" fill="#A67432" fontSize="26" fontFamily="Georgia, serif">
            ॐ
          </text>
        </g>
      )}

      {sticker.id === 'yg-sonne-mond' && (
        <g>
          <circle cx="32" cy="33" r="17" fill="#F4C768" stroke="#9C6E2B" strokeWidth="1.6" />
          <path d="M32 16 A17 17 0 0 1 32 50 A12 12 0 0 0 32 16 Z" fill="#3B5B6E" />
          <circle cx="24" cy="31" r="1.7" fill="#7D521B" />
          <path d="M22 36 Q25 39 28 36" fill="none" stroke="#7D521B" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M41 25 L42 27.5 L44.5 28.5 L42 29.5 L41 32 L40 29.5 L37.5 28.5 L40 27.5 Z" fill="#FFF4D1" />
        </g>
      )}

      {/* ================= WEIHNACHTEN — FESTLICH & LIEBEVOLL ================= */}

      {sticker.id === 'xm-mistelzweig' && (
        <g>
          {/* Red Ribbon Bow */}
          <path d="M32 17 C25 11 19 14 21 19 C24 22 29 20 32 17 C35 20 40 22 43 19 C45 14 39 11 32 17 Z" fill="#C92638" stroke="#6E111C" strokeWidth="1.3" />
          {/* Green Leaves */}
          <path d="M32 19 C23 23 15 30 14 38 C22 38 29 31 32 19 Z" fill="#2A6E46" stroke="#153B24" strokeWidth="1.4" />
          <path d="M32 19 C41 23 49 30 50 38 C42 38 35 31 32 19 Z" fill="#2A6E46" stroke="#153B24" strokeWidth="1.4" />
          <path d="M32 22 C28 32 27 42 32 51 C37 42 36 32 32 22 Z" fill="#388557" stroke="#153B24" strokeWidth="1.4" />
          {/* Pearlescent Berries & Heart */}
          <circle cx="26" cy="36" r="3" fill="#FFFDF8" stroke="#C4BAA8" strokeWidth="1" />
          <circle cx="38" cy="36" r="3" fill="#FFFDF8" stroke="#C4BAA8" strokeWidth="1" />
          <circle cx="32" cy="40" r="3.2" fill="#FFFDF8" stroke="#C4BAA8" strokeWidth="1" />
        </g>
      )}

      {sticker.id === 'xm-tanne' && (
        <g>
          <path d="M32 10 L33.6 14 L38 14.5 L34.6 17.2 L35.6 21.5 L32 19.2 L28.4 21.5 L29.4 17.2 L26 14.5 L30.4 14 Z" fill="#F2C138" stroke="#9C7112" strokeWidth="1" />
          <path d="M32 18 L20 33 L25 33 L16 47 L48 47 L39 33 L44 33 Z" fill="#236B42" stroke="#123D24" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="28.5" y="47" width="7" height="7" rx="1.2" fill="#7D4A2A" />
          <circle cx="28" cy="32" r="2.2" fill="#E33B4C" />
          <circle cx="36" cy="37" r="2.2" fill="#F5CA4C" />
          <circle cx="26" cy="42" r="2.2" fill="#F5CA4C" />
          <circle cx="38" cy="43" r="2.2" fill="#E33B4C" />
        </g>
      )}

      {sticker.id === 'xm-lebkuchen' && (
        <g>
          <path
            d="M32 53 C16 43 11 35 11 26 C11 19 16.5 14 23 14 C27.2 14 30.2 16.4 32 19.8 C33.8 16.4 36.8 14 41 14 C47.5 14 53 19 53 26 C53 35 48 43 32 53 Z"
            fill="#A66032"
            stroke="#5E3014"
            strokeWidth="1.8"
          />
          <path
            d="M32 48.5 C19 40 15 33.5 15 26 C15 21.2 18.8 17.8 23 17.8 C26.6 17.8 29.8 20.2 32 23.6 C34.2 20.2 37.4 17.8 41 17.8 C45.2 17.8 49 21.2 49 26 C49 33.5 45 40 32 48.5 Z"
            fill="none"
            stroke="#FFF7EB"
            strokeWidth="2.1"
            strokeDasharray="3 2.5"
            strokeLinecap="round"
          />
          <text x="32" y="34" textAnchor="middle" fill="#FFF7EB" fontSize="9.5" fontFamily="Cormorant Garamond, serif" fontWeight="700" fontStyle="italic">
            Liebe
          </text>
        </g>
      )}

      {sticker.id === 'xm-rentier' && (
        <g>
          {/* Antlers */}
          <path d="M24 22 L19 12 M21 16 L15 15 M40 22 L45 12 M43 16 L49 15" fill="none" stroke="#6E4428" strokeWidth="2.2" strokeLinecap="round" />
          {/* Ears */}
          <ellipse cx="18" cy="26" rx="4.5" ry="2.6" fill="#A66B42" stroke="#59351E" strokeWidth="1.3" transform="rotate(-20 18 26)" />
          <ellipse cx="46" cy="26" rx="4.5" ry="2.6" fill="#A66B42" stroke="#59351E" strokeWidth="1.3" transform="rotate(20 46 26)" />
          {/* Head & Snout */}
          <circle cx="32" cy="34" r="14" fill="#B5784B" stroke="#59351E" strokeWidth="1.6" />
          <ellipse cx="32" cy="40" rx="8.5" ry="6" fill="#F2D7BC" />
          {/* Eyes & Shiny Red Nose */}
          <circle cx="26.5" cy="31.5" r="2.4" fill="#2A1810" />
          <circle cx="37.5" cy="31.5" r="2.4" fill="#2A1810" />
          <circle cx="27.2" cy="30.8" r="0.8" fill="#FFF" />
          <circle cx="38.2" cy="30.8" r="0.8" fill="#FFF" />
          <circle cx="32" cy="37.5" r="3.8" fill="#D92638" stroke="#7A121C" strokeWidth="1.1" />
          <circle cx="30.8" cy="36.3" r="1.1" fill="#FFB5BD" />
          <path d="M29 43 Q32 45.5 35 43" fill="none" stroke="#59351E" strokeWidth="1.4" strokeLinecap="round" />
          {/* Cozy Red Scarf */}
          <rect x="21" y="46" width="22" height="5.5" rx="2.5" fill="#B82032" stroke="#5E1019" strokeWidth="1.2" />
        </g>
      )}

      {sticker.id === 'xm-geschenk' && (
        <g>
          <rect x="16" y="25" width="32" height="26" rx="2.5" fill="#B82234" stroke="#69121D" strokeWidth="1.6" />
          <rect x="14" y="21" width="36" height="6.5" rx="2" fill="#D43044" stroke="#69121D" strokeWidth="1.5" />
          <rect x="29" y="21" width="6" height="30" fill="#F2C85B" />
          <rect x="16" y="35" width="32" height="5" fill="#F2C85B" />
          <path d="M32 21 C25 13 19 16 22 21 M32 21 C39 13 45 16 42 21" fill="none" stroke="#E0AE38" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {/* ================= JAHRESZEITEN — FRÜHLING, SOMMER, HERBST, WINTER ================= */}

      {sticker.id === 'sn-kirschbluete' && (
        <g>
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M32 33 C26 22 27 13 32 11 C37 13 38 22 32 33 Z"
              fill="#F7A8C4"
              stroke="#B54D72"
              strokeWidth="1.3"
              transform={`rotate(${deg} 32 33)`}
            />
          ))}
          <circle cx="32" cy="33" r="4.5" fill="#FDE181" stroke="#B54D72" strokeWidth="1.2" />
        </g>
      )}

      {sticker.id === 'sn-schmetterling' && (
        <g>
          <path d="M32 33 C22 18 11 18 12 29 C13 36 22 37 32 33 Z" fill="#F28EB5" stroke="#8C3358" strokeWidth="1.4" />
          <path d="M32 33 C42 18 53 18 52 29 C51 36 42 37 32 33 Z" fill="#F28EB5" stroke="#8C3358" strokeWidth="1.4" />
          <path d="M32 35 C22 37 15 44 19 49 C24 52 30 45 32 35 Z" fill="#FAD078" stroke="#8C3358" strokeWidth="1.4" />
          <path d="M32 35 C42 37 49 44 45 49 C40 52 34 45 32 35 Z" fill="#FAD078" stroke="#8C3358" strokeWidth="1.4" />
          <ellipse cx="32" cy="35" rx="2.4" ry="10" fill="#4A2535" />
          <path d="M31 25 C28 19 25 18 24 19 M33 25 C36 19 39 18 40 19" fill="none" stroke="#4A2535" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      )}

      {sticker.id === 'sn-tulpe' && (
        <g>
          <path d="M32 35 L32 54" stroke="#4C8A5B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M32 49 C23 47 19 41 20 36 C25 38 29 42 32 49 Z" fill="#63A873" stroke="#2F613B" strokeWidth="1.3" />
          <path d="M32 49 C41 47 45 41 44 36 C39 38 35 42 32 49 Z" fill="#63A873" stroke="#2F613B" strokeWidth="1.3" />
          <path d="M21 21 C21 32 25 37 32 37 C39 37 43 32 43 21 L37 26 L32 16 L27 26 Z" fill="#E8537C" stroke="#8C2242" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      )}

      {sticker.id === 'sn-sonne' && (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="10"
              x2="32"
              y2="16"
              stroke="#E68A1E"
              strokeWidth="2.8"
              strokeLinecap="round"
              transform={`rotate(${deg} 32 33)`}
            />
          ))}
          <circle cx="32" cy="33" r="13.5" fill="#FAD24B" stroke="#C97614" strokeWidth="1.6" />
          <circle cx="27.5" cy="31.5" r="1.9" fill="#5E3610" />
          <circle cx="36.5" cy="31.5" r="1.9" fill="#5E3610" />
          <ellipse cx="24" cy="35" rx="2.1" ry="1.2" fill="#F2798F" opacity="0.85" />
          <ellipse cx="40" cy="35" rx="2.1" ry="1.2" fill="#F2798F" opacity="0.85" />
          <path d="M29 36.2 Q32 39.2 35 36.2" fill="none" stroke="#5E3610" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}

      {sticker.id === 'sn-muschel' && (
        <g>
          <path
            d="M14 35 C14 21 22 15 32 15 C42 15 50 21 50 35 C47 43 39 49 32 51 C25 49 17 43 14 35 Z"
            fill="#F9C5B8"
            stroke="#A85748"
            strokeWidth="1.6"
          />
          <path d="M32 50 L32 16 M32 50 L22 19 M32 50 L42 19 M32 50 L16 28 M32 50 L48 28" stroke="#C97868" strokeWidth="1.2" />
          <circle cx="32" cy="35" r="4.8" fill="#FFFDF8" stroke="#D9C4B8" strokeWidth="1.2" />
        </g>
      )}

      {sticker.id === 'sn-eis' && (
        <g>
          <path d="M24 34 L32 54 L40 34 Z" fill="#E3A864" stroke="#8C5926" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="27" cy="28" r="8.5" fill="#F794B4" stroke="#A63F63" strokeWidth="1.4" />
          <circle cx="37" cy="28" r="8.5" fill="#FCE694" stroke="#B58E2E" strokeWidth="1.4" />
          <circle cx="32" cy="20" r="8" fill="#9EE0C8" stroke="#3B826A" strokeWidth="1.4" />
          <circle cx="32" cy="12" r="2.6" fill="#D92642" />
        </g>
      )}

      {sticker.id === 'sn-ahornblatt' && (
        <g>
          <path
            d="M32 11 L37 23 L48 19 L43 31 L53 36 L41 42 L43 49 L33 45 L32 55 L31 45 L21 49 L23 42 L11 36 L21 31 L16 19 L27 23 Z"
            fill="#DC6626"
            stroke="#7A2D10"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M32 19 L32 54 M32 36 L22 32 M32 36 L42 32" stroke="#F4B668" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      )}

      {sticker.id === 'sn-kuerbis' && (
        <g>
          <path d="M32 20 C32 15 35 12 38 13" fill="none" stroke="#4D703A" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="22" cy="36" rx="9" ry="13" fill="#E87A28" stroke="#8C3E12" strokeWidth="1.5" />
          <ellipse cx="42" cy="36" rx="9" ry="13" fill="#E87A28" stroke="#8C3E12" strokeWidth="1.5" />
          <ellipse cx="32" cy="36" rx="10" ry="14" fill="#F48F36" stroke="#8C3E12" strokeWidth="1.6" />
          <circle cx="28" cy="34" r="2" fill="#4A210D" />
          <circle cx="36" cy="34" r="2" fill="#4A210D" />
          <ellipse cx="24.5" cy="37.5" rx="2" ry="1.2" fill="#F28598" opacity="0.8" />
          <ellipse cx="39.5" cy="37.5" rx="2" ry="1.2" fill="#F28598" opacity="0.8" />
          <path d="M29.5 38.5 Q32 41 34.5 38.5" fill="none" stroke="#4A210D" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}

      {sticker.id === 'sn-herbsttee' && (
        <g>
          <path d="M24 19 C22 15 26 13 24 10 M32 18 C30 14 34 12 32 9 M40 19 C38 15 42 13 40 10" fill="none" stroke="#B58E72" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M44 29 C51 29 51 41 44 41" fill="none" stroke="#7A361C" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M18 25 L44 25 L42 46 C41 50 37 52 31 52 C25 52 21 50 20 46 Z" fill="#C45B33" stroke="#6E2C14" strokeWidth="1.6" />
          <path d="M31 43 C27.5 40.4 26 38.6 26 36.8 C26 35.4 27.1 34.4 28.5 34.4 C29.5 34.4 30.4 35 31 35.9 C31.6 35 32.5 34.4 33.5 34.4 C34.9 34.4 36 35.4 36 36.8 C36 38.6 34.5 40.4 31 43 Z" fill="#FCEAD2" />
        </g>
      )}

      {sticker.id === 'sn-schneeflocke' && (
        <g stroke="#4E8AC2" strokeWidth="2.2" strokeLinecap="round">
          {[0, 60, 120].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 32 33)`}>
              <line x1="32" y1="12" x2="32" y2="54" />
              <path d="M27 18 L32 23 L37 18 M27 48 L32 43 L37 48" fill="none" />
            </g>
          ))}
          <circle cx="32" cy="33" r="3.5" fill="#BEE0FA" />
        </g>
      )}

      {sticker.id === 'sn-schneemann' && (
        <g>
          <circle cx="32" cy="44" r="11" fill="#FFFFFF" stroke="#5E85A8" strokeWidth="1.5" />
          <circle cx="32" cy="27" r="8.5" fill="#FFFFFF" stroke="#5E85A8" strokeWidth="1.5" />
          {/* Cozy Red Scarf */}
          <rect x="24" y="33.5" width="16" height="4" rx="2" fill="#D13248" />
          <rect x="35" y="36" width="3.5" height="7" rx="1.4" fill="#D13248" />
          {/* Winter Hat */}
          <path d="M23 22 C24 14 40 14 41 22 Z" fill="#3B6E9E" stroke="#1E3F5E" strokeWidth="1.3" />
          <circle cx="32" cy="13" r="2.8" fill="#FFF" stroke="#5E85A8" strokeWidth="1.1" />
          {/* Face & Carrot Nose */}
          <circle cx="29" cy="26" r="1.5" fill="#23303D" />
          <circle cx="35" cy="26" r="1.5" fill="#23303D" />
          <path d="M32 27.5 L38 29 L32 30 Z" fill="#EB7A28" />
          <circle cx="32" cy="43" r="1.4" fill="#3B6E9E" />
          <circle cx="32" cy="48" r="1.4" fill="#3B6E9E" />
        </g>
      )}

      {sticker.id === 'sn-faeustlinge' && (
        <g>
          <path d="M22 21 C26 14 38 14 42 21" fill="none" stroke="#8C4852" strokeWidth="1.8" strokeDasharray="2.5 2" />
          {/* Left Mitten */}
          <rect x="13" y="25" width="15" height="23" rx="7.5" fill="#CF3A52" stroke="#731928" strokeWidth="1.5" transform="rotate(-12 20 36)" />
          <rect x="14" y="42" width="14" height="5" rx="2" fill="#FFF7F2" stroke="#D1C2B8" strokeWidth="1" transform="rotate(-12 21 44)" />
          {/* Right Mitten */}
          <rect x="36" y="25" width="15" height="23" rx="7.5" fill="#CF3A52" stroke="#731928" strokeWidth="1.5" transform="rotate(12 43 36)" />
          <rect x="36" y="42" width="14" height="5" rx="2" fill="#FFF7F2" stroke="#D1C2B8" strokeWidth="1" transform="rotate(12 43 44)" />
          {/* Tiny White Heart on Mittens */}
          <path d="M20 37 C18.2 35.6 17.4 34.7 17.4 33.7 C17.4 33 18 32.4 18.7 32.4 C19.3 32.4 19.7 32.7 20 33.2 C20.3 32.7 20.7 32.4 21.3 32.4 C22 32.4 22.6 33 22.6 33.7 C22.6 34.7 21.8 35.6 20 37 Z" fill="#FFF" />
          <path d="M44 37 C42.2 35.6 41.4 34.7 41.4 33.7 C41.4 33 42 32.4 42.7 32.4 C43.3 32.4 43.7 32.7 44 33.2 C44.3 32.7 44.7 32.4 45.3 32.4 C46 32.4 46.6 33 46.6 33.7 C46.6 34.7 45.8 35.6 44 37 Z" fill="#FFF" />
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
