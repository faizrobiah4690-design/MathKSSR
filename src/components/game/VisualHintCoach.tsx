import { useApp } from '../../context/AppContext';
import type { Lang, QuestVisualSpec } from '../../types/math';

interface VisualHintCoachProps {
  spec: QuestVisualSpec;
  lang: Lang;
  hintLevel: 1 | 2;
  hideNumberLineHands?: boolean;
}

function NumberLineFingerVisual({
  start,
  jump,
  markers,
  hintLevel,
  lang,
}: {
  start: number;
  jump: number;
  markers?: number[];
  lang: Lang;
  hintLevel: 1 | 2;
  hideNumberLineHands?: boolean;
}) {
  const { t } = useApp();

  if (markers && markers.length > 0) {
    return (
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-bold tabular-nums">
        <span className="rounded-md bg-[var(--brand-soft)] px-2 py-1 text-[var(--brand-strong)]">
          {lang === 'bm' ? 'Uji Pembahagi:' : 'Factor Check:'}
        </span>
        {markers.map((m) => {
          const factor = [2, 3, 5].find((d) => m > d && m % d === 0);
          const isPrime = !factor && m >= 2;
          return (
            <span
              key={m}
              className={`rounded-md px-2 py-1 ${
                hintLevel >= 2 && isPrime
                  ? 'border border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                  : hintLevel >= 2 && factor
                    ? 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] line-through'
                    : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
              }`}
            >
              {m}
              {hintLevel >= 2 ? (factor ? ` (÷${factor})` : ' ✓') : ''}
            </span>
          );
        })}
      </div>
    );
  }

  const absJump = Math.abs(jump);
  const stepsToDraw = Math.min(10, Math.max(1, absJump));
  const isAdd = jump >= 0;

  // At hintLevel 1 for small jumps, GameVisualBoard above already reveals the synced InteractiveFingerHands
  if (absJump <= 10 && hintLevel < 2) {
    return null;
  }

  const end = start + jump;
  const chips =
    absJump <= 10
      ? Array.from({ length: stepsToDraw }, (_, i) => (isAdd ? start + i + 1 : start - i - 1))
      : null;

  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-bold tabular-nums">
      <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
        {t.quest.keepInHeadLabel}: {start}
      </span>
      {chips ? (
        chips.map((val, i) => (
          <span key={i} className="inline-flex items-center gap-1">
            <span className="text-[var(--text-secondary)]">→</span>
            <span className="rounded bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[var(--accent-amber)]">
              {val}
            </span>
          </span>
        ))
      ) : (
        <>
          <span className="text-[var(--accent-amber)]">
            {isAdd ? `+ ${absJump}` : `- ${absJump}`}
          </span>
          <span className="text-[var(--text-secondary)]">→</span>
          <span className="rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[var(--accent-amber)]">
            {hintLevel >= 2 ? end : '?'}
          </span>
        </>
      )}
    </div>
  );
}

function TenFrameHintVisual({
  count,
  highlightCount,
  compareCount,
  lang,
}: {
  count: number;
  highlightCount?: number;
  compareCount?: number;
  lang: Lang;
}) {
  if (typeof compareCount === 'number') {
    const diff = Math.abs(compareCount - count);
    const maxV = Math.max(count, compareCount, 1);
    return (
      <div className="mt-2.5 space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
        <div className="flex items-center gap-2">
          <span className="w-8 text-[var(--brand-strong)]">{count}</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div className="h-full rounded-full bg-[var(--brand-primary)]" style={{ width: `${(count / maxV) * 100}%` }} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-8 text-[var(--accent-amber)]">{compareCount}</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div className="h-full rounded-full bg-[var(--accent-amber)]" style={{ width: `${(compareCount / maxV) * 100}%` }} />
          </div>
        </div>
        <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
          {lang === 'bm' ? `Beza panjang bar = ${diff}` : `Bar length difference = ${diff}`}
        </div>
      </div>
    );
  }

  if (typeof highlightCount === 'number') {
    return (
      <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
        <div
          className="rounded-md bg-[var(--brand-primary)] px-2.5 py-1.5 text-[var(--bg-surface)]"
          style={{ flex: count }}
        >
          {count}
        </div>
        <span className="text-[var(--text-secondary)]">+</span>
        <div
          className="rounded-md border border-dashed border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-2.5 py-1.5 text-center text-[var(--accent-amber)]"
          style={{ flex: highlightCount }}
        >
          {highlightCount} {lang === 'bm' ? 'kosong' : 'empty'}
        </div>
        <span className="text-[var(--text-secondary)]">= 10</span>
      </div>
    );
  }

  const topRow = Math.min(5, count);
  const bottomRow = Math.max(0, count - 5);
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
      <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
        {lang === 'bm' ? `Baris atas: ${topRow}` : `Top row: ${topRow}`}
      </span>
      <span className="text-[var(--text-secondary)]">+</span>
      <span className="rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[var(--accent-amber)]">
        {lang === 'bm' ? `Baris bawah: ${bottomRow}` : `Bottom row: ${bottomRow}`}
      </span>
    </div>
  );
}

function BaseTenHintVisual({
  value,
  secondValue,
  operation,
  showRegroup,
}: {
  value: number;
  secondValue?: number;
  operation?: '+' | '-';
  showRegroup?: boolean;
}) {
  const { t } = useApp();
  const t1 = Math.floor(value / 10);
  const o1 = value % 10;
  const t2 = typeof secondValue === 'number' ? Math.floor(secondValue / 10) : 0;
  const o2 = typeof secondValue === 'number' ? secondValue % 10 : 0;

  return (
    <div className="mt-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
      <div className="grid max-w-xs grid-cols-3 gap-1.5 text-center text-xs font-bold tabular-nums">
        <div />
        <div className="rounded bg-[var(--brand-soft)] py-1 text-[var(--brand-strong)]">
          {t.quest.placeValueTens}
        </div>
        <div className="rounded bg-[var(--accent-amber-soft)] py-1 text-[var(--accent-amber)]">
          {t.quest.placeValueOnes}
        </div>

        <div className="py-1 text-right pr-2 text-[var(--text-secondary)]">1</div>
        <div className="rounded border border-[var(--border-subtle)] py-1 text-[var(--text-primary)]">{t1}</div>
        <div className="rounded border border-[var(--border-subtle)] py-1 text-[var(--text-primary)]">{o1}</div>

        {typeof secondValue === 'number' && (
          <>
            <div className="py-1 text-right pr-2 font-extrabold text-[var(--brand-strong)]">
              {operation ?? '+'}
            </div>
            <div className="rounded border border-[var(--border-subtle)] py-1 text-[var(--text-primary)]">{t2}</div>
            <div className="rounded border border-[var(--border-subtle)] py-1 text-[var(--text-primary)]">{o2}</div>
          </>
        )}
      </div>
      {showRegroup && (
        <div className="mt-2 inline-block rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent-amber)]">
          {t.quest.regroupArrowLabel}
        </div>
      )}
    </div>
  );
}

function ArrayHintVisual({
  rows,
  cols,
  mode,
  remainder = 0,
  hintLevel,
  lang,
}: {
  rows: number;
  cols: number;
  mode: 'multiply' | 'divide';
  remainder?: number;
  hintLevel: 1 | 2;
  lang: Lang;
}) {
  if (mode === 'divide') {
    if (hintLevel < 2) {
      return (
        <div className="mt-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold">
          {lang === 'bm' ? `Buat satu kumpulan ${cols} dahulu, kemudian ulang sehingga objek tidak cukup untuk kumpulan penuh.` : `Make one group of ${cols} first, then repeat until there are not enough objects for a full group.`}
        </div>
      );
    }
    return (
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
        {Array.from({ length: Math.min(6, rows) }).map((_, i) => (
          <span
            key={i}
            className="rounded-md bg-[var(--brand-soft)] px-2 py-1 text-[var(--brand-strong)]"
          >
            [{cols}]
          </span>
        ))}
        {remainder > 0 && (
          <span className="rounded-md bg-[var(--accent-amber-soft)] px-2 py-1 text-[var(--accent-amber)]">
            +{remainder} {lang === 'bm' ? 'baki' : 'rem'}
          </span>
        )}
      </div>
    );
  }

  const splitA = rows >= 6 ? 5 : Math.max(1, Math.floor(rows / 2));
  const splitB = Math.max(0, rows - splitA);

  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
      <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
        {splitA} × {cols} = {splitA * cols}
      </span>
      {splitB > 0 && (
        <>
          <span className="text-[var(--text-secondary)]">+</span>
          <span className="rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[var(--accent-amber)]">
            {splitB} × {cols} = {splitB * cols}
          </span>
        </>
      )}
    </div>
  );
}

export function VisualHintCoach({ spec, lang, hintLevel, hideNumberLineHands }: VisualHintCoachProps) {
  if (spec.kind === 'number-line') {
    return (
      <NumberLineFingerVisual
        start={spec.start}
        jump={spec.jump}
        markers={spec.markers}
        lang={lang}
        hintLevel={hintLevel}
        hideNumberLineHands={hideNumberLineHands}
      />
    );
  }
  if (spec.kind === 'ten-frame') {
    return (
      <TenFrameHintVisual
        count={spec.count}
        highlightCount={spec.highlightCount}
        compareCount={spec.compareCount}
        lang={lang}
      />
    );
  }
  if (spec.kind === 'base-ten') {
    return (
      <BaseTenHintVisual
        value={spec.value}
        secondValue={spec.secondValue}
        operation={spec.operation}
        showRegroup={spec.showRegroup}
      />
    );
  }
  if (spec.kind === 'array-groups') {
    return (
      <ArrayHintVisual
        rows={spec.rows}
        cols={spec.cols}
        mode={spec.mode}
        remainder={spec.remainder}
        hintLevel={hintLevel}
        lang={lang}
      />
    );
  }
  if (spec.kind === 'fraction-visual') {
    if (spec.mode === 'area-mul') {
      return (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
          <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
            {lang === 'bm' ? 'Atas (Pengangka)' : 'Top (Num)'}: {spec.num} × {spec.num2 ?? 1} = {spec.num * (spec.num2 ?? 1)}
          </span>
          <span className="rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[var(--accent-amber)]">
            {lang === 'bm' ? 'Bawah (Penyebut)' : 'Bottom (Den)'}: {spec.den} × {spec.den2 ?? 2} = {spec.den * (spec.den2 ?? 2)}
          </span>
        </div>
      );
    }
    if (typeof spec.num2 === 'number' && typeof spec.den2 === 'number') {
      const targetDen = Math.max(spec.den, spec.den2);
      const factor = Math.max(1, Math.round(targetDen / Math.max(1, spec.den)));
      return (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
          <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
            {spec.num}/{spec.den} = {spec.num * factor}/{targetDen}
          </span>
          <span className="text-[var(--text-secondary)]">+</span>
          <span className="rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[var(--accent-amber)]">
            {spec.num2}/{spec.den2}
          </span>
        </div>
      );
    }
    return (
      <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
        <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
          {spec.num}/{spec.den} = {((spec.num / Math.max(1, spec.den)) * 100).toFixed(0)}% = {(spec.num / Math.max(1, spec.den)).toFixed(2)}
        </span>
      </div>
    );
  }
  if (spec.kind === 'money-clock') {
    if (spec.mode === 'money' && spec.notes) {
      let running = 0;
      return (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
          {spec.notes.map((n, i) => {
            running += n;
            return (
              <span key={i} className="inline-flex items-center gap-1">
                <span className="rounded bg-[var(--brand-soft)] px-2 py-0.5 text-[var(--brand-strong)]">
                  +RM{n} ({`RM${running}`})
                </span>
                {i < spec.notes!.length - 1 && <span className="text-[var(--text-secondary)]">→</span>}
              </span>
            );
          })}
        </div>
      );
    }
    return (
      <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
        <span className="rounded bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
          {lang === 'bm' ? '1 nombor jam = 5 minit' : '1 clock number = 5 mins'}
        </span>
        {spec.is24h && (
          <span className="rounded bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[var(--accent-amber)]">
            p.m. = +12h
          </span>
        )}
      </div>
    );
  }
  if (spec.kind === 'geometry-grid') {
    if (spec.mode === 'circle') {
      const r = spec.radius ?? 7;
      return (
        <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
          <span className="rounded bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
            r = {r} cm
          </span>
          <span>+</span>
          <span className="rounded bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
            r = {r} cm
          </span>
          <span>= d ({r * 2} cm)</span>
        </div>
      );
    }
    const w = spec.width ?? 5;
    const h = spec.height ?? 4;
    return (
      <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
        {spec.highlight === 'perimeter' ? (
          <span className="rounded bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[var(--accent-amber)]">
            {w} + {h} + {w} + {h} = {2 * (w + h)} cm
          </span>
        ) : (
          <span className="rounded bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
            {w} × {h} = {w * h} cm²
          </span>
        )}
      </div>
    );
  }
  if (spec.kind === 'data-bars') {
    return (
      <DataBarsHintVisual
        mode={spec.mode}
        values={spec.values}
        highlightStat={spec.highlightStat}
        likelihoodIndex={spec.likelihoodIndex}
        lang={lang}
      />
    );
  }
  return null;
}

function DataBarsHintVisual({
  mode,
  values = [],
  highlightStat,
  likelihoodIndex = 2,
  lang,
}: {
  mode: 'bars' | 'probability';
  values?: { label: string; value: number }[];
  highlightStat?: 'mode' | 'median' | 'range' | 'mean';
  likelihoodIndex?: 0 | 1 | 2 | 3 | 4;
  lang: Lang;
}) {
  if (mode === 'probability') {
    const steps = [
      { idx: 0, pct: '0%', bm: 'Mustahil', en: 'Impossible' },
      { idx: 1, pct: '~25%', bm: 'Kecil', en: 'Unlikely' },
      { idx: 2, pct: '50%', bm: 'Sama', en: 'Equally' },
      { idx: 3, pct: '~75%', bm: 'Besar', en: 'Likely' },
      { idx: 4, pct: '100%', bm: 'Pasti', en: 'Certain' },
    ] as const;
    const fillPct = likelihoodIndex === 0 ? 6 : (likelihoodIndex / 4) * 100;
    const activeStep = steps[likelihoodIndex] ?? steps[2];

    return (
      <div className="mt-2.5 space-y-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-[var(--text-secondary)]">
            {lang === 'bm' ? 'Termometer Kebolehjadian (5 Tahap)' : '5-Step Likelihood Thermometer'}
          </span>
          <span className="rounded-full border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-2.5 py-0.5 font-extrabold text-[var(--accent-amber)] shadow-sm">
            {lang === 'bm' ? activeStep.bm : activeStep.en} ({activeStep.pct})
          </span>
        </div>

        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--danger)] via-[var(--accent-amber)] to-[var(--brand-primary)] transition-[width]"
            style={{ width: `${fillPct}%` }}
          />
        </div>

        <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-bold tabular-nums">
          {steps.map((s) => {
            const active = s.idx === likelihoodIndex;
            return (
              <div
                key={s.idx}
                className={`rounded-md px-1 py-1.5 transition-[border-color,background-color,color,box-shadow] ${
                  active
                    ? 'border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] ring-2 ring-[var(--accent-amber)]/30'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <div className="truncate">{lang === 'bm' ? s.bm : s.en}</div>
                <div className="text-[10px] opacity-85">{s.pct}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const nums = values.map((v) => v.value);
  const sorted = [...nums].sort((a, b) => a - b);

  if (highlightStat === 'mode') {
    const counts = new Map<number, number>();
    sorted.forEach((n) => counts.set(n, (counts.get(n) ?? 0) + 1));
    let modeVal = sorted[0] ?? 0;
    let bestCount = 0;
    counts.forEach((c, val) => {
      if (c > bestCount) {
        bestCount = c;
        modeVal = val;
      }
    });

    return (
      <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
        <span className="rounded-md bg-[var(--brand-soft)] px-2 py-1 text-[var(--brand-strong)]">
          {lang === 'bm' ? 'Susunan Data:' : 'Sorted Data:'}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {sorted.map((val, i) => {
            const isMode = val === modeVal && bestCount > 1;
            return (
              <span
                key={i}
                className={
                  isMode
                    ? 'inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    : 'inline-flex h-7 min-w-[1.75rem] items-center justify-center rounded-md bg-[var(--bg-subtle)] px-2 text-[var(--text-secondary)]'
                }
              >
                {val}
              </span>
            );
          })}
        </div>
        <span className="ml-auto rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[var(--accent-amber)]">
          {lang === 'bm' ? `Mod = ${modeVal} (${bestCount}×)` : `Mode = ${modeVal} (${bestCount}×)`}
        </span>
      </div>
    );
  }

  if (highlightStat === 'mean') {
    const sum = sorted.reduce((acc, n) => acc + n, 0);
    const count = Math.max(1, sorted.length);
    const mean = Number((sum / count).toFixed(2));
    return (
      <div className="mt-2.5 space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
        <div className="flex flex-wrap items-center gap-1.5">
          {sorted.map((val, i) => (
            <span key={i} className="inline-flex items-center gap-1">
              <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[var(--text-primary)]">
                {val}
              </span>
              {i < sorted.length - 1 && <span className="text-[var(--text-secondary)]">+</span>}
            </span>
          ))}
          <span className="text-[var(--text-secondary)]">= {sum}</span>
        </div>
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-md bg-[var(--brand-soft)] px-2.5 py-1.5 text-[var(--brand-strong)]">
          <span>{lang === 'bm' ? 'Jumlah ÷ Bilangan' : 'Total ÷ Count'}:</span>
          <span>
            {sum} ÷ {count} = {mean} ({lang === 'bm' ? 'Min' : 'Mean'})
          </span>
        </div>
      </div>
    );
  }

  if (highlightStat === 'range') {
    const minVal = sorted[0] ?? 0;
    const maxVal = sorted[sorted.length - 1] ?? 0;
    const range = maxVal - minVal;
    return (
      <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
        <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-1 text-[var(--text-secondary)]">
          {lang === 'bm' ? 'Min' : 'Min'}: {minVal}
        </span>
        <span className="text-[var(--text-secondary)]">…</span>
        <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
          {lang === 'bm' ? 'Maks' : 'Max'}: {maxVal}
        </span>
        <span className="text-[var(--text-secondary)]">→</span>
        <span className="rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[var(--accent-amber)]">
          {maxVal} − {minVal} = {range} ({lang === 'bm' ? 'Julat' : 'Range'})
        </span>
      </div>
    );
  }

  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-bold tabular-nums">
      {sorted.map((val, i) => (
        <span key={i} className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[var(--text-primary)]">
          {val}
        </span>
      ))}
    </div>
  );
}
