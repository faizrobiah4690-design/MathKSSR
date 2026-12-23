import {
  BarChart3,
  Clock,
  Coins,
  Columns2,
  Compass,
  Grid3X3,
  Layers,
  Lightbulb,
  ListOrdered,
  MoveRight,
  PieChart,
  Ruler,
  Shapes,
} from 'lucide-react';
import { MathExpr } from './MathExpr';
import { UI_STRINGS, pickText } from '../i18n/ui';
import type { Lang, NoteInfographicEntry, NoteVisualSpec } from '../types/math';

export interface NoteInfographicProps {
  entry: NoteInfographicEntry;
  lang: Lang;
}

type Tone = 'brand' | 'amber' | 'danger';

function toneColors(tone: Tone = 'brand') {
  if (tone === 'amber') {
    return {
      fill: 'var(--accent-amber)',
      soft: 'var(--accent-amber-soft)',
      text: 'var(--accent-amber)',
      stroke: 'var(--accent-amber)',
    };
  }
  if (tone === 'danger') {
    return {
      fill: 'var(--danger)',
      soft: 'var(--danger-soft)',
      text: 'var(--danger)',
      stroke: 'var(--danger)',
    };
  }
  return {
    fill: 'var(--brand-primary)',
    soft: 'var(--brand-soft)',
    text: 'var(--brand-strong)',
    stroke: 'var(--brand-primary)',
  };
}

function wrapTextLines(text: string, maxChars: number, maxLines = 3): string[] {
  const clean = String(text || '').trim().replace(/\s+/g, ' ');
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length >= maxLines) break;
      current = word.length > maxChars ? `${word.slice(0, Math.max(1, maxChars - 1))}…` : word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  } else if (current && lines.length === maxLines) {
    const last = lines[maxLines - 1] ?? '';
    if (!last.endsWith('…') && words.join(' ') !== lines.join(' ')) {
      lines[maxLines - 1] = `${last.slice(0, Math.max(1, maxChars - 1))}…`;
    }
  }
  return lines;
}

function clampText(text: string, maxChars: number): string {
  const s = String(text || '').trim();
  return s.length > maxChars ? `${s.slice(0, Math.max(1, maxChars - 1))}…` : s;
}

function getKindIcon(kind: NoteVisualSpec['kind']) {
  switch (kind) {
    case 'place-value-blocks':
      return Layers;
    case 'number-line-jump':
      return MoveRight;
    case 'fraction-model':
      return PieChart;
    case 'operation-steps':
      return ListOrdered;
    case 'array-groups':
      return Grid3X3;
    case 'money-visual':
      return Coins;
    case 'clock-timeline':
      return Clock;
    case 'unit-staircase':
      return Ruler;
    case 'geometry-diagram':
      return Shapes;
    case 'coordinate-ratio':
      return Compass;
    case 'data-chart':
      return BarChart3;
    case 'comparison-cards':
      return Columns2;
  }
}

function polarPoint(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function arcSlicePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const delta = endDeg - startDeg;
  if (delta >= 359.9) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  }
  const s = polarPoint(cx, cy, r, startDeg);
  const e = polarPoint(cx, cy, r, endDeg);
  const large = delta > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)} Z`;
}

function renderPlaceValueBlocks(
  spec: Extract<NoteVisualSpec, { kind: 'place-value-blocks' }>,
  lang: Lang
) {
  const cols = spec.columns.slice(0, 7);
  const count = Math.max(1, cols.length);
  const w = 480;
  const padX = 24;
  const usableW = w - padX * 2;
  const colW = usableW / count;
  const hasBlocks = Boolean(spec.showBlocks && (spec.showBlocks.tens > 0 || spec.showBlocks.ones > 0));
  const topY = 44;
  const rowH = 92;
  const blockY = hasBlocks ? topY + rowH + 18 : 0;
  const totalH =
    (spec.expandedText ? 34 : 0) + (hasBlocks ? blockY + 62 : topY + rowH + 16);

  return {
    viewBox: `0 0 ${w} ${Math.max(150, totalH)}`,
    content: (
      <>
        <rect
          x={w / 2 - 110}
          y={8}
          width={220}
          height={26}
          rx={13}
          fill="var(--brand-soft)"
          stroke="var(--brand-primary)"
          strokeWidth={1}
        />
        <text
          x={w / 2}
          y={25}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={700}
          fill="var(--brand-strong)"
        >
          {clampText(spec.numberLabel, 26)}
        </text>

        {cols.map((col, idx) => {
          const x = padX + idx * colW;
          const hl = Boolean(col.highlight);
          const placeLines = wrapTextLines(pickText(col.place, lang), Math.max(6, Math.floor(colW / 6.8)), 2);
          return (
            <g key={idx}>
              <rect
                x={x + 2}
                y={topY}
                width={colW - 4}
                height={rowH}
                rx={10}
                fill={hl ? 'var(--accent-amber-soft)' : 'var(--bg-subtle)'}
                stroke={hl ? 'var(--accent-amber)' : 'var(--border-subtle)'}
                strokeWidth={hl ? 2 : 1}
              />
              <rect
                x={x + 2}
                y={topY}
                width={colW - 4}
                height={30}
                rx={9}
                fill={hl ? 'var(--accent-amber)' : 'var(--brand-primary)'}
              />
              {placeLines.length <= 1 ? (
                <text
                  x={x + colW / 2}
                  y={topY + 19}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  fill="var(--bg-surface)"
                >
                  {placeLines[0] ?? ''}
                </text>
              ) : (
                placeLines.map((ln, lIdx) => (
                  <text
                    key={lIdx}
                    x={x + colW / 2}
                    y={topY + 12.5 + lIdx * 11}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight={700}
                    fill="var(--bg-surface)"
                  >
                    {ln}
                  </text>
                ))
              )}
              <text
                x={x + colW / 2}
                y={topY + 60}
                textAnchor="middle"
                fontSize={22}
                fontWeight={800}
                fill="var(--text-primary)"
              >
                {col.digit}
              </text>
              <text
                x={x + colW / 2}
                y={topY + 82}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={600}
                fill={hl ? 'var(--accent-amber)' : 'var(--text-secondary)'}
              >
                {clampText(col.value, 10)}
              </text>
            </g>
          );
        })}

        {hasBlocks && spec.showBlocks && (
          <g>
            <rect
              x={padX}
              y={blockY}
              width={usableW}
              height={46}
              rx={10}
              fill="var(--bg-canvas)"
              stroke="var(--border-subtle)"
            />
            {Array.from({ length: Math.min(9, Math.max(0, spec.showBlocks.tens)) }).map((_, i) => (
              <rect
                key={`t-${i}`}
                x={padX + 16 + i * 18}
                y={blockY + 8}
                width={10}
                height={30}
                rx={2}
                fill="var(--brand-primary)"
              />
            ))}
            {Array.from({ length: Math.min(9, Math.max(0, spec.showBlocks.ones)) }).map((_, i) => {
              const startX =
                padX + 16 + Math.min(9, Math.max(0, spec.showBlocks!.tens)) * 18 + 20;
              return (
                <rect
                  key={`o-${i}`}
                  x={startX + i * 14}
                  y={blockY + 22}
                  width={10}
                  height={10}
                  rx={2}
                  fill="var(--accent-amber)"
                />
              );
            })}
            <text
              x={w - padX - 10}
              y={blockY + 28}
              textAnchor="end"
              fontSize={10.5}
              fontWeight={700}
              fill="var(--text-secondary)"
            >
              {spec.showBlocks.tens}×10 + {spec.showBlocks.ones}×1
            </text>
          </g>
        )}

        {spec.expandedText && (
          <text
            x={w / 2}
            y={(hasBlocks ? blockY + 66 : topY + rowH + 26)}
            textAnchor="middle"
            fontSize={11.5}
            fontWeight={700}
            fill="var(--brand-strong)"
          >
            {clampText(spec.expandedText, 54)}
          </text>
        )}
      </>
    ),
  };
}

function renderNumberLineJump(
  spec: Extract<NoteVisualSpec, { kind: 'number-line-jump' }>,
  lang: Lang
) {
  const w = 480;
  const x0 = 42;
  const x1 = w - 42;
  const span = Math.max(0.0001, spec.max - spec.min);
  const toX = (v: number) => x0 + ((Math.max(spec.min, Math.min(spec.max, v)) - spec.min) / span) * (x1 - x0);
  const hasJumps = Boolean(spec.jumps && spec.jumps.length > 0);
  const axisY = hasJumps ? 96 : 64;
  const h = axisY + (spec.caption ? 62 : 42);

  const step = spec.step > 0 ? spec.step : span / 5;
  const ticks: number[] = [];
  for (let i = 0; i <= 14; i++) {
    const val = Number((spec.min + i * step).toFixed(4));
    if (val > spec.max + step * 0.01) break;
    ticks.push(val);
  }
  const tickStep = ticks.length > 8 ? 2 : 1;

  return {
    viewBox: `0 0 ${w} ${h}`,
    content: (
      <>
        <defs>
          <marker id="ni-arrow-brand" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--brand-primary)" />
          </marker>
        </defs>

        {spec.jumps?.map((jmp, idx) => {
          const sx = toX(jmp.from);
          const ex = toX(jmp.to);
          const mx = (sx + ex) / 2;
          const arcH = Math.min(54, Math.max(28, Math.abs(ex - sx) * 0.36));
          const cy = axisY - arcH - 12;
          return (
            <g key={idx}>
              <path
                d={`M ${sx} ${axisY - 6} Q ${mx} ${cy} ${ex} ${axisY - 8}`}
                fill="none"
                stroke="var(--brand-primary)"
                strokeWidth={2}
                markerEnd="url(#ni-arrow-brand)"
              />
              <rect
                x={mx - 24}
                y={Math.max(6, cy + arcH * 0.25 - 12)}
                width={48}
                height={18}
                rx={9}
                fill="var(--brand-soft)"
                stroke="var(--brand-primary)"
                strokeWidth={1}
              />
              <text
                x={mx}
                y={Math.max(19, cy + arcH * 0.25 + 1)}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={700}
                fill="var(--brand-strong)"
              >
                {clampText(jmp.label, 9)}
              </text>
            </g>
          );
        })}

        <line x1={x0 - 14} y1={axisY} x2={x1 + 14} y2={axisY} stroke="var(--text-secondary)" strokeWidth={2.2} />
        <polygon points={`${x0 - 18},${axisY} ${x0 - 10},${axisY - 4} ${x0 - 10},${axisY + 4}`} fill="var(--text-secondary)" />
        <polygon points={`${x1 + 18},${axisY} ${x1 + 10},${axisY - 4} ${x1 + 10},${axisY + 4}`} fill="var(--text-secondary)" />

        {ticks.map((val, idx) => {
          const x = toX(val);
          const showLbl = idx % tickStep === 0 || idx === ticks.length - 1;
          return (
            <g key={idx}>
              <line x1={x} y1={axisY - 6} x2={x} y2={axisY + 6} stroke="var(--text-secondary)" strokeWidth={1.6} />
              {showLbl && (
                <text
                  x={x}
                  y={axisY + 22}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="var(--text-secondary)"
                >
                  {val}
                </text>
              )}
            </g>
          );
        })}

        {spec.highlights.map((hl, idx) => {
          const x = toX(hl.value);
          const c = toneColors(hl.tone);
          return (
            <g key={idx}>
              <circle cx={x} cy={axisY} r={7} fill={c.fill} stroke="var(--bg-surface)" strokeWidth={2} />
              {hl.label && (
                <text
                  x={x}
                  y={axisY + 38}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  fill={c.text}
                >
                  {clampText(hl.label, 14)}
                </text>
              )}
            </g>
          );
        })}

        {spec.caption && (
          <text
            x={w / 2}
            y={h - 10}
            textAnchor="middle"
            fontSize={11}
            fontWeight={600}
            fill="var(--text-primary)"
          >
            {clampText(pickText(spec.caption, lang), 56)}
          </text>
        )}
      </>
    ),
  };
}

function renderFractionModel(spec: Extract<NoteVisualSpec, { kind: 'fraction-model' }>) {
  const w = 480;
  const parts = spec.parts.slice(0, 4);

  if (spec.mode === 'equiv-bridge' && spec.bridge) {
    const items = [
      { k: 'frac', v: spec.bridge.fraction, fill: 'var(--brand-soft)', stroke: 'var(--brand-primary)', text: 'var(--brand-strong)' },
      { k: 'dec', v: spec.bridge.decimal, fill: 'var(--accent-amber-soft)', stroke: 'var(--accent-amber)', text: 'var(--accent-amber)' },
      { k: 'pct', v: spec.bridge.percent, fill: 'var(--bg-subtle)', stroke: 'var(--brand-primary)', text: 'var(--text-primary)' },
    ];
    return {
      viewBox: `0 0 ${w} 145`,
      content: (
        <>
          {items.map((item, idx) => {
            const bx = 34 + idx * 148;
            return (
              <g key={item.k}>
                <rect x={bx} y={32} width={116} height={74} rx={14} fill={item.fill} stroke={item.stroke} strokeWidth={2} />
                <text x={bx + 58} y={76} textAnchor="middle" fontSize={22} fontWeight={800} fill={item.text}>
                  {clampText(item.v, 10)}
                </text>
                {idx < 2 && (
                  <g>
                    <line x1={bx + 120} y1={69} x2={bx + 144} y2={69} stroke="var(--text-secondary)" strokeWidth={2.2} />
                    <polygon points={`${bx + 146},69 ${bx + 139},64 ${bx + 139},74`} fill="var(--text-secondary)" />
                    <polygon points={`${bx + 118},69 ${bx + 125},64 ${bx + 125},74`} fill="var(--text-secondary)" />
                  </g>
                )}
              </g>
            );
          })}
          <text x={w / 2} y={130} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--text-secondary)">
            {clampText(parts[0]?.label || '', 50)}
          </text>
        </>
      ),
    };
  }

  if (spec.mode === 'pie') {
    const count = Math.max(1, parts.length);
    const cellW = w / count;
    return {
      viewBox: `0 0 ${w} 175`,
      content: (
        <>
          {parts.map((part, idx) => {
            const cx = cellW * idx + cellW / 2;
            const cy = 78;
            const r = count >= 3 ? 46 : 54;
            const den = Math.max(1, Math.min(20, Math.round(part.denominator)));
            const num = Math.max(0, Math.min(den, Math.round(part.numerator)));
            return (
              <g key={idx}>
                {Array.from({ length: den }).map((_, sIdx) => {
                  const a0 = (sIdx / den) * 360;
                  const a1 = ((sIdx + 1) / den) * 360;
                  const filled = sIdx < num;
                  return (
                    <path
                      key={sIdx}
                      d={arcSlicePath(cx, cy, r, a0, a1)}
                      fill={filled ? 'var(--brand-primary)' : 'var(--bg-subtle)'}
                      stroke="var(--bg-surface)"
                      strokeWidth={2}
                    />
                  );
                })}
                <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border-subtle)" strokeWidth={1.5} />
                <text x={cx} y={cy + r + 20} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--text-primary)">
                  {clampText(part.label, 16)}
                </text>
                {part.secondaryLabel && (
                  <text x={cx} y={cy + r + 36} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--brand-strong)">
                    {clampText(part.secondaryLabel, 18)}
                  </text>
                )}
              </g>
            );
          })}
        </>
      ),
    };
  }

  if (spec.mode === 'grid100') {
    const first = parts[0] ?? { label: '0/100', numerator: 0, denominator: 100 };
    const pct = Math.max(
      0,
      Math.min(100, Math.round((first.numerator / Math.max(1, first.denominator)) * 100))
    );
    const cell = 13;
    const gx = 36;
    const gy = 18;
    return {
      viewBox: `0 0 ${w} 166`,
      content: (
        <>
          {Array.from({ length: 100 }).map((_, idx) => {
            const col = idx % 10;
            const row = Math.floor(idx / 10);
            const filled = idx < pct;
            return (
              <rect
                key={idx}
                x={gx + col * cell}
                y={gy + row * cell}
                width={cell - 1.5}
                height={cell - 1.5}
                rx={2}
                fill={filled ? 'var(--brand-primary)' : 'var(--bg-subtle)'}
                stroke="var(--bg-surface)"
                strokeWidth={0.5}
              />
            );
          })}
          <text x={gx + 158} y={56} fontSize={26} fontWeight={800} fill="var(--brand-strong)">
            {clampText(first.label, 14)}
          </text>
          {first.secondaryLabel && (
            <text x={gx + 158} y={84} fontSize={13} fontWeight={700} fill="var(--text-primary)">
              {clampText(first.secondaryLabel, 24)}
            </text>
          )}
          <text x={gx + 158} y={110} fontSize={11.5} fontWeight={600} fill="var(--text-secondary)">
            {pct} / 100 ({pct}%)
          </text>
          {spec.bridge && (
            <text x={gx + 158} y={134} fontSize={11.5} fontWeight={700} fill="var(--accent-amber)">
              {clampText(`${spec.bridge.fraction} = ${spec.bridge.decimal} = ${spec.bridge.percent}`, 28)}
            </text>
          )}
        </>
      ),
    };
  }

  // Default: 'bar'
  const rowGap = 46;
  const h = Math.max(120, parts.length * rowGap + 24);
  return {
    viewBox: `0 0 ${w} ${h}`,
    content: (
      <>
        {parts.map((part, idx) => {
          const y = 18 + idx * rowGap;
          const den = Math.max(1, Math.min(20, Math.round(part.denominator)));
          const num = Math.max(0, Math.min(den, Math.round(part.numerator)));
          const barX = 110;
          const barW = 300;
          const segW = barW / den;
          return (
            <g key={idx}>
              <text x={barX - 12} y={y + 19} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--text-primary)">
                {clampText(part.label, 14)}
              </text>
              {Array.from({ length: den }).map((_, sIdx) => (
                <rect
                  key={sIdx}
                  x={barX + sIdx * segW}
                  y={y}
                  width={Math.max(2, segW - 2)}
                  height={28}
                  rx={4}
                  fill={sIdx < num ? 'var(--brand-primary)' : 'var(--bg-subtle)'}
                  stroke={sIdx < num ? 'var(--brand-primary)' : 'var(--border-subtle)'}
                  strokeWidth={1}
                />
              ))}
              {part.secondaryLabel && (
                <text x={barX + barW + 10} y={y + 19} fontSize={11} fontWeight={700} fill="var(--brand-strong)">
                  {clampText(part.secondaryLabel, 10)}
                </text>
              )}
            </g>
          );
        })}
      </>
    ),
  };
}

function renderOperationSteps(
  spec: Extract<NoteVisualSpec, { kind: 'operation-steps' }>,
  lang: Lang
) {
  const w = 480;
  const steps = spec.steps.slice(0, 5);
  const cardH = 54;
  const gap = 14;
  const hasCaution = Boolean(spec.caution);
  const h = 16 + steps.length * (cardH + gap) + (hasCaution ? 34 : 4);

  return {
    viewBox: `0 0 ${w} ${h}`,
    content: (
      <>
        {steps.map((st, idx) => {
          const y = 12 + idx * (cardH + gap);
          const noteText = st.note ? pickText(st.note, lang) : '';
          return (
            <g key={idx}>
              <rect
                x={20}
                y={y}
                width={w - 40}
                height={cardH}
                rx={12}
                fill="var(--bg-subtle)"
                stroke="var(--border-subtle)"
                strokeWidth={1.2}
              />
              <rect x={30} y={y + 11} width={36} height={32} rx={9} fill="var(--brand-primary)" />
              <text x={48} y={y + 32} textAnchor="middle" fontSize={12} fontWeight={800} fill="var(--bg-surface)">
                {clampText(st.badge, 4)}
              </text>
              <text x={78} y={y + 22} fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
                {clampText(pickText(st.title, lang), 28)}
              </text>
              {noteText && (
                <text x={78} y={y + 40} fontSize={10.5} fontWeight={500} fill="var(--text-secondary)">
                  {clampText(noteText, 36)}
                </text>
              )}
              <text
                x={w - 34}
                y={y + 32}
                textAnchor="end"
                fontSize={12.5}
                fontWeight={800}
                fill="var(--brand-strong)"
              >
                {clampText(st.math, 18)}
              </text>
              {idx < steps.length - 1 && (
                <polygon
                  points={`${w / 2},${y + cardH + 11} ${w / 2 - 5},${y + cardH + 3} ${w / 2 + 5},${y + cardH + 3}`}
                  fill="var(--brand-primary)"
                />
              )}
            </g>
          );
        })}

        {spec.caution && (
          <g>
            <rect
              x={20}
              y={h - 36}
              width={w - 40}
              height={28}
              rx={8}
              fill="var(--danger-soft)"
              stroke="var(--danger)"
              strokeWidth={1}
            />
            <text
              x={w / 2}
              y={h - 18}
              textAnchor="middle"
              fontSize={10.5}
              fontWeight={700}
              fill="var(--danger)"
            >
              {clampText(pickText(spec.caution, lang), 58)}
            </text>
          </g>
        )}
      </>
    ),
  };
}

function renderArrayGroups(
  spec: Extract<NoteVisualSpec, { kind: 'array-groups' }>,
  lang: Lang
) {
  const w = 480;
  const shownGroups = Math.min(8, Math.max(1, Math.round(spec.groups)));
  const shownPer = Math.min(12, Math.max(1, Math.round(spec.perGroup)));
  const hasRem = Boolean(spec.remainder && spec.remainder > 0);
  const totalBoxes = shownGroups + (hasRem ? 1 : 0);
  const cols = Math.min(totalBoxes, 4);
  const rows = Math.ceil(totalBoxes / cols);
  const gap = 12;
  const boxW = Math.min(108, (w - 48 - gap * (cols - 1)) / cols);
  const boxH = 68;
  const gridW = cols * boxW + (cols - 1) * gap;
  const startX = (w - gridW) / 2;
  const h = 16 + rows * (boxH + gap) + 46 + (spec.caption ? 18 : 0);

  const renderItem = (cx: number, cy: number, color: string, key: string) => {
    if (spec.itemShape === 'box') {
      return <rect key={key} x={cx - 5} y={cy - 5} width={10} height={10} rx={2} fill={color} />;
    }
    if (spec.itemShape === 'star') {
      return (
        <polygon
          key={key}
          points={`${cx},${cy - 6} ${cx + 2},${cy - 2} ${cx + 6},${cy - 1} ${cx + 3},${cy + 2} ${cx + 4},${cy + 6} ${cx},${cy + 4} ${cx - 4},${cy + 6} ${cx - 3},${cy + 2} ${cx - 6},${cy - 1} ${cx - 2},${cy - 2}`}
          fill={color}
        />
      );
    }
    return <circle key={key} cx={cx} cy={cy} r={5} fill={color} />;
  };

  return {
    viewBox: `0 0 ${w} ${h}`,
    content: (
      <>
        {Array.from({ length: shownGroups }).map((_, gIdx) => {
          const r = Math.floor(gIdx / cols);
          const c = gIdx % cols;
          const bx = startX + c * (boxW + gap);
          const by = 14 + r * (boxH + gap);
          const innerCols = Math.min(4, shownPer);
          const innerRows = Math.ceil(shownPer / innerCols);
          const stepX = (boxW - 22) / Math.max(1, innerCols);
          const stepY = (boxH - 22) / Math.max(1, innerRows);
          return (
            <g key={gIdx}>
              <rect
                x={bx}
                y={by}
                width={boxW}
                height={boxH}
                rx={12}
                fill="var(--brand-soft)"
                stroke="var(--brand-primary)"
                strokeWidth={1.6}
              />
              {Array.from({ length: shownPer }).map((_, iIdx) => {
                const ic = iIdx % innerCols;
                const ir = Math.floor(iIdx / innerCols);
                const cx = bx + 11 + stepX * ic + stepX / 2;
                const cy = by + 11 + stepY * ir + stepY / 2;
                return renderItem(cx, cy, 'var(--brand-primary)', `${gIdx}-${iIdx}`);
              })}
            </g>
          );
        })}

        {hasRem && spec.remainder && (
          <g>
            {(() => {
              const gIdx = shownGroups;
              const r = Math.floor(gIdx / cols);
              const c = gIdx % cols;
              const bx = startX + c * (boxW + gap);
              const by = 14 + r * (boxH + gap);
              const remCount = Math.min(8, spec.remainder);
              return (
                <>
                  <rect
                    x={bx}
                    y={by}
                    width={boxW}
                    height={boxH}
                    rx={12}
                    fill="var(--accent-amber-soft)"
                    stroke="var(--accent-amber)"
                    strokeWidth={1.6}
                    strokeDasharray="4 3"
                  />
                  {Array.from({ length: remCount }).map((_, iIdx) => {
                    const ic = iIdx % 4;
                    const ir = Math.floor(iIdx / 4);
                    const cx = bx + 20 + ic * 22;
                    const cy = by + 26 + ir * 18;
                    return renderItem(cx, cy, 'var(--accent-amber)', `rem-${iIdx}`);
                  })}
                  <text
                    x={bx + boxW / 2}
                    y={by + boxH - 8}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight={700}
                    fill="var(--accent-amber)"
                  >
                    +{spec.remainder}
                  </text>
                </>
              );
            })()}
          </g>
        )}

        <rect
          x={w / 2 - 140}
          y={18 + rows * (boxH + gap)}
          width={280}
          height={30}
          rx={15}
          fill="var(--brand-primary)"
        />
        <text
          x={w / 2}
          y={38 + rows * (boxH + gap)}
          textAnchor="middle"
          fontSize={13}
          fontWeight={800}
          fill="var(--bg-surface)"
        >
          {clampText(spec.expression, 32)}
        </text>
        {spec.caption && (
          <text
            x={w / 2}
            y={h - 6}
            textAnchor="middle"
            fontSize={11}
            fontWeight={600}
            fill="var(--text-secondary)"
          >
            {clampText(pickText(spec.caption, lang), 54)}
          </text>
        )}
      </>
    ),
  };
}

function renderMoneyVisual(
  spec: Extract<NoteVisualSpec, { kind: 'money-visual' }>,
  lang: Lang
) {
  const w = 480;
  if (spec.mode === 'flow' && spec.flowNodes && spec.flowNodes.length > 0) {
    const nodes = spec.flowNodes.slice(0, 4);
    const count = nodes.length;
    const gap = 24;
    const boxW = (w - 40 - gap * (count - 1)) / count;
    return {
      viewBox: `0 0 ${w} 126`,
      content: (
        <>
          {nodes.map((node, idx) => {
            const bx = 20 + idx * (boxW + gap);
            const c = toneColors(node.tone);
            return (
              <g key={idx}>
                <rect
                  x={bx}
                  y={22}
                  width={boxW}
                  height={76}
                  rx={12}
                  fill={c.soft}
                  stroke={c.stroke}
                  strokeWidth={1.8}
                />
                <text
                  x={bx + boxW / 2}
                  y={48}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  fill="var(--text-secondary)"
                >
                  {clampText(pickText(node.label, lang), 14)}
                </text>
                <text
                  x={bx + boxW / 2}
                  y={76}
                  textAnchor="middle"
                  fontSize={14}
                  fontWeight={800}
                  fill={c.text}
                >
                  {clampText(node.value, 12)}
                </text>
                {idx < count - 1 && (
                  <text
                    x={bx + boxW + gap / 2}
                    y={66}
                    textAnchor="middle"
                    fontSize={15}
                    fontWeight={800}
                    fill="var(--text-secondary)"
                  >
                    {spec.flowOperator && idx === 0 ? spec.flowOperator : '→'}
                  </text>
                )}
              </g>
            );
          })}
        </>
      ),
    };
  }

  const notes = (spec.notes || []).slice(0, 6);
  const coins = (spec.coins || []).slice(0, 6);
  const h = (notes.length > 0 ? 58 : 0) + (coins.length > 0 ? 52 : 0) + (spec.totalLabel ? 44 : 18);

  return {
    viewBox: `0 0 ${w} ${Math.max(110, h)}`,
    content: (
      <>
        {notes.map((val, idx) => {
          const nw = 66;
          const totalW = notes.length * nw + (notes.length - 1) * 10;
          const x = (w - totalW) / 2 + idx * (nw + 10);
          const tone: Tone = val >= 50 ? 'brand' : val >= 10 ? 'amber' : 'brand';
          const c = toneColors(tone);
          return (
            <g key={`n-${idx}`}>
              <rect x={x} y={14} width={nw} height={36} rx={6} fill={c.soft} stroke={c.stroke} strokeWidth={1.8} />
              <text x={x + nw / 2} y={37} textAnchor="middle" fontSize={12.5} fontWeight={800} fill={c.text}>
                RM{val}
              </text>
            </g>
          );
        })}

        {coins.map((val, idx) => {
          const y = notes.length > 0 ? 84 : 36;
          const gap = 46;
          const totalW = (coins.length - 1) * gap;
          const cx = (w - totalW) / 2 + idx * gap;
          return (
            <g key={`c-${idx}`}>
              <circle cx={cx} cy={y} r={18} fill="var(--bg-subtle)" stroke="var(--accent-amber)" strokeWidth={2} />
              <text x={cx} y={y + 4} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="var(--text-primary)">
                {val}s
              </text>
            </g>
          );
        })}

        {spec.totalLabel && (
          <g>
            <rect
              x={w / 2 - 115}
              y={h - 36}
              width={230}
              height={28}
              rx={14}
              fill="var(--brand-primary)"
            />
            <text x={w / 2} y={h - 18} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--bg-surface)">
              {clampText(spec.totalLabel, 28)}
            </text>
          </g>
        )}
      </>
    ),
  };
}

function renderClockTimeline(
  spec: Extract<NoteVisualSpec, { kind: 'clock-timeline' }>,
  lang: Lang
) {
  const w = 480;
  if (spec.mode === 'clock') {
    const cx = 148;
    const cy = 84;
    const r = 64;
    const hour = spec.hour ?? 3;
    const minute = spec.minute ?? 0;
    const minAngle = minute * 6;
    const hrAngle = (hour % 12) * 30 + minute * 0.5;
    const minTip = polarPoint(cx, cy, r - 18, minAngle);
    const hrTip = polarPoint(cx, cy, r - 30, hrAngle);
    const sectorDeg =
      spec.shadeSector === 'quarter'
        ? 90
        : spec.shadeSector === 'half'
          ? 180
          : spec.shadeSector === 'three-quarter'
            ? 270
            : 0;

    return {
      viewBox: `0 0 ${w} 168`,
      content: (
        <>
          <circle cx={cx} cy={cy} r={r} fill="var(--bg-subtle)" stroke="var(--brand-primary)" strokeWidth={3} />
          {sectorDeg > 0 && (
            <path d={arcSlicePath(cx, cy, r - 3, 0, sectorDeg)} fill="var(--brand-soft)" opacity={0.9} />
          )}
          {Array.from({ length: 12 }).map((_, i) => {
            const p1 = polarPoint(cx, cy, r - 8, i * 30);
            const p2 = polarPoint(cx, cy, r - 2, i * 30);
            return (
              <line
                key={i}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="var(--text-primary)"
                strokeWidth={i % 3 === 0 ? 2.4 : 1.3}
              />
            );
          })}
          {[12, 3, 6, 9].map((num) => {
            const p = polarPoint(cx, cy, r - 18, num === 12 ? 0 : num * 30);
            return (
              <text key={num} x={p.x} y={p.y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--text-primary)">
                {num}
              </text>
            );
          })}
          <line x1={cx} y1={cy} x2={hrTip.x} y2={hrTip.y} stroke="var(--text-primary)" strokeWidth={4} strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={minTip.x} y2={minTip.y} stroke="var(--brand-primary)" strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={4} fill="var(--accent-amber)" />

          <rect x={256} y={48} width={186} height={72} rx={14} fill="var(--brand-soft)" stroke="var(--brand-primary)" strokeWidth={1.6} />
          <text x={349} y={82} textAnchor="middle" fontSize={24} fontWeight={800} fill="var(--brand-strong)">
            {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')}
          </text>
          {spec.clockLabel && (
            <text x={349} y={104} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
              {clampText(pickText(spec.clockLabel, lang), 26)}
            </text>
          )}
        </>
      ),
    };
  }

  const stops = (spec.stops || []).slice(0, 5);
  const x0 = 56;
  const x1 = w - 56;
  const span = Math.max(1, stops.length - 1);

  return {
    viewBox: `0 0 ${w} 138`,
    content: (
      <>
        {spec.durationLabel && (
          <g>
            <rect x={w / 2 - 96} y={10} width={192} height={24} rx={12} fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth={1} />
            <text x={w / 2} y={26} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-amber)">
              {clampText(pickText(spec.durationLabel, lang), 28)}
            </text>
          </g>
        )}
        <line x1={x0} y1={72} x2={x1} y2={72} stroke="var(--brand-primary)" strokeWidth={3} strokeLinecap="round" />
        {stops.map((st, idx) => {
          const cx = stops.length === 1 ? w / 2 : x0 + (idx / span) * (x1 - x0);
          return (
            <g key={idx}>
              <circle
                cx={cx}
                cy={72}
                r={st.highlight ? 9 : 7}
                fill={st.highlight ? 'var(--accent-amber)' : 'var(--brand-primary)'}
                stroke="var(--bg-surface)"
                strokeWidth={2}
              />
              <text x={cx} y={54} textAnchor="middle" fontSize={11} fontWeight={800} fill="var(--brand-strong)">
                {clampText(st.time, 12)}
              </text>
              <text x={cx} y={98} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--text-primary)">
                {clampText(pickText(st.label, lang), 15)}
              </text>
            </g>
          );
        })}
      </>
    ),
  };
}

function renderUnitStaircase(
  spec: Extract<NoteVisualSpec, { kind: 'unit-staircase' }>,
  lang: Lang
) {
  const w = 480;
  const steps = spec.steps.slice(0, 5);
  const count = Math.max(1, steps.length);
  const stepW = Math.min(82, (w - 92) / count);
  const stepH = 30;
  const startX = 46;
  const startY = 34;
  const h = startY + count * stepH + (spec.summaryRule ? 44 : 26);

  return {
    viewBox: `0 0 ${w} ${h}`,
    content: (
      <>
        {steps.map((st, idx) => {
          const x = startX + idx * stepW;
          const y = startY + idx * stepH;
          return (
            <g key={idx}>
              <rect
                x={x}
                y={y}
                width={stepW + 6}
                height={28}
                rx={7}
                fill="var(--brand-soft)"
                stroke="var(--brand-primary)"
                strokeWidth={1.6}
              />
              <text x={x + (stepW + 6) / 2} y={y + 18} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--brand-strong)">
                {clampText(st.unit, 8)}
              </text>
              {st.example && (
                <text x={x + (stepW + 6) / 2} y={y + 42} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--text-secondary)">
                  {clampText(st.example, 10)}
                </text>
              )}
              {idx < spec.downFactors.length && (
                <text x={x + stepW + 20} y={y + 12} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="var(--accent-amber)">
                  ↓ {clampText(spec.downFactors[idx] ?? '', 7)}
                </text>
              )}
              {idx < spec.upFactors.length && (
                <text x={x + 12} y={y + stepH + 14} textAnchor="end" fontSize={10.5} fontWeight={800} fill="var(--brand-strong)">
                  ↑{clampText(spec.upFactors[idx] ?? '', 6)}
                </text>
              )}
            </g>
          );
        })}

        {spec.summaryRule && (
          <text x={w / 2} y={h - 14} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--text-primary)">
            {clampText(pickText(spec.summaryRule, lang), 58)}
          </text>
        )}
      </>
    ),
  };
}

function renderGeometryDiagram(spec: Extract<NoteVisualSpec, { kind: 'geometry-diagram' }>) {
  const w = 480;
  const h = 176;
  const cx = w / 2;
  const cy = 86;
  const isArea = spec.highlight === 'area' || spec.highlight === 'volume';
  const fill = isArea ? 'var(--brand-soft)' : 'var(--bg-subtle)';
  const stroke = spec.highlight === 'perimeter' ? 'var(--accent-amber)' : 'var(--brand-primary)';

  const renderShape = () => {
    switch (spec.shape) {
      case 'square':
        return <rect x={cx - 48} y={cy - 48} width={96} height={96} rx={4} fill={fill} stroke={stroke} strokeWidth={3} />;
      case 'rect':
        return <rect x={cx - 88} y={cy - 44} width={176} height={88} rx={4} fill={fill} stroke={stroke} strokeWidth={3} />;
      case 'triangle':
        return (
          <>
            <polygon points={`${cx - 72},${cy + 44} ${cx + 72},${cy + 44} ${cx - 10},${cy - 48}`} fill={fill} stroke={stroke} strokeWidth={3} />
            <line x1={cx - 10} y1={cy - 48} x2={cx - 10} y2={cy + 44} stroke="var(--accent-amber)" strokeWidth={1.8} strokeDasharray="4 3" />
          </>
        );
      case 'circle':
        return (
          <>
            <circle cx={cx} cy={cy} r={54} fill={fill} stroke={stroke} strokeWidth={3} />
            <circle cx={cx} cy={cy} r={3.5} fill="var(--text-primary)" />
            <line
              x1={spec.highlight === 'diameter' ? cx - 54 : cx}
              y1={cy}
              x2={cx + 54}
              y2={cy}
              stroke="var(--accent-amber)"
              strokeWidth={2.4}
            />
          </>
        );
      case 'cuboid':
        return (
          <g>
            <polygon points={`${cx - 76},${cy - 22} ${cx + 46},${cy - 22} ${cx + 46},${cy + 46} ${cx - 76},${cy + 46}`} fill={fill} stroke={stroke} strokeWidth={2.4} />
            <polygon points={`${cx - 76},${cy - 22} ${cx - 38},${cy - 48} ${cx + 82},${cy - 48} ${cx + 46},${cy - 22}`} fill="var(--brand-soft)" stroke={stroke} strokeWidth={2.2} />
            <polygon points={`${cx + 46},${cy - 22} ${cx + 82},${cy - 48} ${cx + 82},${cy + 18} ${cx + 46},${cy + 46}`} fill="var(--bg-subtle)" stroke={stroke} strokeWidth={2.2} />
          </g>
        );
      case 'angle': {
        const deg = Math.max(10, Math.min(170, spec.angleDeg ?? 60));
        const end = polarPoint(cx - 50, cy + 36, 108, 90 - deg);
        const arcEnd = polarPoint(cx - 50, cy + 36, 34, 90 - deg);
        return (
          <g>
            <line x1={cx - 50} y1={cy + 36} x2={cx + 76} y2={cy + 36} stroke={stroke} strokeWidth={3} />
            <line x1={cx - 50} y1={cy + 36} x2={end.x} y2={end.y} stroke={stroke} strokeWidth={3} />
            <path d={`M ${cx - 16} ${cy + 36} A 34 34 0 0 0 ${arcEnd.x} ${arcEnd.y}`} fill="none" stroke="var(--accent-amber)" strokeWidth={2.5} />
          </g>
        );
      }
      case 'lines':
        return (
          <g>
            <line x1={cx - 110} y1={cy - 22} x2={cx - 20} y2={cy - 22} stroke="var(--brand-primary)" strokeWidth={3} />
            <line x1={cx - 110} y1={cy + 18} x2={cx - 20} y2={cy + 18} stroke="var(--brand-primary)" strokeWidth={3} />
            <line x1={cx + 30} y1={cy + 26} x2={cx + 114} y2={cy + 26} stroke="var(--accent-amber)" strokeWidth={3} />
            <line x1={cx + 72} y1={cy - 34} x2={cx + 72} y2={cy + 26} stroke="var(--accent-amber)" strokeWidth={3} />
            <rect x={cx + 72} y={cy + 14} width={12} height={12} fill="none" stroke="var(--text-primary)" strokeWidth={1.6} />
          </g>
        );
      case 'polygon': {
        const sides = Math.max(3, Math.min(8, Math.round(spec.sides ?? 5)));
        const pts = Array.from({ length: sides })
          .map((_, i) => {
            const p = polarPoint(cx, cy, 52, (i / sides) * 360);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return <polygon points={pts} fill={fill} stroke={stroke} strokeWidth={3} />;
      }
      case 'net-cube': {
        const s = 30;
        const cells = [
          [1, 0],
          [0, 1],
          [1, 1],
          [2, 1],
          [3, 1],
          [1, 2],
        ];
        return (
          <g>
            {cells.map(([gx, gy], idx) => (
              <rect
                key={idx}
                x={cx - 2 * s + gx * s}
                y={cy - 1.5 * s + gy * s}
                width={s}
                height={s}
                fill={idx === 2 ? 'var(--accent-amber-soft)' : fill}
                stroke={stroke}
                strokeWidth={2}
              />
            ))}
          </g>
        );
      }
      case 'composite-L':
        return (
          <path
            d={`M ${cx - 72} ${cy - 48} L ${cx - 10} ${cy - 48} L ${cx - 10} ${cy - 2} L ${cx + 72} ${cy - 2} L ${cx + 72} ${cy + 48} L ${cx - 72} ${cy + 48} Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth={3}
          />
        );
    }
  };

  return {
    viewBox: `0 0 ${w} ${h}`,
    content: (
      <>
        {renderShape()}
        {spec.labels.top && (
          <text x={cx} y={24} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
            {clampText(spec.labels.top, 28)}
          </text>
        )}
        {spec.labels.bottom && (
          <text x={cx} y={154} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
            {clampText(spec.labels.bottom, 28)}
          </text>
        )}
        {spec.labels.left && (
          <text x={cx - 106} y={cy + 4} textAnchor="end" fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
            {clampText(spec.labels.left, 16)}
          </text>
        )}
        {spec.labels.right && (
          <text x={cx + 102} y={cy + 4} textAnchor="start" fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
            {clampText(spec.labels.right, 16)}
          </text>
        )}
        {spec.labels.center && (
          <text x={cx} y={cy + 5} textAnchor="middle" fontSize={12} fontWeight={800} fill="var(--brand-strong)">
            {clampText(spec.labels.center, 20)}
          </text>
        )}
        {spec.labels.extra && (
          <text x={cx} y={170} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--accent-amber)">
            {clampText(spec.labels.extra, 46)}
          </text>
        )}
      </>
    ),
  };
}

function renderCoordinateRatio(
  spec: Extract<NoteVisualSpec, { kind: 'coordinate-ratio' }>,
  lang: Lang
) {
  const w = 480;
  if (spec.mode === 'scale') {
    return {
      viewBox: `0 0 ${w} 118`,
      content: (
        <>
          <rect x={30} y={24} width={170} height={68} rx={14} fill="var(--bg-subtle)" stroke="var(--brand-primary)" strokeWidth={2} />
          <text x={115} y={64} textAnchor="middle" fontSize={18} fontWeight={800} fill="var(--brand-strong)">
            {clampText(spec.scaleMap || '1 cm', 16)}
          </text>
          <line x1={208} y1={58} x2={270} y2={58} stroke="var(--accent-amber)" strokeWidth={3} />
          <polygon points="274,58 265,52 265,64" fill="var(--accent-amber)" />
          <rect x={280} y={24} width={170} height={68} rx={14} fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth={2} />
          <text x={365} y={64} textAnchor="middle" fontSize={18} fontWeight={800} fill="var(--accent-amber)">
            {clampText(spec.scaleReal || '10 km', 16)}
          </text>
        </>
      ),
    };
  }

  if (spec.mode === 'ratio-tape' && spec.ratioLeft && spec.ratioRight) {
    const leftCount = Math.min(10, Math.max(1, Math.round(spec.ratioLeft.count)));
    const rightCount = Math.min(10, Math.max(1, Math.round(spec.ratioRight.count)));
    const total = leftCount + rightCount;
    const barW = 330;
    const segW = Math.min(34, barW / Math.max(1, total));
    return {
      viewBox: `0 0 ${w} 142`,
      content: (
        <>
          <text x={24} y={40} fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
            {clampText(pickText(spec.ratioLeft.label, lang), 14)}
          </text>
          {Array.from({ length: leftCount }).map((_, i) => (
            <rect key={`l-${i}`} x={128 + i * segW} y={22} width={segW - 3} height={28} rx={5} fill="var(--brand-primary)" />
          ))}
          <text x={24} y={84} fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
            {clampText(pickText(spec.ratioRight.label, lang), 14)}
          </text>
          {Array.from({ length: rightCount }).map((_, i) => (
            <rect key={`r-${i}`} x={128 + i * segW} y={66} width={segW - 3} height={28} rx={5} fill="var(--accent-amber)" />
          ))}
          {spec.ratioSummary && (
            <g>
              <rect x={w / 2 - 120} y={104} width={240} height={28} rx={14} fill="var(--brand-soft)" stroke="var(--brand-primary)" strokeWidth={1.2} />
              <text x={w / 2} y={122} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--brand-strong)">
                {clampText(spec.ratioSummary, 28)}
              </text>
            </g>
          )}
        </>
      ),
    };
  }

  // Cartesian
  const max = Math.max(3, Math.min(10, Math.round(spec.gridMax ?? 6)));
  const gx = 152;
  const gy = 18;
  const size = 132;
  const step = size / max;
  const pts = (spec.points || []).slice(0, 4);
  const toSvg = (x: number, y: number) => ({
    x: gx + Math.max(0, Math.min(max, x)) * step,
    y: gy + size - Math.max(0, Math.min(max, y)) * step,
  });

  return {
    viewBox: `0 0 ${w} 178`,
    content: (
      <>
        {Array.from({ length: max + 1 }).map((_, i) => {
          const offset = i * step;
          return (
            <g key={i}>
              <line x1={gx + offset} y1={gy} x2={gx + offset} y2={gy + size} stroke="var(--border-subtle)" strokeWidth={1} />
              <line x1={gx} y1={gy + offset} x2={gx + size} y2={gy + offset} stroke="var(--border-subtle)" strokeWidth={1} />
              <text x={gx + offset} y={gy + size + 16} textAnchor="middle" fontSize={10.5} fill="var(--text-secondary)">
                {i}
              </text>
              <text x={gx - 10} y={gy + size - offset + 4} textAnchor="end" fontSize={10.5} fill="var(--text-secondary)">
                {i}
              </text>
            </g>
          );
        })}
        <line x1={gx} y1={gy + size} x2={gx + size + 8} y2={gy + size} stroke="var(--text-primary)" strokeWidth={2} />
        <line x1={gx} y1={gy + size} x2={gx} y2={gy - 8} stroke="var(--text-primary)" strokeWidth={2} />

        {spec.showDistance && pts.length >= 2 && (() => {
          const p1 = toSvg(pts[0]!.x, pts[0]!.y);
          const p2 = toSvg(pts[1]!.x, pts[1]!.y);
          return (
            <path
              d={`M ${p1.x} ${p1.y} L ${p2.x} ${p1.y} L ${p2.x} ${p2.y}`}
              fill="none"
              stroke="var(--accent-amber)"
              strokeWidth={2}
              strokeDasharray="4 3"
            />
          );
        })()}

        {pts.map((pt, idx) => {
          const sp = toSvg(pt.x, pt.y);
          return (
            <g key={idx}>
              <circle cx={sp.x} cy={sp.y} r={5.5} fill={idx === 0 ? 'var(--brand-primary)' : 'var(--accent-amber)'} stroke="var(--bg-surface)" strokeWidth={1.6} />
              <text x={sp.x + 8} y={sp.y - 6} fontSize={10.5} fontWeight={800} fill="var(--text-primary)">
                {clampText(`${pt.label}(${pt.x},${pt.y})`, 12)}
              </text>
            </g>
          );
        })}
      </>
    ),
  };
}

function renderDataChart(
  spec: Extract<NoteVisualSpec, { kind: 'data-chart' }>,
  lang: Lang
) {
  const w = 480;
  const items = (spec.items || []).slice(0, 6);

  if (spec.mode === 'likelihood') {
    const labels =
      lang === 'bm'
        ? ['Mustahil', 'Kecil', 'Sama', 'Besar', 'Pasti']
        : ['Impossible', 'Unlikely', 'Equal', 'Likely', 'Certain'];
    const active = Math.max(0, Math.min(4, spec.likelihoodIndex ?? 2));
    return {
      viewBox: `0 0 ${w} 118`,
      content: (
        <>
          <line x1={48} y1={56} x2={w - 48} y2={56} stroke="var(--border-subtle)" strokeWidth={6} strokeLinecap="round" />
          {labels.map((lbl, idx) => {
            const cx = 48 + (idx / 4) * (w - 96);
            const isAct = idx === active;
            return (
              <g key={lbl}>
                <circle
                  cx={cx}
                  cy={56}
                  r={isAct ? 14 : 8}
                  fill={isAct ? 'var(--brand-primary)' : 'var(--bg-subtle)'}
                  stroke={isAct ? 'var(--accent-amber)' : 'var(--border-subtle)'}
                  strokeWidth={isAct ? 3 : 1.5}
                />
                {isAct && (
                  <text x={cx} y={60} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="var(--bg-surface)">
                    ✓
                  </text>
                )}
                <text x={cx} y={88} textAnchor="middle" fontSize={10.5} fontWeight={isAct ? 800 : 600} fill={isAct ? 'var(--brand-strong)' : 'var(--text-secondary)'}>
                  {lbl}
                </text>
              </g>
            );
          })}
        </>
      ),
    };
  }

  if (spec.mode === 'stats-tiles' && spec.stats) {
    const vals = spec.stats.values.slice(0, 8);
    const tileW = Math.min(48, (w - 64) / Math.max(1, vals.length));
    const totalW = vals.length * tileW + (vals.length - 1) * 8;
    const sx = (w - totalW) / 2;
    return {
      viewBox: `0 0 ${w} 128`,
      content: (
        <>
          {vals.map((v, idx) => (
            <g key={idx}>
              <rect x={sx + idx * (tileW + 8)} y={20} width={tileW} height={42} rx={10} fill="var(--brand-soft)" stroke="var(--brand-primary)" strokeWidth={1.5} />
              <text x={sx + idx * (tileW + 8) + tileW / 2} y={46} textAnchor="middle" fontSize={16} fontWeight={800} fill="var(--brand-strong)">
                {v}
              </text>
            </g>
          ))}
          <text x={w / 2} y={88} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
            {clampText(pickText(spec.stats.highlightLabel, lang), 48)}
          </text>
          <text x={w / 2} y={110} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--accent-amber)">
            {clampText(spec.stats.formula, 48)}
          </text>
        </>
      ),
    };
  }

  if (spec.mode === 'tally') {
    const h = Math.max(104, 24 + items.length * 32);
    return {
      viewBox: `0 0 ${w} ${h}`,
      content: (
        <>
          {items.map((item, rIdx) => {
            const y = 26 + rIdx * 32;
            const val = Math.min(15, Math.max(0, Math.round(item.value)));
            const groups = Math.floor(val / 5);
            const rem = val % 5;
            return (
              <g key={rIdx}>
                <text x={24} y={y + 4} fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
                  {clampText(item.label, 14)}
                </text>
                {Array.from({ length: groups }).map((_, gIdx) => {
                  const gx = 138 + gIdx * 48;
                  return (
                    <g key={gIdx}>
                      {[0, 1, 2, 3].map((k) => (
                        <line key={k} x1={gx + k * 8} y1={y - 10} x2={gx + k * 8} y2={y + 8} stroke="var(--brand-primary)" strokeWidth={2.2} strokeLinecap="round" />
                      ))}
                      <line x1={gx - 3} y1={y + 6} x2={gx + 27} y2={y - 8} stroke="var(--accent-amber)" strokeWidth={2.2} strokeLinecap="round" />
                    </g>
                  );
                })}
                {Array.from({ length: rem }).map((_, k) => {
                  const rx = 138 + groups * 48 + k * 8;
                  return (
                    <line key={`r-${k}`} x1={rx} y1={y - 10} x2={rx} y2={y + 8} stroke="var(--brand-primary)" strokeWidth={2.2} strokeLinecap="round" />
                  );
                })}
                <text x={w - 30} y={y + 4} textAnchor="end" fontSize={12} fontWeight={800} fill="var(--brand-strong)">
                  {item.value}
                </text>
              </g>
            );
          })}
        </>
      ),
    };
  }

  if (spec.mode === 'pictograph') {
    const h = Math.max(114, 24 + items.length * 32 + (spec.keyText ? 26 : 0));
    return {
      viewBox: `0 0 ${w} ${h}`,
      content: (
        <>
          {items.map((item, rIdx) => {
            const y = 26 + rIdx * 32;
            const val = Math.min(10, Math.max(0, Math.round(item.value)));
            return (
              <g key={rIdx}>
                <text x={24} y={y + 4} fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
                  {clampText(item.label, 14)}
                </text>
                {Array.from({ length: val }).map((_, k) => (
                  <circle
                    key={k}
                    cx={146 + k * 24}
                    cy={y}
                    r={8}
                    fill={item.highlight ? 'var(--accent-amber)' : 'var(--brand-primary)'}
                  />
                ))}
                <text x={w - 28} y={y + 4} textAnchor="end" fontSize={12} fontWeight={800} fill="var(--brand-strong)">
                  {item.value}
                </text>
              </g>
            );
          })}
          {spec.keyText && (
            <text x={w / 2} y={h - 10} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--text-secondary)">
              {clampText(pickText(spec.keyText, lang), 54)}
            </text>
          )}
        </>
      ),
    };
  }

  if (spec.mode === 'pie') {
    const total = Math.max(1, items.reduce((s, i) => s + Math.max(0, i.value), 0));
    const palette = ['var(--brand-primary)', 'var(--accent-amber)', 'var(--brand-strong)', 'var(--danger)', 'var(--text-secondary)'];
    let acc = 0;
    return {
      viewBox: `0 0 ${w} 168`,
      content: (
        <>
          {items.map((item, idx) => {
            const span = (Math.max(0, item.value) / total) * 360;
            const start = acc;
            acc += span;
            return (
              <g key={idx}>
                <path
                  d={arcSlicePath(136, 84, 58, start, start + span)}
                  fill={palette[idx % palette.length]}
                  stroke="var(--bg-surface)"
                  strokeWidth={2}
                />
                <rect x={238} y={32 + idx * 24} width={12} height={12} rx={3} fill={palette[idx % palette.length]} />
                <text x={258} y={42 + idx * 24} fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
                  {clampText(`${item.label}: ${item.value}`, 28)}
                </text>
              </g>
            );
          })}
        </>
      ),
    };
  }

  // Bar chart
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const chartH = 98;
  const baseY = 124;
  const areaW = w - 64;
  const slotW = areaW / Math.max(1, items.length);
  const barW = Math.min(44, slotW - 14);
  return {
    viewBox: `0 0 ${w} 158`,
    content: (
      <>
        <line x1={32} y1={baseY} x2={w - 32} y2={baseY} stroke="var(--text-secondary)" strokeWidth={1.8} />
        {items.map((item, idx) => {
          const bh = Math.max(6, (Math.max(0, item.value) / maxVal) * chartH);
          const bx = 32 + idx * slotW + (slotW - barW) / 2;
          return (
            <g key={idx}>
              <rect
                x={bx}
                y={baseY - bh}
                width={barW}
                height={bh}
                rx={6}
                fill={item.highlight ? 'var(--accent-amber)' : 'var(--brand-primary)'}
              />
              <text x={bx + barW / 2} y={baseY - bh - 6} textAnchor="middle" fontSize={11} fontWeight={800} fill="var(--text-primary)">
                {item.value}
              </text>
              <text x={bx + barW / 2} y={baseY + 18} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--text-secondary)">
                {clampText(item.label, 10)}
              </text>
            </g>
          );
        })}
      </>
    ),
  };
}

function renderComparisonCards(
  spec: Extract<NoteVisualSpec, { kind: 'comparison-cards' }>,
  lang: Lang
) {
  const w = 480;
  const cols = spec.columns.slice(0, 3);
  const count = Math.max(1, cols.length);
  const gap = 12;
  const cardW = (w - 32 - gap * (count - 1)) / count;
  const maxChars = count >= 3 ? 20 : 30;

  const prepared = cols.map((col) => {
    const ptLines = col.points.slice(0, 4).flatMap((pt) => wrapTextLines(`• ${pickText(pt, lang)}`, maxChars, 2));
    return { col, ptLines };
  });
  const maxLines = Math.max(2, ...prepared.map((p) => p.ptLines.length));
  const hasAnyExample = cols.some((c) => Boolean(c.example));
  const cardH = 44 + maxLines * 15 + (hasAnyExample ? 28 : 10);
  const h = cardH + 20;

  return {
    viewBox: `0 0 ${w} ${h}`,
    content: (
      <>
        {prepared.map(({ col, ptLines }, idx) => {
          const x = 16 + idx * (cardW + gap);
          const c = toneColors(col.tone || (idx === 1 ? 'amber' : 'brand'));
          return (
            <g key={idx}>
              <rect x={x} y={10} width={cardW} height={cardH} rx={12} fill={c.soft} stroke={c.stroke} strokeWidth={1.6} />
              <rect x={x} y={10} width={cardW} height={28} rx={11} fill={c.fill} />
              <text
                x={x + cardW / 2}
                y={28}
                textAnchor="middle"
                fontSize={11}
                fontWeight={800}
                fill="var(--bg-surface)"
              >
                {clampText(pickText(col.heading, lang), maxChars - 2)}
              </text>
              {ptLines.map((ln, lIdx) => (
                <text
                  key={lIdx}
                  x={x + 10}
                  y={54 + lIdx * 15}
                  fontSize={10.5}
                  fontWeight={600}
                  fill="var(--text-primary)"
                >
                  {ln}
                </text>
              ))}
              {col.example && (
                <text
                  x={x + cardW / 2}
                  y={10 + cardH - 12}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={800}
                  fill={c.text}
                >
                  {clampText(col.example, maxChars)}
                </text>
              )}
            </g>
          );
        })}
      </>
    ),
  };
}

function renderVisualSpec(spec: NoteVisualSpec, lang: Lang) {
  switch (spec.kind) {
    case 'place-value-blocks':
      return renderPlaceValueBlocks(spec, lang);
    case 'number-line-jump':
      return renderNumberLineJump(spec, lang);
    case 'fraction-model':
      return renderFractionModel(spec);
    case 'operation-steps':
      return renderOperationSteps(spec, lang);
    case 'array-groups':
      return renderArrayGroups(spec, lang);
    case 'money-visual':
      return renderMoneyVisual(spec, lang);
    case 'clock-timeline':
      return renderClockTimeline(spec, lang);
    case 'unit-staircase':
      return renderUnitStaircase(spec, lang);
    case 'geometry-diagram':
      return renderGeometryDiagram(spec);
    case 'coordinate-ratio':
      return renderCoordinateRatio(spec, lang);
    case 'data-chart':
      return renderDataChart(spec, lang);
    case 'comparison-cards':
      return renderComparisonCards(spec, lang);
  }
}

export function NoteInfographic({ entry, lang }: NoteInfographicProps) {
  const t = UI_STRINGS[lang].notes;
  const Icon = getKindIcon(entry.spec.kind);
  const title = pickText(entry.title, lang);
  const cue = pickText(entry.memoryCue, lang);
  const { viewBox, content } = renderVisualSpec(entry.spec, lang);

  return (
    <figure
      data-testid="note-infographic"
      className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
          <figcaption className="truncate font-display text-xs font-bold text-[var(--text-primary)] sm:text-sm">
            {title}
          </figcaption>
        </div>
        <span className="shrink-0 rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--brand-strong)]">
          {t.infographicBadge}
        </span>
      </div>

      <div className="px-2 py-3 sm:px-4">
        <svg
          viewBox={viewBox}
          role="img"
          aria-label={`${title}. ${cue}`}
          className="mx-auto h-auto w-full max-w-xl"
        >
          {content}
        </svg>
      </div>

      <div className="border-t border-[var(--accent-amber)]/40 bg-[var(--accent-amber-soft)] px-3.5 py-2 text-xs text-[var(--text-primary)]">
        <div className="flex items-start gap-2">
          <Lightbulb aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
          <p className="leading-relaxed">
            <span className="font-bold">{t.memoryCueLabel} </span>
            <MathExpr expr={cue} size="sm" />
          </p>
        </div>
      </div>
    </figure>
  );
}
