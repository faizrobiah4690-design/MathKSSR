import { ArrowRight, BookOpen, CheckCircle2, Clock, FlaskConical, Library, RotateCcw, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MathExpr } from '../components/MathExpr';
import { useApp } from '../context/AppContext';
import {
  CHAPTER_SUMMARIES,
  KSSR_AREAS,
  KSSR_STRANDS,
  prefetchYearChapters,
} from '../data/curriculumMeta';
import { pickText } from '../i18n/ui';
import type { KssrAreaId, StrandId, YearLevel } from '../types/math';
import { prefetchRoute } from '../utils/routePrefetch';

type YearFilter = 'all' | 'tahap1' | 'tahap2' | YearLevel;

export function CurriculumPage() {
  const { lang, progress, selectedYear, yearChosen, t } = useApp();
  const [yearFilter, setYearFilter] = useState<YearFilter>('all');
  const [areaFilter, setAreaFilter] = useState<'all' | KssrAreaId>('all');
  const [strandFilter, setStrandFilter] = useState<'all' | StrandId>('all');
  const [query, setQuery] = useState('');

  const hasActiveFilters =
    yearFilter !== 'all' ||
    areaFilter !== 'all' ||
    strandFilter !== 'all' ||
    query.trim() !== '';

  const resetFilters = () => {
    setYearFilter('all');
    setAreaFilter('all');
    setStrandFilter('all');
    setQuery('');
  };

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHAPTER_SUMMARIES.filter((ch) => {
      if (yearFilter === 'tahap1' && ch.year > 3) return false;
      if (yearFilter === 'tahap2' && ch.year < 4) return false;
      if (typeof yearFilter === 'number' && ch.year !== yearFilter) return false;

      if (areaFilter !== 'all' && ch.kssrArea !== areaFilter) return false;
      if (strandFilter !== 'all' && ch.strandId !== strandFilter) return false;

      if (q) {
        const hay = `${ch.title.bm} ${ch.title.en} ${ch.subtitle.bm} ${ch.subtitle.en} ${ch.dskpCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [yearFilter, areaFilter, strandFilter, query]);

  const yearButtons: { value: YearFilter; label: string }[] = [
    { value: 'all', label: t.controls.allYears },
    { value: 'tahap1', label: t.controls.tahap1 },
    { value: 'tahap2', label: t.controls.tahap2 },
    { value: 1, label: `${t.controls.yearPrefix} 1` },
    { value: 2, label: `${t.controls.yearPrefix} 2` },
    { value: 3, label: `${t.controls.yearPrefix} 3` },
    { value: 4, label: `${t.controls.yearPrefix} 4` },
    { value: 5, label: `${t.controls.yearPrefix} 5` },
    { value: 6, label: `${t.controls.yearPrefix} 6` },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)]">
            {t.curriculum.title}
          </h1>
          <span className="rounded-lg bg-[var(--brand-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-strong)] tabular-nums">
            {filteredChapters.length} / {CHAPTER_SUMMARIES.length} {t.curriculum.chaptersCount}
          </span>
        </div>
        <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
          {t.curriculum.subtitle}
        </p>
        <nav
          aria-label={lang === 'bm' ? 'Pautan Topik & Makmal' : 'Topics & Labs Sub-navigation'}
          className="flex flex-wrap gap-2 pt-2"
        >
          <a
            href="#/curriculum"
            aria-current="page"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2 text-xs font-extrabold text-[var(--brand-strong)]"
          >
            <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{lang === 'bm' ? 'Kurikulum KSSR' : 'KSSR Curriculum'}</span>
          </a>
          <a
            href="#/labs"
            onPointerEnter={() => prefetchRoute('#/labs')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
          >
            <FlaskConical aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t.nav.labs}</span>
          </a>
          <a
            href="#/vault"
            onPointerEnter={() => prefetchRoute('#/vault')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
          >
            <Library aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t.nav.vault}</span>
          </a>
        </nav>
      </header>

      {/* Filters & Instant Search */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        {/* Search bar */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.controls.searchPlaceholder}
            aria-label={t.controls.searchPlaceholder}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 pl-10 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.controls.clearSearch}
              className="absolute right-1.5 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Year & Tahap pills */}
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[var(--text-secondary)]">
              {t.curriculum.filterByYear}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {yearChosen && (
                <button
                  type="button"
                  onPointerEnter={() => prefetchYearChapters(selectedYear)}
                  onFocus={() => prefetchYearChapters(selectedYear)}
                  onClick={() => setYearFilter(selectedYear)}
                  aria-pressed={yearFilter === selectedYear}
                  className={`inline-flex min-h-[44px] items-center rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                    yearFilter === selectedYear
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                      : 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)] hover:bg-[var(--brand-primary)] hover:text-[var(--bg-surface)]'
                  }`}
                >
                  {lang === 'bm'
                    ? `Fokus Tahun ${selectedYear}`
                    : `Focus Year ${selectedYear}`}
                </button>
              )}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'bm' ? 'Set Semula Penapis' : 'Reset Filters'}</span>
                </button>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {yearButtons.map((btn) => {
              const active = yearFilter === btn.value;
              return (
                <button
                  key={String(btn.value)}
                  type="button"
                  onPointerEnter={() => {
                    if (typeof btn.value === 'number') prefetchYearChapters(btn.value);
                  }}
                  onFocus={() => {
                    if (typeof btn.value === 'number') prefetchYearChapters(btn.value);
                  }}
                  onClick={() => setYearFilter(btn.value)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[44px] items-center rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* DSKP Area & Strand Dropdowns */}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {t.curriculum.filterByArea}
            </span>
            <select
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value as 'all' | KssrAreaId)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="all">{t.controls.allAreas}</option>
              {KSSR_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  {pickText(area.title, lang)}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {t.curriculum.filterByStrand}
            </span>
            <select
              value={strandFilter}
              onChange={(e) => setStrandFilter(e.target.value as 'all' | StrandId)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="all">{t.controls.allStrands}</option>
              {KSSR_STRANDS.map((st) => (
                <option key={st.id} value={st.id}>
                  {pickText(st.title, lang)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Chapter Cards */}
      {filteredChapters.length === 0 ? (
        <div className="space-y-4 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
          <p>{t.curriculum.noResults}</p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'bm' ? 'Set Semula Penapis' : 'Reset Filters'}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredChapters.map((ch) => {
            const done = progress.completedNotes.includes(ch.id);
            const quizRec = progress.quizScores[ch.id];
            const bestPct = quizRec
              ? Math.round((quizRec.bestScore / Math.max(1, quizRec.totalQuestions)) * 100)
              : null;

            return (
              <a
                key={ch.id}
                href={`#/chapter/${ch.id}`}
                onPointerEnter={() => {
                  prefetchRoute(`#/chapter/${ch.id}`);
                  prefetchYearChapters(ch.year);
                }}
                onFocus={() => {
                  prefetchRoute(`#/chapter/${ch.id}`);
                  prefetchYearChapters(ch.year);
                }}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-[border-color,box-shadow] hover:border-[var(--brand-primary)] hover:shadow-md no-underline"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-strong)] tabular-nums">
                      {t.controls.yearPrefix} {ch.year} · {t.strands[ch.strandId]}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-strong)]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.curriculum.completedBadge}
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="font-display text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-strong)] transition-colors">
                      <MathExpr expr={pickText(ch.title, lang)} />
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      <MathExpr expr={pickText(ch.subtitle, lang)} />
                    </p>
                  </div>

                  <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                    {ch.dskpCode}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {ch.estimatedMinutes} {t.curriculum.minutesUnit}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[var(--brand-strong)]">
                    {bestPct !== null
                      ? `${t.curriculum.bestScoreBadge}: ${bestPct}%`
                      : t.home.openChapter}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
