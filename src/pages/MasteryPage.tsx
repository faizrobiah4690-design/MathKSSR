import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCopy,
  Download,
  Flame,
  Gamepad2,
  Info,
  Layers,
  Printer,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  Upload,
  UserCircle2,
  UserPlus,
} from 'lucide-react';
import { type ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ParentTuitionReportCard } from '../components/mastery/ParentTuitionReportCard';
import { useApp } from '../context/AppContext';
import { ARCADE_GAMES } from '../data/arcadeCatalog';
import {
  CHAPTER_SUMMARIES,
  CHAPTER_SUMMARIES_BY_YEAR,
  KSSR_STRANDS,
  TOTAL_FLASHCARDS,
} from '../data/curriculumMeta';
import { ALL_QUEST_STAGES, QUEST_WORLDS } from '../data/questWorlds';
import { getSkillsForYear, SKILL_GRAPH } from '../data/skillGraph';
import { pickText } from '../i18n/ui';
import type { MasteryStatus, MasteryTier, TpLevel, YearLevel } from '../types/math';
import {
  buildWeeklyParentReport,
  ERROR_TYPE_LABELS,
  getDominantErrorType,
  getHonestMasteryLabel,
  getNextRecommendedAction,
} from '../utils/masteryEngine';

const YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];
const TP_LEVELS: TpLevel[] = [1, 2, 3, 4, 5, 6];

function resolveActionHref(href: string): string {
  if (href === '/diagnostik') return '#/quest';
  if (href === '/misi-harian') return '#/quest/mission';
  if (href.startsWith('/permainan/')) {
    return `#/quest/play/${href.slice('/permainan/'.length)}`;
  }
  return href.startsWith('#') ? href : `#${href}`;
}

export function MasteryPage() {
  const {
    progress,
    lang,
    selectedYear,
    yearChosen,
    setSelectedYear,
    profiles,
    activeProfileId,
    pbdSummary,
    getPbdForChapters,
    resetAllProgress,
    dismissLegacyNotice,
    setProfileName,
    createProfile,
    switchProfile,
    renameProfile,
    deleteProfile,
    exportProgress,
    importProgress,
    markBackupExported,
    t,
  } = useApp();

  const isBm = lang === 'bm';
  const [confirmReset, setConfirmReset] = useState(false);
  const [skillFilter, setSkillFilter] = useState<'year' | 'all'>(() =>
    yearChosen ? 'year' : 'all'
  );
  const [copiedNotice, setCopiedNotice] = useState<'idle' | 'ok' | 'err'>('idle');
  const [nameDraft, setNameDraft] = useState(progress.profileName ?? '');
  const [nameSaved, setNameSaved] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setNameDraft(progress.profileName ?? '');
  }, [activeProfileId, progress.profileName]);

  const backupReminderNeeded = useMemo(() => {
    if (progress.xp <= 0) return false;
    if (!progress.lastExportAt) return true;
    const lastMs = new Date(progress.lastExportAt).getTime();
    if (!Number.isFinite(lastMs)) return true;
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    return Date.now() - lastMs > sevenDaysMs;
  }, [progress.xp, progress.lastExportAt]);

  const tierLabels: Record<MasteryTier, string> = {
    'M-A': isBm ? 'Asas' : 'Core',
    'M-B': isBm ? 'Latihan' : 'Practice',
    'M-C': isBm ? 'Aplikasi' : 'Application',
  };

  const totalChapters = CHAPTER_SUMMARIES.length;
  const totalFlashcards = TOTAL_FLASHCARDS;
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

  const nextAction = useMemo(() => getNextRecommendedAction(progress), [progress]);
  const weeklyReport = useMemo(() => buildWeeklyParentReport(progress, lang), [progress, lang]);

  const displayedSkills = useMemo(
    () => (skillFilter === 'year' && yearChosen ? getSkillsForYear(selectedYear) : SKILL_GRAPH),
    [skillFilter, yearChosen, selectedYear]
  );

  const handleSelectYear = (yr: YearLevel) => {
    setSelectedYear(yr);
    setSkillFilter('year');
  };

  const statusMeta: Record<MasteryStatus, { dot: string; label: string; cls: string }> = {
    green: {
      dot: '🟢',
      label: isBm ? 'Kukuh' : 'Strong',
      cls: 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]',
    },
    yellow: {
      dot: '🟡',
      label: isBm ? 'Sedang bina' : 'Building',
      cls: 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
    },
    red: {
      dot: '🔴',
      label: isBm ? 'Perlu latih' : 'Needs practice',
      cls: 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]',
    },
    unassessed: {
      dot: '⚪',
      label: isBm ? 'Belum dinilai' : 'Not yet assessed',
      cls: 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
    },
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(weeklyReport.plainTextReport);
      setCopiedNotice('ok');
    } catch {
      setCopiedNotice('err');
    }
    window.setTimeout(() => setCopiedNotice('idle'), 2600);
  };

  const handleSaveName = () => {
    setProfileName(nameDraft);
    renameProfile(activeProfileId, nameDraft);
    setNameSaved(true);
    window.setTimeout(() => setNameSaved(false), 2000);
  };

  const handleCreateProfile = () => {
    const clean = newProfileName.trim();
    if (!clean) return;
    createProfile(clean);
    setNewProfileName('');
    setConfirmReset(false);
    setConfirmDeleteId(null);
  };

  const handleExport = () => {
    try {
      const json = exportProgress();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kiracerdas-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      markBackupExported();
      setBackupNotice({
        kind: 'ok',
        msg: isBm ? 'Fail sandaran (.json) berjaya dimuat turun.' : 'Backup file (.json) downloaded.',
      });
    } catch {
      setBackupNotice({
        kind: 'err',
        msg: isBm ? 'Gagal memuat turun sandaran.' : 'Could not download backup.',
      });
    }
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importProgress(text);
      if (res.ok) {
        setBackupNotice({
          kind: 'ok',
          msg: isBm
            ? 'Kemajuan berjaya dipulihkan daripada fail sandaran!'
            : 'Progress restored successfully from backup!',
        });
      } else {
        setBackupNotice({
          kind: 'err',
          msg: res.error || (isBm ? 'Fail sandaran tidak sah.' : 'Invalid backup file.'),
        });
      }
    } catch {
      setBackupNotice({
        kind: 'err',
        msg: isBm ? 'Tidak dapat membaca fail ini.' : 'Could not read this file.',
      });
    } finally {
      e.target.value = '';
    }
  };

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
      unlocked: pbdSummary.assessed && pbdSummary.tp >= 4,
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
          <a
            href="#/guide"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-[var(--brand-strong)] hover:underline print:hidden"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isBm
                ? 'Panduan Mula Ibu Bapa & Murid'
                : 'Parent & Student Start Guide'}
            </span>
          </a>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 self-start rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] px-4 py-2 text-xs font-bold text-[var(--danger)] hover:opacity-90 sm:self-auto"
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
              className="min-h-[44px] rounded-lg bg-[var(--danger)] px-3 py-1.5 text-xs font-bold text-[var(--bg-canvas)]"
            >
              {t.controls.confirmAction}
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)]"
            >
              {t.controls.cancel}
            </button>
          </div>
        )}
      </header>

      <ParentTuitionReportCard />

      {/* Legacy Browser Ghost-Data Notice Banner */}
      {progress.legacyNoticePending && (
        <section
          role="status"
          className="min-w-0 rounded-2xl border-2 border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-5 space-y-3 print:hidden"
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
        </section>
      )}

      {/* Child Profiles Bar */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[var(--text-primary)]">
            <UserCircle2 className="h-4 w-4 text-[var(--brand-primary)]" />
            <span>{isBm ? 'Profil Anak' : 'Child Profiles'}</span>
          </div>
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {isBm
              ? 'Setiap profil menyimpan kemajuan berasingan secara setempat.'
              : 'Each profile keeps separate local progress on this device.'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {profiles.map((prof, idx) => {
            const active = prof.id === activeProfileId;
            const displayName =
              prof.name.trim() || (isBm ? `Anak ${idx + 1}` : `Child ${idx + 1}`);
            return (
              <div key={prof.id} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    switchProfile(prof.id);
                    setConfirmDeleteId(null);
                  }}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                  }`}
                >
                  {displayName}
                </button>
                {profiles.length > 1 && confirmDeleteId !== prof.id && (
                  <button
                    type="button"
                    aria-label={isBm ? `Padam profil ${displayName}` : `Delete profile ${displayName}`}
                    onClick={() => setConfirmDeleteId(prof.id)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--danger)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
                {profiles.length > 1 && confirmDeleteId === prof.id && (
                  <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] px-2 py-1">
                    <button
                      type="button"
                      onClick={() => {
                        deleteProfile(prof.id);
                        setConfirmDeleteId(null);
                      }}
                      className="min-h-[36px] rounded-lg bg-[var(--danger)] px-2.5 text-[11px] font-bold text-[var(--bg-canvas)]"
                    >
                      {isBm ? 'Padam' : 'Delete'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[36px] rounded-lg bg-[var(--bg-surface)] px-2 text-[11px] font-bold text-[var(--text-primary)]"
                    >
                      {t.controls.cancel}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <input
            type="text"
            maxLength={40}
            value={newProfileName}
            onChange={(e) => setNewProfileName(e.target.value)}
            placeholder={isBm ? 'Nama profil anak baharu...' : 'New child profile name...'}
            className="min-h-[44px] flex-1 min-w-[180px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
          />
          <button
            type="button"
            disabled={!newProfileName.trim()}
            onClick={handleCreateProfile}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2 text-xs font-extrabold text-[var(--brand-strong)] hover:bg-[var(--brand-primary)] hover:text-[var(--bg-surface)] transition-colors disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            <span>{isBm ? 'Tambah Anak Baharu (Mula 0)' : 'Add New Child (Fresh 0)'}</span>
          </button>
        </div>

        {!yearChosen && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {isBm ? 'Pilih tahun anak:' : "Pick child's year:"}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {YEARS.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => handleSelectYear(yr)}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-extrabold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] transition-colors tabular-nums"
                >
                  {isBm ? `T${yr}` : `Y${yr}`}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Non-intrusive Backup Reminder */}
      {backupReminderNeeded && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-4 sm:flex-row sm:items-center sm:justify-between print:hidden"
        >
          <div className="flex items-start gap-2.5 text-xs font-semibold text-[var(--text-primary)]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
            <span>
              {isBm
                ? 'Kemajuan disimpan dalam pelayar ini sahaja. Muat turun sandaran (.json) supaya tidak hilang jika cache dibersihkan.'
                : 'Progress is stored in this browser only. Download a backup (.json) so it stays safe if browser data is cleared.'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-amber)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            <span>{isBm ? 'Sandar Sekarang' : 'Back Up Now'}</span>
          </button>
        </div>
      )}

      {/* Prominent Next Recommended Action Card */}
      <section className="flex flex-col gap-4 rounded-2xl border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--brand-strong)]">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>{isBm ? 'Seterusnya untuk awak' : 'Next for you'}</span>
          </div>
          <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
            {pickText(nextAction.title, lang)}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {pickText(nextAction.reason, lang)}
          </p>
        </div>
        <a
          href={resolveActionHref(nextAction.href)}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
        >
          <span>{pickText(nextAction.ctaLabel, lang)}</span>
          <ArrowRight className="h-4 w-4" />
        </a>
      </section>

      {/* Top Metrics + Star Explainer */}
      <section className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              <span>{isBm ? 'Hari Kamu Hadir Belajar' : 'Days You Showed Up to Learn'}</span>
              <Flame className="h-4 w-4 text-[var(--accent-amber)]" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-[var(--text-primary)] tabular-nums">
              {progress.activeDates.length} {t.mastery.daysUnit}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
              <span>{isBm ? 'Bintang Strategi' : 'Strategy Stars'}</span>
              <Star className="h-4 w-4 text-[var(--brand-primary)]" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-[var(--brand-strong)] tabular-nums">
              {progress.strategyStars}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
              <span>{isBm ? 'Bintang Betulkan' : 'Correction Stars'}</span>
              <CheckCircle2 className="h-4 w-4 text-[var(--accent-amber)]" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-[var(--accent-amber)] tabular-nums">
              {progress.correctionStars}
            </div>
          </div>
        </div>

        {/* Compact Explainer Card */}
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
          <div className="grid gap-2 sm:grid-cols-3">
            <p>
              <strong className="text-[var(--text-primary)]">XP:</strong>{' '}
              {isBm
                ? 'Mata usaha untuk penguasaan dan membetulkan kesilapan. Tiada tekanan streak — hari hadir dikira kumulatif dan tidak reset.'
                : 'Effort points for mastery and correcting mistakes. No streak pressure — learning days are cumulative and never reset.'}
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">
                {isBm ? 'Bintang Strategi:' : 'Strategy Stars:'}
              </strong>{' '}
              {isBm
                ? 'Diperoleh apabila murid guna model visual (blok, garis nombor, bar pecahan) semasa mengira.'
                : 'Earned when using visual models (blocks, number lines, fraction bars) to solve.'}
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">
                {isBm ? 'Bintang Betulkan:' : 'Correction Stars:'}
              </strong>{' '}
              {isBm
                ? 'Diperoleh apabila murid menyemak silap dan berjaya membetulkannya semula tanpa putus asa.'
                : 'Earned whenever a learner reviews a mistake and successfully fixes it.'}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 tabular-nums">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)]">
              <BookOpen className="h-4 w-4 text-[var(--brand-primary)]" />
              <span>{t.mastery.notesDoneLabel}</span>
            </div>
            <span className="font-display text-xl font-extrabold text-[var(--text-primary)]">
              {progress.completedNotes.length} / {totalChapters}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 tabular-nums">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)]">
              <Layers className="h-4 w-4 text-[var(--brand-primary)]" />
              <span>{t.mastery.flashcardsMasteredLabel}</span>
            </div>
            <span className="font-display text-xl font-extrabold text-[var(--text-primary)]">
              {progress.masteredFlashcards.length} / {totalFlashcards}
            </span>
          </div>
        </div>
      </section>

      {/* Peta Penguasaan Skill (Merah / Kuning / Hijau) */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
              {isBm ? 'Peta Penguasaan Skill (23 Kemahiran KSSR)' : 'Skill Mastery Map (23 KSSR Skills)'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {isBm
                ? '🟢 Kukuh · 🟡 Sedang bina · 🔴 Perlu latih · ⚪ Belum dinilai'
                : '🟢 Strong · 🟡 Building · 🔴 Needs practice · ⚪ Not yet assessed'}
            </p>
          </div>
          {yearChosen ? (
            <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1">
              <button
                type="button"
                onClick={() => setSkillFilter('year')}
                className={`min-h-[44px] rounded-lg px-3.5 text-xs font-extrabold transition-colors tabular-nums ${
                  skillFilter === 'year'
                    ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.controls.yearPrefix} {selectedYear}
              </button>
              <button
                type="button"
                onClick={() => setSkillFilter('all')}
                className={`min-h-[44px] rounded-lg px-3.5 text-xs font-extrabold transition-colors tabular-nums ${
                  skillFilter === 'all'
                    ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isBm ? `Semua ${SKILL_GRAPH.length} Skill` : `All ${SKILL_GRAPH.length} Skills`}
              </button>
            </div>
          ) : (
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {isBm
                  ? `Menunjukkan semua ${SKILL_GRAPH.length} kemahiran. Tapis ikut tahun:`
                  : `Showing all ${SKILL_GRAPH.length} skills. Filter by year:`}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {YEARS.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => handleSelectYear(yr)}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 text-xs font-extrabold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] transition-colors tabular-nums"
                  >
                    {t.controls.yearPrefix} {yr}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {displayedSkills.map((skill) => {
            const rec = progress.skillMastery[skill.id];
            const status: MasteryStatus = rec?.status ?? 'unassessed';
            const meta = statusMeta[status];
            const domErr = rec ? getDominantErrorType(rec) : null;
            const reviewDue = Boolean(
              rec?.nextReviewAt &&
                rec.attempts > 0 &&
                new Date(rec.nextReviewAt).getTime() <= Date.now()
            );

            return (
              <article
                key={skill.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${meta.cls}`}
                    >
                      <span>{meta.dot}</span>
                      <span>{meta.label}</span>
                    </span>
                    <div className="flex items-center gap-1 text-[10px] font-bold">
                      <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[var(--text-secondary)]">
                        {tierLabels[skill.masteryTier]}
                      </span>
                      {reviewDue && (
                        <span className="rounded bg-[var(--accent-amber-soft)] px-1.5 py-0.5 text-[var(--accent-amber)]">
                          {isBm ? 'Ulang kaji' : 'Review due'}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="font-display text-sm font-extrabold text-[var(--text-primary)]">
                    {pickText(skill.title, lang)}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
                    <span>
                      {rec && rec.attempts > 0
                        ? getHonestMasteryLabel(rec, lang)
                        : isBm
                          ? 'Belum ada percubaan'
                          : 'No attempts yet'}
                    </span>
                  </div>

                  {domErr && (
                    <div className="rounded-lg bg-[var(--danger-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--danger)]">
                      {isBm ? 'Pola silap:' : 'Error pattern:'}{' '}
                      {pickText(ERROR_TYPE_LABELS[domErr], lang)}
                    </div>
                  )}
                </div>

                <a
                  href={`#/quest/play/${skill.primaryGameId}`}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-extrabold text-[var(--brand-strong)] hover:bg-[var(--brand-primary)] hover:text-[var(--bg-surface)] transition-colors"
                >
                  <Gamepad2 className="h-3.5 w-3.5" />
                  <span>{isBm ? 'Latih Sekarang' : 'Practise Now'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </article>
            );
          })}
        </div>
      </section>

      {/* Weekly Parent / Teacher Report (Blueprint §4E) */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--brand-strong)]">
              <CalendarDays className="h-4 w-4" />
              <span>{isBm ? 'Laporan Mingguan Ibu Bapa / Guru' : 'Weekly Parent / Teacher Report'}</span>
            </div>
            <h2 className="mt-1 font-display text-xl font-extrabold text-[var(--text-primary)]">
              {progress.profileName?.trim()
                ? `${progress.profileName} · ${
                    yearChosen
                      ? `${t.controls.yearPrefix} ${selectedYear}`
                      : isBm
                        ? 'Tahun belum dipilih'
                        : 'Year not selected yet'
                  }`
                : isBm
                  ? `Ringkasan Anak · ${yearChosen ? `Tahun ${selectedYear}` : 'Tahun belum dipilih'}`
                  : `Child Summary · ${yearChosen ? `Year ${selectedYear}` : 'Year not selected yet'}`}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2 text-xs font-extrabold text-[var(--brand-strong)] hover:bg-[var(--brand-primary)] hover:text-[var(--bg-surface)] transition-colors"
            >
              <ClipboardCopy className="h-4 w-4" />
              <span>
                {copiedNotice === 'ok'
                  ? isBm
                    ? 'Disalin!'
                    : 'Copied!'
                  : copiedNotice === 'err'
                    ? isBm
                      ? 'Gagal salin'
                      : 'Copy failed'
                    : isBm
                      ? 'Salin Ringkasan'
                      : 'Copy Summary'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-extrabold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
            >
              <Printer className="h-4 w-4" />
              <span>{isBm ? 'Cetak Laporan' : 'Print Report'}</span>
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 tabular-nums">
            <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {isBm ? 'Hari Aktif (Minggu Ini)' : 'Active Days (This Week)'}
            </div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">
              {weeklyReport.activeDaysCount}/7 {t.mastery.daysUnit}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 tabular-nums">
            <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {isBm ? 'Masa Latihan' : 'Minutes Practised'}
            </div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">
              {weeklyReport.totalMinutes} {t.curriculum.minutesUnit}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-3.5 tabular-nums">
            <div className="text-[11px] font-semibold text-[var(--brand-strong)]">🟢 {isBm ? 'Kukuh' : 'Strong'}</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[var(--brand-strong)]">
              {weeklyReport.greenSkills.length}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-3.5 tabular-nums">
            <div className="text-[11px] font-semibold text-[var(--accent-amber)]">🟡 {isBm ? 'Sedang bina' : 'Building'}</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[var(--accent-amber)]">
              {weeklyReport.yellowSkills.length}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] p-3.5 tabular-nums">
            <div className="text-[11px] font-semibold text-[var(--danger)]">🔴 {isBm ? 'Perlu latih' : 'Needs practice'}</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[var(--danger)]">
              {weeklyReport.redSkills.length}
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]">
              {isBm ? 'Fokus & Tip Bimbingan Minggu Ini' : 'Focus & Coaching Tips This Week'}
            </h3>
            <ul className="space-y-2 text-xs leading-relaxed text-[var(--text-primary)] list-disc pl-4 sm:text-sm">
              {weeklyReport.improvementLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
              {isBm ? '1 Tindakan 5-Minit Ibu Bapa' : '1 Five-Minute Parent Action'}
            </h3>
            <div className="font-display text-base font-extrabold text-[var(--text-primary)]">
              {weeklyReport.nextActionTitle}
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {weeklyReport.nextActionText}
            </p>
          </div>
        </div>
      </section>

      {/* PBD TP1–TP6 Band Card (fixes Belum dinilai!) */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-bold text-[var(--brand-strong)]">
              {t.mastery.pbdBandLabel}
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">
              {pbdSummary.assessed
                ? `${currentTpInfo.code}: ${currentTpInfo.title}`
                : isBm
                  ? 'Belum dinilai'
                  : 'Not yet assessed'}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {!pbdSummary.assessed
                ? t.mastery.noQuizYetHint
                : `${t.mastery.basedOnQuizzes}: ${pbdSummary.averagePercent}% (${pbdSummary.attemptedChapters} ${t.mastery.chaptersUnit}). ${currentTpInfo.summary}`}
            </p>
          </div>
        </div>

        <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          {isBm
            ? 'TP (Tahap Penguasaan) ialah tangga Pentaksiran Bilik Darjah KSSR dari TP1 (asas bimbingan) hingga TP6 (mahir & mampu menerangkan penyelesaian).'
            : 'TP (Performance Level) is the KSSR classroom mastery ladder from TP1 (guided basics) to TP6 (confident & able to explain solutions).'}
        </p>

        {/* TP1..TP6 Ladder */}
        <div className="grid gap-2 sm:grid-cols-6">
          {TP_LEVELS.map((lvl) => {
            const info = t.pbd[lvl];
            const active = pbdSummary.assessed && pbdSummary.tp === lvl;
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
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)]"
            >
              {t.quest.openQuestBtn}
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="#/quest/arcade"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              {t.arcade.openArcadeBtn}
            </a>
          </div>
        </div>
      </section>

      {/* Per-Year & Per-Strand Mastery Bars */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {t.mastery.yearBreakdownTitle}
          </h2>
          <div className="space-y-3.5">
            {YEARS.map((yr) => {
              const chs = CHAPTER_SUMMARIES_BY_YEAR[yr] ?? [];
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
                      {pbd.assessed ? `${pbd.averagePercent}% (TP${pbd.tp})` : '—'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--brand-primary)] transition-[width]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {t.mastery.strandBreakdownTitle}
          </h2>
          <div className="space-y-3.5">
            {KSSR_STRANDS.map((st) => {
              const chs = CHAPTER_SUMMARIES.filter((c) => c.strandId === st.id);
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
                      {done}/{chs.length} · {pbd.assessed ? `${pbd.averagePercent}%` : '—'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--brand-primary)] transition-[width]"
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
                  : 'border-dashed border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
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
          <p className="text-sm text-[var(--text-secondary)]">
            {isBm
              ? 'Belum dicuba: tiada rekod peperiksaan UASA lagi'
              : 'Not attempted yet: no UASA exam records yet'}
          </p>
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

      {/* Local Profile & JSON Backup / Restore */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 print:hidden">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--text-primary)]">
            <UserCircle2 className="h-5 w-5 text-[var(--brand-primary)]" />
            <span>
              {isBm
                ? 'Profil Setempat & Sandaran Data (JSON)'
                : 'Local Profile & Data Backup (JSON)'}
            </span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {isBm
              ? 'Semua kemajuan disimpan setempat dalam pelayar ini. Muat turun sandaran untuk simpanan atau pindah peranti.'
              : 'All progress lives locally in this browser. Download a backup file to save or transfer across devices.'}
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-2.5">
            <label
              htmlFor="local-profile-name"
              className="block text-xs font-bold text-[var(--text-primary)]"
            >
              {isBm ? 'Nama Panggilan Murid (Pilihan)' : 'Learner Nickname (Optional)'}
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="local-profile-name"
                type="text"
                maxLength={40}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder={isBm ? 'Contoh: Aisyah' : 'e.g. Aisyah'}
                className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                {nameSaved ? (isBm ? 'Disimpan!' : 'Saved!') : isBm ? 'Simpan Nama' : 'Save Name'}
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[var(--text-primary)]">
              {isBm ? 'Sandaran & Pemulihan Kemajuan' : 'Backup & Restore Progress'}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2 text-xs font-extrabold text-[var(--brand-strong)] hover:bg-[var(--brand-primary)] hover:text-[var(--bg-surface)] transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>{isBm ? 'Muat Turun Sandaran (.json)' : 'Download Backup (.json)'}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-extrabold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
              >
                <Upload className="h-4 w-4" />
                <span>{isBm ? 'Pulihkan Sandaran (.json)' : 'Restore Backup (.json)'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
            {backupNotice && (
              <p
                role="status"
                className={`text-xs font-bold ${
                  backupNotice.kind === 'ok' ? 'text-[var(--brand-strong)]' : 'text-[var(--danger)]'
                }`}
              >
                {backupNotice.msg}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
