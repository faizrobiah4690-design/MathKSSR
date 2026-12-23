import { useId } from 'react';
import type { ArcadeGameId } from '../../../types/math';

interface ArcadeCardArtProps {
  gameId: ArcadeGameId;
  className?: string;
}

export function ArcadeCardArt({ gameId, className }: ArcadeCardArtProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `aca-${uid}-${name}`;

  return (
    <svg
      viewBox="0 0 320 120"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={className ?? 'block h-full w-full'}
    >
      {gameId === 'kira-epal' && (
        <>
          <defs>
            <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
            <linearGradient id={id('hill1')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#16A34A" />
            </linearGradient>
            <linearGradient id={id('hill2')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#14532D" />
            </linearGradient>
            <radialGradient id={id('sun')} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="1" />
              <stop offset="55%" stopColor="#FDE047" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FDE047" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={id('appleR')} cx="0.35" cy="0.3" r="0.7">
              <stop offset="0%" stopColor="#FCA5A5" />
              <stop offset="40%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#991B1B" />
            </radialGradient>
            <radialGradient id={id('appleG')} cx="0.35" cy="0.3" r="0.7">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="45%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('sky')})`} />
          <circle cx="258" cy="28" r="42" fill={`url(#${id('sun')})`} />
          <circle cx="258" cy="28" r="16" fill="#FEF9C3" opacity="0.95" />
          {/* Soft clouds */}
          <g fill="#FFFFFF" opacity="0.75">
            <ellipse cx="195" cy="28" rx="24" ry="8" />
            <ellipse cx="212" cy="24" rx="16" ry="7" />
            <ellipse cx="56" cy="22" rx="18" ry="6" />
          </g>
          {/* Distant orchard hills */}
          <path d="M0 92 Q90 60 190 88 T320 74 L320 120 L0 120 Z" fill={`url(#${id('hill1')})`} />
          <path d="M0 100 Q120 74 235 98 T320 88 L320 120 L0 120 Z" fill={`url(#${id('hill2')})`} />
          {/* Apple Tree */}
          <path d="M62 108 L68 58 L84 58 L92 108 Z" fill="#78350F" />
          <path d="M72 68 L52 48 L58 44 L76 62 Z" fill="#5C280B" />
          <circle cx="52" cy="44" r="28" fill="#15803D" />
          <circle cx="96" cy="40" r="30" fill="#16A34A" />
          <circle cx="74" cy="28" r="32" fill="#22C55E" />
          <circle cx="114" cy="48" r="22" fill="#4ADE80" opacity="0.85" />
          {/* Hanging apples */}
          <g>
            <circle cx="56" cy="40" r="7.5" fill={`url(#${id('appleR')})`} />
            <circle cx="53.5" cy="37.5" r="2" fill="#FEE2E2" opacity="0.8" />
            <circle cx="88" cy="30" r="8" fill={`url(#${id('appleG')})`} />
            <circle cx="85.5" cy="27.5" r="2.2" fill="#FFFFFF" opacity="0.85" />
            <circle cx="104" cy="52" r="7" fill={`url(#${id('appleR')})`} />
            <circle cx="70" cy="52" r="6.5" fill={`url(#${id('appleR')})`} />
          </g>
          {/* Floating sparkles around golden apple */}
          <g fill="#FEF08A">
            <path d="M98 16 L100 20 L104 22 L100 24 L98 28 L96 24 L92 22 L96 20 Z" />
            <circle cx="76" cy="18" r="1.8" />
            <circle cx="240" cy="60" r="2" opacity="0.8" />
          </g>
          {/* Woven harvest basket */}
          <g transform="translate(190, 68)">
            <ellipse cx="32" cy="42" rx="34" ry="6" fill="#0F291A" opacity="0.28" />
            {/* Apples piled in basket */}
            <circle cx="18" cy="14" r="8" fill={`url(#${id('appleR')})`} />
            <circle cx="33" cy="10" r="9" fill={`url(#${id('appleG')})`} />
            <circle cx="47" cy="15" r="8" fill={`url(#${id('appleR')})`} />
            {/* Basket body */}
            <path d="M2 16 L62 16 L54 42 L10 42 Z" fill="#D97706" />
            <path d="M4 22 L60 22 M6 29 L58 29 M8 36 L56 36" stroke="#92400E" strokeWidth="2" />
            <path d="M18 16 L22 42 M32 16 L32 42 M46 16 L42 42" stroke="#92400E" strokeWidth="1.6" opacity="0.7" />
            <rect x="0" y="13" width="64" height="6" rx="3" fill="#F59E0B" />
          </g>
          {/* Fallen leaf & single foreground apple */}
          <circle cx="152" cy="100" r="8" fill={`url(#${id('appleR')})`} />
          <ellipse cx="156" cy="91" rx="4.5" ry="2" fill="#4ADE80" transform="rotate(-25 156 91)" />
        </>
      )}

      {gameId === 'bayangan-corak' && (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="55%" stopColor="#312E81" />
              <stop offset="100%" stopColor="#4C1D95" />
            </linearGradient>
            <radialGradient id={id('moon')} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#C4B5FD" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={id('beam')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#A78BFA" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('bg')})`} />
          <circle cx="255" cy="34" r="46" fill={`url(#${id('moon')})`} />
          <circle cx="255" cy="34" r="14" fill="#FEF3C7" />
          <circle cx="261" cy="30" r="12" fill="#2E2A75" />
          {/* Stars */}
          <g fill="#FEF9C3">
            <circle cx="28" cy="18" r="1.4" />
            <circle cx="62" cy="30" r="1" opacity="0.7" />
            <circle cx="115" cy="14" r="1.8" />
            <circle cx="165" cy="24" r="1.2" opacity="0.8" />
            <circle cx="204" cy="16" r="1.5" />
            <circle cx="294" cy="54" r="1.4" />
          </g>
          {/* Observatory dome silhouette */}
          <path d="M0 120 L0 88 Q40 42 82 88 L82 120 Z" fill="#17143A" />
          <path d="M36 62 L58 34 L66 40 L44 68 Z" fill="#3730A3" />
          {/* Floor & spotlight beam */}
          <polygon points="180,0 245,0 218,120 112,120" fill={`url(#${id('beam')})`} />
          <rect x="0" y="96" width="320" height="24" fill="#1E1650" />
          {/* Glowing geometric sequence & shadow echoes */}
          <g transform="translate(106, 44)">
            {/* Shadows behind */}
            <circle cx="20" cy="40" r="14" fill="#0F0B2E" opacity="0.7" />
            <polygon points="74,24 90,54 58,54" fill="#0F0B2E" opacity="0.7" />
            <polygon points="128,22 144,39 128,56 112,39" fill="#0F0B2E" opacity="0.7" />
            {/* Foreground glowing shapes */}
            <circle cx="16" cy="34" r="13" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" />
            <polygon points="70,18 85,47 55,47" fill="#F472B6" stroke="#FCE7F3" strokeWidth="2" />
            <polygon points="124,16 139,33 124,50 109,33" fill="#FACC15" stroke="#FEF9C3" strokeWidth="2" />
            {/* Missing mystery slot */}
            <rect x="158" y="18" width="30" height="30" rx="8" fill="#312E81" stroke="#C4B5FD" strokeWidth="2" strokeDasharray="4 3" />
            <text x="173" y="39" textAnchor="middle" fill="#FEF08A" fontSize="18" fontWeight="900">?</text>
          </g>
        </>
      )}

      {gameId === 'memori-math' && (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#064E3B" />
              <stop offset="55%" stopColor="#065F46" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <radialGradient id={id('glow')} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('bg')})`} />
          {/* Vault arch & pillars */}
          <path d="M24 120 L24 38 Q160 -22 296 38 L296 120 Z" fill="#043A2C" opacity="0.65" />
          <circle cx="160" cy="60" r="88" fill={`url(#${id('glow')})`} />
          {/* Card 1: Face-up fraction */}
          <g transform="translate(86, 20) rotate(-14)">
            <rect width="58" height="78" rx="9" fill="#064E3B" opacity="0.45" transform="translate(3, 5)" />
            <rect width="58" height="78" rx="9" fill="#FFFBEB" stroke={`url(#${id('gold')})`} strokeWidth="2.5" />
            <circle cx="29" cy="34" r="16" fill="#E2E8F0" />
            <path d="M29 34 L29 18 A16 16 0 1 1 13 34 Z" fill="#10B981" />
            <text x="29" y="66" textAnchor="middle" fill="#065F46" fontSize="14" fontWeight="900">3/4</text>
          </g>
          {/* Card 2: Back filigree */}
          <g transform="translate(132, 14)">
            <rect width="60" height="82" rx="10" fill="#022C22" opacity="0.55" transform="translate(3, 5)" />
            <rect width="60" height="82" rx="10" fill="#047857" stroke={`url(#${id('gold')})`} strokeWidth="2.5" />
            <rect x="7" y="7" width="46" height="68" rx="6" fill="none" stroke="#FCD34D" strokeWidth="1.2" opacity="0.7" />
            <polygon points="30,23 42,41 30,59 18,41" fill={`url(#${id('gold')})`} opacity="0.9" />
            <text x="30" y="47" textAnchor="middle" fill="#064E3B" fontSize="18" fontWeight="900">?</text>
          </g>
          {/* Card 3: Matching decimal */}
          <g transform="translate(184, 28) rotate(13)">
            <rect width="58" height="78" rx="9" fill="#064E3B" opacity="0.45" transform="translate(3, 5)" />
            <rect width="58" height="78" rx="9" fill="#FFFBEB" stroke={`url(#${id('gold')})`} strokeWidth="2.5" />
            <text x="29" y="42" textAnchor="middle" fill="#0F766E" fontSize="17" fontWeight="900">0.75</text>
            <g fill="#F59E0B">
              <circle cx="17" cy="59" r="3" />
              <circle cx="29" cy="59" r="3" />
              <circle cx="41" cy="59" r="3" />
            </g>
          </g>
          {/* Sparkles */}
          <g fill="#FEF08A">
            <path d="M56 34 L58 39 L63 41 L58 43 L56 48 L54 43 L49 41 L54 39 Z" />
            <path d="M268 48 L270 52 L274 54 L270 56 L268 60 L266 56 L262 54 L266 52 Z" />
            <circle cx="222" cy="18" r="2" />
            <circle cx="96" cy="100" r="1.8" />
          </g>
        </>
      )}

      {gameId === 'labirin-nombor' && (
        <>
          <defs>
            <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F766E" />
              <stop offset="55%" stopColor="#0D9488" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>
            <radialGradient id={id('portal')} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#A5F3FC" stopOpacity="1" />
              <stop offset="55%" stopColor="#22D3EE" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0D9488" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={id('stone')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('sky')})`} />
          {/* Temple pillars */}
          <rect x="14" y="0" width="24" height="120" fill="#042F2E" opacity="0.55" />
          <rect x="282" y="0" width="24" height="120" fill="#042F2E" opacity="0.55" />
          {/* Ancient portal arch */}
          <circle cx="236" cy="46" r="42" fill={`url(#${id('portal')})`} />
          <path d="M208 82 L208 42 A28 28 0 0 1 264 42 L264 82" fill="none" stroke="#CBD5E1" strokeWidth="7" />
          <path d="M214 82 L214 44 A22 22 0 0 1 258 44 L258 82" fill="#22D3EE" opacity="0.5" />
          {/* Stepping stone path */}
          <g>
            <ellipse cx="64" cy="96" rx="24" ry="11" fill="#022C22" opacity="0.45" />
            <ellipse cx="64" cy="92" rx="24" ry="10" fill={`url(#${id('stone')})`} />
            <text x="64" y="96" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="900">2</text>

            <ellipse cx="118" cy="84" rx="22" ry="10" fill="#022C22" opacity="0.45" />
            <ellipse cx="118" cy="80" rx="22" ry="9" fill={`url(#${id('stone')})`} />
            <text x="118" y="84" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="900">4</text>

            <ellipse cx="170" cy="75" rx="20" ry="9" fill="#022C22" opacity="0.45" />
            <ellipse cx="170" cy="71" rx="20" ry="8.5" fill="#A5F3FC" />
            <text x="170" y="75" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="900">6</text>

            <ellipse cx="222" cy="72" rx="18" ry="8" fill="#022C22" opacity="0.4" />
            <ellipse cx="222" cy="69" rx="18" ry="7.5" fill="#FEF08A" />
            <text x="222" y="73" textAnchor="middle" fill="#92400E" fontSize="10.5" fontWeight="900">8</text>
          </g>
          {/* Floating bonus crystal & fireflies */}
          <polygon points="146,32 154,44 146,56 138,44" fill="#FDE047" stroke="#FEF9C3" strokeWidth="1.5" />
          <g fill="#67E8F9">
            <circle cx="88" cy="40" r="2.2" />
            <circle cx="182" cy="28" r="1.8" />
            <circle cx="268" cy="22" r="2" />
            <circle cx="122" cy="22" r="1.4" opacity="0.7" />
          </g>
          {/* Leafy vines */}
          <path d="M0 16 Q38 42 54 0" fill="none" stroke="#34D399" strokeWidth="3" opacity="0.7" />
          <path d="M274 0 Q292 38 320 20" fill="none" stroke="#34D399" strokeWidth="3" opacity="0.7" />
        </>
      )}

      {gameId === 'congkak' && (
        <>
          <defs>
            <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9A3412" />
              <stop offset="50%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#FBBF24" />
            </linearGradient>
            <linearGradient id={id('wood')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#92400E" />
              <stop offset="45%" stopColor="#78350F" />
              <stop offset="100%" stopColor="#451A03" />
            </linearGradient>
            <radialGradient id={id('guliA')} cx="0.35" cy="0.3" r="0.7">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="50%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#0369A1" />
            </radialGradient>
            <radialGradient id={id('guliB')} cx="0.35" cy="0.3" r="0.7">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('sky')})`} />
          <circle cx="160" cy="48" r="28" fill="#FEF3C7" opacity="0.45" />
          {/* Wooden veranda floor */}
          <rect x="0" y="64" width="320" height="56" fill="#5C280B" />
          <path d="M0 78 L320 78 M0 96 L320 96" stroke="#3B1706" strokeWidth="1.5" opacity="0.6" />
          {/* Carved Congkak boat board */}
          <g transform="translate(22, 42)">
            <ellipse cx="138" cy="54" rx="136" ry="12" fill="#2A1004" opacity="0.55" />
            <path d="M6 26 C6 6 270 6 270 26 C270 50 242 56 138 56 C34 56 6 50 6 26 Z" fill={`url(#${id('wood')})`} stroke="#D97706" strokeWidth="1.8" />
            {/* Left & Right storehouses (kampung) */}
            <ellipse cx="32" cy="29" rx="16" ry="12" fill="#2E1105" />
            <ellipse cx="244" cy="29" rx="16" ry="12" fill="#2E1105" />
            {/* Two rows of houses */}
            {[74, 100, 126, 152, 178, 204].map((cx) => (
              <g key={cx}>
                <ellipse cx={cx} cy="21" rx="9" ry="5.5" fill="#2E1105" />
                <ellipse cx={cx} cy="38" rx="9" ry="5.5" fill="#2E1105" />
              </g>
            ))}
            {/* Marbles / guli */}
            <g>
              <circle cx="28" cy="28" r="4.5" fill={`url(#${id('guliA')})`} />
              <circle cx="36" cy="31" r="4.5" fill={`url(#${id('guliB')})`} />
              <circle cx="33" cy="23" r="4.2" fill="#34D399" />
              <circle cx="100" cy="20" r="3.6" fill={`url(#${id('guliB')})`} />
              <circle cx="126" cy="37" r="3.6" fill={`url(#${id('guliA')})`} />
              <circle cx="152" cy="20" r="3.6" fill="#F472B6" />
              <circle cx="178" cy="37" r="3.6" fill={`url(#${id('guliB')})`} />
              <circle cx="240" cy="29" r="4.5" fill={`url(#${id('guliB')})`} />
              <circle cx="248" cy="26" r="4.2" fill={`url(#${id('guliA')})`} />
            </g>
            {/* Mid-air glowing marble hop arc */}
            <path d="M126 15 Q148 -14 176 14" fill="none" stroke="#FEF08A" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.85" />
            <circle cx="151" cy="0" r="5" fill={`url(#${id('guliA')})`} />
          </g>
        </>
      )}

      {gameId === 'batu-seremban' && (
        <>
          <defs>
            <linearGradient id={id('mat')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7C2D12" />
              <stop offset="50%" stopColor="#9A3412" />
              <stop offset="100%" stopColor="#431407" />
            </linearGradient>
            <radialGradient id={id('lantern')} cx="0.5" cy="0.4" r="0.55">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#7C2D12" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('mat')})`} />
          {/* Woven mengkuang diamond weave */}
          <g stroke="#F59E0B" strokeWidth="1" opacity="0.18">
            <path d="M0 20 L100 120 M40 0 L160 120 M100 0 L220 120 M160 0 L280 120 M220 0 L320 100" />
            <path d="M100 0 L0 100 M160 0 L40 120 M220 0 L100 120 M280 0 L160 120 M320 20 L220 120" />
          </g>
          <circle cx="160" cy="52" r="95" fill={`url(#${id('lantern')})`} />
          {/* Motion arc for tossed stone */}
          <path d="M98 78 Q154 6 208 42" fill="none" stroke="#FEF08A" strokeWidth="2" strokeDasharray="5 4" opacity="0.85" />
          {/* Four resting cloth stones */}
          <g transform="translate(68, 72)">
            <ellipse cx="14" cy="24" rx="16" ry="5" fill="#1C0903" opacity="0.45" />
            <polygon points="14,0 28,20 0,20" fill="#14B8A6" stroke="#99F6E4" strokeWidth="1.5" />
          </g>
          <g transform="translate(116, 78)">
            <ellipse cx="14" cy="22" rx="16" ry="5" fill="#1C0903" opacity="0.45" />
            <polygon points="14,0 28,20 0,20" fill="#F43F5E" stroke="#FECDD3" strokeWidth="1.5" />
          </g>
          <g transform="translate(174, 80)">
            <ellipse cx="14" cy="22" rx="16" ry="5" fill="#1C0903" opacity="0.45" />
            <polygon points="14,0 28,20 0,20" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.5" />
          </g>
          <g transform="translate(226, 72)">
            <ellipse cx="14" cy="24" rx="16" ry="5" fill="#1C0903" opacity="0.45" />
            <polygon points="14,0 28,20 0,20" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="1.5" />
          </g>
          {/* High flying golden fifth stone */}
          <g transform="translate(148, 16) rotate(16)">
            <polygon points="16,0 32,24 0,24" fill="#FACC15" stroke="#FEF9C3" strokeWidth="2" />
            <circle cx="16" cy="14" r="2.5" fill="#78350F" opacity="0.45" />
          </g>
          <g fill="#FEF08A">
            <circle cx="132" cy="22" r="2" />
            <circle cx="192" cy="18" r="2.2" />
          </g>
        </>
      )}

      {gameId === 'sudoku-mini' && (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="55%" stopColor="#1E3A8A" />
              <stop offset="100%" stopColor="#0E7490" />
            </linearGradient>
            <linearGradient id={id('tile')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('bg')})`} />
          {/* Architectural tower silhouettes */}
          <rect x="18" y="48" width="44" height="72" rx="4" fill="#0B132B" opacity="0.5" />
          <rect x="256" y="34" width="48" height="86" rx="4" fill="#0B132B" opacity="0.5" />
          {/* Tilted 4x4 luminous Sudoku board */}
          <g transform="translate(106, 12)">
            <rect x="4" y="6" width="108" height="96" rx="10" fill="#020617" opacity="0.45" />
            <rect width="108" height="96" rx="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
            {/* Row & Column glow */}
            <rect x="4" y="28" width="100" height="20" fill="#0284C7" opacity="0.35" />
            <rect x="54" y="4" width="24" height="88" fill="#0284C7" opacity="0.35" />
            {/* Cells */}
            {[
              [8, 8, '1'], [32, 8, ''], [56, 8, '4'], [80, 8, ''],
              [8, 30, ''], [32, 30, '4'], [56, 30, '2'], [80, 30, '3'],
              [8, 52, '4'], [32, 52, ''], [56, 52, ''], [80, 52, '1'],
              [8, 74, ''], [32, 74, '1'], [56, 74, '3'], [80, 74, ''],
            ].map(([x, y, v], i) => {
              const isFocus = x === 56 && y === 30;
              return (
                <g key={i}>
                  <rect
                    x={Number(x)}
                    y={Number(y)}
                    width="20"
                    height="18"
                    rx="4"
                    fill={isFocus ? '#FACC15' : v ? `url(#${id('tile')})` : '#1E293B'}
                    opacity={v ? 1 : 0.72}
                  />
                  {v && (
                    <text
                      x={Number(x) + 10}
                      y={Number(y) + 13}
                      textAnchor="middle"
                      fill={isFocus ? '#0F172A' : '#0F172A'}
                      fontSize="11.5"
                      fontWeight="900"
                    >
                      {v}
                    </text>
                  )}
                </g>
              );
            })}
            {/* Subgrid crossbars */}
            <line x1="54" y1="4" x2="54" y2="92" stroke="#38BDF8" strokeWidth="1.6" />
            <line x1="4" y1="49" x2="104" y2="49" stroke="#38BDF8" strokeWidth="1.6" />
          </g>
          {/* Accent sparkles */}
          <g fill="#7DD3FC">
            <circle cx="76" cy="30" r="2" />
            <circle cx="242" cy="24" r="2.2" />
            <circle cx="236" cy="86" r="1.8" />
          </g>
        </>
      )}

      {gameId === 'kilat-sifir' && (
        <>
          <defs>
            <linearGradient id={id('sky')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#090D24" />
              <stop offset="55%" stopColor="#1E1B4B" />
              <stop offset="100%" stopColor="#312E81" />
            </linearGradient>
            <radialGradient id={id('flash')} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={id('bolt')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="55%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('sky')})`} />
          <circle cx="160" cy="58" r="78" fill={`url(#${id('flash')})`} />
          {/* Shockwave rings */}
          <circle cx="160" cy="58" r="34" fill="none" stroke="#38BDF8" strokeWidth="1.8" opacity="0.55" />
          <circle cx="160" cy="58" r="54" fill="none" stroke="#FDE047" strokeWidth="1.2" opacity="0.35" />
          {/* Distant pagoda/dojo silhouettes */}
          <path d="M0 120 L0 86 L24 80 L48 86 L48 120 Z" fill="#0F172A" opacity="0.7" />
          <path d="M268 120 L268 84 L296 76 L320 84 L320 120 Z" fill="#0F172A" opacity="0.7" />
          {/* Diagonal speed streaks */}
          <g stroke="#7DD3FC" strokeWidth="1.5" opacity="0.45">
            <line x1="36" y1="24" x2="96" y2="48" />
            <line x1="286" y1="20" x2="226" y2="44" />
            <line x1="48" y1="92" x2="108" y2="74" />
            <line x1="274" y1="94" x2="214" y2="76" />
          </g>
          {/* Floating operator glyphs */}
          <text x="86" y="64" textAnchor="middle" fill="#7DD3FC" fontSize="24" fontWeight="900" opacity="0.85">×</text>
          <text x="234" y="64" textAnchor="middle" fill="#FDE047" fontSize="24" fontWeight="900" opacity="0.85">÷</text>
          {/* Center lightning bolt */}
          <polygon points="172,6 132,62 158,62 142,114 192,50 164,50" fill={`url(#${id('bolt')})`} stroke="#FFFFFF" strokeWidth="1.5" />
        </>
      )}

      {gameId === 'arena-ox' && (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#064E3B" />
              <stop offset="50%" stopColor="#1E1B4B" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
            <radialGradient id={id('spotL')} cx="0.28" cy="0.52" r="0.38">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={id('spotR')} cx="0.72" cy="0.52" r="0.38">
              <stop offset="0%" stopColor="#FB7185" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('bg')})`} />
          <rect width="320" height="120" fill={`url(#${id('spotL')})`} />
          <rect width="320" height="120" fill={`url(#${id('spotR')})`} />
          {/* Coliseum tiers */}
          <path d="M0 92 Q160 72 320 92 L320 120 L0 120 Z" fill="#0F172A" opacity="0.7" />
          <path d="M0 104 Q160 88 320 104" fill="none" stroke="#94A3B8" strokeWidth="1" opacity="0.35" />
          {/* Glowing Emerald O emblem */}
          <g transform="translate(88, 56)">
            <circle r="30" fill="#064E3B" opacity="0.65" />
            <circle r="24" fill="none" stroke="#34D399" strokeWidth="9" />
            <circle r="24" fill="none" stroke="#D1FAE5" strokeWidth="2.5" />
          </g>
          {/* Glowing Coral X emblem */}
          <g transform="translate(232, 56)">
            <circle r="30" fill="#4C0519" opacity="0.65" />
            <g strokeLinecap="round">
              <line x1="-18" y1="-18" x2="18" y2="18" stroke="#FB7185" strokeWidth="9" />
              <line x1="18" y1="-18" x2="-18" y2="18" stroke="#FB7185" strokeWidth="9" />
              <line x1="-18" y1="-18" x2="18" y2="18" stroke="#FFE4E6" strokeWidth="2.5" />
              <line x1="18" y1="-18" x2="-18" y2="18" stroke="#FFE4E6" strokeWidth="2.5" />
            </g>
          </g>
          {/* Center clash sparks & diamond */}
          <polygon points="160,34 172,56 160,78 148,56" fill="#FACC15" opacity="0.9" />
          <line x1="160" y1="8" x2="160" y2="112" stroke="#FEF08A" strokeWidth="1.5" opacity="0.35" />
        </>
      )}

      {gameId === 'kira-cerdas-phaser' && (
        <>
          <defs>
            <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="55%" stopColor="#0C4A6E" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>
            <linearGradient id={id('orb')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('sky')})`} />
          {/* Perspective grid floor */}
          <g stroke="#2DD4BF" strokeWidth="1" opacity="0.28">
            <line x1="0" y1="88" x2="320" y2="88" />
            <line x1="0" y1="98" x2="320" y2="98" />
            <line x1="0" y1="112" x2="320" y2="112" />
            <line x1="160" y1="78" x2="0" y2="120" />
            <line x1="160" y1="78" x2="80" y2="120" />
            <line x1="160" y1="78" x2="160" y2="120" />
            <line x1="160" y1="78" x2="240" y2="120" />
            <line x1="160" y1="78" x2="320" y2="120" />
          </g>
          {/* Floating neon operator blocks */}
          {[
            [48, 30, '+', '#34D399'],
            [114, 18, '−', '#F472B6'],
            [196, 22, '×', '#FACC15'],
            [258, 38, '÷', '#38BDF8'],
          ].map(([x, y, op, col], i) => (
            <g key={i} transform={`translate(${x}, ${y})`}>
              <rect width="36" height="36" rx="10" fill="#0F172A" opacity="0.65" stroke={String(col)} strokeWidth="2.2" />
              <text x="18" y="25" textAnchor="middle" fill={String(col)} fontSize="20" fontWeight="900">{op}</text>
            </g>
          ))}
          {/* Glowing combo comet */}
          <path d="M22 72 Q128 48 164 62" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
          <circle cx="164" cy="62" r="14" fill={`url(#${id('orb')})`} stroke="#E0F2FE" strokeWidth="2" />
        </>
      )}

      {gameId === 'super-kira-bros' && (
        <>
          <defs>
            <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="65%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#BAE6FD" />
            </linearGradient>
            <linearGradient id={id('pipe')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#15803D" />
              <stop offset="40%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#14532D" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('sky')})`} />
          {/* Clouds */}
          <g fill="#FFFFFF" opacity="0.9">
            <ellipse cx="64" cy="24" rx="22" ry="9" />
            <ellipse cx="80" cy="20" rx="14" ry="8" />
            <ellipse cx="256" cy="28" rx="24" ry="9" />
            <ellipse cx="240" cy="22" rx="14" ry="8" />
          </g>
          {/* Hills */}
          <path d="M0 100 Q48 48 104 100 Z" fill="#16A34A" />
          <path d="M180 102 Q232 58 290 102 Z" fill="#22C55E" />
          {/* Brick ground */}
          <rect x="0" y="96" width="320" height="24" fill="#B45309" />
          <path d="M0 96 L320 96 L320 103 L0 103 Z" fill="#22C55E" />
          <path d="M0 109 L320 109 M40 103 L40 120 M100 103 L100 120 M160 103 L160 120 M220 103 L220 120 M280 103 L280 120" stroke="#78350F" strokeWidth="1.5" opacity="0.6" />
          {/* Floating brick + ? block row */}
          <g transform="translate(88, 34)">
            <rect width="26" height="26" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            <rect x="28" y="0" width="28" height="28" rx="5" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
            <text x="42" y="21" textAnchor="middle" fill="#78350F" fontSize="18" fontWeight="900">?</text>
            <rect x="58" y="0" width="26" height="26" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          </g>
          {/* Golden coin pop */}
          <ellipse cx="130" cy="18" rx="6" ry="9" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.8" />
          {/* Warp pipe */}
          <g transform="translate(226, 56)">
            <rect x="4" y="10" width="34" height="32" fill={`url(#${id('pipe')})`} stroke="#14532D" strokeWidth="1.5" />
            <rect x="0" y="0" width="42" height="12" rx="2" fill={`url(#${id('pipe')})`} stroke="#14532D" strokeWidth="1.5" />
          </g>
          {/* Jump arc */}
          <path d="M50 92 Q90 48 124 72" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="4 4" opacity="0.85" />
        </>
      )}

      {gameId === 'initial-k-genting' && (
        <>
          <defs>
            <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="55%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#312E81" />
            </linearGradient>
            <linearGradient id={id('beam')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('sky')})`} />
          {/* Distant Genting mountain silhouette & city lights */}
          <path d="M0 78 L46 42 L94 64 L152 28 L216 58 L272 34 L320 62 L320 120 L0 120 Z" fill="#0B1120" />
          <g fill="#FACC15" opacity="0.75">
            <circle cx="148" cy="40" r="1.4" />
            <circle cx="156" cy="43" r="1.2" />
            <circle cx="164" cy="41" r="1.4" />
            <circle cx="268" cy="48" r="1.3" />
            <circle cx="276" cy="51" r="1.2" />
          </g>
          {/* Sweeping touge asphalt road */}
          <path d="M0 100 Q110 66 205 90 T320 82 L320 120 L0 120 Z" fill="#1E293B" />
          <path d="M0 108 Q110 74 205 98 T320 90" fill="none" stroke="#FACC15" strokeWidth="2.5" strokeDasharray="10 8" />
          {/* Red tail-light drift trails */}
          <path d="M18 96 Q74 86 122 86" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          <path d="M10 102 Q70 92 120 92" fill="none" stroke="#F87171" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          {/* Headlight cone */}
          <polygon points="204,80 318,62 318,108 204,90" fill={`url(#${id('beam')})`} />
          {/* Sleek drift coupe silhouette */}
          <g transform="translate(120, 62)">
            <ellipse cx="44" cy="30" rx="46" ry="5" fill="#020617" opacity="0.6" />
            <path d="M6 22 L18 10 L56 10 L76 18 L86 22 L84 28 L4 28 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.2" />
            <path d="M22 12 L52 12 L64 18 L18 18 Z" fill="#1E293B" />
            <rect x="0" y="18" width="12" height="3" fill="#0F172A" />
            <circle cx="22" cy="28" r="6.5" fill="#0F172A" stroke="#FACC15" strokeWidth="1.5" />
            <circle cx="68" cy="28" r="6.5" fill="#0F172A" stroke="#FACC15" strokeWidth="1.5" />
            <rect x="82" y="20" width="4" height="4" fill="#FEF08A" />
          </g>
          {/* Checkered speed accent top-left */}
          <text x="16" y="26" fill="#FACC15" fontSize="14" fontWeight="900" fontStyle="italic" opacity="0.85">
            INITIAL K
          </text>
        </>
      )}

      {gameId === 'kafe-kucing-kira' && (
        <>
          <defs>
            <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF1F2" />
              <stop offset="60%" stopColor="#FFE4E6" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${id('bg')})`} />
          {/* Striped patisserie awning */}
          {[0, 40, 80, 120, 160, 200, 240, 280].map((x, idx) => (
            <g key={x}>
              <rect x={x} y="0" width="40" height="20" fill={idx % 2 === 0 ? '#C93B6B' : '#FFF9F2'} />
              <circle cx={x + 20} cy="20" r="20" fill={idx % 2 === 0 ? '#C93B6B' : '#FFF9F2'} opacity="0.95" />
            </g>
          ))}
          {/* Cozy wooden counter */}
          <rect x="0" y="92" width="320" height="28" fill="#B45309" />
          <rect x="0" y="92" width="320" height="5" fill="#D97706" />
          {/* Peeking adorable cat ears silhouette */}
          <g transform="translate(132, 46)">
            <polygon points="8,24 14,0 28,18" fill="#4A3732" />
            <polygon points="48,24 42,0 28,18" fill="#4A3732" />
            <polygon points="12,20 15,7 24,18" fill="#FDA4AF" />
            <polygon points="44,20 41,7 32,18" fill="#FDA4AF" />
            <ellipse cx="28" cy="34" rx="24" ry="20" fill="#4A3732" />
            <circle cx="20" cy="32" r="3" fill="#FFF9F2" />
            <circle cx="36" cy="32" r="3" fill="#FFF9F2" />
            <ellipse cx="28" cy="38" rx="3" ry="2" fill="#FDA4AF" />
          </g>
          {/* Fraction frosted cake slice on left */}
          <g transform="translate(52, 60)">
            <ellipse cx="22" cy="34" rx="26" ry="5" fill="#78350F" opacity="0.25" />
            <polygon points="0,30 44,30 44,10 18,4" fill="#FFF9F2" stroke="#C93B6B" strokeWidth="1.5" />
            <rect x="0" y="18" width="44" height="4" fill="#FDA4AF" />
            <circle cx="28" cy="6" r="5" fill="#E11D48" />
          </g>
          {/* Boba milk tea cup on right */}
          <g transform="translate(226, 54)">
            <polygon points="4,8 32,8 28,40 8,40" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.5" />
            <rect x="16" y="-4" width="4" height="14" rx="1" fill="#1F6E58" transform="rotate(10 18 3)" />
            <ellipse cx="18" cy="8" rx="14" ry="3.5" fill="#FFF9F2" />
            <g fill="#451A03">
              <circle cx="12" cy="34" r="2.6" />
              <circle cx="18" cy="36" r="2.6" />
              <circle cx="24" cy="34" r="2.6" />
              <circle cx="15" cy="29" r="2.4" />
            </g>
          </g>
          {/* Sparkles & floating heart */}
          <path d="M98 44 C98 40 104 40 104 44 C104 48 98 52 98 52 C98 52 92 48 92 44 C92 40 98 40 98 44 Z" fill="#E11D48" opacity="0.8" />
          <g fill="#F59E0B">
            <circle cx="212" cy="48" r="2" />
            <circle cx="116" cy="52" r="1.6" />
          </g>
        </>
      )}
    </svg>
  );
}
