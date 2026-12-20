import type {
  ActiveGameSession,
  ArcadeGameRecord,
  AvatarId,
  DailyMissionProgress,
  DiagnosticResult,
  DiagnosticSkillOutcome,
  ErrorType,
  GameLevelId,
  Lang,
  LearningEvent,
  LearningEventType,
  MasteryStatus,
  QuestProgress,
  QuizScoreRecord,
  SkillId,
  SkillMasteryRecord,
  StudentProgress,
  Theme,
  TpLevel,
  UasaMode,
  UasaResultRecord,
  WorldId,
  YearLevel,
} from '../types/math';

export const STORAGE_KEY = 'kiracerdas_state_v1';
export const THEME_KEY = 'kiracerdas_theme';
export const BACKUP_SCHEMA = 'kiracerdas-backup-v1';
const MAX_IMPORT_BYTES = 512_000;
const MAX_LEARNING_EVENTS = 300;
const MAX_ACTIVE_DATES = 90;
const MAX_ACTIVE_SESSIONS = 20;
const MAX_FRESH_QUESTION_IDS = 40;
const MAX_SESSION_DATES = 14;
const MAX_RECENT_ACCURACY = 8;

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
  onboardingCompleted: false,
  profileName: '',
  activeDates: [],
  strategyStars: 0,
  correctionStars: 0,
  skillMastery: {},
  learningEvents: [],
  activeSessions: {},
  diagnosticResult: null,
  dailyMission: null,
  totalPracticeMinutes: 0,
};

function cloneDefaultProgress(): StudentProgress {
  return {
    ...DEFAULT_PROGRESS,
    completedNotes: [],
    masteredFlashcards: [],
    quizScores: {},
    uasaResults: [],
    quest: { ...DEFAULT_QUEST_PROGRESS, stageStars: {}, stageBestAccuracy: {}, arcadeRecords: {} },
    activeDates: [],
    skillMastery: {},
    learningEvents: [],
    activeSessions: {},
    diagnosticResult: null,
    dailyMission: null,
  };
}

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

const VALID_SKILL_IDS = new Set<string>([
  'counting_100',
  'place_value_tens_ones',
  'place_value_1000',
  'place_value_100k',
  'place_value_10m',
  'add_sub_20',
  'add_regrouping',
  'sub_borrow',
  'mul_concept',
  'sifir_2_9',
  'div_remainder',
  'mul_div_multidigit',
  'fractions_basic',
  'fractions_equiv_mixed',
  'fractions_ops',
  'decimals',
  'percentages_profit',
  'money_change',
  'clock_elapsed',
  'measurement_units',
  'shapes_angles_perimeter',
  'coords_ratio_data_prob',
  'word_problems_kbat',
]);

const VALID_ERROR_TYPES = new Set<string>([
  'place_value',
  'forgot_regroup',
  'borrow_not_reduce',
  'operation_choice',
  'unit_error',
  'fraction_denominator',
  'reading_scale',
  'guessing',
  'off_by_one',
  'careless_calc',
]);

const VALID_MASTERY_STATUSES = new Set<string>(['unassessed', 'red', 'yellow', 'green']);

const VALID_EVENT_TYPES = new Set<string>([
  'diagnostic_started',
  'diagnostic_completed',
  'game_started',
  'question_answered',
  'hint_used',
  'feedback_viewed',
  'correction_completed',
  'level_up',
  'level_down',
  'rescue_entered',
  'skill_mastered',
  'review_due',
  'review_completed',
  'boss_attempted',
  'mission_completed',
]);

function isValidAvatarId(value: unknown): value is AvatarId {
  return typeof value === 'string' && VALID_AVATAR_IDS.has(value);
}

function isValidWorldId(value: unknown): value is WorldId {
  return typeof value === 'number' && [0, 1, 2, 3, 4, 5, 6].includes(value);
}

function isValidSkillId(value: unknown): value is SkillId {
  return typeof value === 'string' && VALID_SKILL_IDS.has(value);
}

function isValidErrorType(value: unknown): value is ErrorType {
  return typeof value === 'string' && VALID_ERROR_TYPES.has(value);
}

function isValidMasteryStatus(value: unknown): value is MasteryStatus {
  return typeof value === 'string' && VALID_MASTERY_STATUSES.has(value);
}

function isValidEventType(value: unknown): value is LearningEventType {
  return typeof value === 'string' && VALID_EVENT_TYPES.has(value);
}

function isValidGameLevel(value: unknown): value is GameLevelId {
  return typeof value === 'number' && [1, 2, 3, 4, 5].includes(value);
}

function sanitizeSafeRecord(raw: unknown): Record<string, unknown> | undefined {
  if (!isPlainObject(raw)) return undefined;
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (!isSafeKey(k)) continue;
    if (
      typeof v === 'string' ||
      (typeof v === 'number' && Number.isFinite(v)) ||
      typeof v === 'boolean' ||
      v === null
    ) {
      clean[k] = v;
    } else if (Array.isArray(v)) {
      clean[k] = v.filter(
        (item) =>
          typeof item === 'string' ||
          (typeof item === 'number' && Number.isFinite(item)) ||
          typeof item === 'boolean'
      );
    }
  }
  return clean;
}

function sanitizeNonNegInt(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : fallback;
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
      const plays = sanitizeNonNegInt(entry.plays, 0);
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

function sanitizeSkillMastery(raw: unknown): Record<string, SkillMasteryRecord> {
  const clean: Record<string, SkillMasteryRecord> = {};
  if (!isPlainObject(raw)) return clean;

  for (const [key, entry] of Object.entries(raw)) {
    if (!isSafeKey(key) || !isValidSkillId(key) || !isPlainObject(entry)) continue;
    const attempts = sanitizeNonNegInt(entry.attempts, 0);
    const correct = Math.min(attempts, sanitizeNonNegInt(entry.correct, 0));
    const freshQuestionIds = Array.isArray(entry.freshQuestionIds)
      ? Array.from(
          new Set(entry.freshQuestionIds.filter((x): x is string => typeof x === 'string' && x.length <= 120))
        ).slice(-MAX_FRESH_QUESTION_IDS)
      : [];
    const sessionDates = Array.isArray(entry.sessionDates)
      ? Array.from(
          new Set(entry.sessionDates.filter((x): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)))
        )
          .sort()
          .slice(-MAX_SESSION_DATES)
      : [];
    const errorCounts: Partial<Record<ErrorType, number>> = {};
    if (isPlainObject(entry.errorCounts)) {
      for (const [errKey, errVal] of Object.entries(entry.errorCounts)) {
        if (isSafeKey(errKey) && isValidErrorType(errKey) && typeof errVal === 'number' && Number.isFinite(errVal)) {
          errorCounts[errKey] = Math.max(0, Math.floor(errVal));
        }
      }
    }
    const recentAccuracyHistory = Array.isArray(entry.recentAccuracyHistory)
      ? entry.recentAccuracyHistory
          .filter((x): x is number => typeof x === 'number' && Number.isFinite(x))
          .map((x) => Math.max(0, Math.min(100, Math.round(x))))
          .slice(-MAX_RECENT_ACCURACY)
      : [];
    const reviewStage: 0 | 1 | 2 | 3 =
      entry.reviewStage === 3
        ? 3
        : entry.reviewStage === 2
          ? 2
          : entry.reviewStage === 1
            ? 1
            : 0;

    clean[key] = {
      skillId: key,
      attempts,
      correct,
      freshQuestionIds,
      sessionDates,
      noFullHintCorrect: sanitizeNonNegInt(entry.noFullHintCorrect, 0),
      wordProblemCorrect: sanitizeNonNegInt(entry.wordProblemCorrect, 0),
      bossPassed: Boolean(entry.bossPassed),
      errorCounts,
      recentAccuracyHistory,
      status: isValidMasteryStatus(entry.status) ? entry.status : 'unassessed',
      reviewStage,
      nextReviewAt: typeof entry.nextReviewAt === 'string' ? entry.nextReviewAt : null,
      lastPracticedAt: typeof entry.lastPracticedAt === 'string' ? entry.lastPracticedAt : null,
    };
  }
  return clean;
}

function sanitizeLearningEvents(raw: unknown): LearningEvent[] {
  if (!Array.isArray(raw)) return [];
  const clean: LearningEvent[] = [];
  for (const item of raw) {
    if (!isPlainObject(item)) continue;
    if (!isValidEventType(item.type) || typeof item.timestamp !== 'string') continue;
    const ev: LearningEvent = {
      type: item.type,
      timestamp: item.timestamp,
    };
    if (isValidSkillId(item.skillId)) ev.skillId = item.skillId;
    if (typeof item.gameId === 'string' && item.gameId.length <= 80) ev.gameId = item.gameId;
    if (isValidGameLevel(item.level)) ev.level = item.level;
    if (typeof item.correct === 'boolean') ev.correct = item.correct;
    if (isValidErrorType(item.errorType)) ev.errorType = item.errorType;
    if (typeof item.hintLevel === 'number' && Number.isFinite(item.hintLevel)) {
      ev.hintLevel = Math.max(0, Math.floor(item.hintLevel));
    }
    if (typeof item.durationMs === 'number' && Number.isFinite(item.durationMs)) {
      ev.durationMs = Math.max(0, Math.round(item.durationMs));
    }
    clean.push(ev);
  }
  return clean.slice(-MAX_LEARNING_EVENTS);
}

function sanitizeActiveSessions(raw: unknown): Record<string, ActiveGameSession> {
  if (!isPlainObject(raw)) return {};
  const entries: [string, ActiveGameSession][] = [];
  for (const [key, item] of Object.entries(raw)) {
    if (!isSafeKey(key) || !isPlainObject(item)) continue;
    if (item.kind !== 'quest' && item.kind !== 'arcade' && item.kind !== 'blueprint') continue;
    if (typeof item.itemId !== 'string' || typeof item.updatedAt !== 'string') continue;
    const session: ActiveGameSession = {
      id: typeof item.id === 'string' ? item.id : key,
      kind: item.kind,
      itemId: item.itemId,
      qIndex: sanitizeNonNegInt(item.qIndex, 0),
      totalQuestions: Math.max(1, sanitizeNonNegInt(item.totalQuestions, 1)),
      score: sanitizeNonNegInt(item.score, 0),
      correctCount: sanitizeNonNegInt(item.correctCount, 0),
      hintsUsed: sanitizeNonNegInt(item.hintsUsed, 0),
      seed: typeof item.seed === 'number' && Number.isFinite(item.seed) ? Math.floor(item.seed) : 1,
      updatedAt: item.updatedAt,
    };
    if (isValidGameLevel(item.level)) session.level = item.level;
    if (isPlainObject(item.title) && typeof item.title.bm === 'string' && typeof item.title.en === 'string') {
      session.title = { bm: item.title.bm, en: item.title.en };
    }
    const cleanExtra = sanitizeSafeRecord(item.extra);
    if (cleanExtra) session.extra = cleanExtra;
    entries.push([key, session]);
  }
  entries.sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt));
  const clean: Record<string, ActiveGameSession> = {};
  for (const [k, v] of entries.slice(0, MAX_ACTIVE_SESSIONS)) {
    clean[k] = v;
  }
  return clean;
}

function sanitizeDiagnosticResult(raw: unknown): DiagnosticResult | null {
  if (!isPlainObject(raw)) return null;
  if (
    typeof raw.completedAt !== 'string' ||
    !isValidYear(raw.targetYear) ||
    !isValidWorldId(raw.recommendedWorld) ||
    typeof raw.recommendedGameId !== 'string'
  ) {
    return null;
  }
  const outcomes: DiagnosticSkillOutcome[] = [];
  if (Array.isArray(raw.outcomes)) {
    for (const o of raw.outcomes) {
      if (!isPlainObject(o)) continue;
      if (!isValidSkillId(o.skillId)) continue;
      if (o.status !== 'red' && o.status !== 'yellow' && o.status !== 'green') continue;
      outcomes.push({
        skillId: o.skillId,
        status: o.status,
        correct: sanitizeNonNegInt(o.correct, 0),
        total: Math.max(1, sanitizeNonNegInt(o.total, 1)),
      });
    }
  }
  return {
    completedAt: raw.completedAt,
    targetYear: raw.targetYear,
    recommendedWorld: raw.recommendedWorld,
    recommendedGameId: raw.recommendedGameId,
    outcomes,
    summaryBm: typeof raw.summaryBm === 'string' ? raw.summaryBm : '',
    summaryEn: typeof raw.summaryEn === 'string' ? raw.summaryEn : '',
  };
}

function sanitizeDailyMission(raw: unknown): DailyMissionProgress | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw.dateKey)) return null;
  return {
    dateKey: raw.dateKey,
    reviewDone: Boolean(raw.reviewDone),
    skillGameDone: Boolean(raw.skillGameDone),
    wordProblemDone: Boolean(raw.wordProblemDone),
    reflectionText: typeof raw.reflectionText === 'string' ? raw.reflectionText.slice(0, 400) : '',
    reflectionStrategy: typeof raw.reflectionStrategy === 'string' ? raw.reflectionStrategy.slice(0, 120) : '',
    completedAt: typeof raw.completedAt === 'string' ? raw.completedAt : null,
    minutesLogged:
      typeof raw.minutesLogged === 'number' && Number.isFinite(raw.minutesLogged)
        ? Math.max(0, Math.min(240, raw.minutesLogged))
        : 0,
  };
}

function sanitizeProgress(raw: unknown, themeOverride?: string | null): StudentProgress {
  if (!isPlainObject(raw)) {
    const fallback = cloneDefaultProgress();
    if (isValidTheme(themeOverride)) fallback.theme = themeOverride;
    return fallback;
  }

  const parsed = raw as Partial<StudentProgress>;
  const resolvedTheme: Theme = isValidTheme(parsed.theme)
    ? parsed.theme
    : isValidTheme(themeOverride)
      ? themeOverride
      : DEFAULT_PROGRESS.theme;

  const activeDates = Array.isArray(parsed.activeDates)
    ? Array.from(
        new Set(
          parsed.activeDates.filter(
            (d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
          )
        )
      )
        .sort()
        .slice(-MAX_ACTIVE_DATES)
    : [];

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
    xp:
      typeof parsed.xp === 'number' && Number.isFinite(parsed.xp)
        ? Math.min(1_000_000, Math.max(0, parsed.xp))
        : 0,
    streakDays:
      typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays)
        ? Math.min(3650, Math.max(0, parsed.streakDays))
        : 0,
    lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
    uasaResults: Array.isArray(parsed.uasaResults)
      ? (parsed.uasaResults as unknown[])
          .filter((item): item is Record<string, unknown> => isPlainObject(item))
          .reduce<UasaResultRecord[]>((acc, item) => {
            if (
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
            ) {
              const rec: UasaResultRecord = {
                paperId: item.paperId,
                year: item.year,
                score: Math.max(0, item.score),
                totalMarks: Math.max(1, item.totalMarks),
                percentage: Math.max(0, Math.min(100, Math.round(item.percentage))),
                grade: item.grade as UasaResultRecord['grade'],
                completedAt: item.completedAt,
              };
              if (item.mode === 'practice' || item.mode === 'exam') {
                rec.mode = item.mode as UasaMode;
              }
              if (typeof item.methodMarksEarned === 'number' && Number.isFinite(item.methodMarksEarned)) {
                rec.methodMarksEarned = Math.max(0, item.methodMarksEarned);
              }
              if (typeof item.answerMarksEarned === 'number' && Number.isFinite(item.answerMarksEarned)) {
                rec.answerMarksEarned = Math.max(0, item.answerMarksEarned);
              }
              acc.push(rec);
            }
            return acc;
          }, [])
      : [],
    quest: sanitizeQuestProgress(parsed.quest),
    onboardingCompleted: Boolean(parsed.onboardingCompleted),
    profileName:
      typeof parsed.profileName === 'string' ? parsed.profileName.trim().slice(0, 40) : '',
    activeDates,
    strategyStars: sanitizeNonNegInt(parsed.strategyStars, 0),
    correctionStars: sanitizeNonNegInt(parsed.correctionStars, 0),
    skillMastery: sanitizeSkillMastery(parsed.skillMastery),
    learningEvents: sanitizeLearningEvents(parsed.learningEvents),
    activeSessions: sanitizeActiveSessions(parsed.activeSessions),
    diagnosticResult: sanitizeDiagnosticResult(parsed.diagnosticResult),
    dailyMission: sanitizeDailyMission(parsed.dailyMission),
    totalPracticeMinutes:
      typeof parsed.totalPracticeMinutes === 'number' && Number.isFinite(parsed.totalPracticeMinutes)
        ? Math.min(100_000, Math.max(0, Math.round(parsed.totalPracticeMinutes * 10) / 10))
        : 0,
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
  assessed: boolean;
} {
  const entries = Object.values(quizScores).filter((rec) =>
    chapterIdsFilter ? chapterIdsFilter.includes(rec.chapterId) : true
  );

  if (entries.length === 0) {
    return {
      tp: 1,
      averagePercent: 0,
      attemptedChapters: 0,
      assessed: false,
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
    assessed: true,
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
    return cloneDefaultProgress();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const themeOverride = window.localStorage.getItem(THEME_KEY);
    if (!raw) {
      const initial = cloneDefaultProgress();
      initial.theme = isValidTheme(themeOverride) ? themeOverride : DEFAULT_PROGRESS.theme;
      return initial;
    }

    const parsed: unknown = JSON.parse(raw);
    return sanitizeProgress(parsed, themeOverride);
  } catch {
    return cloneDefaultProgress();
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
  const base = cloneDefaultProgress();
  const next: StudentProgress = keepPreferences
    ? {
        ...base,
        lang: current.lang,
        theme: current.theme,
        selectedYear: current.selectedYear,
      }
    : base;

  writeProgress(next);
  return next;
}

export function exportProgressJson(progress: StudentProgress): string {
  return JSON.stringify(
    {
      schema: BACKUP_SCHEMA,
      exportedAt: new Date().toISOString(),
      data: progress,
    },
    null,
    2
  );
}

export function importProgressJson(
  raw: string
): { ok: true; progress: StudentProgress } | { ok: false; error: string } {
  if (typeof raw !== 'string' || raw.length === 0) {
    return { ok: false, error: 'Fail kosong / Empty file.' };
  }
  if (raw.length > MAX_IMPORT_BYTES) {
    return { ok: false, error: 'Fail terlalu besar (>512KB) / File too large (>512KB).' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'Format JSON tidak sah / Invalid JSON format.' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Struktur sandaran tidak sah / Invalid backup structure.' };
  }
  if (parsed.schema !== BACKUP_SCHEMA) {
    return { ok: false, error: 'Versi sandaran tidak disokong / Unsupported backup schema.' };
  }
  if (!isPlainObject(parsed.data)) {
    return { ok: false, error: 'Data sandaran hilang / Missing backup data.' };
  }

  const sanitized = sanitizeProgress(parsed.data);
  return { ok: true, progress: sanitized };
}
