import { Delete, Trash2 } from 'lucide-react';
import type { Lang } from '../../types/math';

export interface MathKeypadProps {
  lang: Lang;
  activeLabel: string | null;
  onInsert: (token: string) => void;
  onBackspace: () => void;
  onClear: () => void;
}

const KEYS = ['7', '8', '9', '/', '4', '5', '6', '.', '1', '2', '3', '-', '0', ' '];

export function MathKeypad({
  lang,
  activeLabel,
  onInsert,
  onBackspace,
  onClear,
}: MathKeypadProps) {
  const isBm = lang === 'bm';
  return (
    <div
      role="group"
      aria-label={isBm ? 'Papan Kekunci Matematik' : 'Math Keypad'}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-md space-y-2"
    >
      <div className="flex items-center justify-between gap-2 px-1 text-[11px] font-bold text-[var(--text-secondary)]">
        <span className="truncate">
          {activeLabel
            ? isBm
              ? `Menulis ke: ${activeLabel}`
              : `Typing into: ${activeLabel}`
            : isBm
              ? 'Ketik mana-mana kotak jawapan dahulu'
              : 'Tap an answer box first'}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {KEYS.map((k) => (
          <button
            key={k === ' ' ? 'space' : k}
            type="button"
            disabled={!activeLabel}
            onClick={() => onInsert(k)}
            className={`min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-base font-extrabold text-[var(--text-primary)] hover:border-[var(--brand-primary)] active:bg-[var(--brand-soft)] disabled:opacity-45 transition-colors tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
              k === '0' ? 'col-span-2' : ''
            }`}
          >
            {k === ' ' ? (isBm ? 'Ruang' : 'Space') : k}
          </button>
        ))}
        <button
          type="button"
          disabled={!activeLabel}
          onClick={onBackspace}
          aria-label={isBm ? 'Padam satu aksara' : 'Backspace'}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--accent-amber)]/50 bg-[var(--accent-amber-soft)] px-2 text-[var(--accent-amber)] hover:opacity-90 disabled:opacity-45 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
        >
          <Delete aria-hidden="true" className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={!activeLabel}
          onClick={onClear}
          aria-label={isBm ? 'Kosongkan kotak' : 'Clear field'}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-2 text-[var(--danger)] hover:opacity-90 disabled:opacity-45 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
        >
          <Trash2 aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
