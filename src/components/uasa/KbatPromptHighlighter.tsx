import type { Lang } from '../../types/math';
import { MathExpr } from '../MathExpr';

export type KbatClueKind = 'add' | 'sub' | 'mul' | 'div' | 'trap';

export interface KbatToken {
  text: string;
  kind: KbatClueKind | 'plain' | 'math';
}

interface ClueRule {
  pattern: string;
  kind: KbatClueKind;
}

const BM_CLUE_RULES: ClueRule[] = [
  { pattern: 'jumlah keseluruhan', kind: 'add' },
  { pattern: 'kesemuanya', kind: 'add' },
  { pattern: 'jumlah', kind: 'add' },
  { pattern: 'semuanya', kind: 'add' },
  { pattern: 'tambah', kind: 'add' },
  { pattern: 'berapa lagi', kind: 'sub' },
  { pattern: 'lebih banyak', kind: 'sub' },
  { pattern: 'kurang', kind: 'sub' },
  { pattern: 'tinggal', kind: 'sub' },
  { pattern: 'baki', kind: 'sub' },
  { pattern: 'beza', kind: 'sub' },
  { pattern: 'tolak', kind: 'sub' },
  { pattern: 'kali ganda', kind: 'mul' },
  { pattern: 'setiap satu', kind: 'mul' },
  { pattern: 'daripada', kind: 'mul' },
  { pattern: 'setiap', kind: 'mul' },
  { pattern: 'darab', kind: 'mul' },
  { pattern: 'sama banyak', kind: 'div' },
  { pattern: 'sama rata', kind: 'div' },
  { pattern: 'purata', kind: 'div' },
  { pattern: 'bahagi', kind: 'div' },
  { pattern: 'kongsi', kind: 'div' },
  { pattern: 'selepas diskaun', kind: 'trap' },
  { pattern: 'tidak termasuk', kind: 'trap' },
  { pattern: 'minimum', kind: 'trap' },
  { pattern: 'belum', kind: 'trap' },
  { pattern: 'kecuali', kind: 'trap' },
  { pattern: 'dalam unit', kind: 'trap' },
];

const EN_CLUE_RULES: ClueRule[] = [
  { pattern: 'altogether', kind: 'add' },
  { pattern: 'in total', kind: 'add' },
  { pattern: 'total', kind: 'add' },
  { pattern: 'sum', kind: 'add' },
  { pattern: 'how much more', kind: 'sub' },
  { pattern: 'difference', kind: 'sub' },
  { pattern: 'remaining', kind: 'sub' },
  { pattern: 'left over', kind: 'sub' },
  { pattern: 'change', kind: 'sub' },
  { pattern: 'remain', kind: 'sub' },
  { pattern: 'left', kind: 'sub' },
  { pattern: 'times as many', kind: 'mul' },
  { pattern: 'each', kind: 'mul' },
  { pattern: 'product', kind: 'mul' },
  { pattern: 'twice', kind: 'mul' },
  { pattern: 'equally', kind: 'div' },
  { pattern: 'average', kind: 'div' },
  { pattern: 'shared', kind: 'div' },
  { pattern: 'mean', kind: 'div' },
  { pattern: 'divided', kind: 'div' },
  { pattern: 'after discount', kind: 'trap' },
  { pattern: 'not eaten', kind: 'trap' },
  { pattern: 'minimum', kind: 'trap' },
  { pattern: 'except', kind: 'trap' },
  { pattern: 'both boxes', kind: 'trap' },
];

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const MATH_TOKEN_RE = /(mixed\([^()]+\)|frac\([^()]+\))/gi;

export function tokenizeKbatClues(text: string, lang: Lang): KbatToken[] {
  if (!text) return [];
  const rules = lang === 'bm' ? BM_CLUE_RULES : EN_CLUE_RULES;
  const kindMap = new Map<string, KbatClueKind>();
  for (const r of rules) {
    kindMap.set(r.pattern.toLowerCase(), r.kind);
  }
  const clueRegex = new RegExp(
    `\\b(${rules.map((r) => escapeRegex(r.pattern)).join('|')})\\b`,
    'gi'
  );

  // Split by frac()/mixed() first so math expressions are never mangled
  const segments = text.split(MATH_TOKEN_RE);
  const tokens: KbatToken[] = [];

  for (const seg of segments) {
    if (!seg) continue;
    if (/^(mixed|frac)\([^()]+\)$/i.test(seg)) {
      tokens.push({ text: seg, kind: 'math' });
      continue;
    }

    let lastIdx = 0;
    for (const m of seg.matchAll(clueRegex)) {
      const idx = m.index ?? 0;
      if (idx > lastIdx) {
        tokens.push({ text: seg.slice(lastIdx, idx), kind: 'plain' });
      }
      const matched = m[0];
      const kind = kindMap.get(matched.toLowerCase()) ?? 'trap';
      tokens.push({ text: matched, kind });
      lastIdx = idx + matched.length;
    }
    if (lastIdx < seg.length) {
      tokens.push({ text: seg.slice(lastIdx), kind: 'plain' });
    }
  }

  return tokens;
}

const CLUE_STYLE: Record<KbatClueKind, { symbol: string; cls: string }> = {
  add: {
    symbol: '+',
    cls: 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]',
  },
  sub: {
    symbol: '−',
    cls: 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
  },
  mul: {
    symbol: '×',
    cls: 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]',
  },
  div: {
    symbol: '÷',
    cls: 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
  },
  trap: {
    symbol: '!',
    cls: 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]',
  },
};

export function KbatPromptHighlighter({
  text,
  lang,
  active,
}: {
  text: string;
  lang: Lang;
  active: boolean;
}) {
  if (!active) {
    return <MathExpr expr={text} />;
  }

  const tokens = tokenizeKbatClues(text, lang);
  return (
    <span>
      {tokens.map((tok, idx) => {
        if (tok.kind === 'plain' || tok.kind === 'math') {
          return <MathExpr key={idx} expr={tok.text} />;
        }
        const meta = CLUE_STYLE[tok.kind];
        return (
          <mark
            key={idx}
            className={`mx-0.5 inline-flex items-baseline gap-0.5 rounded border px-1 py-0.5 font-extrabold leading-tight ${meta.cls}`}
          >
            <span>{tok.text}</span>
            <span aria-hidden="true" className="text-[10px] opacity-85">
              ({meta.symbol})
            </span>
          </mark>
        );
      })}
    </span>
  );
}

export function KbatLegend({ lang }: { lang: Lang }) {
  const isBm = lang === 'bm';
  const items: { kind: KbatClueKind; label: string }[] = [
    { kind: 'add', label: isBm ? 'Tambah (+)' : 'Add (+)' },
    { kind: 'sub', label: isBm ? 'Tolak (−)' : 'Subtract (−)' },
    { kind: 'mul', label: isBm ? 'Darab (×)' : 'Multiply (×)' },
    { kind: 'div', label: isBm ? 'Bahagi (÷)' : 'Divide (÷)' },
    { kind: 'trap', label: isBm ? 'Awas (!)' : 'Watch Out (!)' },
  ];
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
      <span className="text-[var(--text-secondary)]">
        {isBm ? 'Kod Kata Kunci:' : 'Clue Key:'}
      </span>
      {items.map((item) => (
        <span
          key={item.kind}
          className={`rounded border px-2 py-0.5 ${CLUE_STYLE[item.kind].cls}`}
        >
          {item.label}
        </span>
      ))}
    </div>
  );
}
