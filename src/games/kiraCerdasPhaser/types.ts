import type { ArcadeDifficulty, BilingualText, Lang } from '../../types/math';

export type MathMode = 'add' | 'sub' | 'mul' | 'div' | 'mixed';
export type AdventureWorldId = 'pulau-tambah' | 'lembah-tolak' | 'hutan-sifir' | 'puncak-bahagi' | 'istana-campuran';
export type BasicOp = 'add' | 'sub' | 'mul' | 'div';
export type InputStyle = 'choices' | 'numpad';
export type AdaptiveTier = 1 | 2 | 3 | 4 | 5;

export interface VisualHint {
  kind: 'blocks' | 'grid';
  op: BasicOp;
  a: number;
  b: number;
  answer: number;
  rows?: number;
  cols?: number;
  captionBm: string;
  captionEn: string;
}

export interface MathQuestion {
  id: string;
  op: BasicOp;
  a: number;
  b: number;
  answer: number;
  prompt: string;
  choices: number[];
  tier: AdaptiveTier;
  sifirTable?: number;
  isRetry: boolean;
  hint: VisualHint;
}

export interface WeakQuestionEntry {
  id: string;
  op: BasicOp;
  a: number;
  b: number;
  tier: AdaptiveTier;
  misses: number;
  correctStreak: number;
  cooldown: number;
}

export interface SifirStat {
  correct: number;
  attempts: number;
}

export interface AdventureWorldRecord {
  stars: number;
  bestScore: number;
  cleared: boolean;
}

export interface AdventureProgress {
  unlockedCount: number; // 1..5
  worlds: Record<AdventureWorldId, AdventureWorldRecord>;
}

export interface PhaserSaveData {
  version: 1;
  bestScores: Record<MathMode, number>;
  bestStars: Record<MathMode, number>;
  totalStars: number;
  gamesPlayed: number;
  sifirMastery: Record<string, SifirStat>;
  weakQueue: WeakQuestionEntry[];
  muted: boolean;
  inputStyle: InputStyle;
  adventure: AdventureProgress;
}

export interface SessionState {
  mode: MathMode;
  level: ArcadeDifficulty;
  totalQuestions: number;
  questionIndex: number;
  adaptiveTier: AdaptiveTier;
  score: number;
  streak: number;
  bestStreak: number;
  firstTryCorrect: number;
  totalCorrect: number;
  totalMistakes: number;
  consecutiveWrong: number;
  currentAttemptsOnQuestion: number;
  lastOp: BasicOp | null;
  sameOpRun: number;
  currentQuestion: MathQuestion;
  weakQueue: WeakQuestionEntry[];
  sifirSessionStats: Record<string, SifirStat>;
  missedSummaries: string[];
  finished: boolean;
}

export interface AnswerOutcome {
  correct: boolean;
  pointsEarned: number;
  leveledUp: boolean;
  easedDown: boolean;
  streak: number;
  showHint: boolean;
  revealAndAdvance: boolean;
  sessionFinished: boolean;
  nextQuestion: MathQuestion | null;
}

export interface SessionResult {
  mode: MathMode;
  level: ArcadeDifficulty;
  score: number;
  stars: 1 | 2 | 3;
  accuracyPct: number;
  bestStreak: number;
  firstTryCorrect: number;
  totalQuestions: number;
  adaptiveTierReached: AdaptiveTier;
  missedSummaries: string[];
  sifirSessionStats: Record<string, SifirStat>;
  weakQueue: WeakQuestionEntry[];
}

export interface KiraCerdasPhaserBridge {
  initialDifficulty: ArcadeDifficulty;
  soundEnabled: boolean;
  lang: Lang;
  onScoreChange: (score: number, roundLabel?: string) => void;
  onSoundToggle?: (enabled: boolean) => void;
  onComplete: (result: {
    score: number;
    stars: 1 | 2 | 3;
    subtitle?: BilingualText;
    stats?: { label: BilingualText; value: string }[];
  }) => void;
}
