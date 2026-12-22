import React from 'react';
import type { LazimLayout, MathToken } from '../types/math';

const TOKEN_PATTERN =
  /(mixed\([^,()]+,[^,()]+,[^,()]+\)|frac\([^,()]+,[^,()]+\)|lazim\([^,()]+,[^,()]+,[^,()]+(?:,[^,()]+){0,2}\)|(?<![A-Za-z0-9\u00B0)])[A-Za-z0-9\u00B0)]+\^(?:\{[^}]+\}|[0-9A-Za-z-]+))/g;

function normalizeMathText(raw: string): string {
  return raw
    .replace(/\s\*\s/g, ' × ')
    .replace(/(\d)\*(\d)/g, '$1 × $2');
}

export function tokenizeMathExpr(expr: string): MathToken[] {
  if (!expr) return [];
  const tokens: MathToken[] = [];
  let lastIndex = 0;

  for (const match of expr.matchAll(TOKEN_PATTERN)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({
        type: 'text',
        value: normalizeMathText(expr.slice(lastIndex, idx)),
      });
    }

    const raw = match[0];
    if (raw.startsWith('mixed(')) {
      const inner = raw.slice(6, -1).split(',').map((s) => s.trim());
      tokens.push({
        type: 'mixed',
        whole: inner[0] ?? '',
        numerator: inner[1] ?? '',
        denominator: inner[2] ?? '',
      });
    } else if (raw.startsWith('frac(')) {
      const inner = raw.slice(5, -1).split(',').map((s) => s.trim());
      tokens.push({
        type: 'frac',
        numerator: inner[0] ?? '',
        denominator: inner[1] ?? '',
      });
    } else if (raw.startsWith('lazim(')) {
      const inner = raw.slice(6, -1).split(',').map((s) => s.trim());
      const opRaw = inner[0];
      const operator: LazimLayout['operator'] =
        opRaw === '+' || opRaw === '-' || opRaw === '×' || opRaw === '÷'
          ? opRaw
          : opRaw === '*'
            ? '×'
            : opRaw === '/'
              ? '÷'
              : '+';
      tokens.push({
        type: 'lazim',
        operator,
        top: inner[1] ?? '',
        bottom: inner[2] ?? '',
        result: inner[3],
        carry: inner[4],
      });
    } else {
      const caretIdx = raw.indexOf('^');
      const base = raw.slice(0, caretIdx);
      const expRaw = raw.slice(caretIdx + 1);
      const exponent =
        expRaw.startsWith('{') && expRaw.endsWith('}')
          ? expRaw.slice(1, -1)
          : expRaw;
      tokens.push({ type: 'sup', base, exponent });
    }

    lastIndex = idx + raw.length;
  }

  if (lastIndex < expr.length) {
    tokens.push({
      type: 'text',
      value: normalizeMathText(expr.slice(lastIndex)),
    });
  }

  return tokens;
}

interface StackedFractionProps {
  numerator: string;
  denominator: string;
  size?: 'inherit' | 'sm' | 'md' | 'lg';
}

export function StackedFraction({ numerator, denominator, size = 'md' }: StackedFractionProps) {
  const numSize =
    size === 'lg' ? 'text-base leading-tight' : size === 'sm' ? 'text-xs leading-tight' : 'text-[0.82em] leading-tight';

  return (
    <span
      className="inline-flex flex-col items-center justify-center align-middle mx-0.5 tabular-nums font-semibold"
      aria-label={`${numerator} per ${denominator}`}
    >
      <span className={`${numSize} px-1 border-b border-current pb-[1px]`}>{numerator}</span>
      <span className={`${numSize} px-1 pt-[1px]`}>{denominator}</span>
    </span>
  );
}

interface LazimTableProps {
  layout: LazimLayout;
  caption?: string;
}

export function LazimTable({ layout, caption }: LazimTableProps) {
  const { operator, top, bottom, result, carry } = layout;

  if (operator === '÷') {
    return (
      <figure className="inline-flex flex-col items-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 tabular-nums">
        <div className="inline-grid grid-cols-[auto_auto] items-stretch font-mono text-base sm:text-lg font-semibold text-[var(--text-primary)]">
          <div />
          <div className="pl-2.5 pb-0.5 text-[var(--brand-strong)] tracking-widest">
            {result || '?'}
          </div>
          <div className="pr-2 pt-0.5 text-right text-[var(--text-secondary)]">
            {bottom}
          </div>
          <div className="border-t-2 border-l-2 border-[var(--text-primary)] rounded-tl-md pl-2.5 pt-0.5 pr-1 tracking-widest">
            {top}
          </div>
        </div>
        {caption && (
          <figcaption className="mt-2 text-xs text-[var(--text-secondary)]">{caption}</figcaption>
        )}
      </figure>
    );
  }

  const maxLen = Math.max(top.length, bottom.length, result.length);
  const padChars = (val: string) => val.padStart(maxLen, ' ').split('');
  const topChars = padChars(top);
  const bottomChars = padChars(bottom);
  const resultChars = result ? padChars(result) : null;
  const carryChars = carry ? padChars(carry) : null;

  return (
    <figure className="inline-flex flex-col items-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 tabular-nums">
      <table className="border-collapse font-mono text-base sm:text-lg font-semibold text-[var(--text-primary)]">
        <tbody>
          {carryChars && (
            <tr aria-hidden="true">
              <td className="w-6" />
              {carryChars.map((ch, i) => (
                <td
                  key={`c-${i}`}
                  className="w-6 text-center text-xs font-bold text-[var(--accent-amber)] pb-0.5"
                >
                  {ch === ' ' ? '' : ch}
                </td>
              ))}
            </tr>
          )}
          <tr>
            <td className="w-6" />
            {topChars.map((ch, i) => (
              <td key={`t-${i}`} className="w-6 text-center">
                {ch === ' ' ? '\u00A0' : ch}
              </td>
            ))}
          </tr>
          <tr>
            <td className="w-6 text-center text-[var(--brand-primary)] font-bold pr-1 border-b-2 border-[var(--text-primary)]">
              {operator}
            </td>
            {bottomChars.map((ch, i) => (
              <td
                key={`b-${i}`}
                className="w-6 text-center border-b-2 border-[var(--text-primary)] pb-1"
              >
                {ch === ' ' ? '\u00A0' : ch}
              </td>
            ))}
          </tr>
          {resultChars && (
            <tr>
              <td className="w-6 pt-1" />
              {resultChars.map((ch, i) => (
                <td
                  key={`r-${i}`}
                  className="w-6 text-center pt-1 text-[var(--brand-strong)] font-bold"
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
      {caption && (
        <figcaption className="mt-2 text-xs text-[var(--text-secondary)]">{caption}</figcaption>
      )}
    </figure>
  );
}

export interface MathExprProps {
  expr: string;
  block?: boolean;
  size?: 'inherit' | 'sm' | 'md' | 'lg';
  className?: string;
}

export function MathExpr({
  expr,
  block = false,
  size,
  className = '',
}: MathExprProps) {
  const resolvedSize = size ?? (block ? 'md' : 'inherit');
  const tokens = tokenizeMathExpr(expr);
  const sizeClass =
    resolvedSize === 'lg'
      ? 'text-lg sm:text-xl'
      : resolvedSize === 'sm'
        ? 'text-sm'
        : resolvedSize === 'md'
          ? 'text-base'
          : '';

  const content = tokens.map((token, idx) => {
    switch (token.type) {
      case 'text':
        return <React.Fragment key={idx}>{token.value}</React.Fragment>;
      case 'frac':
        return (
          <StackedFraction
            key={idx}
            numerator={token.numerator}
            denominator={token.denominator}
            size={resolvedSize}
          />
        );
      case 'mixed':
        return (
          <span key={idx} className="inline-flex items-center align-middle mx-0.5 tabular-nums">
            <span className="font-semibold mr-0.5">{token.whole}</span>
            <StackedFraction
              numerator={token.numerator}
              denominator={token.denominator}
              size={resolvedSize}
            />
          </span>
        );
      case 'sup':
        return (
          <span key={idx} className="tabular-nums">
            {token.base}
            <sup className="text-[0.72em] font-semibold leading-none">{token.exponent}</sup>
          </span>
        );
      case 'lazim':
        return (
          <span key={idx} className="inline-block my-2 align-middle">
            <LazimTable
              layout={{
                operator: token.operator,
                top: token.top,
                bottom: token.bottom,
                result: token.result ?? '',
                carry: token.carry,
              }}
            />
          </span>
        );
    }
  });

  if (block) {
    return (
      <div
        className={`rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-4 py-3 font-medium tabular-nums text-[var(--text-primary)] overflow-x-auto ${sizeClass} ${className}`}
      >
        {content}
      </div>
    );
  }

  return (
    <span className={`inline tabular-nums ${sizeClass} ${className}`}>
      {content}
    </span>
  );
}
