import { CHAPTER_SUMMARIES_BY_YEAR } from '../../data/curriculumMeta';
import type { BilingualText, StudentProgress, UasaResultRecord, YearLevel } from '../../types/math';

export const CHAPTER_QUIZ_PASS_RATIO = 0.6;
export const UASA_PASS_GRADES: ReadonlyArray<UasaResultRecord['grade']> = ['A', 'B', 'C'];

export interface ChapterExamCheck {
  id: string;
  dskpCode: string;
  title: BilingualText;
  attempted: boolean;
  bestPercent: number;
  passed: boolean;
}

export interface RewardGateStatus {
  year: YearLevel;
  unlocked: boolean;
  examsAllPassed: boolean;
  bypassedByUnlockAll: boolean;
  unlockedByTuitionPass: boolean;
  passedChaptersCount: number;
  totalChapters: number;
  uasaPassed: boolean;
  bestUasa: UasaResultRecord | null;
  chapters: ChapterExamCheck[];
  progressPercent: number;
}

export function evaluateRewardGate(progress: StudentProgress, year: YearLevel): RewardGateStatus {
  const yearChapters = CHAPTER_SUMMARIES_BY_YEAR[year] ?? [];
  const chapters: ChapterExamCheck[] = yearChapters.map((ch) => {
    const rec = progress.quizScores?.[ch.id];
    const attempted = Boolean(rec && rec.attempts > 0 && rec.totalQuestions > 0);
    const ratio = rec && rec.totalQuestions > 0 ? rec.bestScore / rec.totalQuestions : 0;
    const bestPercent = Math.round(ratio * 100);
    const passed = Boolean(
      rec && rec.totalQuestions > 0 && ratio >= CHAPTER_QUIZ_PASS_RATIO
    );
    return {
      id: ch.id,
      dskpCode: ch.dskpCode,
      title: ch.title,
      attempted,
      bestPercent,
      passed,
    };
  });

  const passedChaptersCount = chapters.filter((c) => c.passed).length;
  const totalChapters = chapters.length;

  const yearUasa = (progress.uasaResults ?? []).filter((r) => r.year === year);
  const bestUasa =
    yearUasa.length > 0
      ? yearUasa.reduce((best, cur) => (cur.percentage > best.percentage ? cur : best))
      : null;

  const uasaPassed = yearUasa.some(
    (r) => UASA_PASS_GRADES.includes(r.grade) || r.percentage >= 50
  );

  const examsAllPassed =
    totalChapters > 0 && passedChaptersCount >= totalChapters && uasaPassed;
  const bypassedByUnlockAll = Boolean(progress.quest?.unlockAllMode);
  const unlockedByTuitionPass = Boolean(
    progress.tuition?.activePassUntil && progress.tuition.activePassUntil > Date.now()
  );
  const unlocked = examsAllPassed || bypassedByUnlockAll || unlockedByTuitionPass;

  const totalRequirements = totalChapters + 1;
  const completedRequirements = passedChaptersCount + (uasaPassed ? 1 : 0);
  const progressPercent =
    totalRequirements > 0 ? Math.round((completedRequirements / totalRequirements) * 100) : 0;

  return {
    year,
    unlocked,
    examsAllPassed,
    bypassedByUnlockAll,
    unlockedByTuitionPass,
    passedChaptersCount,
    totalChapters,
    uasaPassed,
    bestUasa,
    chapters,
    progressPercent,
  };
}
