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
    case 'lc-cthulhu':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          {/* Cosmic Stars */}
          <path d="M22 24 L24 28 L28 30 L24 32 L22 36 L20 32 L16 30 L20 28 Z" fill={ink} opacity="0.8" />
          <circle cx="80" cy="26" r="2.2" fill={ink} opacity="0.7" />
          {/* Little Bat Wings */}
          <path d="M30 48 C18 42 16 54 22 61 C26 57 30 56 33 57 Z" fill="#2A6E58" stroke={ink} strokeWidth="1.5" />
          <path d="M70 48 C82 42 84 54 78 61 C74 57 70 56 67 57 Z" fill="#2A6E58" stroke={ink} strokeWidth="1.5" />
          {/* Chibi Cthulhu Head & Tentacles */}
          <ellipse cx="50" cy="45" rx="20" ry="18" fill="#35856B" stroke={ink} strokeWidth="1.8" />
          <path d="M37 56 C35 66 32 72 36 74 M44 58 C43 68 42 74 46 75 M56 58 C57 68 58 74 54 75 M63 56 C65 66 68 72 64 74" fill="none" stroke="#35856B" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M37 56 C35 66 32 72 36 74 M44 58 C43 68 42 74 46 75 M56 58 C57 68 58 74 54 75 M63 56 C65 66 68 72 64 74" fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
          {/* Cute Glowing Eyes */}
          <circle cx="43" cy="43" r="3.4" fill="#F2D27A" />
          <circle cx="57" cy="43" r="3.4" fill="#F2D27A" />
          <circle cx="43" cy="43" r="1.4" fill="#10241E" />
          <circle cx="57" cy="43" r="1.4" fill="#10241E" />
          {/* Tiny Love Heart */}
          <path d="M50 76 C45.5 72.5 43.5 70.2 43.5 68 C43.5 66.2 45 64.8 46.8 64.8 C48.2 64.8 49.3 65.5 50 66.8 C50.7 65.5 51.8 64.8 53.2 64.8 C55 64.8 56.5 66.2 56.5 68 C56.5 70.2 54.5 72.5 50 76 Z" fill="#E35675" />
        </svg>
      );
    case 'lc-book':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <rect x="27" y="22" width="46" height="56" rx="4" fill="#3B2B25" stroke={ink} strokeWidth="2" />
          <line x1="34" y1="22" x2="34" y2="78" stroke={ink} strokeWidth="1.6" />
          <circle cx="53" cy="50" r="14" fill="none" stroke={ink} strokeWidth="1.6" />
          <path d="M53 38 L56 47 L65 50 L56 53 L53 62 L50 53 L41 50 L50 47 Z" fill={ink} opacity="0.88" />
          <circle cx="53" cy="50" r="3.2" fill="#231E26" />
        </svg>
      );
    case 'yg-lotus':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <circle cx="50" cy="34" r="12" fill="#E6B97A" opacity="0.4" />
          <path d="M50 32 C42 44 42 58 50 68 C58 58 58 44 50 32 Z" fill={ink} fillOpacity="0.24" stroke={ink} strokeWidth="2" />
          <path d="M50 68 C35 64 26 52 28 40 C38 42 46 52 50 68 Z" fill={ink} fillOpacity="0.18" stroke={ink} strokeWidth="1.9" />
          <path d="M50 68 C65 64 74 52 72 40 C62 42 54 52 50 68 Z" fill={ink} fillOpacity="0.18" stroke={ink} strokeWidth="1.9" />
          <path d="M50 68 C30 70 19 64 17 55 C28 54 40 59 50 68 Z" fill={ink} fillOpacity="0.12" stroke={ink} strokeWidth="1.7" />
          <path d="M50 68 C70 70 81 64 83 55 C72 54 60 59 50 68 Z" fill={ink} fillOpacity="0.12" stroke={ink} strokeWidth="1.7" />
          <line x1="22" y1="75" x2="78" y2="75" stroke={ink} strokeWidth="1.5" opacity="0.55" />
        </svg>
      );
    case 'xm-tree':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <path d="M50 18 L52.2 23.2 L57.8 24 L53.4 27.6 L54.6 33 L50 30 L45.4 33 L46.6 27.6 L42.2 24 L47.8 23.2 Z" fill={ink} />
          <path d="M50 30 L32 50 L40 50 L26 67 L74 67 L60 50 L68 50 Z" fill="#2A6D4A" stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="45" y="67" width="10" height="11" rx="1.5" fill="#7D4C2D" />
          <circle cx="44" cy="48" r="2.6" fill="#E34B54" />
          <circle cx="56" cy="55" r="2.6" fill={ink} />
          <circle cx="42" cy="61" r="2.6" fill={ink} />
          <circle cx="58" cy="62" r="2.6" fill="#E34B54" />
        </svg>
      );
    case 'sn-spring':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M50 50 C43 35 45 22 50 20 C55 22 57 35 50 50 Z"
              fill="#F29BB8"
              stroke={ink}
              strokeWidth="1.6"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="6.5" fill="#FCE38A" stroke={ink} strokeWidth="1.5" />
        </svg>
      );
    case 'sn-summer':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <circle cx="50" cy="48" r="17" fill="#F7C23C" stroke={ink} strokeWidth="2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="20"
              x2="50"
              y2="27"
              stroke={ink}
              strokeWidth="2.4"
              strokeLinecap="round"
              transform={`rotate(${deg} 50 48)`}
            />
          ))}
          <path d="M20 75 Q35 69 50 75 T80 75" fill="none" stroke="#3B9BC2" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'sn-autumn':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <path
            d="M50 18 L57 33 L72 28 L66 43 L80 49 L64 58 L67 68 L52 63 L50 78 L48 63 L33 68 L36 58 L20 49 L34 43 L28 28 L43 33 Z"
            fill="#D96B27"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M50 28 L50 76 M50 52 L36 46 M50 52 L64 46" fill="none" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'sn-winter':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          {[0, 60, 120].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 50 50)`} stroke={ink} strokeWidth="2.2" strokeLinecap="round">
              <line x1="50" y1="20" x2="50" y2="80" />
              <path d="M44 28 L50 34 L56 28 M44 72 L50 66 L56 72" fill="none" />
            </g>
          ))}
          <circle cx="50" cy="50" r="4.5" fill={ink} />
        </svg>
      );
    case 'an-sakura':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <g fill="#F8A8C8" stroke={ink} strokeWidth="1.6" strokeLinejoin="round">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M50 48 C42 35 42 22 48 18 L50 24 L52 18 C58 22 58 35 50 48 Z"
                transform={`rotate(${deg} 50 48)`}
              />
            ))}
          </g>
          <circle cx="50" cy="48" r="6" fill="#FFD166" stroke={ink} strokeWidth="1.4" />
          <path d="M22 76 Q50 66 78 76" fill="none" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="30" cy="71" r="2.2" fill="#F8A8C8" />
          <circle cx="70" cy="71" r="2.2" fill="#F8A8C8" />
        </svg>
      );
    case 'mu-pony':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          {/* Iconic Tri-Bar Pony Stripes */}
          <rect x="33" y="20" width="9" height="58" rx="1.5" fill="#C41E3A" />
          <rect x="45.5" y="20" width="9" height="58" rx="1.5" fill="#F4F4F4" stroke={ink} strokeWidth="1" />
          <rect x="58" y="20" width="9" height="58" rx="1.5" fill="#1B3B7B" />
          {/* Galloping Mustang silhouette */}
          <path
            d="M22 57 C28 48 39 45 50 45 C61 45 70 40 76 34 C79 38 77 45 71 49 C74 54 78 60 80 65 L73 65 L66 56 C57 58 46 58 39 56 L30 66 L24 64 L32 54 L20 60 Z"
            fill="#1D1D1F"
            stroke="#EAEAEA"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'mo-chopper':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          {/* Shield & Winged Bar */}
          <path
            d="M22 30 L50 22 L78 30 L74 60 C70 72 58 78 50 82 C42 78 30 72 26 60 Z"
            fill="#1D1916"
            stroke="#FF6B1A"
            strokeWidth="2.4"
          />
          <rect x="16" y="42" width="68" height="16" rx="2" fill="#FF6B1A" stroke="#1D1916" strokeWidth="1.8" />
          <path d="M27 50 L73 50" stroke="#1D1916" strokeWidth="1.4" strokeDasharray="3 2" />
          <circle cx="50" cy="34" r="4.5" fill="none" stroke="#F0D090" strokeWidth="1.6" />
          <path d="M36 67 L50 74 L64 67" fill="none" stroke="#F0D090" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'hr-ring':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <circle cx="50" cy="50" r="28" fill="none" stroke="#D4AF37" strokeWidth="9" />
          <circle cx="50" cy="50" r="28" fill="none" stroke={ink} strokeWidth="1.4" strokeDasharray="4 3" />
          <circle cx="50" cy="50" r="32.5" fill="none" stroke="#9C7A1F" strokeWidth="1.2" />
          <circle cx="50" cy="50" r="23.5" fill="none" stroke="#9C7A1F" strokeWidth="1.2" />
          <path d="M38 44 Q50 38 62 44 M38 56 Q50 62 62 56" fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'av-elements':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          {/* Four Nations Quadrant Emblem */}
          <circle cx="50" cy="50" r="31" fill="none" stroke={ink} strokeWidth="1.8" />
          {/* Water (top left) */}
          <path d="M26 42 Q34 35 42 42" fill="none" stroke="#2884B8" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M28 47 Q34 42 40 47" fill="none" stroke="#2884B8" strokeWidth="1.8" strokeLinecap="round" />
          {/* Earth (top right) */}
          <rect x="57" y="33" width="14" height="14" rx="2" fill="none" stroke="#3F7D44" strokeWidth="2.2" />
          <circle cx="64" cy="40" r="2.2" fill="#3F7D44" />
          {/* Fire (bottom left) */}
          <path d="M34 72 C27 65 29 56 35 52 C37 57 42 59 41 67 C40 70 37 72 34 72 Z" fill="#C93B2B" />
          {/* Air (bottom right) */}
          <path d="M56 64 C60 56 69 57 70 63 C71 67 66 70 62 67 C60 65 62 62 65 63" fill="none" stroke="#D19A2A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'ds-castle':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          {/* Fairytale Castle & Shooting Star Arc */}
          <path d="M18 46 Q50 14 82 40" fill="none" stroke="#E0A82E" strokeWidth="2" strokeDasharray="3 2" />
          <path d="M82 40 L84 35 L86 40 L91 42 L86 44 L84 49 L82 44 L77 42 Z" fill="#E0A82E" />
          <rect x="30" y="54" width="40" height="24" fill="#3A5DA8" stroke={ink} strokeWidth="1.5" />
          <rect x="44" y="36" width="12" height="42" fill="#4E73C2" stroke={ink} strokeWidth="1.5" />
          <polygon points="50,18 42,36 58,36" fill="#2A4480" stroke={ink} strokeWidth="1.4" />
          <polygon points="34,40 27,54 41,54" fill="#2A4480" stroke={ink} strokeWidth="1.3" />
          <polygon points="66,40 59,54 73,54" fill="#2A4480" stroke={ink} strokeWidth="1.3" />
          <path d="M45 78 L45 65 C45 61 55 61 55 65 L55 78 Z" fill="#FFF2CC" />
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
