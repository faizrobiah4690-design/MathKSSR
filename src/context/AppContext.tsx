import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { UI_STRINGS, type UiStrings } from '../i18n/ui';
import type {
  ActiveGameSession,
  ArcadeGameId,
  ArcadeGameRecord,
  AvatarId,
  ChildProfileMeta,
  DailyMissionProgress,
  DiagnosticResult,
  Lang,
  LearningEvent,
  MasteryStatus,
  MistakeClinicEntry,
  QuizScoreRecord,
  SkillAttemptInput,
  SkillId,
  StudentProgress,
  Theme,
  TpLevel,
  TuitionClassRecord,
  UasaMode,
  UasaResultRecord,
  WorldId,
  YearLevel,
} from '../types/math';
import { applySkillAttempt } from '../utils/masteryEngine';
import {
  ARCADE_PASS_DURATION_MS,
  computeTokenCredit,
  TUITION_TOKEN_REWARD_FIRST,
  TUITION_TOKEN_REWARD_REPEAT,
} from '../utils/tuitionEngine';
import {
  applyThemeToDocument,
  clearStoredProgress,
  computeNextStreak,
  computePbdBand,
  computeUasaGrade,
  createChildProfile,
  CURRENT_DATA_VERSION,
  DEFAULT_TUITION_PROGRESS,
  deleteChildProfile,
  exportProgressJson,
  getLocalDateKey,
  importProgressJson,
  readProfileVault,
  readProgress,
  renameChildProfile,
  setParentPinHash,
  switchChildProfile,
  verifyParentPin as verifyStoredParentPin,
  writeProgress,
} from '../utils/storage';

const MAX_ACTIVE_DATES = 90;
const MAX_LEARNING_EVENTS = 300;
const MAX_ACTIVE_SESSIONS = 20;

function appendActiveDate(activeDates: string[], dateKey: string): string[] {
  if (activeDates.includes(dateKey)) {
    return activeDates;
  }
  return [...activeDates, dateKey].sort().slice(-MAX_ACTIVE_DATES);
}

function appendLearningEvents(
  current: LearningEvent[],
  nextEvents: LearningEvent[]
): LearningEvent[] {
  if (nextEvents.length === 0) return current;
  return [...current, ...nextEvents].slice(-MAX_LEARNING_EVENTS);
}

export interface PbdSummary {
  tp: TpLevel;
  averagePercent: number;
  attemptedChapters: number;
  assessed: boolean;
}

export interface AppContextValue {
  progress: StudentProgress;
  lang: Lang;
  theme: Theme;
  selectedYear: YearLevel;
  yearChosen: boolean;
  profiles: ChildProfileMeta[];
  activeProfileId: string;
  hasParentPin: boolean;
  t: UiStrings;
  pbdSummary: PbdSummary;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setSelectedYear: (year: YearLevel) => void;
  markNoteCompleted: (noteOrChapterId: string) => void;
  toggleFlashcardMastered: (flashcardId: string, mastered: boolean) => void;
  recordQuizResult: (params: {
    chapterId: string;
    score: number;
    totalQuestions: number;
    highestTpAnsweredCorrectly: TpLevel;
  }) => { xpEarned: number };
  recordUasaResult: (params: {
    paperId: string;
    year: YearLevel;
    score: number;
    totalMarks: number;
    mode?: UasaMode;
    methodMarksEarned?: number;
    answerMarksEarned?: number;
    answeredCount?: number;
  }) => UasaResultRecord;
  recordQuestStageResult: (params: {
    stageId: string;
    correctCount: number;
    totalQuestions: number;
    hintsUsed: number;
    xpReward: number;
  }) => { stars: 1 | 2 | 3; accuracy: number; xpEarned: number };
  setQuestSoundEnabled: (enabled: boolean) => void;
  setQuestUnlockAll: (enabled: boolean) => void;
  setQuestPlacementResult: (recommendedWorld: WorldId, completed?: boolean) => void;
  setQuestAvatar: (avatarId: AvatarId) => void;
  recordArcadeResult: (params: {
    gameId: ArcadeGameId;
    score: number;
    stars: 1 | 2 | 3;
    xpReward: number;
  }) => { xpEarned: number; isNewBest: boolean };
  getPbdForChapters: (chapterIds: string[]) => PbdSummary;
  resetAllProgress: () => void;
  dismissLegacyNotice: () => void;
  completeOnboarding: (year: YearLevel, profileName?: string) => void;
  setProfileName: (name: string) => void;
  recordSkillAttempt: (params: SkillAttemptInput) => {
    leveledUpToGreen: boolean;
    leveledUpToYellow: boolean;
    status: MasteryStatus;
  };
  saveActiveSession: (session: ActiveGameSession) => void;
  clearActiveSession: (sessionId: string) => void;
  saveDiagnosticResult: (result: DiagnosticResult) => void;
  updateDailyMission: (patch: Partial<DailyMissionProgress>) => void;
  recordLearningEvent: (event: Omit<LearningEvent, 'timestamp'>) => void;
  addPracticeMinutes: (minutes: number) => void;
  exportProgress: () => string;
  importProgress: (rawJson: string) => { ok: boolean; error?: string };
  createProfile: (name: string) => void;
  switchProfile: (profileId: string) => void;
  renameProfile: (profileId: string, name: string) => void;
  deleteProfile: (profileId: string) => boolean;
  setParentPin: (pin: string) => void;
  verifyParentPin: (pin: string) => boolean;
  markBackupExported: () => void;
  recordTuitionClassComplete: (params: {
    skillId: SkillId;
    examCorrect: number;
    examTotal: number;
    minutesSpent?: number;
  }) => { tokensEarned: number; xpEarned: number; isFirstCompletion: boolean };
  awardTuitionTokens: (amount: number) => number;
  redeemArcadePass: () => { ok: boolean; activePassUntil: number | null };
  recordMistakeEntries: (
    entries: Array<Omit<MistakeClinicEntry, 'recordedAt' | 'fixedAt'>>
  ) => void;
  markMistakeFixed: (mistakeId: string) => { bonusTokenEarned: number };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<StudentProgress>(() => readProgress());
  const [vault, setVault] = useState(() => readProfileVault());
  const progressRef = useRef<StudentProgress>(progress);
  const didMountRef = useRef(false);
  progressRef.current = progress;

  useEffect(() => {
    applyThemeToDocument(progress.theme);
    if (!didMountRef.current) {
      didMountRef.current = true;
      if (progress.legacyNoticePending) {
        writeProgress(progress);
      }
      return;
    }
    writeProgress(progress);
  }, [progress]);

  const setLang = useCallback((lang: Lang) => {
    setProgress((prev) => ({ ...prev, lang }));
  }, []);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'bm' || q === 'en') setLang(q);
    // Run once for hreflang landing URLs (?lang=bm / ?lang=en).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleLang = useCallback(() => {
    setProgress((prev) => ({ ...prev, lang: prev.lang === 'bm' ? 'en' : 'bm' }));
  }, []);

  const setTheme = useCallback((theme: Theme) => {
    setProgress((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setProgress((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  }, []);

  const setSelectedYear = useCallback((selectedYear: YearLevel) => {
    setProgress((prev) => ({ ...prev, selectedYear, yearChosen: true }));
  }, []);

  const completeOnboarding = useCallback((year: YearLevel, profileName?: string) => {
    const cleanName = typeof profileName === 'string' ? profileName.trim().slice(0, 40) : undefined;
    setProgress((prev) => ({
      ...prev,
      selectedYear: year,
      yearChosen: true,
      onboardingCompleted: true,
      profileName: cleanName !== undefined ? cleanName : prev.profileName,
      activeDates: appendActiveDate(prev.activeDates, getLocalDateKey()),
    }));
  }, []);

  const setProfileName = useCallback((name: string) => {
    const cleanName = name.trim().slice(0, 40);
    setProgress((prev) => ({ ...prev, profileName: cleanName }));
    setVault((prev) => {
      if (prev.profiles.length > 1 || (typeof window !== 'undefined' && window.localStorage?.getItem('kiracerdas_profiles_v1'))) {
        return renameChildProfile(prev.activeProfileId, cleanName);
      }
      return {
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === prev.activeProfileId ? { ...p, name: cleanName, updatedAt: new Date().toISOString() } : p
        ),
      };
    });
  }, []);

  const markNoteCompleted = useCallback((noteOrChapterId: string) => {
    setProgress((prev) => {
      if (prev.completedNotes.includes(noteOrChapterId)) {
        return prev;
      }
      const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate);
      return {
        ...prev,
        completedNotes: [...prev.completedNotes, noteOrChapterId],
        xp: prev.xp + 25,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        activeDates: appendActiveDate(prev.activeDates, streak.lastActiveDate),
      };
    });
  }, []);

  const toggleFlashcardMastered = useCallback((flashcardId: string, mastered: boolean) => {
    setProgress((prev) => {
      const exists = prev.masteredFlashcards.includes(flashcardId);
      if (mastered && exists) return prev;
      if (!mastered && !exists) return prev;

      const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate);
      const nextCards = mastered
        ? [...prev.masteredFlashcards, flashcardId]
        : prev.masteredFlashcards.filter((id) => id !== flashcardId);

      return {
        ...prev,
        masteredFlashcards: nextCards,
        xp: mastered ? prev.xp + 10 : prev.xp,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        activeDates: appendActiveDate(prev.activeDates, streak.lastActiveDate),
      };
    });
  }, []);

  const recordQuizResult = useCallback(
    (params: {
      chapterId: string;
      score: number;
      totalQuestions: number;
      highestTpAnsweredCorrectly: TpLevel;
    }) => {
      const safeTotal = Math.max(1, params.totalQuestions);
      const safeScore = Math.max(0, Math.min(safeTotal, params.score));
      const xpEarned = 15 + safeScore * 10;

      setProgress((prev) => {
        const existing = prev.quizScores[params.chapterId];
        const nextBest = existing ? Math.max(existing.bestScore, safeScore) : safeScore;
        const nextTp: TpLevel = existing
          ? (Math.max(existing.highestTp, params.highestTpAnsweredCorrectly) as TpLevel)
          : params.highestTpAnsweredCorrectly;

        const nextRecord: QuizScoreRecord = {
          chapterId: params.chapterId,
          bestScore: nextBest,
          totalQuestions: safeTotal,
          lastScore: safeScore,
          highestTp: nextTp,
          attempts: (existing?.attempts ?? 0) + 1,
          updatedAt: new Date().toISOString(),
        };

        const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate);
        return {
          ...prev,
          quizScores: {
            ...prev.quizScores,
            [params.chapterId]: nextRecord,
          },
          xp: prev.xp + xpEarned,
          streakDays: streak.streakDays,
          lastActiveDate: streak.lastActiveDate,
          activeDates: appendActiveDate(prev.activeDates, streak.lastActiveDate),
        };
      });

      return { xpEarned };
    },
    []
  );

  const recordUasaResult = useCallback(
    (params: {
      paperId: string;
      year: YearLevel;
      score: number;
      totalMarks: number;
      mode?: UasaMode;
      methodMarksEarned?: number;
      answerMarksEarned?: number;
      answeredCount?: number;
    }) => {
      const safeTotal = Math.max(1, params.totalMarks);
      const safeScore = Math.max(0, Math.min(safeTotal, params.score));
      const percentage = Math.round((safeScore / safeTotal) * 100);
      const record: UasaResultRecord = {
        paperId: params.paperId,
        year: params.year,
        score: safeScore,
        totalMarks: safeTotal,
        percentage,
        grade: computeUasaGrade(percentage),
        completedAt: new Date().toISOString(),
        ...(params.mode ? { mode: params.mode } : {}),
        ...(typeof params.methodMarksEarned === 'number' && Number.isFinite(params.methodMarksEarned)
          ? { methodMarksEarned: Math.max(0, params.methodMarksEarned) }
          : {}),
        ...(typeof params.answerMarksEarned === 'number' && Number.isFinite(params.answerMarksEarned)
          ? { answerMarksEarned: Math.max(0, params.answerMarksEarned) }
          : {}),
        ...(typeof params.answeredCount === 'number' && Number.isFinite(params.answeredCount)
          ? { answeredCount: Math.max(0, Math.floor(params.answeredCount)) }
          : {}),
      };

      // Guard: never persist a Grade E record or award XP when zero questions were answered
      if (typeof params.answeredCount === 'number' && params.answeredCount === 0) {
        return record;
      }

      const xpEarned = 40 + Math.round(percentage / 2);

      setProgress((prev) => {
        const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate);
        return {
          ...prev,
          uasaResults: [record, ...prev.uasaResults].slice(0, 20),
          xp: prev.xp + xpEarned,
          streakDays: streak.streakDays,
          lastActiveDate: streak.lastActiveDate,
          activeDates: appendActiveDate(prev.activeDates, streak.lastActiveDate),
        };
      });

      return record;
    },
    []
  );

  const recordQuestStageResult = useCallback(
    (params: {
      stageId: string;
      correctCount: number;
      totalQuestions: number;
      hintsUsed: number;
      xpReward: number;
    }) => {
      const safeTotal = Math.max(1, params.totalQuestions);
      const safeCorrect = Math.max(0, Math.min(safeTotal, params.correctCount));
      const accuracy = Math.round((safeCorrect / safeTotal) * 100);
      let stars: 1 | 2 | 3 = 1;
      if (accuracy >= 90 && params.hintsUsed <= 1) {
        stars = 3;
      } else if (accuracy >= 70) {
        stars = 2;
      }
      const xpEarned = Math.max(20, Math.round((params.xpReward * stars) / 3));

      setProgress((prev) => {
        const prevStars = prev.quest.stageStars[params.stageId] ?? 0;
        const prevAcc = prev.quest.stageBestAccuracy[params.stageId] ?? 0;
        const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate);
        return {
          ...prev,
          xp: prev.xp + xpEarned,
          streakDays: streak.streakDays,
          lastActiveDate: streak.lastActiveDate,
          activeDates: appendActiveDate(prev.activeDates, streak.lastActiveDate),
          quest: {
            ...prev.quest,
            stageStars: {
              ...prev.quest.stageStars,
              [params.stageId]: Math.max(prevStars, stars) as 1 | 2 | 3,
            },
            stageBestAccuracy: {
              ...prev.quest.stageBestAccuracy,
              [params.stageId]: Math.max(prevAcc, accuracy),
            },
          },
        };
      });

      return { stars, accuracy, xpEarned };
    },
    []
  );

  const setQuestSoundEnabled = useCallback((enabled: boolean) => {
    setProgress((prev) => ({
      ...prev,
      quest: { ...prev.quest, soundEnabled: enabled },
    }));
  }, []);

  const setQuestUnlockAll = useCallback((enabled: boolean) => {
    setProgress((prev) => ({
      ...prev,
      quest: { ...prev.quest, unlockAllMode: enabled },
    }));
  }, []);

  const setQuestPlacementResult = useCallback((recommendedWorld: WorldId, completed = true) => {
    if (!completed) {
      return;
    }
    setProgress((prev) => {
      const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate);
      return {
        ...prev,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        activeDates: appendActiveDate(prev.activeDates, streak.lastActiveDate),
        quest: {
          ...prev.quest,
          recommendedWorld,
          placementCompleted: true,
        },
      };
    });
  }, []);

  const setQuestAvatar = useCallback((avatarId: AvatarId) => {
    setProgress((prev) => ({
      ...prev,
      quest: { ...prev.quest, avatarId },
    }));
  }, []);

  const recordArcadeResult = useCallback(
    (params: {
      gameId: ArcadeGameId;
      score: number;
      stars: 1 | 2 | 3;
      xpReward: number;
    }) => {
      const safeScore = Number.isFinite(params.score) ? Math.max(0, Math.round(params.score)) : 0;
      const safeStars: 1 | 2 | 3 = params.stars === 3 ? 3 : params.stars === 2 ? 2 : 1;
      const safeXpReward = Number.isFinite(params.xpReward) ? Math.max(0, params.xpReward) : 0;
      const xpEarned = Math.max(15, Math.round((safeXpReward * safeStars) / 3));
      const existing = progressRef.current.quest.arcadeRecords[params.gameId];
      const isNewBest = !existing || safeScore > existing.bestScore;
      const nowIso = new Date().toISOString();

      setProgress((prev) => {
        const prevRec = prev.quest.arcadeRecords[params.gameId];
        const nextRec: ArcadeGameRecord = {
          bestScore: prevRec ? Math.max(prevRec.bestScore, safeScore) : safeScore,
          bestStars: prevRec
            ? (Math.max(prevRec.bestStars, safeStars) as 1 | 2 | 3)
            : safeStars,
          plays: (prevRec?.plays ?? 0) + 1,
          lastPlayedAt: nowIso,
        };
        const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate);
        return {
          ...prev,
          xp: prev.xp + xpEarned,
          streakDays: streak.streakDays,
          lastActiveDate: streak.lastActiveDate,
          activeDates: appendActiveDate(prev.activeDates, streak.lastActiveDate),
          quest: {
            ...prev.quest,
            arcadeRecords: {
              ...prev.quest.arcadeRecords,
              [params.gameId]: nextRec,
            },
          },
        };
      });

      return { xpEarned, isNewBest };
    },
    []
  );

  const recordSkillAttempt = useCallback((params: SkillAttemptInput) => {
    const now = params.now ?? new Date();
    const dateKey = params.dateKey ?? getLocalDateKey(now);
    const preview = applySkillAttempt(progressRef.current.skillMastery, {
      ...params,
      now,
      dateKey,
    });

    setProgress((prev) => {
      const result = applySkillAttempt(prev.skillMastery, {
        ...params,
        now,
        dateKey,
      });
      const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate, now);
      const eventsToAdd: LearningEvent[] = [
        {
          type: 'question_answered',
          timestamp: now.toISOString(),
          skillId: params.skillId,
          correct: params.correct,
          hintLevel: params.hintLevel,
          ...(params.errorType ? { errorType: params.errorType } : {}),
          ...(typeof params.durationMs === 'number' ? { durationMs: params.durationMs } : {}),
        },
      ];
      if (params.wasCorrection && params.correct) {
        eventsToAdd.push({
          type: 'correction_completed',
          timestamp: now.toISOString(),
          skillId: params.skillId,
          correct: true,
        });
      }
      if (result.leveledUpToGreen) {
        eventsToAdd.push({
          type: 'skill_mastered',
          timestamp: now.toISOString(),
          skillId: params.skillId,
          correct: true,
        });
      }
      const bonusXp =
        (params.correct ? 5 : 0) +
        (params.wasCorrection && params.correct ? 3 : 0) +
        (result.leveledUpToGreen ? 25 : 0);

      return {
        ...prev,
        xp: prev.xp + bonusXp,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        activeDates: appendActiveDate(prev.activeDates, dateKey),
        strategyStars: prev.strategyStars + (params.usedVisualStrategy ? 1 : 0),
        correctionStars: prev.correctionStars + (params.wasCorrection && params.correct ? 1 : 0),
        skillMastery: result.nextMastery,
        learningEvents: appendLearningEvents(prev.learningEvents, eventsToAdd),
      };
    });

    return {
      leveledUpToGreen: preview.leveledUpToGreen,
      leveledUpToYellow: preview.leveledUpToYellow,
      status: preview.updatedRecord.status,
    };
  }, []);

  const saveActiveSession = useCallback((session: ActiveGameSession) => {
    setProgress((prev) => {
      const merged: Record<string, ActiveGameSession> = {
        ...prev.activeSessions,
        [session.id]: {
          ...session,
          updatedAt: session.updatedAt || new Date().toISOString(),
        },
      };
      const entries = Object.entries(merged)
        .sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt))
        .slice(0, MAX_ACTIVE_SESSIONS);
      const nextSessions: Record<string, ActiveGameSession> = {};
      for (const [k, v] of entries) {
        nextSessions[k] = v;
      }
      return {
        ...prev,
        activeSessions: nextSessions,
        activeDates: appendActiveDate(prev.activeDates, getLocalDateKey()),
      };
    });
  }, []);

  const clearActiveSession = useCallback((sessionId: string) => {
    setProgress((prev) => {
      if (!(sessionId in prev.activeSessions)) return prev;
      const nextSessions = { ...prev.activeSessions };
      delete nextSessions[sessionId];
      return {
        ...prev,
        activeSessions: nextSessions,
      };
    });
  }, []);

  const saveDiagnosticResult = useCallback((result: DiagnosticResult) => {
    setProgress((prev) => {
      const now = new Date();
      const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate, now);
      const isFirstDiagnostic = prev.diagnosticResult === null;
      const baseTuition = prev.tuition ?? { ...DEFAULT_TUITION_PROGRESS, completedClasses: {} };
      const tokenCredit = isFirstDiagnostic
        ? computeTokenCredit({
            tuition: baseTuition,
            requested: 1,
            todayKey: streak.lastActiveDate,
          })
        : null;
      return {
        ...prev,
        diagnosticResult: result,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        activeDates: appendActiveDate(prev.activeDates, streak.lastActiveDate),
        tuition: tokenCredit
          ? {
              ...baseTuition,
              tokens: tokenCredit.nextTokens,
              totalTokensEarned: tokenCredit.nextTotalEarned,
              tokensEarnedToday: tokenCredit.nextEarnedToday,
              tokensEarnedDateKey: tokenCredit.nextDateKey,
            }
          : baseTuition,
        quest: {
          ...prev.quest,
          recommendedWorld: result.recommendedWorld,
          placementCompleted: true,
        },
        learningEvents: appendLearningEvents(prev.learningEvents, [
          {
            type: 'diagnostic_completed',
            timestamp: result.completedAt || now.toISOString(),
            gameId: result.recommendedGameId,
          },
        ]),
      };
    });
  }, []);

  const updateDailyMission = useCallback((patch: Partial<DailyMissionProgress>) => {
    setProgress((prev) => {
      const now = new Date();
      const todayKey = getLocalDateKey(now);
      const base: DailyMissionProgress =
        prev.dailyMission && prev.dailyMission.dateKey === todayKey
          ? prev.dailyMission
          : {
              dateKey: todayKey,
              reviewDone: false,
              skillGameDone: false,
              wordProblemDone: false,
              reflectionText: '',
              reflectionStrategy: '',
              completedAt: null,
              minutesLogged: 0,
            };
      const merged: DailyMissionProgress = {
        ...base,
        ...patch,
        dateKey: patch.dateKey ?? base.dateKey,
      };
      const allDone = merged.reviewDone && merged.skillGameDone && merged.wordProblemDone;
      const justCompleted = allDone && !base.completedAt;
      if (justCompleted && !merged.completedAt) {
        merged.completedAt = now.toISOString();
      }
      const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate, now);
      return {
        ...prev,
        dailyMission: merged,
        xp: prev.xp + (justCompleted ? 35 : 0),
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        activeDates: appendActiveDate(prev.activeDates, merged.dateKey),
        learningEvents: justCompleted
          ? appendLearningEvents(prev.learningEvents, [
              { type: 'mission_completed', timestamp: now.toISOString() },
            ])
          : prev.learningEvents,
      };
    });
  }, []);

  const recordLearningEvent = useCallback((event: Omit<LearningEvent, 'timestamp'>) => {
    const fullEvent: LearningEvent = {
      ...event,
      timestamp: new Date().toISOString(),
    };
    setProgress((prev) => ({
      ...prev,
      activeDates: appendActiveDate(prev.activeDates, getLocalDateKey()),
      learningEvents: appendLearningEvents(prev.learningEvents, [fullEvent]),
    }));
  }, []);

  const addPracticeMinutes = useCallback((minutes: number) => {
    if (!Number.isFinite(minutes) || minutes <= 0) return;
    const safeMinutes = Math.min(180, minutes);
    setProgress((prev) => {
      const todayKey = getLocalDateKey();
      const updatedMission =
        prev.dailyMission && prev.dailyMission.dateKey === todayKey
          ? {
              ...prev.dailyMission,
              minutesLogged: Math.round((prev.dailyMission.minutesLogged + safeMinutes) * 10) / 10,
            }
          : prev.dailyMission;
      return {
        ...prev,
        totalPracticeMinutes: Math.round((prev.totalPracticeMinutes + safeMinutes) * 10) / 10,
        dailyMission: updatedMission,
        activeDates: appendActiveDate(prev.activeDates, todayKey),
      };
    });
  }, []);

  const exportProgress = useCallback(() => {
    return exportProgressJson(progressRef.current);
  }, []);

  const importProgress = useCallback((rawJson: string): { ok: boolean; error?: string } => {
    const result = importProgressJson(rawJson);
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    setProgress(result.progress);
    return { ok: true };
  }, []);

  const pbdSummary = useMemo(
    () => computePbdBand(progress.quizScores),
    [progress.quizScores]
  );

  const getPbdForChapters = useCallback(
    (chapterIds: string[]) => computePbdBand(progress.quizScores, chapterIds),
    [progress.quizScores]
  );

  const resetAllProgress = useCallback(() => {
    setProgress({
      ...clearStoredProgress(true),
      yearChosen: false,
      dataVersion: CURRENT_DATA_VERSION,
      legacyNoticePending: false,
    });
  }, []);

  const dismissLegacyNotice = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      dataVersion: CURRENT_DATA_VERSION,
      legacyNoticePending: false,
    }));
  }, []);

  const createProfile = useCallback((name: string) => {
    const res = createChildProfile(name);
    setVault(res.vault);
    setProgress(res.progress);
  }, []);

  const switchProfile = useCallback((profileId: string) => {
    const res = switchChildProfile(profileId);
    if (!res) return;
    setVault(res.vault);
    setProgress(res.progress);
  }, []);

  const renameProfile = useCallback((profileId: string, name: string) => {
    const nextVault = renameChildProfile(profileId, name);
    setVault(nextVault);
    if (profileId === nextVault.activeProfileId) {
      const cleanName = name.trim().slice(0, 40);
      setProgress((prev) => ({ ...prev, profileName: cleanName }));
    }
  }, []);

  const deleteProfile = useCallback((profileId: string): boolean => {
    const res = deleteChildProfile(profileId);
    if (!res) return false;
    setVault(res.vault);
    setProgress(res.progress);
    return true;
  }, []);

  const setParentPin = useCallback((pin: string) => {
    const nextHash = setParentPinHash(pin);
    setVault((prev) => ({ ...prev, parentPinHash: nextHash }));
  }, []);

  const verifyParentPin = useCallback((pin: string): boolean => {
    return verifyStoredParentPin(pin);
  }, []);

  const markBackupExported = useCallback(() => {
    setProgress((prev) => ({ ...prev, lastExportAt: new Date().toISOString() }));
  }, []);

  const recordTuitionClassComplete = useCallback(
    (params: {
      skillId: SkillId;
      examCorrect: number;
      examTotal: number;
      minutesSpent?: number;
    }): { tokensEarned: number; xpEarned: number; isFirstCompletion: boolean } => {
      const prev = progressRef.current;
      const now = new Date();
      const nowIso = now.toISOString();
      const todayKey = getLocalDateKey(now);
      const baseTuition = prev.tuition ?? { ...DEFAULT_TUITION_PROGRESS, completedClasses: {} };
      const existing = baseTuition.completedClasses[params.skillId];
      const isFirstCompletion = !existing;
      const requestedTokens = isFirstCompletion
        ? TUITION_TOKEN_REWARD_FIRST
        : TUITION_TOKEN_REWARD_REPEAT;
      const tokenCredit = computeTokenCredit({
        tuition: baseTuition,
        requested: requestedTokens,
        todayKey,
      });
      const xpEarned = isFirstCompletion ? 50 : 25;
      const mins =
        typeof params.minutesSpent === 'number' && Number.isFinite(params.minutesSpent)
          ? Math.max(0, Math.min(120, params.minutesSpent))
          : 10;

      const safeTotal = Math.max(1, Math.floor(params.examTotal));
      const safeScore = Math.max(0, Math.min(safeTotal, Math.floor(params.examCorrect)));
      const nextRecord: TuitionClassRecord = {
        skillId: params.skillId,
        completedCount: (existing?.completedCount ?? 0) + 1,
        lastCompletedAt: nowIso,
        bestExamScore: Math.max(existing?.bestExamScore ?? 0, safeScore),
        examTotal: safeTotal,
      };

      setProgress((current) => {
        const curTuition = current.tuition ?? { ...DEFAULT_TUITION_PROGRESS, completedClasses: {} };
        const streak = computeNextStreak(current.streakDays, current.lastActiveDate, now);
        const curExisting = curTuition.completedClasses[params.skillId];
        const curIsFirst = !curExisting;
        const curReq = curIsFirst ? TUITION_TOKEN_REWARD_FIRST : TUITION_TOKEN_REWARD_REPEAT;
        const credit = computeTokenCredit({
          tuition: curTuition,
          requested: curReq,
          todayKey: streak.lastActiveDate,
        });
        const curRec: TuitionClassRecord = {
          skillId: params.skillId,
          completedCount: (curExisting?.completedCount ?? 0) + 1,
          lastCompletedAt: nowIso,
          bestExamScore: Math.max(curExisting?.bestExamScore ?? 0, safeScore),
          examTotal: safeTotal,
        };
        return {
          ...current,
          xp: current.xp + (curIsFirst ? 50 : 25),
          totalPracticeMinutes: Math.round((current.totalPracticeMinutes + mins) * 10) / 10,
          streakDays: streak.streakDays,
          lastActiveDate: streak.lastActiveDate,
          activeDates: appendActiveDate(current.activeDates, streak.lastActiveDate),
          tuition: {
            ...curTuition,
            tokens: credit.nextTokens,
            totalTokensEarned: credit.nextTotalEarned,
            tokensEarnedToday: credit.nextEarnedToday,
            tokensEarnedDateKey: credit.nextDateKey,
            completedClasses: {
              ...curTuition.completedClasses,
              [params.skillId]: curRec,
            },
          },
          learningEvents: appendLearningEvents(current.learningEvents, [
            {
              type: 'tuition_class_completed',
              timestamp: nowIso,
              skillId: params.skillId,
              correct: safeScore * 2 >= safeTotal,
            },
          ]),
        };
      });

      // Keep local return aligned even before React flushes state
      void nextRecord;
      return {
        tokensEarned: tokenCredit.earned,
        xpEarned,
        isFirstCompletion,
      };
    },
    []
  );

  const awardTuitionTokens = useCallback((amount: number): number => {
    const prev = progressRef.current;
    const todayKey = getLocalDateKey();
    const baseTuition = prev.tuition ?? { ...DEFAULT_TUITION_PROGRESS, completedClasses: {} };
    const credit = computeTokenCredit({
      tuition: baseTuition,
      requested: amount,
      todayKey,
    });
    if (credit.earned > 0) {
      setProgress((current) => {
        const curTuition = current.tuition ?? { ...DEFAULT_TUITION_PROGRESS, completedClasses: {} };
        const curCredit = computeTokenCredit({
          tuition: curTuition,
          requested: amount,
          todayKey: getLocalDateKey(),
        });
        return {
          ...current,
          tuition: {
            ...curTuition,
            tokens: curCredit.nextTokens,
            totalTokensEarned: curCredit.nextTotalEarned,
            tokensEarnedToday: curCredit.nextEarnedToday,
            tokensEarnedDateKey: curCredit.nextDateKey,
          },
        };
      });
    }
    return credit.earned;
  }, []);

  const redeemArcadePass = useCallback((): { ok: boolean; activePassUntil: number | null } => {
    const prev = progressRef.current;
    const baseTuition = prev.tuition ?? { ...DEFAULT_TUITION_PROGRESS, completedClasses: {} };
    if (baseTuition.tokens < 1) {
      return { ok: false, activePassUntil: baseTuition.activePassUntil };
    }
    const nowMs = Date.now();
    const anchor =
      baseTuition.activePassUntil && baseTuition.activePassUntil > nowMs
        ? baseTuition.activePassUntil
        : nowMs;
    const nextUntil = anchor + ARCADE_PASS_DURATION_MS;
    const nowIso = new Date(nowMs).toISOString();

    setProgress((current) => {
      const curTuition = current.tuition ?? { ...DEFAULT_TUITION_PROGRESS, completedClasses: {} };
      if (curTuition.tokens < 1) return current;
      const curAnchor =
        curTuition.activePassUntil && curTuition.activePassUntil > nowMs
          ? curTuition.activePassUntil
          : nowMs;
      return {
        ...current,
        tuition: {
          ...curTuition,
          tokens: curTuition.tokens - 1,
          activePassUntil: curAnchor + ARCADE_PASS_DURATION_MS,
        },
        learningEvents: appendLearningEvents(current.learningEvents, [
          {
            type: 'arcade_pass_redeemed',
            timestamp: nowIso,
          },
        ]),
      };
    });

    return { ok: true, activePassUntil: nextUntil };
  }, []);

  const recordMistakeEntries = useCallback(
    (entries: Array<Omit<MistakeClinicEntry, 'recordedAt' | 'fixedAt'>>) => {
      if (entries.length === 0) return;
      const nowIso = new Date().toISOString();
      setProgress((current) => {
        const curTuition = current.tuition ?? {
          ...DEFAULT_TUITION_PROGRESS,
          completedClasses: {},
          mistakeQueue: [],
        };
        const queue = [...(curTuition.mistakeQueue ?? [])];
        const newEvents: LearningEvent[] = [];

        for (const entry of entries) {
          const idx = queue.findIndex((m) => m.id === entry.id);
          const nextEntry: MistakeClinicEntry = {
            ...entry,
            recordedAt: nowIso,
            fixedAt: null,
          };
          if (idx >= 0) {
            queue.splice(idx, 1);
          }
          queue.unshift(nextEntry);
          newEvents.push({
            type: 'mistake_recorded',
            timestamp: nowIso,
            skillId: entry.skillId,
            errorType: entry.errorType,
            correct: false,
          });
        }

        return {
          ...current,
          tuition: {
            ...curTuition,
            mistakeQueue: queue.slice(0, 40),
          },
          learningEvents: appendLearningEvents(current.learningEvents, newEvents),
        };
      });
    },
    []
  );

  const markMistakeFixed = useCallback(
    (mistakeId: string): { bonusTokenEarned: number } => {
      const prev = progressRef.current;
      const prevTuition = prev.tuition ?? {
        ...DEFAULT_TUITION_PROGRESS,
        completedClasses: {},
        mistakeQueue: [],
        mistakesFixedCount: 0,
      };
      const target = (prevTuition.mistakeQueue ?? []).find((m) => m.id === mistakeId);
      if (!target || target.fixedAt !== null) {
        return { bonusTokenEarned: 0 };
      }

      const nextFixedCount = (prevTuition.mistakesFixedCount ?? 0) + 1;
      const earnedBonusReq = nextFixedCount % 3 === 0 ? 1 : 0;
      const todayKey = getLocalDateKey();
      const creditPreview = computeTokenCredit({
        tuition: prevTuition,
        requested: earnedBonusReq,
        todayKey,
      });
      const nowIso = new Date().toISOString();

      setProgress((current) => {
        const curTuition = current.tuition ?? {
          ...DEFAULT_TUITION_PROGRESS,
          completedClasses: {},
          mistakeQueue: [],
          mistakesFixedCount: 0,
        };
        const queue = curTuition.mistakeQueue ?? [];
        const existing = queue.find((m) => m.id === mistakeId);
        if (!existing || existing.fixedAt !== null) return current;

        const updatedFixedCount = (curTuition.mistakesFixedCount ?? 0) + 1;
        const req = updatedFixedCount % 3 === 0 ? 1 : 0;
        const credit = computeTokenCredit({
          tuition: curTuition,
          requested: req,
          todayKey: getLocalDateKey(),
        });

        return {
          ...current,
          correctionStars: current.correctionStars + 1,
          tuition: {
            ...curTuition,
            tokens: credit.nextTokens,
            totalTokensEarned: credit.nextTotalEarned,
            tokensEarnedToday: credit.nextEarnedToday,
            tokensEarnedDateKey: credit.nextDateKey,
            mistakesFixedCount: updatedFixedCount,
            mistakeQueue: queue.map((m) =>
              m.id === mistakeId ? { ...m, fixedAt: nowIso } : m
            ),
          },
          learningEvents: appendLearningEvents(current.learningEvents, [
            {
              type: 'mistake_fixed',
              timestamp: nowIso,
              skillId: existing.skillId,
              correct: true,
            },
          ]),
        };
      });

      return { bonusTokenEarned: creditPreview.earned };
    },
    []
  );

  const yearChosen = Boolean(progress.yearChosen || progress.onboardingCompleted);

  const value = useMemo<AppContextValue>(
    () => ({
      progress,
      lang: progress.lang,
      theme: progress.theme,
      selectedYear: progress.selectedYear,
      yearChosen,
      profiles: vault.profiles,
      activeProfileId: vault.activeProfileId,
      hasParentPin: Boolean(vault.parentPinHash),
      t: UI_STRINGS[progress.lang],
      pbdSummary,
      setLang,
      toggleLang,
      setTheme,
      toggleTheme,
      setSelectedYear,
      markNoteCompleted,
      toggleFlashcardMastered,
      recordQuizResult,
      recordUasaResult,
      recordQuestStageResult,
      setQuestSoundEnabled,
      setQuestUnlockAll,
      setQuestPlacementResult,
      setQuestAvatar,
      recordArcadeResult,
      getPbdForChapters,
      resetAllProgress,
      dismissLegacyNotice,
      completeOnboarding,
      setProfileName,
      recordSkillAttempt,
      saveActiveSession,
      clearActiveSession,
      saveDiagnosticResult,
      updateDailyMission,
      recordLearningEvent,
      addPracticeMinutes,
      exportProgress,
      importProgress,
      createProfile,
      switchProfile,
      renameProfile,
      deleteProfile,
      setParentPin,
      verifyParentPin,
      markBackupExported,
      recordTuitionClassComplete,
      awardTuitionTokens,
      redeemArcadePass,
      recordMistakeEntries,
      markMistakeFixed,
    }),
    [
      progress,
      yearChosen,
      vault,
      pbdSummary,
      setLang,
      toggleLang,
      setTheme,
      toggleTheme,
      setSelectedYear,
      markNoteCompleted,
      toggleFlashcardMastered,
      recordQuizResult,
      recordUasaResult,
      recordQuestStageResult,
      setQuestSoundEnabled,
      setQuestUnlockAll,
      setQuestPlacementResult,
      setQuestAvatar,
      recordArcadeResult,
      getPbdForChapters,
      resetAllProgress,
      dismissLegacyNotice,
      completeOnboarding,
      setProfileName,
      recordSkillAttempt,
      saveActiveSession,
      clearActiveSession,
      saveDiagnosticResult,
      updateDailyMission,
      recordLearningEvent,
      addPracticeMinutes,
      exportProgress,
      importProgress,
      createProfile,
      switchProfile,
      renameProfile,
      deleteProfile,
      setParentPin,
      verifyParentPin,
      markBackupExported,
      recordTuitionClassComplete,
      awardTuitionTokens,
      redeemArcadePass,
      recordMistakeEntries,
      markMistakeFixed,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useOptionalApp(): AppContextValue | null {
  return useContext(AppContext);
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
