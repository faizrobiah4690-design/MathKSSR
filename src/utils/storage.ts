import type {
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
  quest: { ...DEFAULT_QUEST_PROGRESS },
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

function isValidWorldId(value: unknown): value is WorldId {
  return typeof value === 'number' && [0, 1, 2, 3, 4, 5, 6].includes(value);
}

function sanitizeQuestProgress(raw: unknown): QuestProgress {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_QUEST_PROGRESS };
  }
  const obj = raw as Partial<QuestProgress>;
  const stageStars: Record<string, 1 | 2 | 3> = {};
  if (obj.stageStars && typeof obj.stageStars === 'object') {
    for (const [key, val] of Object.entries(obj.stageStars)) {
      if (val === 1 || val === 2 || val === 3) {
        stageStars[key] = val;
      }
    }
  }
  const stageBestAccuracy: Record<string, number> = {};
  if (obj.stageBestAccuracy && typeof obj.stageBestAccuracy === 'object') {
    for (const [key, val] of Object.entries(obj.stageBestAccuracy)) {
      if (typeof val === 'number' && Number.isFinite(val)) {
        stageBestAccuracy[key] = Math.max(0, Math.min(100, Math.round(val)));
      }
    }
  }
  return {
    stageStars,
    stageBestAccuracy,
    soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : true,
    unlockAllMode: typeof obj.unlockAllMode === 'boolean' ? obj.unlockAllMode : false,
    recommendedWorld: isValidWorldId(obj.recommendedWorld) ? obj.recommendedWorld : null,
    placementCompleted: typeof obj.placementCompleted === 'boolean' ? obj.placementCompleted : false,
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
      quizScores:
        parsed.quizScores && typeof parsed.quizScores === 'object'
          ? (parsed.quizScores as Record<string, QuizScoreRecord>)
          : {},
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? Math.max(0, parsed.xp) : 0,
      streakDays:
        typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays)
          ? Math.max(0, parsed.streakDays)
          : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
      uasaResults: Array.isArray(parsed.uasaResults) ? parsed.uasaResults : [],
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
