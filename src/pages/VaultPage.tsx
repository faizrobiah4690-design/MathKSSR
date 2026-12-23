import { BookMarked, Calculator, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { GameVisualBoard } from '../components/game/GameVisualBoard';
import { MathExpr } from '../components/MathExpr';
import { SpeakButton } from '../components/SpeakButton';
import { useApp } from '../context/AppContext';
import { KSSR_STRANDS } from '../data/curriculumMeta';
import { FORMULAS } from '../data/formulas';
import { GLOSSARY_TERMS } from '../data/glossary';
import { pickText } from '../i18n/ui';
import type { StrandId, YearLevel } from '../types/math';

type VaultTab = 'formulas' | 'glossary';
const YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];

export function VaultPage() {
  const { lang, t } = useApp();
  const [tab, setTab] = useState<VaultTab>('formulas');
  const [strandFilter, setStrandFilter] = useState<'all' | StrandId>('all');
  const [yearFilter, setYearFilter] = useState<'all' | YearLevel>('all');
  const [query, setQuery] = useState('');

  const filteredFormulas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULAS.filter((f) => {
      if (strandFilter !== 'all' && f.strandId !== strandFilter) return false;
      if (yearFilter !== 'all' && !f.years.includes(yearFilter)) return false;
      if (q) {
        const hay = `${f.title.bm} ${f.title.en} ${f.explanation.bm} ${f.explanation.en} ${f.formula}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [strandFilter, yearFilter, query]);

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((term) => {
      if (strandFilter !== 'all' && term.strandId !== strandFilter) return false;
      if (yearFilter !== 'all' && !term.years.includes(yearFilter)) return false;
      if (q) {
        const hay = `${term.term.bm} ${term.term.en} ${term.definition.bm} ${term.definition.en} ${term.example ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [strandFilter, yearFilter, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)]">
          {t.vault.title}
        </h1>
        <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
          {t.vault.subtitle}
        </p>
      </header>

      {/* Tabs */}
      <div role="tablist" className="flex flex-wrap gap-2">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'formulas'}
          onClick={() => setTab('formulas')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
            tab === 'formulas'
              ? 'bg-[var(--brand-primary)] text-[var(--bg-canvas)]'
              : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          <Calculator className="h-4 w-4" />
          {t.vault.formulasTab} ({filteredFormulas.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'glossary'}
          onClick={() => setTab('glossary')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
            tab === 'glossary'
              ? 'bg-[var(--brand-primary)] text-[var(--bg-canvas)]'
              : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          <BookMarked className="h-4 w-4" />
          {t.vault.glossaryTab} ({filteredTerms.length})
        </button>
      </div>

      {/* Filters */}
      <section className="grid gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.controls.searchPlaceholder}
            aria-label={t.controls.searchPlaceholder}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2 pl-9 pr-8 text-sm text-[var(--text-primary)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.controls.clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <select
          aria-label={t.curriculum.filterByStrand}
          value={strandFilter}
          onChange={(e) => setStrandFilter(e.target.value as 'all' | StrandId)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
        >
          <option value="all">{t.controls.allStrands}</option>
          {KSSR_STRANDS.map((s) => (
            <option key={s.id} value={s.id}>
              {pickText(s.title, lang)}
            </option>
          ))}
        </select>

        <select
          aria-label={t.curriculum.filterByYear}
          value={yearFilter}
          onChange={(e) => {
            const val = e.target.value;
            setYearFilter(val === 'all' ? 'all' : (Number(val) as YearLevel));
          }}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
        >
          <option value="all">{t.controls.allYears}</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>
              {t.controls.yearPrefix} {y}
            </option>
          ))}
        </select>
      </section>

      {/* Formula Vault (CPA order: Title -> Worked Example Visual -> Formula -> Explanation + SpeakButton) */}
      {tab === 'formulas' &&
        (filteredFormulas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
            {t.vault.noMatches}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredFormulas.map((fm) => (
              <article
                key={fm.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
              >
                <div className="space-y-4">
                  {/* 1. Title + Strand/Years */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-strong)]">
                        {t.strands[fm.strandId]}
                      </span>
                      <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                        {t.vault.yearsLabel}: {fm.years.join(', ')}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {pickText(fm.title, lang)}
                    </h2>
                  </div>

                  {/* 2. Worked Example FIRST (Concrete / Pictorial) */}
                  {fm.workedExample && (
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-2.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--brand-strong)]">
                        {lang === 'bm'
                          ? 'Contoh Kerja Visual'
                          : 'Worked Example'}
                      </div>
                      {fm.workedExample.visual && (
                        <GameVisualBoard
                          spec={fm.workedExample.visual}
                          lang={lang}
                          hintLevel={0}
                          revealed
                          questionKey={fm.id}
                        />
                      )}
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        <MathExpr expr={pickText(fm.workedExample.problem, lang)} size="sm" />
                      </p>
                      <ol className="list-decimal space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                        {fm.workedExample.steps.map((step, sIdx) => (
                          <li key={sIdx}>
                            <MathExpr expr={pickText(step, lang)} size="sm" />
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* 3. Formula box (Abstract) */}
                  <div className="rounded-xl border border-[var(--brand-primary)] bg-[var(--bg-canvas)] px-3.5 py-3">
                    <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-strong)]">
                      {lang === 'bm' ? 'Rumus' : 'Formula'}
                    </div>
                    <MathExpr expr={fm.formula} block size="lg" />
                  </div>

                  {/* 4. Plain explanation + SpeakButton */}
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      <MathExpr expr={pickText(fm.explanation, lang)} />
                    </p>
                    <SpeakButton
                      text={`${pickText(fm.title, lang)}. ${pickText(fm.explanation, lang)}`}
                      lang={lang}
                      compact
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ))}

      {/* DLP Bilingual Glossary */}
      {tab === 'glossary' &&
        (filteredTerms.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
            {t.vault.noMatches}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredTerms.map((term) => (
              <article
                key={term.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-strong)]">
                      {t.strands[term.strandId]}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                      {t.vault.yearsLabel}: {term.years.join(', ')}
                    </span>
                  </div>

                  {/* Side-by-side BM <-> EN DLP Terms */}
                  <div className="grid gap-2 rounded-xl bg-[var(--bg-subtle)] p-3 sm:grid-cols-2">
                    <div>
                      <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                        {t.vault.bmTermLabel}
                      </div>
                      <div className="font-display text-base font-bold text-[var(--text-primary)]">
                        {term.term.bm}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                        {t.vault.enTermLabel}
                      </div>
                      <div className="font-display text-base font-bold text-[var(--brand-strong)]">
                        {term.term.en}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      <MathExpr expr={pickText(term.definition, lang)} />
                    </p>
                    <SpeakButton
                      text={`${pickText(term.term, lang)}. ${pickText(term.definition, lang)}`}
                      lang={lang}
                      compact
                    />
                  </div>
                </div>

                {term.example && (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs">
                    <span className="mr-2 font-bold text-[var(--text-secondary)]">
                      {t.vault.exampleLabel}:
                    </span>
                    <MathExpr expr={term.example} size="sm" />
                  </div>
                )}
              </article>
            ))}
          </div>
        ))}
    </div>
  );
}
