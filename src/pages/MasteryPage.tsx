import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  Gamepad2,
  Layers,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ARCADE_GAMES } from '../data/arcadeCatalog';
import { ALL_CHAPTERS, CHAPTERS_BY_YEAR, KSSR_STRANDS } from '../data/curriculum';
import { ALL_QUEST_STAGES, QUEST_WORLDS } from '../data/questWorlds';
import type { TpLevel, YearLevel } from '../types/math';

const YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];
const TP_LEVELS: TpLevel[] = [1, 2, 3, 4, 5, 6];

export function MasteryPage() {
  const { progress, pbdSummary, getPbdForChapters, resetAllProgress, t } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);

  const totalChapters = ALL_CHAPTERS.length;
  const totalFlashcards = ALL_CHAPTERS.reduce((sum, ch) => sum + ch.flashcards.length, 0);
  const currentTpInfo = t.pbd[pbdSummary.tp];
  const questStars = Object.values(progress.quest.stageStars).reduce((sum, s) => sum + s, 0);
  const questCleared = Object.keys(progress.quest.stageStars).length;
  const worldsCleared = QUEST_WORLDS.filter((w) =>
    w.stages.every((s) => (progress.quest.stageStars[s.id] ?? 0) >= 1)
  ).length;
  const arcadeRecords = Object.values(progress.quest.arcadeRecords ?? {});
  const arcadeStars = arcadeRecords.reduce((sum, rec) => sum + rec.bestStars, 0);
  const arcadePlayed = arcadeRecords.filter((rec) => rec.plays > 0).length;
  const maxArcadeStars = ARCADE_GAMES.length * 3;

  const badges = [
    {
      id: 'firstNote',
      unlocked: progress.completedNotes.length >= 1,
      title: t.mastery.badges.firstNote.title,
      desc: t.mastery.badges.firstNote.desc,
    },
    {
      id: 'quizStarter',
      unlocked: Object.keys(progress.quizScores).length >= 1,
      title: t.mastery.badges.quizStarter.title,
      desc: t.mastery.badges.quizStarter.desc,
    },
    {
      id: 'flashcardTen',
      unlocked: progress.masteredFlashcards.length >= 10,
      title: t.mastery.badges.flashcardTen.title,
      desc: t.mastery.badges.flashcardTen.desc,
    },
    {
      id: 'uasaFinisher',
      unlocked: progress.uasaResults.length >= 1,
      title: t.mastery.badges.uasaFinisher.title,
      desc: t.mastery.badges.uasaFinisher.desc,
    },
    {
      id: 'tpFourPlus',
      unlocked: pbdSummary.attemptedChapters > 0 && pbdSummary.tp >= 4,
      title: t.mastery.badges.tpFourPlus.title,
      desc: t.mastery.badges.tpFourPlus.desc,
    },
    {
      id: 'xpTwoFifty',
      unlocked: progress.xp >= 250,
      title: t.mastery.badges.xpTwoFifty.title,
      desc: t.mastery.badges.xpTwoFifty.desc,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header + Reset */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)]">
            {t.mastery.title}
          </h1>
          <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
            {t.mastery.subtitle}
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] px-4 py-2 text-xs font-bold text-[var(--danger)] hover:opacity-90 sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.controls.resetProgress}
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] p-3">
            <span className="text-xs font-semibold text-[var(--danger)]">
              {t.controls.resetConfirm}
            </span>
            <button
              type="button"
              onClick={() => {
                resetAllProgress();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-[var(--danger)] px-3 py-1.5 text-xs font-bold text-[var(--bg-canvas)]"
            >
              {t.controls.confirmAction}
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)]"
            >
              {t.controls.cancel}
            </button>
          </div>
        )}
      </header>

      {/* Top 4 Real Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
            <span>{t.mastery.xpLabel}</span>
            <Sparkles className="h-4 w-4 text-[var(--accent-amber)]" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {progress.xp}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
            <span>{t.mastery.streakLabel}</span>
            <Flame className="h-4 w-4 text-[var(--accent-amber)]" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {progress.streakDays} {t.mastery.daysUnit}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
            <span>{t.mastery.notesDoneLabel}</span>
            <BookOpen className="h-4 w-4 text-[var(--brand-primary)]" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {progress.completedNotes.length} / {totalChapters}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
            <span>{t.mastery.flashcardsMasteredLabel}</span>
            <Layers className="h-4 w-4 text-[var(--brand-primary)]" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {progress.masteredFlashcards.length} / {totalFlashcards}
          </div>
        </div>
      </section>

      {/* Math Quest Progress Summary */}
      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--brand-strong)]">
            <Gamepad2 className="h-4 w-4" />
            <span>{t.nav.quest}</span>
          </div>
          <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
            {t.quest.masteryCardTitle}
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {t.quest.masteryCardSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-center tabular-nums">
            <div className="text-[11px] font-semibold text-[var(--text-secondary)]">{t.quest.totalStarsLabel}</div>
            <div className="flex items-center justify-center gap-1 font-display text-lg font-extrabold text-[var(--accent-amber)]">
              <Star className="h-4 w-4 fill-current" />
              {questStars} / {ALL_QUEST_STAGES.length * 3}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-center tabular-nums">
            <div className="text-[11px] font-semibold text-[var(--text-secondary)]">{t.quest.worldsClearedLabel}</div>
            <div className="font-display text-lg font-extrabold text-[var(--text-primary)]">
              {worldsCleared} / {QUEST_WORLDS.length} ({questCleared}/{ALL_QUEST_STAGES.length})
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-center tabular-nums">
            <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {t.arcade.masteryArcadeStarsLabel}
            </div>
            <div className="flex items-center justify-center gap-1 font-display text-lg font-extrabold text-[var(--accent-amber)]">
              <Star className="h-4 w-4 fill-current" />
              {arcadeStars} / {maxArcadeStars}
            </div>
            <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {arcadePlayed}/{ARCADE_GAMES.length} {t.arcade.masteryArcadePlayedLabel}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#/quest"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)]"
            >
              {t.quest.openQuestBtn}
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="#/quest/arcade"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              {t.arcade.openArcadeBtn}
            </a>
          </div>
        </div>
      </section>

      {/* PBD TP1–TP6 Band Card */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-bold text-[var(--brand-strong)]">
              {t.mastery.pbdBandLabel}
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">
              {currentTpInfo.code} — {currentTpInfo.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {pbdSummary.attemptedChapters === 0
                ? t.mastery.noQuizYetHint
                : `${t.mastery.basedOnQuizzes}: ${pbdSummary.averagePercent}% (${pbdSummary.attemptedChapters} ${t.mastery.chaptersUnit}). ${currentTpInfo.summary}`}
            </p>
          </div>
        </div>

        {/* TP1..TP6 Ladder */}
        <div className="grid gap-2 sm:grid-cols-6">
          {TP_LEVELS.map((lvl) => {
            const info = t.pbd[lvl];
            const active = pbdSummary.attemptedChapters > 0 && pbdSummary.tp === lvl;
            return (
              <div
                key={lvl}
                className={`rounded-xl border p-3 transition-colors ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                <div className="font-display text-sm font-extrabold text-[var(--text-primary)]">
                  {info.code}
                </div>
                <div className="mt-0.5 text-xs font-semibold text-[var(--brand-strong)]">
                  {info.title}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Per-Year & Per-Strand Mastery Bars */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Per-Year */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {t.mastery.yearBreakdownTitle}
          </h2>
          <div className="space-y-3.5">
            {YEARS.map((yr) => {
              const chs = CHAPTERS_BY_YEAR[yr] ?? [];
              const ids = chs.map((c) => c.id);
              const done = chs.filter((c) => progress.completedNotes.includes(c.id)).length;
              const pct = Math.round((done / Math.max(1, chs.length)) * 100);
              const pbd = getPbdForChapters(ids);
              return (
                <div key={yr} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                    <span className="text-[var(--text-primary)]">
                      {t.controls.yearPrefix} {yr}
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      {done}/{chs.length} {t.mastery.chaptersUnit} · {t.mastery.avgScoreLabel}:{' '}
                      {pbd.attemptedChapters > 0 ? `${pbd.averagePercent}% (TP${pbd.tp})` : '0%'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--brand-primary)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Per-Strand */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {t.mastery.strandBreakdownTitle}
          </h2>
          <div className="space-y-3.5">
            {KSSR_STRANDS.map((st) => {
              const chs = ALL_CHAPTERS.filter((c) => c.strandId === st.id);
              const ids = chs.map((c) => c.id);
              const done = chs.filter((c) => progress.completedNotes.includes(c.id)).length;
              const pct = Math.round((done / Math.max(1, chs.length)) * 100);
              const pbd = getPbdForChapters(ids);
              return (
                <div key={st.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold tabular-nums">
                    <span className="truncate text-[var(--text-primary)]">
                      {t.strands[st.id]}
                    </span>
                    <span className="shrink-0 text-[var(--text-secondary)]">
                      {done}/{chs.length} ·{' '}
                      {pbd.attemptedChapters > 0 ? `${pbd.averagePercent}%` : '0%'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--brand-primary)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Milestone Badges */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--text-primary)]">
          <Trophy className="h-5 w-5 text-[var(--accent-amber)]" />
          {t.mastery.milestonesTitle}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`flex items-start gap-3 rounded-xl border p-4 ${
                b.unlocked
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-65'
              }`}
            >
              <CheckCircle2
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  b.unlocked ? 'text-[var(--brand-strong)]' : 'text-[var(--text-secondary)]'
                }`}
              />
              <div>
                <div className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {b.title}
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* UASA History */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--text-primary)]">
          <Award className="h-5 w-5 text-[var(--brand-primary)]" />
          {t.mastery.uasaHistoryTitle}
        </h2>
        {progress.uasaResults.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">{t.mastery.noActivityYet}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {progress.uasaResults.map((res, idx) => (
              <div
                key={`${res.paperId}-${idx}`}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 tabular-nums"
              >
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">
                    {t.controls.yearPrefix} {res.year}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {res.score}/{res.totalMarks} {t.uasa.marksUnit} ({res.percentage}%)
                  </div>
                </div>
                <span className="rounded-lg bg-[var(--brand-soft)] px-2.5 py-1 font-display text-sm font-extrabold text-[var(--brand-strong)]">
                  {t.uasa.gradeLabel} {res.grade}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
