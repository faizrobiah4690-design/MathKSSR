import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  InteractiveLabHost,
  LAB_LIST,
  LAB_META,
} from '../components/labs/LabRegistry';
import { useApp } from '../context/AppContext';
import { ALL_CHAPTERS } from '../data/curriculum';
import { pickText } from '../i18n/ui';
import type { LabId, YearLevel } from '../types/math';

const YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];

export function LabsPage({ initialLabId }: { initialLabId?: string }) {
  const { lang, selectedYear, t } = useApp();

  const isValidLab = (id?: string): id is LabId =>
    Boolean(id && Object.prototype.hasOwnProperty.call(LAB_META, id));

  const resolvedInitialLab: LabId = isValidLab(initialLabId)
    ? initialLabId
    : 'place-value';

  const [activeLabId, setActiveLabId] = useState<LabId>(resolvedInitialLab);
  const [presetYear, setPresetYear] = useState<YearLevel>(selectedYear);

  useEffect(() => {
    if (isValidLab(initialLabId)) {
      setActiveLabId(initialLabId);
    }
  }, [initialLabId]);

  const linkedChapters = useMemo(
    () =>
      ALL_CHAPTERS.filter(
        (ch) => ch.labId === activeLabId && ch.year === presetYear
      ),
    [activeLabId, presetYear]
  );

  const fallbackChapters = useMemo(
    () => ALL_CHAPTERS.filter((ch) => ch.labId === activeLabId).slice(0, 4),
    [activeLabId]
  );

  const displayedChapters =
    linkedChapters.length > 0 ? linkedChapters : fallbackChapters;

  const selectLab = (labId: LabId) => {
    setActiveLabId(labId);
    window.location.hash = `#/labs/${labId}`;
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
              onClick={() => selectLab(lab.id)}
              aria-pressed={active}
              className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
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
                  onClick={() => setPresetYear(yr)}
                  aria-pressed={active}
                  className={`rounded-lg border px-3 py-1 text-xs font-bold tabular-nums transition-colors ${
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
          initialPreset={presetYear}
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
