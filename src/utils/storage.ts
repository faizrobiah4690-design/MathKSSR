import type {
  ActiveGameSession,
  ArcadeGameRecord,
  AvatarId,
  ChildProfileMeta,
  DailyMissionProgress,
  DiagnosticResult,
  DiagnosticSkillOutcome,
  ErrorType,
  GameLevelId,
  Lang,
  LearningEvent,
  LearningEventType,
  MasteryStatus,
  MistakeClinicEntry,
  ProfileVaultState,
  QuestProgress,
  QuizScoreRecord,
  SkillId,
  SkillMasteryRecord,
  StudentProgress,
  Theme,
  TpLevel,
  TuitionClassRecord,
  TuitionProgressState,
  UasaMode,
  UasaResultRecord,
  WorldId,
  YearLevel,
} from '../types/math';

export const STORAGE_KEY = 'kiracerdas_state_v1';
export const THEME_KEY = 'kiracerdas_theme';
export const PROFILES_KEY = 'kiracerdas_profiles_v1';
export const PROFILE_KEY_PREFIX = 'kiracerdas_profile_';
export const DEFAULT_PROFILE_ID = 'default';
export const BACKUP_SCHEMA = 'kiracerdas-backup-v1';
export const CURRENT_DATA_VERSION = 2;
const PIN_SALT = 'kiracerdas-parent-pin-v1:';
const SAFE_PROFILE_ID_RE = /^[a-zA-Z0-9_-]{1,48}$/;
const SAFE_GAME_ID_RE = /^[a-z0-9_-]{1,80}$/i;
const MAX_IMPORT_BYTES = 512_000;
const MAX_COMPLETED_IDS = 500;
const MAX_MASTERED_FLASHCARDS = 2000;
const MAX_ID_LENGTH = 120;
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

export const DEFAULT_TUITION_PROGRESS: TuitionProgressState = {
  tokens: 0,
  totalTokensEarned: 0,
  tokensEarnedToday: 0,
  tokensEarnedDateKey: null,
  activePassUntil: null,
  completedClasses: {},
  mistakeQueue: [],
  mistakesFixedCount: 0,
};

export const DEFAULT_PROGRESS: StudentProgress = {
  lang: 'bm',
  theme: 'light',
  selectedYear: 4,
  yearChosen: false,
  lastExportAt: null,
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
  tuition: { ...DEFAULT_TUITION_PROGRESS, completedClasses: {}, mistakeQueue: [] },
  dataVersion: CURRENT_DATA_VERSION,
  legacyNoticePending: false,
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
    tuition: { ...DEFAULT_TUITION_PROGRESS, completedClasses: {}, mistakeQueue: [] },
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
  'tuition_class_started',
  'tuition_class_completed',
  'arcade_pass_redeemed',
  'mistake_recorded',
  'mistake_fixed',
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

function sanitizeSkillMastery(
  raw: unknown,
  isLegacyPreV2 = false
): Record<string, SkillMasteryRecord> {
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
    const noFullHintCorrect = sanitizeNonNegInt(entry.noFullHintCorrect, 0);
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

    let status: MasteryStatus = isValidMasteryStatus(entry.status) ? entry.status : 'unassessed';
    if (isLegacyPreV2) {
      if (attempts === 0) {
        status = 'unassessed';
      } else if (
        status === 'green' &&
        (freshQuestionIds.length < 12 ||
          sessionDates.length < 2 ||
          noFullHintCorrect < 6 ||
          correct === 0)
      ) {
        const accuracy = Math.round((correct / attempts) * 100);
        status = accuracy < 60 ? 'red' : 'yellow';
      }
    }

    clean[key] = {
      skillId: key,
      attempts,
      correct,
      freshQuestionIds,
      sessionDates,
      noFullHintCorrect,
      wordProblemCorrect: sanitizeNonNegInt(entry.wordProblemCorrect, 0),
      bossPassed: Boolean(entry.bossPassed),
      errorCounts,
      recentAccuracyHistory,
      status,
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
    typeof raw.recommendedGameId !== 'string' ||
    !SAFE_GAME_ID_RE.test(raw.recommendedGameId)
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

function sanitizeTuitionProgress(raw: unknown): TuitionProgressState {
  if (!isPlainObject(raw)) {
    return { ...DEFAULT_TUITION_PROGRESS, completedClasses: {}, mistakeQueue: [] };
  }
  const completedClasses: Record<string, TuitionClassRecord> = {};
  if (isPlainObject(raw.completedClasses)) {
    for (const [key, entry] of Object.entries(raw.completedClasses)) {
      if (!isSafeKey(key) || !isValidSkillId(key) || !isPlainObject(entry)) continue;
      const examTotal = Math.max(1, sanitizeNonNegInt(entry.examTotal, 3));
      const bestExamScore = Math.min(examTotal, sanitizeNonNegInt(entry.bestExamScore, 0));
      completedClasses[key] = {
        skillId: key,
        completedCount: Math.max(1, sanitizeNonNegInt(entry.completedCount, 1)),
        lastCompletedAt:
          typeof entry.lastCompletedAt === 'string' ? entry.lastCompletedAt : '',
        bestExamScore,
        examTotal,
      };
    }
  }
  const activePassUntil =
    typeof raw.activePassUntil === 'number' &&
    Number.isFinite(raw.activePassUntil) &&
    raw.activePassUntil > 0
      ? Math.floor(raw.activePassUntil)
      : null;

  const mistakeQueue: MistakeClinicEntry[] = [];
  if (Array.isArray(raw.mistakeQueue)) {
    const seen = new Set<string>();
    for (const item of raw.mistakeQueue) {
      if (!isPlainObject(item)) continue;
      if (typeof item.id !== 'string' || !item.id.trim() || item.id.length > MAX_ID_LENGTH) continue;
      if (seen.has(item.id)) continue;
      if (!isValidSkillId(item.skillId)) continue;
      if (!isValidYear(item.year)) continue;
      if (!isValidErrorType(item.errorType)) continue;
      if (item.source !== 'uasa' && item.source !== 'tuition') continue;
      if (!isPlainObject(item.prompt) || typeof item.prompt.bm !== 'string' || typeof item.prompt.en !== 'string') continue;
      if (!isPlainObject(item.explanation) || typeof item.explanation.bm !== 'string' || typeof item.explanation.en !== 'string') continue;
      seen.add(item.id);
      mistakeQueue.push({
        id: item.id,
        skillId: item.skillId,
        year: item.year,
        prompt: {
          bm: item.prompt.bm.slice(0, 500),
          en: item.prompt.en.slice(0, 500),
        },
        correctAnswer: typeof item.correctAnswer === 'string' ? item.correctAnswer.slice(0, 120) : '',
        studentAnswer: typeof item.studentAnswer === 'string' ? item.studentAnswer.slice(0, 120) : '',
        errorType: item.errorType,
        explanation: {
          bm: item.explanation.bm.slice(0, 500),
          en: item.explanation.en.slice(0, 500),
        },
        source: item.source,
        recordedAt: typeof item.recordedAt === 'string' ? item.recordedAt : '',
        fixedAt: typeof item.fixedAt === 'string' ? item.fixedAt : null,
      });
      if (mistakeQueue.length >= 40) break;
    }
  }

  return {
    tokens: Math.min(20, sanitizeNonNegInt(raw.tokens, 0)),
    totalTokensEarned: sanitizeNonNegInt(raw.totalTokensEarned, 0),
    tokensEarnedToday: Math.min(20, sanitizeNonNegInt(raw.tokensEarnedToday, 0)),
    tokensEarnedDateKey:
      typeof raw.tokensEarnedDateKey === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(raw.tokensEarnedDateKey)
        ? raw.tokensEarnedDateKey
        : null,
    activePassUntil,
    completedClasses,
    mistakeQueue,
    mistakesFixedCount: sanitizeNonNegInt(raw.mistakesFixedCount, 0),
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
  const isLegacyPreV2 =
    typeof parsed.dataVersion !== 'number' ||
    !Number.isFinite(parsed.dataVersion) ||
    parsed.dataVersion < CURRENT_DATA_VERSION;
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

  const completedNotes = Array.isArray(parsed.completedNotes)
    ? Array.from(
        new Set(
          parsed.completedNotes.filter(
            (id): id is string =>
              typeof id === 'string' && id.trim().length > 0 && id.length <= MAX_ID_LENGTH
          )
        )
      ).slice(0, MAX_COMPLETED_IDS)
    : [];

  const xp =
    typeof parsed.xp === 'number' && Number.isFinite(parsed.xp)
      ? Math.min(1_000_000, Math.max(0, parsed.xp))
      : 0;

  const rawUasaLen = Array.isArray(parsed.uasaResults) ? parsed.uasaResults.length : 0;
  const uasaResults = Array.isArray(parsed.uasaResults)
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
            if (typeof item.answeredCount === 'number' && Number.isFinite(item.answeredCount)) {
              rec.answeredCount = Math.max(0, Math.floor(item.answeredCount));
            }
            if (isLegacyPreV2 && rec.score === 0 && rec.percentage === 0 && !rec.answeredCount) {
              return acc;
            }
            acc.push(rec);
          }
          return acc;
        }, [])
    : [];

  const skillMastery = sanitizeSkillMastery(parsed.skillMastery, isLegacyPreV2);
  const hasExistingProgress =
    xp > 0 ||
    completedNotes.length > 0 ||
    rawUasaLen > 0 ||
    Object.keys(skillMastery).length > 0;
  const legacyNoticePending = isLegacyPreV2
    ? hasExistingProgress
    : parsed.legacyNoticePending === true;

  return {
    lang: isValidLang(parsed.lang) ? parsed.lang : DEFAULT_PROGRESS.lang,
    theme: resolvedTheme,
    selectedYear: isValidYear(parsed.selectedYear)
      ? parsed.selectedYear
      : DEFAULT_PROGRESS.selectedYear,
    yearChosen: Boolean(parsed.yearChosen || parsed.onboardingCompleted),
    lastExportAt: typeof parsed.lastExportAt === 'string' ? parsed.lastExportAt : null,
    completedNotes,
    masteredFlashcards: Array.isArray(parsed.masteredFlashcards)
      ? Array.from(
          new Set(
            parsed.masteredFlashcards.filter(
              (id): id is string =>
                typeof id === 'string' && id.trim().length > 0 && id.length <= MAX_ID_LENGTH
            )
          )
        ).slice(0, MAX_MASTERED_FLASHCARDS)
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
    xp,
    streakDays:
      typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays)
        ? Math.min(3650, Math.max(0, parsed.streakDays))
        : 0,
    lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
    uasaResults,
    quest: sanitizeQuestProgress(parsed.quest),
    onboardingCompleted: Boolean(parsed.onboardingCompleted),
    profileName:
      typeof parsed.profileName === 'string' ? parsed.profileName.trim().slice(0, 40) : '',
    activeDates,
    strategyStars: sanitizeNonNegInt(parsed.strategyStars, 0),
    correctionStars: sanitizeNonNegInt(parsed.correctionStars, 0),
    skillMastery,
    learningEvents: sanitizeLearningEvents(parsed.learningEvents),
    activeSessions: sanitizeActiveSessions(parsed.activeSessions),
    diagnosticResult: sanitizeDiagnosticResult(parsed.diagnosticResult),
    dailyMission: sanitizeDailyMission(parsed.dailyMission),
    totalPracticeMinutes:
      typeof parsed.totalPracticeMinutes === 'number' && Number.isFinite(parsed.totalPracticeMinutes)
        ? Math.min(100_000, Math.max(0, Math.round(parsed.totalPracticeMinutes * 10) / 10))
        : 0,
    tuition: sanitizeTuitionProgress(parsed.tuition),
    dataVersion: CURRENT_DATA_VERSION,
    legacyNoticePending,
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
    const serialized = JSON.stringify(progress);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.localStorage.setItem(THEME_KEY, progress.theme);
    const rawVault = window.localStorage.getItem(PROFILES_KEY);
    if (rawVault) {
      const vault = sanitizeProfileVault(JSON.parse(rawVault));
      if (vault) {
        window.localStorage.setItem(getProfileStorageKey(vault.activeProfileId), serialized);
      }
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function getProfileStorageKey(profileId: string): string {
  return `${PROFILE_KEY_PREFIX}${profileId}`;
}

function isValidProfileId(id: unknown): id is string {
  return typeof id === 'string' && isSafeKey(id) && SAFE_PROFILE_ID_RE.test(id);
}

function makeDefaultVault(name = ''): ProfileVaultState {
  const now = new Date().toISOString();
  return {
    activeProfileId: DEFAULT_PROFILE_ID,
    profiles: [
      {
        id: DEFAULT_PROFILE_ID,
        name: name.trim().slice(0, 40),
        createdAt: now,
        updatedAt: now,
      },
    ],
    parentPinHash: null,
  };
}

function sanitizeProfileVault(raw: unknown): ProfileVaultState | null {
  if (!isPlainObject(raw)) return null;
  const profiles: ChildProfileMeta[] = [];
  if (Array.isArray(raw.profiles)) {
    const seen = new Set<string>();
    for (const item of raw.profiles) {
      if (!isPlainObject(item) || !isValidProfileId(item.id) || seen.has(item.id)) continue;
      seen.add(item.id);
      const now = new Date().toISOString();
      profiles.push({
        id: item.id,
        name: typeof item.name === 'string' ? item.name.trim().slice(0, 40) : '',
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
        updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : now,
      });
    }
  }
  if (profiles.length === 0) return null;
  const activeProfileId =
    isValidProfileId(raw.activeProfileId) && profiles.some((p) => p.id === raw.activeProfileId)
      ? raw.activeProfileId
      : profiles[0]!.id;
  const parentPinHash =
    typeof raw.parentPinHash === 'string' && /^[0-9a-f]{64}$/.test(raw.parentPinHash)
      ? raw.parentPinHash
      : null;
  return { activeProfileId, profiles, parentPinHash };
}

function persistVault(vault: ProfileVaultState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(PROFILES_KEY, JSON.stringify(vault));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function readProfileData(profileId: string): StudentProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return cloneDefaultProgress();
  }
  try {
    const themeOverride = window.localStorage.getItem(THEME_KEY);
    const raw = window.localStorage.getItem(getProfileStorageKey(profileId));
    if (!raw) {
      const initial = cloneDefaultProgress();
      initial.theme = isValidTheme(themeOverride) ? themeOverride : DEFAULT_PROGRESS.theme;
      return initial;
    }
    return sanitizeProgress(JSON.parse(raw), themeOverride);
  } catch {
    return cloneDefaultProgress();
  }
}

function ensureInitializedVault(): ProfileVaultState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return makeDefaultVault();
  }
  try {
    const raw = window.localStorage.getItem(PROFILES_KEY);
    if (raw) {
      const sanitized = sanitizeProfileVault(JSON.parse(raw));
      if (sanitized) return sanitized;
    }
  } catch {
    // Fall through to default initialization
  }
  const current = readProgress();
  const vault = makeDefaultVault(current.profileName);
  try {
    window.localStorage.setItem(getProfileStorageKey(vault.activeProfileId), JSON.stringify(current));
    persistVault(vault);
  } catch {
    // Ignore storage quota errors cleanly
  }
  return vault;
}

export function readProfileVault(): ProfileVaultState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return makeDefaultVault();
  }
  try {
    const raw = window.localStorage.getItem(PROFILES_KEY);
    if (raw) {
      const sanitized = sanitizeProfileVault(JSON.parse(raw));
      if (sanitized) return sanitized;
    }
  } catch {
    // Fall through to synthetic default without mutating localStorage
  }
  const current = readProgress();
  return makeDefaultVault(current.profileName);
}

export function createChildProfile(name: string): {
  vault: ProfileVaultState;
  profile: ChildProfileMeta;
  progress: StudentProgress;
} {
  const vault = ensureInitializedVault();
  const current = readProgress();
  const now = new Date().toISOString();
  const id = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const cleanName = name.trim().slice(0, 40);
  const profile: ChildProfileMeta = { id, name: cleanName, createdAt: now, updatedAt: now };

  const freshProgress: StudentProgress = {
    ...cloneDefaultProgress(),
    lang: current.lang,
    theme: current.theme,
    profileName: cleanName,
  };

  const nextVault: ProfileVaultState = {
    ...vault,
    activeProfileId: id,
    profiles: [...vault.profiles, profile],
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(getProfileStorageKey(vault.activeProfileId), JSON.stringify(current));
      window.localStorage.setItem(getProfileStorageKey(id), JSON.stringify(freshProgress));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(freshProgress));
      window.localStorage.setItem(THEME_KEY, freshProgress.theme);
      persistVault(nextVault);
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  return { vault: nextVault, profile, progress: freshProgress };
}

export function switchChildProfile(profileId: string): {
  vault: ProfileVaultState;
  progress: StudentProgress;
} | null {
  if (!isValidProfileId(profileId)) return null;
  const vault = ensureInitializedVault();
  const target = vault.profiles.find((p) => p.id === profileId);
  if (!target) return null;

  const current = readProgress();
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(getProfileStorageKey(vault.activeProfileId), JSON.stringify(current));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  const loaded = profileId === vault.activeProfileId ? current : readProfileData(profileId);
  if (!loaded.profileName && target.name) {
    loaded.profileName = target.name;
  }

  const now = new Date().toISOString();
  const nextVault: ProfileVaultState = {
    ...vault,
    activeProfileId: profileId,
    profiles: vault.profiles.map((p) => (p.id === profileId ? { ...p, updatedAt: now } : p)),
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(getProfileStorageKey(profileId), JSON.stringify(loaded));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loaded));
      window.localStorage.setItem(THEME_KEY, loaded.theme);
      persistVault(nextVault);
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
  applyThemeToDocument(loaded.theme);

  return { vault: nextVault, progress: loaded };
}

export function renameChildProfile(profileId: string, name: string): ProfileVaultState {
  const vault = ensureInitializedVault();
  const cleanName = name.trim().slice(0, 40);
  const now = new Date().toISOString();
  const nextVault: ProfileVaultState = {
    ...vault,
    profiles: vault.profiles.map((p) =>
      p.id === profileId ? { ...p, name: cleanName, updatedAt: now } : p
    ),
  };
  persistVault(nextVault);

  if (typeof window !== 'undefined' && window.localStorage && isValidProfileId(profileId)) {
    try {
      if (profileId === vault.activeProfileId) {
        const current = readProgress();
        const updated = { ...current, profileName: cleanName };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.localStorage.setItem(getProfileStorageKey(profileId), JSON.stringify(updated));
      } else {
        const raw = window.localStorage.getItem(getProfileStorageKey(profileId));
        if (raw) {
          const other = sanitizeProgress(JSON.parse(raw));
          other.profileName = cleanName;
          window.localStorage.setItem(getProfileStorageKey(profileId), JSON.stringify(other));
        }
      }
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  return nextVault;
}

export function deleteChildProfile(profileId: string): {
  vault: ProfileVaultState;
  progress: StudentProgress;
} | null {
  if (!isValidProfileId(profileId)) return null;
  const vault = ensureInitializedVault();
  if (vault.profiles.length <= 1) return null;
  if (!vault.profiles.some((p) => p.id === profileId)) return null;

  const remaining = vault.profiles.filter((p) => p.id !== profileId);
  const nextActiveId =
    vault.activeProfileId === profileId ? remaining[0]!.id : vault.activeProfileId;
  const nextVault: ProfileVaultState = {
    ...vault,
    activeProfileId: nextActiveId,
    profiles: remaining,
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(getProfileStorageKey(profileId));
    } catch {
      // Ignore storage errors cleanly
    }
  }

  const nextProgress =
    vault.activeProfileId === profileId ? readProfileData(nextActiveId) : readProgress();
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProgress));
      window.localStorage.setItem(THEME_KEY, nextProgress.theme);
      persistVault(nextVault);
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
  applyThemeToDocument(nextProgress.theme);

  return { vault: nextVault, progress: nextProgress };
}

// Synchronous pure-JS SHA-256 (FIPS 180-4) so PIN hashing works in both browser & jsdom with zero deps.
const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

function utf8Bytes(str: string): number[] {
  if (typeof TextEncoder !== 'undefined') {
    return Array.from(new TextEncoder().encode(str));
  }
  const encoded = unescape(encodeURIComponent(str));
  const bytes: number[] = [];
  for (let i = 0; i < encoded.length; i += 1) {
    bytes.push(encoded.charCodeAt(i));
  }
  return bytes;
}

function sha256Hex(input: string): string {
  const bytes = utf8Bytes(input);
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) {
    bytes.push(0);
  }
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  bytes.push(
    (hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff,
    (lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff
  );

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;
  const w = new Array<number>(64);

  for (let i = 0; i < bytes.length; i += 64) {
    for (let j = 0; j < 16; j += 1) {
      const k = i + j * 4;
      w[j] = ((bytes[k]! << 24) | (bytes[k + 1]! << 16) | (bytes[k + 2]! << 8) | bytes[k + 3]!) >>> 0;
    }
    for (let j = 16; j < 64; j += 1) {
      const s0 = rotr(w[j - 15]!, 7) ^ rotr(w[j - 15]!, 18) ^ (w[j - 15]! >>> 3);
      const s1 = rotr(w[j - 2]!, 17) ^ rotr(w[j - 2]!, 19) ^ (w[j - 2]! >>> 10);
      w[j] = (w[j - 16]! + s0 + w[j - 7]! + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let j = 0; j < 64; j += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[j]! + w[j]!) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((val) => val.toString(16).padStart(8, '0'))
    .join('');
}

export function hashParentPin(pin: string): string {
  return sha256Hex(`${PIN_SALT}${pin.trim()}`);
}

export function hasParentPin(): boolean {
  return Boolean(readProfileVault().parentPinHash);
}

export function setParentPinHash(pin: string): string | null {
  const trimmed = pin.trim();
  const vault = ensureInitializedVault();
  const nextHash = trimmed.length > 0 ? hashParentPin(trimmed) : null;
  const nextVault: ProfileVaultState = {
    ...vault,
    parentPinHash: nextHash,
  };
  persistVault(nextVault);
  return nextHash;
}

export function verifyParentPin(pin: string): boolean {
  const stored = readProfileVault().parentPinHash;
  if (!stored) return false;
  const candidate = hashParentPin(pin);
  if (candidate.length !== stored.length) return false;
  let diff = 0;
  for (let i = 0; i < stored.length; i += 1) {
    diff |= stored.charCodeAt(i) ^ candidate.charCodeAt(i);
  }
  return diff === 0;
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
        yearChosen: false,
        dataVersion: CURRENT_DATA_VERSION,
        legacyNoticePending: false,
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
  if (new TextEncoder().encode(raw).length > MAX_IMPORT_BYTES) {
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
