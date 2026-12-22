import { getSkillById, SKILL_GRAPH } from '../data/skillGraph';
import type {
  BilingualText,
  ErrorType,
  Lang,
  MasteryStatus,
  MasteryTier,
  SkillAttemptInput,
  SkillId,
  SkillMasteryRecord,
  StudentProgress,
} from '../types/math';
import { getLocalDateKey } from './storage';

export type { SkillAttemptInput };

export const ERROR_TYPE_LABELS: Record<ErrorType, BilingualText> = {
  place_value: { bm: 'Nilai Tempat', en: 'Place Value' },
  forgot_regroup: { bm: 'Lupa Kumpul Semula', en: 'Forgot Regroup' },
  borrow_not_reduce: { bm: 'Pinjam Tanpa Tolak', en: 'Borrow Without Reducing' },
  operation_choice: { bm: 'Pilihan Operasi', en: 'Operation Choice' },
  unit_error: { bm: 'Ralat Unit', en: 'Unit Error' },
  fraction_denominator: { bm: 'Penyebut Pecahan', en: 'Fraction Denominator' },
  reading_scale: { bm: 'Bacaan Skala / Jam', en: 'Reading Scale / Clock' },
  guessing: { bm: 'Teka Terlalu Cepat', en: 'Quick Guessing' },
  off_by_one: { bm: 'Tersasar Satu', en: 'Off by One' },
  careless_calc: { bm: 'Kecuaian Kiraan', en: 'Careless Calculation' },
};

const REVIEW_INTERVAL_DAYS: Record<0 | 1 | 2 | 3, number> = {
  0: 1,
  1: 1,
  2: 3,
  3: 7,
};

export function createEmptySkillRecord(skillId: SkillId): SkillMasteryRecord {
  return {
    skillId,
    attempts: 0,
    correct: 0,
    freshQuestionIds: [],
    sessionDates: [],
    noFullHintCorrect: 0,
    wordProblemCorrect: 0,
    bossPassed: false,
    errorCounts: {},
    recentAccuracyHistory: [],
    status: 'unassessed',
    reviewStage: 0,
    nextReviewAt: null,
    lastPracticedAt: null,
  };
}

export function getAccuracyPercent(rec: SkillMasteryRecord): number {
  if (!rec.attempts || rec.attempts <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((rec.correct / rec.attempts) * 100)));
}

export function hasEnoughMasteryEvidence(rec: SkillMasteryRecord): boolean {
  return rec.attempts >= 3;
}

export function getHonestMasteryLabel(rec: SkillMasteryRecord | undefined, lang: Lang): string {
  const isBm = lang === 'bm';
  if (!rec || rec.attempts === 0) {
    return isBm ? 'Belum dinilai' : 'Not yet assessed';
  }
  if (!hasEnoughMasteryEvidence(rec)) {
    if (rec.correct === 0) {
      return isBm
        ? `${rec.correct}/${rec.attempts} tepat — Perlu latih (bukti awal)`
        : `${rec.correct}/${rec.attempts} right — Needs practice (early check)`;
    }
    return isBm
      ? `${rec.correct}/${rec.attempts} tepat — bukti awal (perlu 3+ soalan)`
      : `${rec.correct}/${rec.attempts} right — early check (needs 3+ Qs)`;
  }
  const acc = getAccuracyPercent(rec);
  return isBm
    ? `Ketepatan: ${acc}% (${rec.correct}/${rec.attempts})`
    : `Accuracy: ${acc}% (${rec.correct}/${rec.attempts})`;
}

export function getDominantErrorType(rec: SkillMasteryRecord): ErrorType | null {
  let bestType: ErrorType | null = null;
  let bestCount = 0;
  for (const [key, count] of Object.entries(rec.errorCounts)) {
    if (typeof count === 'number' && count > bestCount) {
      bestCount = count;
      bestType = key as ErrorType;
    }
  }
  return bestType;
}

export function evaluateSkillStatus(
  rec: SkillMasteryRecord,
  tier: MasteryTier,
  now = new Date()
): MasteryStatus {
  if (rec.attempts === 0) return 'unassessed';

  const accuracy = getAccuracyPercent(rec);
  const recentWindow = rec.recentAccuracyHistory.slice(-4);
  const recentAvg =
    recentWindow.length > 0
      ? recentWindow.reduce((sum, val) => sum + val, 0) / recentWindow.length
      : accuracy;

  const isReviewDue =
    rec.nextReviewAt !== null && new Date(rec.nextReviewAt).getTime() <= now.getTime();

  const meetsFresh = rec.freshQuestionIds.length >= 12 || (rec.bossPassed && rec.freshQuestionIds.length >= 10);
  const meetsSessions = rec.sessionDates.length >= 2;
  const meetsNoHint = rec.noFullHintCorrect >= 6;
  const meetsWordProblem = tier === 'M-A' || rec.wordProblemCorrect >= 2;
  const meetsBoss = tier !== 'M-C' || rec.bossPassed;

  if (
    accuracy >= 85 &&
    meetsFresh &&
    meetsSessions &&
    meetsNoHint &&
    meetsWordProblem &&
    meetsBoss
  ) {
    if (rec.reviewStage === 3 && recentAvg < 80) {
      return 'yellow';
    }
    if (isReviewDue && recentAvg < 75) {
      return 'yellow';
    }
    return 'green';
  }

  if (accuracy < 60) return 'red';
  return 'yellow';
}

export interface SkillAttemptResult {
  nextMastery: Record<string, SkillMasteryRecord>;
  updatedRecord: SkillMasteryRecord;
  leveledUpToGreen: boolean;
  leveledUpToYellow: boolean;
}

export function applySkillAttempt(
  currentMastery: Record<string, SkillMasteryRecord>,
  attempt: SkillAttemptInput
): SkillAttemptResult {
  const now = attempt.now ?? new Date();
  const dateKey = attempt.dateKey ?? getLocalDateKey(now);
  const existing = currentMastery[attempt.skillId] ?? createEmptySkillRecord(attempt.skillId);
  const prevStatus = existing.status;

  const attempts = existing.attempts + 1;
  const correct = existing.correct + (attempt.correct ? 1 : 0);

  const freshSet = new Set(existing.freshQuestionIds);
  if (attempt.questionId) {
    freshSet.add(attempt.questionId);
  }
  const freshQuestionIds = Array.from(freshSet).slice(-40);

  const dateSet = new Set(existing.sessionDates);
  dateSet.add(dateKey);
  const sessionDates = Array.from(dateSet).sort().slice(-14);

  const noFullHintCorrect =
    existing.noFullHintCorrect + (attempt.correct && attempt.hintLevel < 2 ? 1 : 0);
  const wordProblemCorrect =
    existing.wordProblemCorrect + (attempt.correct && attempt.isWordProblem ? 1 : 0);
  const bossPassed = existing.bossPassed || Boolean(attempt.correct && attempt.isBoss);

  const errorCounts: Partial<Record<ErrorType, number>> = { ...existing.errorCounts };
  if (!attempt.correct && attempt.errorType) {
    errorCounts[attempt.errorType] = (errorCounts[attempt.errorType] ?? 0) + 1;
  }

  const instantScore = attempt.correct ? 100 : 0;
  const recentAccuracyHistory = [...existing.recentAccuracyHistory, instantScore].slice(-8);

  let nextReviewStage: 0 | 1 | 2 | 3 = existing.reviewStage;
  if (attempt.correct) {
    if (existing.reviewStage === 0) nextReviewStage = 1;
    else if (existing.reviewStage === 1) nextReviewStage = 2;
    else nextReviewStage = 3;
  } else {
    nextReviewStage = 1;
  }

  const nextReviewDate = new Date(now);
  nextReviewDate.setDate(nextReviewDate.getDate() + REVIEW_INTERVAL_DAYS[nextReviewStage]);

  const draft: SkillMasteryRecord = {
    skillId: attempt.skillId,
    attempts,
    correct,
    freshQuestionIds,
    sessionDates,
    noFullHintCorrect,
    wordProblemCorrect,
    bossPassed,
    errorCounts,
    recentAccuracyHistory,
    status: existing.status,
    reviewStage: nextReviewStage,
    nextReviewAt: nextReviewDate.toISOString(),
    lastPracticedAt: now.toISOString(),
  };

  const node = getSkillById(attempt.skillId);
  draft.status = evaluateSkillStatus(draft, node ? node.masteryTier : 'M-B', now);

  const leveledUpToGreen = prevStatus !== 'green' && draft.status === 'green';
  const leveledUpToYellow = prevStatus === 'red' && draft.status === 'yellow';

  return {
    nextMastery: {
      ...currentMastery,
      [attempt.skillId]: draft,
    },
    updatedRecord: draft,
    leveledUpToGreen,
    leveledUpToYellow,
  };
}

export function getDueReviewSkills(
  skillMastery: Record<string, SkillMasteryRecord>,
  now = new Date()
): SkillMasteryRecord[] {
  const nowMs = now.getTime();
  return Object.values(skillMastery)
    .filter((rec) => {
      if (rec.attempts === 0 || !rec.nextReviewAt) return false;
      const dueMs = new Date(rec.nextReviewAt).getTime();
      return Number.isFinite(dueMs) && dueMs <= nowMs;
    })
    .sort((a, b) => {
      const aTime = a.nextReviewAt ? new Date(a.nextReviewAt).getTime() : 0;
      const bTime = b.nextReviewAt ? new Date(b.nextReviewAt).getTime() : 0;
      return aTime - bTime;
    });
}

export function getWeeklyActiveDaysCount(activeDates: string[], now = new Date()): number {
  const validKeys = new Set<string>();
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    validKeys.add(getLocalDateKey(d));
  }
  const seen = new Set<string>();
  for (const key of activeDates) {
    if (validKeys.has(key)) seen.add(key);
  }
  return seen.size;
}

export interface NextRecommendedAction {
  kind: 'diagnostic' | 'review' | 'rescue' | 'daily-mission' | 'practice' | 'boss';
  title: BilingualText;
  reason: BilingualText;
  ctaLabel: BilingualText;
  href: string;
  skillId?: SkillId;
}

export function getNextRecommendedAction(
  progress: StudentProgress,
  now = new Date()
): NextRecommendedAction {
  if (!progress.diagnosticResult || progress.diagnosticResult.outcomes.length === 0) {
    return {
      kind: 'diagnostic',
      title: { bm: 'Mula Ujian Diagnostik 5 Minit', en: 'Start 5-Min Diagnostic' },
      reason: {
        bm: 'Kenal pasti kekuatan dan topik permulaan paling sesuai tanpa tekanan.',
        en: 'Discover strengths and the best starting point with zero pressure.',
      },
      ctaLabel: { bm: 'Mula Diagnostik', en: 'Start Diagnostic' },
      href: '/diagnostik',
    };
  }

  const dueReviews = getDueReviewSkills(progress.skillMastery, now);
  if (dueReviews.length > 0) {
    const rec = dueReviews[0];
    const node = getSkillById(rec.skillId);
    return {
      kind: 'review',
      title: {
        bm: `Ulang Kaji Pantas: ${node.title.bm}`,
        en: `Quick Review: ${node.title.en}`,
      },
      reason: {
        bm: 'Masanya untuk mengukuhkan ingatan supaya kekal dikuasai jangka panjang.',
        en: 'Time for a quick refresher to lock this skill into long-term memory.',
      },
      ctaLabel: { bm: 'Ulang Kaji', en: 'Review Now' },
      href: `/permainan/${node.primaryGameId}`,
      skillId: node.id,
    };
  }

  const redSkills = Object.values(progress.skillMastery)
    .filter((rec) => rec.status === 'red')
    .sort((a, b) => getAccuracyPercent(a) - getAccuracyPercent(b));
  if (redSkills.length > 0) {
    const rec = redSkills[0];
    const node = getSkillById(rec.skillId);
    return {
      kind: 'rescue',
      title: {
        bm: `Perlu latih: ${node.title.bm}`,
        en: `Needs practice: ${node.title.en}`,
      },
      reason: {
        bm: 'Langkah kecil dengan visual membantu mengukuhkan topik ini sedikit demi sedikit.',
        en: 'Bite-sized visual steps help build confidence on this topic step by step.',
      },
      ctaLabel: { bm: 'Mula Latihan', en: 'Start Practice' },
      href: `/permainan/${node.primaryGameId}`,
      skillId: node.id,
    };
  }

  const todayKey = getLocalDateKey(now);
  const missionDoneToday =
    progress.dailyMission?.dateKey === todayKey && Boolean(progress.dailyMission.completedAt);
  if (!missionDoneToday) {
    return {
      kind: 'daily-mission',
      title: { bm: 'Selesaikan Misi Harian (15 Minit)', en: 'Complete Daily Mission (15 Min)' },
      reason: {
        bm: 'Gabungan ulang kaji, permainan kemahiran dan 1 soalan berayat hari ini.',
        en: 'A balanced mix of review, one skill game, and one word problem today.',
      },
      ctaLabel: { bm: 'Buka Misi Harian', en: 'Open Daily Mission' },
      href: '/misi-harian',
    };
  }

  const yearSkills = SKILL_GRAPH.filter((node) => node.years.includes(progress.selectedYear));
  const nextYellowOrNew = yearSkills.find((node) => {
    const status = progress.skillMastery[node.id]?.status ?? 'unassessed';
    return status !== 'green';
  });

  if (nextYellowOrNew) {
    if (nextYellowOrNew.masteryTier === 'M-C') {
      return {
        kind: 'boss',
        title: {
          bm: `Cabaran Boss: ${nextYellowOrNew.title.bm}`,
          en: `Boss Challenge: ${nextYellowOrNew.title.en}`,
        },
        reason: {
          bm: 'Kemahiran ini bersedia untuk ujian aplikasi & KBAT.',
          en: 'This skill is ready for an application & HOTS boss challenge.',
        },
        ctaLabel: { bm: 'Cuba Cabaran', en: 'Try Challenge' },
        href: `/permainan/${nextYellowOrNew.primaryGameId}`,
        skillId: nextYellowOrNew.id,
      };
    }

    return {
      kind: 'practice',
      title: {
        bm: `Latih Kemahiran: ${nextYellowOrNew.title.bm}`,
        en: `Practise Skill: ${nextYellowOrNew.title.en}`,
      },
      reason: {
        bm: `Teruskan laluan Tahun ${progress.selectedYear} untuk mengumpul bintang penguasaan.`,
        en: `Continue your Year ${progress.selectedYear} path to build lasting mastery.`,
      },
      ctaLabel: { bm: 'Main Sekarang', en: 'Play Now' },
      href: `/permainan/${nextYellowOrNew.primaryGameId}`,
      skillId: nextYellowOrNew.id,
    };
  }

  return {
    kind: 'boss',
    title: { bm: 'Simulasi UASA & Boss Tahun', en: 'UASA Mock & Year Boss' },
    reason: {
      bm: 'Semua kemahiran teras tahun ini hijau — uji keyakinan anda!',
      en: 'All core skills this year are green — test your confidence!',
    },
    ctaLabel: { bm: 'Buka UASA', en: 'Open UASA' },
    href: '/uasa',
  };
}

export interface WeeklyParentReport {
  activeDaysCount: number;
  totalMinutes: number;
  greenSkills: SkillMasteryRecord[];
  yellowSkills: SkillMasteryRecord[];
  redSkills: SkillMasteryRecord[];
  improvementLines: string[];
  nextActionTitle: string;
  nextActionText: string;
  plainTextReport: string;
}

export function buildWeeklyParentReport(
  progress: StudentProgress,
  lang: Lang,
  now = new Date()
): WeeklyParentReport {
  const activeDaysCount = getWeeklyActiveDaysCount(progress.activeDates, now);
  const totalMinutes = Math.max(0, Math.round(progress.totalPracticeMinutes));
  const records = Object.values(progress.skillMastery);
  const greenSkills = records.filter((r) => r.status === 'green');
  const yellowSkills = records.filter((r) => r.status === 'yellow');
  const redSkills = records.filter((r) => r.status === 'red');

  const improvementLines: string[] = [];
  for (const rec of [...redSkills, ...yellowSkills].slice(0, 3)) {
    const node = getSkillById(rec.skillId);
    const domErr = getDominantErrorType(rec);
    const errLabel = domErr ? ERROR_TYPE_LABELS[domErr][lang] : null;
    const tip =
      (domErr ? node.parentCoachingTip[domErr]?.[lang] : undefined) ??
      node.parentCoachingTip.default?.[lang] ??
      '';
    const acc = getAccuracyPercent(rec);
    const line =
      lang === 'bm'
        ? `${node.title.bm} (${acc}%)${errLabel ? ` — Fokus: ${errLabel}` : ''}. ${tip}`
        : `${node.title.en} (${acc}%)${errLabel ? ` — Focus: ${errLabel}` : ''}. ${tip}`;
    improvementLines.push(line.trim());
  }

  if (improvementLines.length === 0) {
    improvementLines.push(
      lang === 'bm'
        ? 'Belum ada ralat berulang direkodkan. Teruskan latihan 10–15 minit sehari!'
        : 'No recurring mistakes recorded yet. Keep up 10–15 minutes of gentle practice daily!'
    );
  }

  const nextAction = getNextRecommendedAction(progress, now);
  const nextActionTitle = nextAction.title[lang];
  const nextActionText = nextAction.reason[lang];
  const name = progress.profileName?.trim() || (lang === 'bm' ? 'Anak Anda' : 'Your Child');
  const hasChosenYear = Boolean(progress.yearChosen || progress.onboardingCompleted);
  const yearLabelBm = hasChosenYear ? `Tahun ${progress.selectedYear}` : 'Tahun belum dipilih';
  const yearLabelEn = hasChosenYear ? `Year ${progress.selectedYear}` : 'Year not selected yet';

  const plainTextReport =
    lang === 'bm'
      ? [
          `Laporan Mingguan KiraCerdas — ${name} (${yearLabelBm})`,
          `Hari aktif minggu ini: ${activeDaysCount}/7 | Jumlah masa: ${totalMinutes} minit`,
          `Penguasaan kemahiran: ${greenSkills.length} Hijau · ${yellowSkills.length} Kuning · ${redSkills.length} Merah`,
          `Cadangan latihan:`,
          ...improvementLines.map((l) => `- ${l}`),
          `Langkah seterusnya: ${nextActionTitle} — ${nextActionText}`,
        ].join('\n')
      : [
          `KiraCerdas Weekly Report — ${name} (${yearLabelEn})`,
          `Active days this week: ${activeDaysCount}/7 | Total practice: ${totalMinutes} min`,
          `Skill mastery: ${greenSkills.length} Green · ${yellowSkills.length} Yellow · ${redSkills.length} Red`,
          `Coaching notes:`,
          ...improvementLines.map((l) => `- ${l}`),
          `Next step: ${nextActionTitle} — ${nextActionText}`,
        ].join('\n');

  return {
    activeDaysCount,
    totalMinutes,
    greenSkills,
    yellowSkills,
    redSkills,
    improvementLines,
    nextActionTitle,
    nextActionText,
    plainTextReport,
  };
}
