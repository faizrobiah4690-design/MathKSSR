import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Car,
  CheckCircle2,
  ChevronDown,
  Clock,
  Coffee,
  Compass,
  Flame,
  FlaskConical,
  Gamepad2,
  Info,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { GuideToStartSection } from '../components/GuideToStartSection';
import { MathExpr } from '../components/MathExpr';
import { LAB_LIST } from '../components/labs/labMeta';
import { prefetchLab } from '../components/labs/LabRegistry';
import { useApp } from '../context/AppContext';
import { ARCADE_GAMES } from '../data/arcadeCatalog';
import { CHAPTER_SUMMARIES_BY_YEAR, KSSR_STRANDS, prefetchYearChapters } from '../data/curriculumMeta';
import { HERO_MEDIA, STRAND_MEDIA } from '../data/mediaAssets';
import { evaluateRewardGate } from '../games/initialKGenting/rewardGate';
import { pickText } from '../i18n/ui';
import type { StrandId, WorldId, YearLevel } from '../types/math';
import { getNextRecommendedAction } from '../utils/masteryEngine';
import { prefetchRoute } from '../utils/routePrefetch';

const PlacementModal = lazy(() =>
  import('../components/game/PlacementModal').then((m) => ({ default: m.PlacementModal }))
);

const YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];

const KSSR_ACRONYMS: { code: string; bm: string; en: string }[] = [
  { code: 'KSSR', bm: 'Kurikulum Standard Sekolah Rendah (Tahun 1–6)', en: 'Primary School Standard Curriculum (Years 1–6)' },
  { code: 'DSKP', bm: 'Dokumen Standard Kurikulum & Pentaksiran', en: 'Curriculum & Assessment Standard Document' },
  { code: 'UASA', bm: 'Ujian Akhir Sesi Akademik (Tahun 4–6)', en: 'End-of-Academic-Session Test (Years 4–6)' },
  { code: 'KBAT', bm: 'Kemahiran Berfikir Aras Tinggi (masalah multi-langkah)', en: 'Higher-Order Thinking Skills (multi-step problems)' },
  { code: 'DLP', bm: 'Dual Language Programme (istilah BM & EN)', en: 'Dual Language Programme (BM & EN terms)' },
  { code: 'PBD', bm: 'Pentaksiran Bilik Darjah (Tahap Penguasaan TP1–TP6)', en: 'Classroom-Based Assessment (Levels TP1–TP6)' },
];

function resolveActionHref(href: string): string {
  if (href === '/diagnostik') return '#/quest';
  if (href === '/misi-harian') return '#/quest/mission';
  if (href.startsWith('/permainan/')) {
    return `#/quest/play/${href.slice('/permainan/'.length)}`;
  }
  return href.startsWith('#') ? href : `#${href}`;
}

function StrandGalleryCard({ strandId }: { strandId: StrandId }) {
  const { lang, t } = useApp();
  const isBm = lang === 'bm';
  const bundle = STRAND_MEDIA[strandId];
  const strandMeta = KSSR_STRANDS.find((s) => s.id === strandId);
  const [videoOpen, setVideoOpen] = useState(false);

  return (
    <article className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col">
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-subtle)]">
        {videoOpen ? (
          <>
            <video
              src={bundle.videoPath}
              poster={bundle.posterPath}
              controls
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => setVideoOpen(false)}
              aria-label={isBm ? 'Tutup klip video' : 'Close video clip'}
              className="absolute right-2.5 top-2.5 inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[var(--bg-surface)]/95 px-2.5 py-1 text-xs font-bold text-[var(--text-primary)] shadow-sm hover:bg-[var(--brand-primary)] hover:text-[var(--bg-canvas)] transition-colors"
            >
              <X className="h-3.5 w-3.5" />
              <span>{isBm ? 'Tutup' : 'Close'}</span>
            </button>
          </>
        ) : (
          <>
            <img
              src={bundle.posterPath}
              alt={pickText(bundle.alt, lang)}
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-start">
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--bg-surface)]/95 px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] shadow-sm hover:bg-[var(--brand-primary)] hover:text-[var(--bg-canvas)] transition-colors"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{isBm ? 'Tonton Klip' : 'Watch Clip'}</span>
              </button>
            </div>
          </>
        )}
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
            onPointerEnter={() => {
              prefetchRoute(`#/labs/${strandMeta.labId}`);
              prefetchLab(strandMeta.labId);
            }}
            onFocus={() => {
              prefetchRoute(`#/labs/${strandMeta.labId}`);
              prefetchLab(strandMeta.labId);
            }}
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
  const {
    lang,
    selectedYear,
    yearChosen,
    setSelectedYear,
    completeOnboarding,
    resetAllProgress,
    dismissLegacyNotice,
    progress,
    t,
  } = useApp();
  const isBm = lang === 'bm';
  const [diagnosticOpen, setDiagnosticOpen] = useState(false);

  const yearChapters = CHAPTER_SUMMARIES_BY_YEAR[selectedYear] ?? [];
  const completedCount = yearChapters.filter((ch) =>
    progress.completedNotes.includes(ch.id)
  ).length;
  const questStars = Object.values(progress.quest.stageStars).reduce((sum, s) => sum + s, 0);
  const arcadeStars = Object.values(progress.quest.arcadeRecords ?? {}).reduce(
    (sum, rec) => sum + rec.bestStars,
    0
  );
  const rewardGate = evaluateRewardGate(progress, selectedYear);

  const nextAction = getNextRecommendedAction(progress);
  const nextActionHref = resolveActionHref(nextAction.href);

  const handleStartWorld = (worldId: WorldId) => {
    setDiagnosticOpen(false);
    void import('../data/questWorlds')
      .then(({ getWorldById }) => {
        const firstStage = getWorldById(worldId).stages[0];
        if (firstStage) {
          window.location.hash = `#/quest/${firstStage.id}`;
        } else {
          window.location.hash = '#/quest';
        }
      })
      .catch(() => {
        window.location.hash = '#/quest';
      });
  };

  return (
    <div className="space-y-12 pb-8">
      {/* Full-bleed Hero backed by HERO_MEDIA.imagePath */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
        <img
          src={HERO_MEDIA.imagePath}
          alt={pickText(HERO_MEDIA.alt, lang)}
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/88 via-black/74 to-black/48"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-2xl space-y-5">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
              {t.home.heroTitle}
            </h1>
            <p className="text-base leading-relaxed text-white/90 sm:text-lg">
              {t.home.heroSubtitle}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setDiagnosticOpen(true)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 py-3 text-sm font-extrabold text-[var(--bg-surface)] shadow-md hover:bg-[var(--brand-strong)] transition-colors"
              >
                <Compass className="h-4 w-4 shrink-0" />
                <span>{isBm ? 'Mula Ujian Diagnostik 5 Minit' : 'Start 5-Min Diagnostic'}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>

              {nextAction.kind === 'diagnostic' ? (
                <a
                  href="#/quest/mission"
                  onPointerEnter={() => prefetchRoute('#/quest/mission')}
                  onFocus={() => prefetchRoute('#/quest/mission')}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/40 bg-white/15 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>
                    {isBm ? 'Seterusnya untuk awak: Misi 10 Minit' : 'Next for you: 10-Min Mission'}
                  </span>
                </a>
              ) : (
                <a
                  href={nextActionHref}
                  onPointerEnter={() => prefetchRoute(nextActionHref)}
                  onFocus={() => prefetchRoute(nextActionHref)}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/40 bg-white/15 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>
                    {isBm ? 'Seterusnya untuk awak:' : 'Next for you:'}{' '}
                    {pickText(nextAction.ctaLabel, lang)}
                  </span>
                </a>
              )}
            </div>

            {/* Trust line directly in hero */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs font-semibold text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
                <span>
                  {isBm
                    ? 'Percuma · Tanpa akaun · Kemajuan disimpan dalam pelayar'
                    : 'Free · No account needed · Saved locally in your browser'}
                </span>
              </span>
              <a
                href="#/guide"
                onPointerEnter={() => prefetchRoute('#/guide')}
                onFocus={() => prefetchRoute('#/guide')}
                className="underline decoration-white/60 underline-offset-2 hover:text-white"
              >
                {isBm ? 'Panduan Mula' : 'Guide to Start'}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="#/about"
                className="underline decoration-white/60 underline-offset-2 hover:text-white"
              >
                {t.nav.about}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Legacy Browser Ghost-Data Notice Banner */}
      {progress.legacyNoticePending && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <div
            role="status"
            className="min-w-0 rounded-2xl border-2 border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-5 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-amber)]" />
              <p className="min-w-0 text-sm font-semibold leading-relaxed text-[var(--text-primary)]">
                {isBm
                  ? 'Rekod daripada versi lama dikesan. Kami telah membersihkan rekod UASA kosong dan mengira semula status kemahiran. Jika kemajuan lama ini bukan aktiviti sebenar anak anda, set semula supaya bermula bersih (0 XP).'
                  : "Progress from an earlier version was detected. We removed empty UASA records and recalculated skill mastery. If these older numbers aren't your child's real activity, reset cleanly to start at 0 XP."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={resetAllProgress}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--danger)] px-4 py-2 text-xs font-extrabold text-[var(--bg-canvas)] hover:opacity-90 transition-opacity"
              >
                {isBm ? 'Set Semula & Mula Bersih (0 XP)' : 'Reset Cleanly (0 XP)'}
              </button>
              <button
                type="button"
                onClick={dismissLegacyNotice}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
              >
                {isBm ? 'Kekalkan Rekod Ini' : 'Keep These Records'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* First-Visit Year Picker Strip OR Returning Learner Quick Hub */}
      {!yearChosen ? (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="rounded-2xl border-2 border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-5 space-y-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  {isBm ? 'Pilih Tahun Anak untuk Mula' : "Pick Your Child's Year to Get Started"}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
                  {isBm
                    ? 'Pilih Tahun 1–6 supaya paparan bab, permainan dan laporan mingguan terus sesuai dengan tahap anak anda.'
                    : 'Choose Year 1–6 so chapters, games, and weekly reports match your child right away.'}
                </p>
              </div>
              <span className="text-xs font-extrabold text-[var(--accent-amber)]">
                {isBm ? 'Boleh ditukar bila-bila masa' : 'Change anytime'}
              </span>
            </div>
            <div className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2.5 sm:grid-cols-[repeat(6,minmax(0,1fr))]">
              {YEARS.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onPointerEnter={() => prefetchYearChapters(yr)}
                  onFocus={() => prefetchYearChapters(yr)}
                  onClick={() => completeOnboarding(yr)}
                  className="flex min-h-[52px] flex-col items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-extrabold text-[var(--text-primary)] shadow-sm hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] transition-colors tabular-nums"
                >
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    {t.controls.yearPrefix}
                  </span>
                  <span className="font-display text-lg leading-tight">{yr}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section
          aria-label={isBm ? 'Hab Pantas Pelajar' : 'Student Quick Hub'}
          className="mx-auto max-w-7xl px-4 sm:px-6"
        >
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  {t.controls.yearPrefix} {selectedYear}
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--brand-strong)] tabular-nums">
                  <Star aria-hidden="true" className="h-3.5 w-3.5" />
                  {progress.xp} XP
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums">
                  <Flame aria-hidden="true" className="h-3.5 w-3.5" />
                  {progress.streakDays} {t.mastery.daysUnit}
                </span>
              </div>
              <a
                href="#/mastery"
                onPointerEnter={() => prefetchRoute('#/mastery')}
                onFocus={() => prefetchRoute('#/mastery')}
                className="text-xs font-bold text-[var(--brand-strong)] hover:underline"
              >
                {isBm ? 'Tukar tahun / profil' : 'Change year / profile'}
              </a>
            </div>
            <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2.5 lg:grid-cols-[repeat(4,minmax(0,1fr))]">
              <a
                href="#/curriculum"
                onPointerEnter={() => prefetchRoute('#/curriculum')}
                onFocus={() => prefetchRoute('#/curriculum')}
                className="flex min-h-[48px] min-w-0 items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
              >
                <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--brand-strong)]" />
                <span className="truncate">{isBm ? 'Nota & Video' : 'Notes & Videos'}</span>
              </a>
              <a
                href="#/quest"
                onPointerEnter={() => prefetchRoute('#/quest')}
                onFocus={() => prefetchRoute('#/quest')}
                className="flex min-h-[48px] min-w-0 items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
              >
                <Gamepad2 aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--brand-strong)]" />
                <span className="truncate">{isBm ? 'Misi & Game' : 'Quests & Games'}</span>
              </a>
              <a
                href="#/labs"
                onPointerEnter={() => prefetchRoute('#/labs')}
                onFocus={() => prefetchRoute('#/labs')}
                className="flex min-h-[48px] min-w-0 items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
              >
                <FlaskConical aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--brand-strong)]" />
                <span className="truncate">{isBm ? 'Makmal Visual' : 'Visual Labs'}</span>
              </a>
              <a
                href="#/mastery"
                onPointerEnter={() => prefetchRoute('#/mastery')}
                onFocus={() => prefetchRoute('#/mastery')}
                className="flex min-h-[48px] min-w-0 items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
              >
                <BarChart3 aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--brand-strong)]" />
                <span className="truncate">{isBm ? 'Laporan Ibu Bapa' : 'Parent Report'}</span>
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Compact 3-Step Guide to Start */}
      <GuideToStartSection onOpenDiagnostic={() => setDiagnosticOpen(true)} />

      {/* Progressive Game Mode Callout */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-5 rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[var(--brand-strong)]">
              <span className="inline-flex items-center gap-1.5">
                <Gamepad2 className="h-4 w-4 shrink-0" />
                <span>{isBm ? '7 Dunia · 28 Tahap · 42 Permainan Penguasaan' : '7 Worlds · 28 Stages · 42 Mastery Games'}</span>
              </span>
              <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--accent-amber)]">
                {isBm
                  ? `${ARCADE_GAMES.length} Arkade Mini (Congkak, Batu Seremban, Sudoku & Arena OX)`
                  : `${ARCADE_GAMES.length} Mini Arcade Games (Congkak, Batu Seremban, Sudoku & OX Arena)`}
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
                  {arcadeStars} / {ARCADE_GAMES.length * 3}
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
              onPointerEnter={() => prefetchRoute('#/quest')}
              onFocus={() => prefetchRoute('#/quest')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
            >
              {t.home.questBannerCta}
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#/quest/mastery-games"
              onPointerEnter={() => prefetchRoute('#/quest/mastery-games')}
              onFocus={() => prefetchRoute('#/quest/mastery-games')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-bold text-[var(--brand-strong)] hover:bg-[var(--bg-canvas)] transition-colors"
            >
              {isBm ? '42 Permainan' : '42 Mastery Games'}
            </a>
            <a
              href="#/quest/arcade"
              onPointerEnter={() => prefetchRoute('#/quest/arcade')}
              onFocus={() => prefetchRoute('#/quest/arcade')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
            >
              {t.arcade.spotlightCta}
            </a>
          </div>
        </div>

        {/* Special Student Reward Spotlight: INITIAL K 3D & Kafe Kucing Kira 3D */}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#FACC15] bg-slate-950 p-5 text-white shadow-[var(--shadow-md)] sm:p-6">
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FACC15] px-2.5 py-0.5 text-[11px] font-black tracking-wide text-slate-950 uppercase">
                  <Car aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{isBm ? 'Hadiah Untuk Pelajar' : 'Student Reward'}</span>
                </span>
                <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-slate-200">
                  {rewardGate.unlocked
                    ? isBm
                      ? 'Hadiah Terbuka!'
                      : 'Reward Unlocked!'
                    : isBm
                      ? `Terkunci · ${rewardGate.passedChaptersCount}/${rewardGate.totalChapters} Kuiz + ${rewardGate.uasaPassed ? '1/1' : '0/1'} UASA · Tahun ${selectedYear}`
                      : `Locked · ${rewardGate.passedChaptersCount}/${rewardGate.totalChapters} Quizzes + ${rewardGate.uasaPassed ? '1/1' : '0/1'} UASA · Year ${selectedYear}`}
                </span>
              </div>
              <h3 className="font-display text-xl font-black italic tracking-tight sm:text-2xl">
                INITIAL <span className="text-[#FACC15]">K</span>: Genting Drift 3D
              </h3>
              <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                {rewardGate.unlocked
                  ? isBm
                    ? 'Tahniah! Semua ujian lulus. Kumpul bintang Matematik KSSR untuk membuka 4 kereta tempatan dan pecut turun bukit Genting Highlands!'
                    : 'Unlocked! Collect KSSR Math stars to unlock 4 Malaysian reward cars and drift downhill on Genting Highlands!'
                  : isBm
                    ? `Lulus semua ${rewardGate.totalChapters} Kuiz Bab (≥60%) dan Kertas UASA Tahun ${selectedYear} (Gred A/B/C) untuk membuka permainan hadiah 3D ini.`
                    : `Pass all ${rewardGate.totalChapters} Chapter Quizzes (≥60%) and the Year ${selectedYear} UASA paper (Grade A/B/C) to unlock this 3D reward game.`}
              </p>
            </div>
            <div className="mt-4">
              <a
                href="#/hadiah"
                onPointerEnter={() => prefetchRoute('#/hadiah')}
                onFocus={() => prefetchRoute('#/hadiah')}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FACC15] px-5 py-3 text-sm font-black italic text-slate-950 transition-transform hover:bg-yellow-300 active:scale-95 sm:w-auto"
              >
                {rewardGate.unlocked ? (
                  <Play aria-hidden="true" className="h-4 w-4 fill-current" />
                ) : (
                  <Lock aria-hidden="true" className="h-4 w-4" />
                )}
                <span>
                  {rewardGate.unlocked
                    ? isBm
                      ? 'PANDU SEKARANG >>'
                      : 'DRIVE NOW >>'
                    : isBm
                      ? 'Lihat Syarat Hadiah >>'
                      : 'View Unlock Progress >>'}
                </span>
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#C93B6B] bg-[#FFF9F2] p-5 text-[#231815] shadow-[var(--shadow-md)] sm:p-6">
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#C93B6B] px-2.5 py-0.5 text-[11px] font-black tracking-wide text-white uppercase">
                  <Coffee aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{isBm ? 'Hadiah Untuk Pelajar' : 'Student Reward'}</span>
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                    rewardGate.unlocked
                      ? 'border-[#1F6E58] bg-[#E6F4EF] text-[#1F6E58]'
                      : 'border-[#D97706]/50 bg-[#FEF3C7] text-[#78350F]'
                  }`}
                >
                  {rewardGate.unlocked
                    ? isBm
                      ? 'Hadiah Terbuka!'
                      : 'Reward Unlocked!'
                    : isBm
                      ? `Terkunci · ${rewardGate.passedChaptersCount}/${rewardGate.totalChapters} Kuiz + ${rewardGate.uasaPassed ? '1/1' : '0/1'} UASA · Tahun ${selectedYear}`
                      : `Locked · ${rewardGate.passedChaptersCount}/${rewardGate.totalChapters} Quizzes + ${rewardGate.uasaPassed ? '1/1' : '0/1'} UASA · Year ${selectedYear}`}
                </span>
              </div>
              <h3 className="font-display text-xl font-black tracking-tight text-[#231815] sm:text-2xl">
                Kafe <span className="text-[#C93B6B]">Kucing Kira</span> 3D
              </h3>
              <p className="text-xs leading-relaxed text-[#4A3732] sm:text-sm">
                {rewardGate.unlocked
                  ? isBm
                    ? 'Urus kafe kucing comel 3D! Potong kek pecahan, sukat boba, susun dulang sifir dan beri baki RM untuk menghias kafe idaman.'
                    : 'Run a cozy 3D cat café! Slice fraction cakes, measure boba, pack array trays, and count RM change to decorate your dream café.'
                  : isBm
                    ? `Lulus semua ${rewardGate.totalChapters} Kuiz Bab (≥60%) dan Kertas UASA Tahun ${selectedYear} (Gred A/B/C) untuk membuka kafe kucing 3D ini.`
                    : `Pass all ${rewardGate.totalChapters} Chapter Quizzes (≥60%) and the Year ${selectedYear} UASA paper (Grade A/B/C) to unlock this 3D cat café.`}
              </p>
            </div>
            <div className="mt-4">
              <a
                href="#/hadiah-kafe"
                onPointerEnter={() => prefetchRoute('#/hadiah-kafe')}
                onFocus={() => prefetchRoute('#/hadiah-kafe')}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E58] px-5 py-3 text-sm font-black text-white transition-transform hover:bg-[#175544] active:scale-95 sm:w-auto"
              >
                {rewardGate.unlocked ? (
                  <Play aria-hidden="true" className="h-4 w-4 fill-current" />
                ) : (
                  <Lock aria-hidden="true" className="h-4 w-4" />
                )}
                <span>
                  {rewardGate.unlocked
                    ? isBm
                      ? 'BUKA KAFE 3D'
                      : 'OPEN 3D CAFÉ'
                    : isBm
                      ? 'Lihat Syarat Kafe'
                      : 'View Unlock Progress'}
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Tahun 1–6 Quick Selector & 8-Chapter Grid */}
      <section id="year-chapters" className="mx-auto max-w-7xl scroll-mt-20 px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {t.home.yearPickerTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {t.home.yearPickerSubtitle}
            </p>
          </div>
          <div className="min-w-0 tabular-nums text-sm font-semibold text-[var(--brand-strong)]">
            {yearChosen
              ? `${t.controls.yearPrefix} ${selectedYear}: ${completedCount}/${yearChapters.length} ${t.home.chaptersCompletedOf}`
              : isBm
                ? 'Belum pilih tahun · pilih Tahun 1–6 untuk lihat 8 bab'
                : 'No year chosen yet · pick Year 1–6 to browse 8 chapters'}
          </div>
        </div>

        {/* Year tabs */}
        <div
          role="tablist"
          aria-label={t.curriculum.filterByYear}
          className="mt-5 flex flex-wrap gap-2"
        >
          {YEARS.map((yr) => {
            const active = yearChosen && yr === selectedYear;
            const label = `${t.controls.yearPrefix} ${yr}`;
            return (
              <button
                key={yr}
                type="button"
                role="tab"
                aria-selected={active}
                onPointerEnter={() => prefetchYearChapters(yr)}
                onFocus={() => prefetchYearChapters(yr)}
                onClick={() => setSelectedYear(yr)}
                className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-bold transition-colors tabular-nums ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Compact prompt before year selection OR 8-Chapter Grid */}
        {!yearChosen ? (
          <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              {isBm
                ? 'Ketik mana-mana tab Tahun 1 hingga Tahun 6 di atas untuk melihat 8 bab KSSR mengikut tahap anak anda.'
                : "Tap any Year 1 to Year 6 tab above to view the 8 KSSR chapters for your child's level."}
            </p>
          </div>
        ) : (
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
                  onPointerEnter={() => prefetchRoute(`#/chapter/${ch.id}`)}
                  onFocus={() => prefetchRoute(`#/chapter/${ch.id}`)}
                  className="group flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-[border-color,box-shadow] hover:border-[var(--brand-primary)] hover:shadow-md no-underline"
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
                      {isBm ? `Anggaran ~${ch.estimatedMinutes} ${t.curriculum.minutesUnit}` : `Est. ~${ch.estimatedMinutes} ${t.curriculum.minutesUnit}`}
                    </span>
                    <span className="font-semibold text-[var(--brand-strong)]">
                      {bestPct !== null ? `${bestPct}%` : t.home.openChapter}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </section>

      {/* Collapsible KSSR Acronym Guide */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <details className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-extrabold text-[var(--brand-strong)] sm:px-5">
            <span className="inline-flex items-center gap-2">
              <Info aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>
                {isBm
                  ? 'Panduan Ringkas Istilah KSSR (KSSR, DSKP, UASA, KBAT, DLP, PBD)'
                  : 'Plain-Language Guide to KSSR Terms (KSSR, DSKP, UASA, KBAT, DLP, PBD)'}
              </span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
            />
          </summary>
          <div className="border-t border-[var(--border-subtle)] p-4 sm:p-5">
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {KSSR_ACRONYMS.map((item) => (
                <div
                  key={item.code}
                  className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                >
                  <span className="shrink-0 rounded-md bg-[var(--brand-soft)] px-2 py-0.5 font-display font-extrabold text-[var(--brand-strong)]">
                    {item.code}
                  </span>
                  <span className="leading-snug text-[var(--text-secondary)]">
                    {isBm ? item.bm : item.en}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </details>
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
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--brand-strong)] hover:underline"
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
              onPointerEnter={() => {
                prefetchRoute(`#/labs/${lab.id}`);
                prefetchLab(lab.id);
              }}
              onFocus={() => {
                prefetchRoute(`#/labs/${lab.id}`);
                prefetchLab(lab.id);
              }}
              className="group flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-[border-color,box-shadow] hover:border-[var(--brand-primary)] hover:shadow-md no-underline"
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

      {diagnosticOpen && (
        <Suspense fallback={null}>
          <PlacementModal
            onClose={() => setDiagnosticOpen(false)}
            onStartWorld={handleStartWorld}
          />
        </Suspense>
      )}
    </div>
  );
}
