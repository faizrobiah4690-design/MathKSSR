import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { UI_STRINGS, type UiStrings } from '../i18n/ui';
import type {
  ArcadeGameId,
  ArcadeGameRecord,
  AvatarId,
  Lang,
  QuizScoreRecord,
  StudentProgress,
  Theme,
  TpLevel,
  UasaResultRecord,
  WorldId,
  YearLevel,
} from '../types/math';
import {
  applyThemeToDocument,
  clearStoredProgress,
  computeNextStreak,
  computePbdBand,
  computeUasaGrade,
  readProgress,
  writeProgress,
} from '../utils/storage';

interface PbdSummary {
  tp: TpLevel;
  averagePercent: number;
  attemptedChapters: number;
}

interface AppContextValue {
  progress: StudentProgress;
  lang: Lang;
  theme: Theme;
  selectedYear: YearLevel;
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
  setQuestPlacementResult: (recommendedWorld: WorldId) => void;
  setQuestAvatar: (avatarId: AvatarId) => void;
  recordArcadeResult: (params: {
    gameId: ArcadeGameId;
    score: number;
    stars: 1 | 2 | 3;
    xpReward: number;
  }) => { xpEarned: number; isNewBest: boolean };
  getPbdForChapters: (chapterIds: string[]) => PbdSummary;
  resetAllProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<StudentProgress>(() => readProgress());

  useEffect(() => {
    applyThemeToDocument(progress.theme);
    writeProgress(progress);
  }, [progress]);

  const setLang = useCallback((lang: Lang) => {
    setProgress((prev) => ({ ...prev, lang }));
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
    setProgress((prev) => ({ ...prev, selectedYear }));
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
        };
      });

      return { xpEarned };
    },
    []
  );

  const recordUasaResult = useCallback(
    (params: { paperId: string; year: YearLevel; score: number; totalMarks: number }) => {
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
      };

      const xpEarned = 40 + Math.round(percentage / 2);

      setProgress((prev) => {
        const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate);
        return {
          ...prev,
          uasaResults: [record, ...prev.uasaResults].slice(0, 20),
          xp: prev.xp + xpEarned,
          streakDays: streak.streakDays,
          lastActiveDate: streak.lastActiveDate,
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
          quest: {
            ...prev.quest,
            stageStars: {
              ...prev.quest.stageStars,
              [params.stageId]: (Math.max(prevStars, stars) as 1 | 2 | 3),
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

  const setQuestPlacementResult = useCallback((recommendedWorld: WorldId) => {
    setProgress((prev) => {
      const streak = computeNextStreak(prev.streakDays, prev.lastActiveDate);
      return {
        ...prev,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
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
      const existing = progress.quest.arcadeRecords[params.gameId];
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
    [progress.quest.arcadeRecords]
  );

  const pbdSummary = useMemo(
    () => computePbdBand(progress.quizScores),
    [progress.quizScores]
  );

  const getPbdForChapters = useCallback(
    (chapterIds: string[]) => computePbdBand(progress.quizScores, chapterIds),
    [progress.quizScores]
  );

  const resetAllProgress = useCallback(() => {
    setProgress(clearStoredProgress(true));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      progress,
      lang: progress.lang,
      theme: progress.theme,
      selectedYear: progress.selectedYear,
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
    }),
    [
      progress,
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
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
