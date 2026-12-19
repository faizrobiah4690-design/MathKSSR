import { ArrowRight, BookOpen, CheckCircle2, Clock, Compass, Gamepad2, Pause, Play, Star, VolumeX } from 'lucide-react';
import { useRef, useState } from 'react';
import { MathExpr } from '../components/MathExpr';
import { LAB_LIST } from '../components/labs/LabRegistry';
import { useApp } from '../context/AppContext';
import { CHAPTERS_BY_YEAR, KSSR_STRANDS } from '../data/curriculum';
import { HERO_MEDIA, STRAND_MEDIA } from '../data/mediaAssets';
import { pickText } from '../i18n/ui';
import type { StrandId, YearLevel } from '../types/math';

const YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];

function StrandGalleryCard({ strandId }: { strandId: StrandId }) {
  const { lang, t } = useApp();
  const bundle = STRAND_MEDIA[strandId];
  const strandMeta = KSSR_STRANDS.find((s) => s.id === strandId);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const togglePlay = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      try {
        await vid.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col">
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-subtle)]">
        <video
          ref={videoRef}
          src={bundle.videoPath}
          poster={bundle.posterPath}
          muted
          loop
          playsInline
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)]/95 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] shadow-sm hover:bg-[var(--brand-primary)] hover:text-[var(--bg-canvas)] transition-colors"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? t.media.pauseVideo : t.media.playVideo}
          </button>
          <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-surface)]/90 px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
            <VolumeX className="h-3 w-3" />
            {t.media.silentLoopBadge}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
            {strandMeta ? pickText(strandMeta.title, lang) : t.strands[strandId]}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {pickText(bundle.realWorldNote, lang)}
          </p>
        </div>
        {strandMeta && (
          <a
            href={`#/labs/${strandMeta.labId}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-strong)] hover:underline"
          >
            {t.home.openLab}
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </article>
  );
}

export function HomePage() {
  const { lang, selectedYear, setSelectedYear, progress, t } = useApp();
  const yearChapters = CHAPTERS_BY_YEAR[selectedYear] ?? [];
  const completedCount = yearChapters.filter((ch) =>
    progress.completedNotes.includes(ch.id)
  ).length;
  const questStars = Object.values(progress.quest.stageStars).reduce((sum, s) => sum + s, 0);
  const arcadeStars = Object.values(progress.quest.arcadeRecords ?? {}).reduce(
    (sum, rec) => sum + rec.bestStars,
    0
  );

  return (
    <div className="space-y-14 pb-8">
      {/* Full-bleed Hero backed by HERO_MEDIA.imagePath */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
        <img
          src={HERO_MEDIA.imagePath}
          alt={pickText(HERO_MEDIA.alt, lang)}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-black/45"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl space-y-5">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.1]">
              {t.home.heroTitle}
            </h1>
            <p className="text-base leading-relaxed text-white/90 sm:text-lg">
              {t.home.heroSubtitle}
            </p>
            <div>
              <a
                href="#/curriculum"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 py-3 text-sm font-bold text-[var(--bg-canvas)] shadow-md hover:bg-[var(--brand-strong)] transition-colors"
              >
                {t.home.startLearning}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Progressive Game Mode Callout for Struggling Learners */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-5 rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[var(--brand-strong)]">
              <span className="inline-flex items-center gap-1.5">
                <Gamepad2 className="h-4 w-4 shrink-0" />
                <span>{lang === 'bm' ? '7 Dunia · 28 Tahap' : '7 Worlds · 28 Stages'}</span>
              </span>
              <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--accent-amber)]">
                {lang === 'bm'
                  ? '9 Arkade Mini (Prasekolah, Congkak, Batu Seremban, Sudoku & Arena OX)'
                  : '9 Mini Arcade Games (Preschool, Congkak, Batu Seremban, Sudoku & OX Arena)'}
              </span>
              {questStars > 0 && (
                <span className="inline-flex items-center gap-1 text-[var(--accent-amber)] tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {questStars} / 84
                </span>
              )}
              {arcadeStars > 0 && (
                <span className="inline-flex items-center gap-1 text-[var(--brand-strong)] tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {arcadeStars} / 27
                </span>
              )}
            </div>
            <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)] sm:text-2xl">
              {t.home.questBannerTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {t.home.questBannerSubtitle}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <a
              href="#/quest"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
            >
              {t.home.questBannerCta}
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#/quest/arcade"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-bold text-[var(--brand-strong)] hover:bg-[var(--bg-canvas)] transition-colors"
            >
              {t.arcade.spotlightCta}
            </a>
          </div>
        </div>
      </section>

      {/* Tahun 1–6 Quick Selector & 8-Chapter Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {t.home.yearPickerTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {t.home.yearPickerSubtitle}
            </p>
          </div>
          <div className="tabular-nums text-sm font-semibold text-[var(--brand-strong)]">
            {t.controls.yearPrefix} {selectedYear}: {completedCount}/{yearChapters.length}{' '}
            {t.home.chaptersCompletedOf}
          </div>
        </div>

        {/* Year tabs */}
        <div
          role="tablist"
          aria-label={t.curriculum.filterByYear}
          className="mt-5 flex flex-wrap gap-2"
        >
          {YEARS.map((yr) => {
            const active = yr === selectedYear;
            const label =
              yr <= 3
                ? `${t.controls.yearPrefix} ${yr}`
                : `${t.controls.yearPrefix} ${yr}`;
            return (
              <button
                key={yr}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedYear(yr)}
                className={`rounded-xl border px-4 py-2 text-sm font-bold transition-colors tabular-nums ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* 8-Chapter Grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {yearChapters.map((ch, idx) => {
            const done = progress.completedNotes.includes(ch.id);
            const quizRec = progress.quizScores[ch.id];
            const bestPct = quizRec
              ? Math.round((quizRec.bestScore / Math.max(1, quizRec.totalQuestions)) * 100)
              : null;

            return (
              <a
                key={ch.id}
                href={`#/chapter/${ch.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-all hover:border-[var(--brand-primary)] hover:shadow-md no-underline"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-xs font-bold text-[var(--brand-strong)] tabular-nums">
                      {t.curriculum.chapterPrefix} {idx + 1}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-strong)]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.curriculum.completedBadge}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-strong)] transition-colors">
                    <MathExpr expr={pickText(ch.title, lang)} />
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                    <MathExpr expr={pickText(ch.subtitle, lang)} />
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {ch.estimatedMinutes} {t.curriculum.minutesUnit}
                  </span>
                  <span className="font-semibold text-[var(--brand-strong)]">
                    {bestPct !== null ? `${bestPct}%` : t.home.openChapter}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Interactive Labs Preview Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {t.home.labsPreviewTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {t.home.labsPreviewSubtitle}
            </p>
          </div>
          <a
            href="#/labs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--brand-strong)] hover:underline"
          >
            {t.home.viewAllLabs}
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LAB_LIST.map((lab) => (
            <a
              key={lab.id}
              href={`#/labs/${lab.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-all hover:border-[var(--brand-primary)] hover:shadow-md no-underline"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[var(--accent-amber-soft)] px-2 py-0.5 text-xs font-bold text-[var(--accent-amber)]">
                    {pickText(lab.badge, lang)}
                  </span>
                  <Compass className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-[var(--brand-primary)]" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-[var(--text-primary)]">
                  {pickText(lab.title, lang)}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                  {pickText(lab.subtitle, lang)}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-strong)]">
                <BookOpen className="h-3.5 w-3.5" />
                {t.home.openLab}
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Real-World B-Roll Gallery */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            {t.home.brollGalleryTitle}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {t.home.brollGallerySubtitle}
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {KSSR_STRANDS.map((strand) => (
            <StrandGalleryCard key={strand.id} strandId={strand.id} />
          ))}
        </div>
      </section>
    </div>
  );
}
