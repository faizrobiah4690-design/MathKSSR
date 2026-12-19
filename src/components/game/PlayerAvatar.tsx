import type { KeyboardEvent } from 'react';
import { AVATAR_LIST } from '../../data/arcadeCatalog';
import { pickText } from '../../i18n/ui';
import type { AvatarId, Lang } from '../../types/math';
import { playAvatarStep } from '../../utils/sound';
import type { MascotMood } from './CikguKiraMascot';

interface PlayerAvatarProps {
  avatarId: AvatarId;
  size?: number;
  mood?: MascotMood;
  crowned?: boolean;
  className?: string;
}

function renderEyesAndMouth(mood: MascotMood, primaryColor: string) {
  if (mood === 'cheer') {
    return (
      <>
        <path d="M23 33 Q26 29.5 29 33" stroke={primaryColor} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M35 33 Q38 29.5 41 33" stroke={primaryColor} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M27.5 39 Q32 43.5 36.5 39" stroke={primaryColor} strokeWidth="2.3" strokeLinecap="round" fill="none" />
      </>
    );
  }
  if (mood === 'coach') {
    return (
      <>
        <circle cx="26" cy="32.5" r="2.5" fill="var(--accent-amber)" />
        <circle cx="38" cy="32.5" r="2.5" fill="var(--accent-amber)" />
        <path d="M27.5 39.5 Q32 42 36.5 39.5" stroke="var(--accent-amber)" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </>
    );
  }
  if (mood === 'boss') {
    return (
      <>
        <path d="M22.5 30 L29 32" stroke="var(--accent-amber)" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M41.5 30 L35 32" stroke="var(--accent-amber)" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="26" cy="34" r="2.1" fill={primaryColor} />
        <circle cx="38" cy="34" r="2.1" fill={primaryColor} />
        <path d="M28 40 H36" stroke={primaryColor} strokeWidth="2.2" strokeLinecap="round" />
      </>
    );
  }
  return (
    <>
      <circle cx="26" cy="33" r="2.4" fill={primaryColor} />
      <circle cx="38" cy="33" r="2.4" fill={primaryColor} />
      <path d="M28.5 39.5 H35.5" stroke={primaryColor} strokeWidth="2.2" strokeLinecap="round" />
    </>
  );
}

function AvatarBody({ avatarId, mood }: { avatarId: AvatarId; mood: MascotMood }) {
  switch (avatarId) {
    case 'kancil':
      return (
        <g>
          {/* Tall mousedeer ears */}
          <path d="M18 26 L13 9 Q21 11 25 22 Z" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M46 26 L51 9 Q43 11 39 22 Z" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M18.5 22 L16.5 13 Q20.5 15 22.5 21 Z" fill="var(--accent-amber)" opacity="0.35" />
          <path d="M45.5 22 L47.5 13 Q43.5 15 41.5 21 Z" fill="var(--accent-amber)" opacity="0.35" />
          {/* Head */}
          <ellipse cx="32" cy="36" rx="18" ry="17" fill="var(--bg-surface)" stroke="var(--accent-amber)" strokeWidth="2.8" />
          {/* Soft forehead patch */}
          <path d="M22 24 Q32 20 42 24 Q39 30 32 30 Q25 30 22 24 Z" fill="var(--accent-amber-soft)" />
          {/* Cheeks */}
          <circle cx="20.5" cy="38" r="3" fill="var(--accent-amber-soft)" />
          <circle cx="43.5" cy="38" r="3" fill="var(--accent-amber-soft)" />
          {renderEyesAndMouth(mood, 'var(--text-primary)')}
          {/* Cute nose dot */}
          <ellipse cx="32" cy="36.2" rx="2.6" ry="1.8" fill="var(--accent-amber)" />
          {/* Neck scarf */}
          <path d="M22 50 Q32 55 42 50" stroke="var(--brand-primary)" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'harimau':
      return (
        <g>
          {/* Round tiger ears */}
          <circle cx="16" cy="22" r="7" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="2.6" />
          <circle cx="48" cy="22" r="7" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="2.6" />
          <circle cx="16" cy="22" r="3.2" fill="var(--accent-amber)" opacity="0.45" />
          <circle cx="48" cy="22" r="3.2" fill="var(--accent-amber)" opacity="0.45" />
          {/* Head */}
          <rect x="12" y="19" width="40" height="34" rx="17" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="2.8" />
          {/* Stripes */}
          <path d="M32 20 V26" stroke="var(--text-primary)" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M26 21 L27.5 25" stroke="var(--text-primary)" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M38 21 L36.5 25" stroke="var(--text-primary)" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M13 33 H18 M46 33 H51" stroke="var(--text-primary)" strokeWidth="2.2" strokeLinecap="round" />
          {/* Cream muzzle */}
          <ellipse cx="32" cy="40" rx="10.5" ry="7.5" fill="var(--bg-surface)" />
          {renderEyesAndMouth(mood, 'var(--text-primary)')}
          {/* Nose */}
          <path d="M29.5 36.2 H34.5 L32 39 Z" fill="var(--danger)" />
        </g>
      );

    case 'enggang':
      return (
        <g>
          {/* Tail/wing collar */}
          <ellipse cx="32" cy="49" rx="16" ry="7" fill="var(--brand-soft)" stroke="var(--brand-primary)" strokeWidth="2.2" />
          {/* Head */}
          <circle cx="32" cy="33" r="18" fill="var(--bg-surface)" stroke="var(--text-primary)" strokeWidth="2.8" />
          {/* Golden Hornbill casque crest */}
          <path
            d="M21 19 Q28 7 43 13 Q45 19 36 22 Q28 21 21 19 Z"
            fill="var(--accent-amber)"
            stroke="var(--text-primary)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Feather brow band */}
          <path d="M16 28 Q32 20 48 28" stroke="var(--brand-primary)" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Eyes */}
          {mood === 'cheer' ? (
            <>
              <path d="M21 33 Q24 29.5 27 33" stroke="var(--text-primary)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
              <path d="M37 33 Q40 29.5 43 33" stroke="var(--text-primary)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <>
              <circle cx="24" cy="32.5" r="2.5" fill="var(--text-primary)" />
              <circle cx="40" cy="32.5" r="2.5" fill="var(--text-primary)" />
            </>
          )}
          {/* Iconic beak */}
          <path
            d="M27 37 Q32 34.5 37 37 L44 43 Q32 45 26 42 Z"
            fill="var(--accent-amber)"
            stroke="var(--text-primary)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="38" r="2.6" fill="var(--danger-soft)" />
        </g>
      );

    case 'penyu':
      return (
        <g>
          {/* Flippers */}
          <ellipse cx="12" cy="40" rx="6" ry="9" transform="rotate(-24 12 40)" fill="var(--brand-soft)" stroke="var(--brand-primary)" strokeWidth="2.3" />
          <ellipse cx="52" cy="40" rx="6" ry="9" transform="rotate(24 52 40)" fill="var(--brand-soft)" stroke="var(--brand-primary)" strokeWidth="2.3" />
          {/* Outer shell halo */}
          <circle cx="32" cy="36" r="19" fill="var(--brand-soft)" stroke="var(--brand-strong)" strokeWidth="2.8" />
          {/* Shell hex accent on top */}
          <path d="M24 20 L32 16 L40 20 L38 26 H26 Z" fill="var(--brand-primary)" opacity="0.28" stroke="var(--brand-primary)" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Inner face */}
          <ellipse cx="32" cy="36" rx="14.5" ry="13.5" fill="var(--bg-surface)" />
          <circle cx="21" cy="37" r="2.6" fill="var(--danger-soft)" />
          <circle cx="43" cy="37" r="2.6" fill="var(--danger-soft)" />
          {renderEyesAndMouth(mood, 'var(--brand-strong)')}
        </g>
      );

    case 'angkasawan':
      return (
        <g>
          {/* Helmet antenna */}
          <line x1="16" y1="22" x2="11" y2="12" stroke="var(--accent-amber)" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="10.5" cy="11" r="3.2" fill="var(--accent-amber)" />
          {/* Side ear pods */}
          <rect x="7" y="29" width="6" height="12" rx="3" fill="var(--brand-primary)" />
          <rect x="51" y="29" width="6" height="12" rx="3" fill="var(--brand-primary)" />
          {/* Round space helmet */}
          <circle cx="32" cy="34" r="20" fill="var(--bg-surface)" stroke="var(--brand-primary)" strokeWidth="3" />
          {/* Dark glass visor */}
          <rect x="17" y="22" width="30" height="22" rx="11" fill="var(--brand-soft)" stroke="var(--brand-strong)" strokeWidth="2" />
          {/* Visor shine */}
          <path d="M22 26 Q26 23.5 31 24.5" stroke="var(--bg-surface)" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
          {renderEyesAndMouth(mood, 'var(--brand-strong)')}
          {/* Chest badge */}
          <circle cx="32" cy="51" r="4.5" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="1.8" />
          <circle cx="32" cy="51" r="1.8" fill="var(--accent-amber)" />
        </g>
      );

    case 'kira-bot':
    default:
      return (
        <g>
          {/* Antenna */}
          <line x1="32" y1="8" x2="32" y2="17" stroke="var(--brand-primary)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="8" r="4" fill="var(--accent-amber)" />
          {/* Ear bolts */}
          <rect x="6" y="29" width="6" height="11" rx="3" fill="var(--brand-primary)" />
          <rect x="52" y="29" width="6" height="11" rx="3" fill="var(--brand-primary)" />
          {/* Head */}
          <rect x="12" y="17" width="40" height="35" rx="12" fill="var(--bg-surface)" stroke="var(--brand-primary)" strokeWidth="3" />
          {/* Visor */}
          <rect x="17" y="24" width="30" height="20" rx="7" fill="var(--bg-subtle)" />
          {renderEyesAndMouth(mood, 'var(--brand-strong)')}
          {/* Sparkle cheeks */}
          <circle cx="21" cy="37" r="2.1" fill="var(--brand-soft)" />
          <circle cx="43" cy="37" r="2.1" fill="var(--brand-soft)" />
        </g>
      );
  }
}

export function PlayerAvatar({
  avatarId,
  size = 44,
  mood = 'cheer',
  crowned = false,
  className = '',
}: PlayerAvatarProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={crowned ? '0 -12 64 76' : '0 0 64 64'}
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {crowned && (
        <g>
          <circle cx="32" cy="14" r="22" fill="var(--accent-amber-soft)" opacity="0.55" />
          <path
            d="M19 10 L22 -4 L32 3 L42 -4 L45 10 Z"
            fill="var(--accent-amber-soft)"
            stroke="var(--accent-amber)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="-5" r="2" fill="var(--accent-amber)" />
          <circle cx="32" cy="-7" r="2.3" fill="var(--accent-amber)" />
          <circle cx="42" cy="-5" r="2" fill="var(--accent-amber)" />
          <circle cx="11" cy="4" r="1.8" fill="var(--brand-primary)" />
          <circle cx="53" cy="4" r="1.8" fill="var(--brand-primary)" />
        </g>
      )}
      <AvatarBody avatarId={avatarId} mood={mood} />
    </svg>
  );
}

interface AvatarPickerBarProps {
  selectedAvatar: AvatarId;
  onSelect: (avatarId: AvatarId) => void;
  lang: Lang;
  soundEnabled?: boolean;
}

export function AvatarPickerBar({
  selectedAvatar,
  onSelect,
  lang,
  soundEnabled = true,
}: AvatarPickerBarProps) {
  const handleSelect = (avatarId: AvatarId) => {
    if (avatarId !== selectedAvatar) {
      playAvatarStep(soundEnabled);
    }
    onSelect(avatarId);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = AVATAR_LIST[(idx + 1) % AVATAR_LIST.length];
      if (next) handleSelect(next.id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = AVATAR_LIST[(idx - 1 + AVATAR_LIST.length) % AVATAR_LIST.length];
      if (prev) handleSelect(prev.id);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
          {lang === 'bm' ? 'Pilih Avatar Pengembara' : 'Choose Your Explorer Avatar'}
        </span>
        <span className="text-xs font-medium text-[var(--brand-strong)]">
          {pickText(
            AVATAR_LIST.find((a) => a.id === selectedAvatar)?.flavor ?? AVATAR_LIST[0].flavor,
            lang
          )}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label={lang === 'bm' ? 'Pilihan avatar pemain' : 'Player avatar selector'}
        className="grid grid-cols-3 gap-2 sm:grid-cols-6"
      >
        {AVATAR_LIST.map((avatar, idx) => {
          const isSelected = avatar.id === selectedAvatar;
          const label = pickText(avatar.name, lang);
          return (
            <button
              key={avatar.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${label}: ${pickText(avatar.flavor, lang)}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => handleSelect(avatar.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-2 text-center transition-transform active:scale-95 ${
                isSelected
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] shadow-[var(--shadow-sm)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]'
              }`}
            >
              <PlayerAvatar
                avatarId={avatar.id}
                size={40}
                mood={isSelected ? 'cheer' : 'think'}
              />
              <span
                className={`w-full truncate text-[11px] font-bold ${
                  isSelected ? 'text-[var(--brand-strong)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
