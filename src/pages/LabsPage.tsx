import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { LAB_LIST, LAB_META } from '../components/labs/labMeta';
import { InteractiveLabHost, prefetchLab } from '../components/labs/LabRegistry';
import { useApp } from '../context/AppContext';
import { CHAPTER_SUMMARIES, prefetchYearChapters } from '../data/curriculumMeta';
import { pickText } from '../i18n/ui';
import type { LabId, YearLevel } from '../types/math';
import { prefetchRoute } from '../utils/routePrefetch';

const YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];

export function LabsPage({ initialLabId }: { initialLabId?: string }) {
  const { lang, selectedYear, yearChosen, setSelectedYear, t } = useApp();

  const isValidLab = (id?: string): id is LabId =>
    Boolean(id && Object.prototype.hasOwnProperty.call(LAB_META, id));

  const resolvedInitialLab: LabId = isValidLab(initialLabId)
    ? initialLabId
    : 'place-value';

  const [activeLabId, setActiveLabId] = useState<LabId>(resolvedInitialLab);
  const [presetYear, setPresetYear] = useState<YearLevel | null>(() =>
    yearChosen ? selectedYear : null
  );

  useEffect(() => {
    if (isValidLab(initialLabId)) {
      setActiveLabId(initialLabId);
    }
  }, [initialLabId]);

  useEffect(() => {
    if (yearChosen) {
      setPresetYear(selectedYear);
    }
  }, [yearChosen, selectedYear]);

  const linkedChapters = useMemo(
    () =>
      presetYear === null
        ? []
        : CHAPTER_SUMMARIES.filter(
            (ch) => ch.labId === activeLabId && ch.year === presetYear
          ),
    [activeLabId, presetYear]
  );

  const fallbackChapters = useMemo(
    () => CHAPTER_SUMMARIES.filter((ch) => ch.labId === activeLabId).slice(0, 4),
    [activeLabId]
  );

  const displayedChapters =
    linkedChapters.length > 0 ? linkedChapters : fallbackChapters;

  const selectLab = (labId: LabId) => {
    setActiveLabId(labId);
    window.location.hash = `#/labs/${labId}`;
  };

  const handleSelectYear = (yr: YearLevel) => {
    setPresetYear(yr);
    setSelectedYear(yr);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)]">
          {t.labs.title}
        </h1>
        <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
          {t.labs.subtitle}
        </p>
      </header>

      {/* Lab Selector Grid */}
      <section aria-label={t.labs.selectLab} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {LAB_LIST.map((lab) => {
          const active = lab.id === activeLabId;
          return (
            <button
              key={lab.id}
              type="button"
              onPointerEnter={() => prefetchLab(lab.id)}
              onFocus={() => prefetchLab(lab.id)}
              onClick={() => selectLab(lab.id)}
              aria-pressed={active}
              className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow] ${
                active
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] shadow-sm'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]'
              }`}
            >
              <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--brand-strong)] border border-[var(--border-subtle)]">
                {pickText(lab.badge, lang)}
              </span>
              <span className="mt-2 font-display text-sm font-bold text-[var(--text-primary)]">
                {pickText(lab.title, lang)}
              </span>
            </button>
          );
        })}
      </section>

      {/* Year Level Preset Bar + Interactive Lab Host (no card-in-card wrapper) */}
      <section className="space-y-4">
        {presetYear === null && (
          <div
            role="status"
            className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)]"
          >
            {lang === 'bm'
              ? 'Pilih Tahun anak dahulu (Tahun 1–6) untuk tetapan makmal yang sesuai:'
              : "Pick your child's year first (Year 1–6) to match lab difficulty:"}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-[var(--text-secondary)]">
            {t.labs.yearPresetLabel}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {YEARS.map((yr) => {
              const active = presetYear === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => handleSelectYear(yr)}
                  aria-pressed={active}
                  className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-bold tabular-nums transition-colors ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-canvas)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                  }`}
                >
                  {t.controls.yearPrefix} {yr}
                </button>
              );
            })}
          </div>
        </div>

        <InteractiveLabHost
          labId={activeLabId}
          lang={lang}
          initialPreset={presetYear ?? 1}
        />
      </section>

      {/* Linked Chapters */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          {t.labs.linkedChapters}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {displayedChapters.map((ch) => (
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
              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--brand-primary)] no-underline"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--brand-strong)] tabular-nums">
                  {t.controls.yearPrefix} {ch.year}
                </div>
                <div className="truncate font-display text-sm font-bold text-[var(--text-primary)]">
                  {pickText(ch.title, lang)}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
