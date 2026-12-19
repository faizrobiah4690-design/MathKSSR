import type {
  ArcadeGameRecord,
  AvatarId,
  Lang,
  QuestProgress,
  QuizScoreRecord,
  StudentProgress,
  Theme,
  TpLevel,
  UasaResultRecord,
  WorldId,
  YearLevel,
} from '../types/math';

export const STORAGE_KEY = 'kiracerdas_state_v1';
export const THEME_KEY = 'kiracerdas_theme';

export const DEFAULT_QUEST_PROGRESS: QuestProgress = {
  stageStars: {},
  stageBestAccuracy: {},
  soundEnabled: true,
  unlockAllMode: false,
  recommendedWorld: null,
  placementCompleted: false,
  avatarId: 'kira-bot',
  arcadeRecords: {},
};

export const DEFAULT_PROGRESS: StudentProgress = {
  lang: 'bm',
  theme: 'light',
  selectedYear: 4,
  completedNotes: [],
  masteredFlashcards: [],
  quizScores: {},
  xp: 0,
  streakDays: 0,
  lastActiveDate: null,
  uasaResults: [],
  quest: { ...DEFAULT_QUEST_PROGRESS, stageStars: {}, stageBestAccuracy: {}, arcadeRecords: {} },
};

function isValidLang(value: unknown): value is Lang {
  return value === 'bm' || value === 'en';
}

function isValidTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

function isValidYear(value: unknown): value is YearLevel {
  return typeof value === 'number' && [1, 2, 3, 4, 5, 6].includes(value);
}

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isSafeKey(key: string): boolean {
  return !UNSAFE_KEYS.has(key);
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

const VALID_AVATAR_IDS = new Set<string>([
  'kira-bot',
  'kancil',
  'harimau',
  'enggang',
  'penyu',
  'angkasawan',
]);

function isValidAvatarId(value: unknown): value is AvatarId {
  return typeof value === 'string' && VALID_AVATAR_IDS.has(value);
}

function isValidWorldId(value: unknown): value is WorldId {
  return typeof value === 'number' && [0, 1, 2, 3, 4, 5, 6].includes(value);
}

function sanitizeQuestProgress(raw: unknown): QuestProgress {
  if (!isPlainObject(raw)) {
    return {
      ...DEFAULT_QUEST_PROGRESS,
      stageStars: {},
      stageBestAccuracy: {},
      arcadeRecords: {},
    };
  }
  const obj = raw as Partial<QuestProgress>;
  const stageStars: Record<string, 1 | 2 | 3> = {};
  if (isPlainObject(obj.stageStars)) {
    for (const [key, val] of Object.entries(obj.stageStars)) {
      if (isSafeKey(key) && (val === 1 || val === 2 || val === 3)) {
        stageStars[key] = val;
      }
    }
  }
  const stageBestAccuracy: Record<string, number> = {};
  if (isPlainObject(obj.stageBestAccuracy)) {
    for (const [key, val] of Object.entries(obj.stageBestAccuracy)) {
      if (isSafeKey(key) && typeof val === 'number' && Number.isFinite(val)) {
        stageBestAccuracy[key] = Math.max(0, Math.min(100, Math.round(val)));
      }
    }
  }
  const arcadeRecords: Record<string, ArcadeGameRecord> = {};
  if (isPlainObject(obj.arcadeRecords)) {
    for (const [key, entry] of Object.entries(obj.arcadeRecords)) {
      if (!isSafeKey(key) || !isPlainObject(entry)) continue;
      const bestScore =
        typeof entry.bestScore === 'number' && Number.isFinite(entry.bestScore)
          ? Math.max(0, entry.bestScore)
          : 0;
      const bestStars: 1 | 2 | 3 =
        entry.bestStars === 3 ? 3 : entry.bestStars === 2 ? 2 : 1;
      const plays =
        typeof entry.plays === 'number' && Number.isFinite(entry.plays)
          ? Math.max(0, Math.floor(entry.plays))
          : 0;
      const lastPlayedAt =
        typeof entry.lastPlayedAt === 'string' ? entry.lastPlayedAt : '';
      arcadeRecords[key] = {
        bestScore,
        bestStars,
        plays,
        lastPlayedAt,
      };
    }
  }
  return {
    stageStars,
    stageBestAccuracy,
    soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : true,
    unlockAllMode: typeof obj.unlockAllMode === 'boolean' ? obj.unlockAllMode : false,
    recommendedWorld: isValidWorldId(obj.recommendedWorld) ? obj.recommendedWorld : null,
    placementCompleted: typeof obj.placementCompleted === 'boolean' ? obj.placementCompleted : false,
    avatarId: isValidAvatarId(obj.avatarId) ? obj.avatarId : 'kira-bot',
    arcadeRecords,
  };
}

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function computeNextStreak(
  currentStreak: number,
  lastActiveDate: string | null,
  today = new Date()
): { streakDays: number; lastActiveDate: string } {
  const todayKey = getLocalDateKey(today);
  if (lastActiveDate === todayKey) {
    return {
      streakDays: Math.max(1, currentStreak),
      lastActiveDate: todayKey,
    };
  }

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = getLocalDateKey(yesterday);

  if (lastActiveDate === yesterdayKey) {
    return {
      streakDays: Math.max(1, currentStreak) + 1,
      lastActiveDate: todayKey,
    };
  }

  return {
    streakDays: 1,
    lastActiveDate: todayKey,
  };
}

export function computePbdBand(
  quizScores: Record<string, QuizScoreRecord>,
  chapterIdsFilter?: string[]
): {
  tp: TpLevel;
  averagePercent: number;
  attemptedChapters: number;
} {
  const entries = Object.values(quizScores).filter((rec) =>
    chapterIdsFilter ? chapterIdsFilter.includes(rec.chapterId) : true
  );

  if (entries.length === 0) {
    return {
      tp: 1,
      averagePercent: 0,
      attemptedChapters: 0,
    };
  }

  const totalPct = entries.reduce((sum, rec) => {
    const safeTotal = rec.totalQuestions > 0 ? rec.totalQuestions : 1;
    return sum + Math.min(100, Math.round((rec.bestScore / safeTotal) * 100));
  }, 0);

  const averagePercent = Math.round(totalPct / entries.length);
  const maxTpReached = entries.reduce<TpLevel>(
    (acc, rec) => (rec.highestTp > acc ? rec.highestTp : acc),
    1
  );

  let tp: TpLevel = 1;
  if (averagePercent >= 90 && maxTpReached >= 5) {
    tp = 6;
  } else if (averagePercent >= 80) {
    tp = 5;
  } else if (averagePercent >= 65) {
    tp = 4;
  } else if (averagePercent >= 50) {
    tp = 3;
  } else if (averagePercent >= 30) {
    tp = 2;
  } else {
    tp = 1;
  }

  return {
    tp,
    averagePercent,
    attemptedChapters: entries.length,
  };
}

export function computeUasaGrade(percentage: number): UasaResultRecord['grade'] {
  if (percentage >= 82) return 'A';
  if (percentage >= 66) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 35) return 'D';
  return 'E';
}

export function applyThemeToDocument(theme: Theme): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);
  }
}

export function readProgress(): StudentProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_PROGRESS };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const themeOverride = window.localStorage.getItem(THEME_KEY);
    if (!raw) {
      const initialTheme: Theme = isValidTheme(themeOverride) ? themeOverride : DEFAULT_PROGRESS.theme;
      return { ...DEFAULT_PROGRESS, theme: initialTheme };
    }

    const parsed = JSON.parse(raw) as Partial<StudentProgress>;
    const resolvedTheme: Theme = isValidTheme(parsed.theme)
      ? parsed.theme
      : isValidTheme(themeOverride)
        ? themeOverride
        : DEFAULT_PROGRESS.theme;

    return {
      lang: isValidLang(parsed.lang) ? parsed.lang : DEFAULT_PROGRESS.lang,
      theme: resolvedTheme,
      selectedYear: isValidYear(parsed.selectedYear)
        ? parsed.selectedYear
        : DEFAULT_PROGRESS.selectedYear,
      completedNotes: Array.isArray(parsed.completedNotes)
        ? parsed.completedNotes.filter((id): id is string => typeof id === 'string')
        : [],
      masteredFlashcards: Array.isArray(parsed.masteredFlashcards)
        ? parsed.masteredFlashcards.filter((id): id is string => typeof id === 'string')
        : [],
      quizScores: (() => {
        const clean: Record<string, QuizScoreRecord> = {};
        if (!isPlainObject(parsed.quizScores)) return clean;
        for (const [key, entry] of Object.entries(parsed.quizScores)) {
          if (!isSafeKey(key) || !isPlainObject(entry)) continue;
          const totalQuestions =
            typeof entry.totalQuestions === 'number' && Number.isFinite(entry.totalQuestions)
              ? Math.max(1, Math.round(entry.totalQuestions))
              : 1;
          const bestScore =
            typeof entry.bestScore === 'number' && Number.isFinite(entry.bestScore)
              ? Math.max(0, Math.min(totalQuestions, Math.round(entry.bestScore)))
              : 0;
          const lastScore =
            typeof entry.lastScore === 'number' && Number.isFinite(entry.lastScore)
              ? Math.max(0, Math.min(totalQuestions, Math.round(entry.lastScore)))
              : 0;
          const highestTp =
            typeof entry.highestTp === 'number' && [1, 2, 3, 4, 5, 6].includes(entry.highestTp)
              ? (entry.highestTp as TpLevel)
              : 1;
          const attempts =
            typeof entry.attempts === 'number' && Number.isFinite(entry.attempts)
              ? Math.max(0, Math.round(entry.attempts))
              : 1;
          clean[key] = {
            chapterId: typeof entry.chapterId === 'string' ? entry.chapterId : key,
            bestScore,
            totalQuestions,
            lastScore,
            highestTp,
            attempts,
            updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : '',
          };
        }
        return clean;
      })(),
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? Math.max(0, parsed.xp) : 0,
      streakDays:
        typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays)
          ? Math.max(0, parsed.streakDays)
          : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
      uasaResults: Array.isArray(parsed.uasaResults)
        ? parsed.uasaResults.filter((item): item is UasaResultRecord => {
            if (!isPlainObject(item)) return false;
            return (
              typeof item.paperId === 'string' &&
              isValidYear(item.year) &&
              typeof item.score === 'number' &&
              Number.isFinite(item.score) &&
              typeof item.totalMarks === 'number' &&
              Number.isFinite(item.totalMarks) &&
              item.totalMarks >= 1 &&
              typeof item.percentage === 'number' &&
              Number.isFinite(item.percentage) &&
              typeof item.grade === 'string' &&
              ['A', 'B', 'C', 'D', 'E'].includes(item.grade) &&
              typeof item.completedAt === 'string'
            );
          })
        : [],
      quest: sanitizeQuestProgress(parsed.quest),
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function writeProgress(progress: StudentProgress): void {
  applyThemeToDocument(progress.theme);
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    window.localStorage.setItem(THEME_KEY, progress.theme);
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearStoredProgress(keepPreferences = true): StudentProgress {
  const current = readProgress();
  const next: StudentProgress = keepPreferences
    ? {
        ...DEFAULT_PROGRESS,
        lang: current.lang,
        theme: current.theme,
        selectedYear: current.selectedYear,
      }
    : { ...DEFAULT_PROGRESS };

  writeProgress(next);
  return next;
}
