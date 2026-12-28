import type { WorldId } from '../../types/math';

export type MascotMood = 'cheer' | 'think' | 'coach' | 'boss';

interface CikguKiraMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
  animated?: boolean;
}

export function CikguKiraMascot({ mood = 'think', size = 44, className = '', animated = true }: CikguKiraMascotProps) {
  const accent = mood === 'boss' || mood === 'coach' ? 'var(--accent-amber)' : 'var(--brand-primary)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${animated ? (mood === 'cheer' ? 'mascot-cheer' : 'mascot-alive') : ''} ${className}`}
    >
      {/* Antenna */}
      <line x1="32" y1="8" x2="32" y2="16" stroke={accent} strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="7" r="4" fill={accent} />

      {/* Outer Head */}
      <rect
        x="11"
        y="16"
        width="42"
        height="36"
        rx="12"
        fill="var(--bg-surface)"
        stroke={accent}
        strokeWidth="3"
      />

      {/* Screen Visor */}
      <rect x="17" y="23" width="30" height="20" rx="7" fill="var(--bg-subtle)" />

      {/* Eyes */}
      {mood === 'cheer' ? (
        <>
          <path d="M22 31 Q25 27 28 31" stroke="var(--brand-strong)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M36 31 Q39 27 42 31" stroke="var(--brand-strong)" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : mood === 'coach' ? (
        <>
          <circle cx="25" cy="30" r="2.6" fill="var(--accent-amber)" />
          <circle cx="39" cy="30" r="2.6" fill="var(--accent-amber)" />
        </>
      ) : mood === 'boss' ? (
        <>
          <path d="M21 29 L28 31" stroke="var(--accent-amber)" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M43 29 L36 31" stroke="var(--accent-amber)" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="25" cy="33" r="2.2" fill="var(--text-primary)" />
          <circle cx="39" cy="33" r="2.2" fill="var(--text-primary)" />
        </>
      ) : (
        <>
          <circle cx="25" cy="31" r="2.8" fill="var(--brand-strong)" />
          <circle cx="39" cy="31" r="2.8" fill="var(--brand-strong)" />
        </>
      )}

      {/* Smile */}
      {mood === 'cheer' ? (
        <path d="M26 36 Q32 41 38 36" stroke="var(--brand-strong)" strokeWidth="2.5" strokeLinecap="round" />
      ) : mood === 'coach' ? (
        <path d="M27 37 Q32 40 37 37" stroke="var(--accent-amber)" strokeWidth="2.4" strokeLinecap="round" />
      ) : (
        <path d="M28 37 H36" stroke="var(--text-secondary)" strokeWidth="2.4" strokeLinecap="round" />
      )}

      {/* Ear Bolts */}
      <rect x="6" y="29" width="5" height="10" rx="2.5" fill={accent} />
      <rect x="53" y="29" width="5" height="10" rx="2.5" fill={accent} />

      {/* Sparkles for cheer */}
      {mood === 'cheer' && (
        <>
          <circle cx="8" cy="14" r="2.2" fill="var(--accent-amber)" />
          <circle cx="56" cy="14" r="2.2" fill="var(--brand-primary)" />
        </>
      )}
    </svg>
  );
}

interface BossGuardianBadgeProps {
  worldId: WorldId;
  hitFlash?: boolean;
}

export function BossGuardianBadge({ worldId, hitFlash = false }: BossGuardianBadgeProps) {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${hitFlash ? 'quest-shield-hit' : ''}`}
    >
      <path
        d="M24 4 L40 10 V23 C40 33 32.5 40.5 24 44 C15.5 40.5 8 33 8 23 V10 L24 4 Z"
        fill="var(--accent-amber-soft)"
        stroke="var(--accent-amber)"
        strokeWidth="2.5"
      />
      {worldId <= 1 && (
        <>
          <circle cx="19" cy="22" r="3" fill="var(--accent-amber)" />
          <circle cx="29" cy="22" r="3" fill="var(--accent-amber)" />
          <path d="M16 15 L12 11 M32 15 L36 11" stroke="var(--accent-amber)" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {worldId >= 2 && worldId <= 4 && (
        <path
          d="M16 26 L24 15 L32 26 L24 33 Z"
          fill="var(--accent-amber)"
          opacity="0.85"
        />
      )}
      {worldId >= 5 && (
        <path
          d="M15 29 L17 18 L24 23 L31 18 L33 29 Z"
          fill="var(--accent-amber)"
        />
      )}
    </svg>
  );
}
