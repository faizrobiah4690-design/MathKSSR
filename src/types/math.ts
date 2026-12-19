export type Lang = 'bm' | 'en';
export type Theme = 'light' | 'dark';
export type YearLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type TpLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface BilingualText {
  bm: string;
  en: string;
}

export type StrandId =
  | 'numbers'
  | 'fractions'
  | 'money'
  | 'time'
  | 'measurement'
  | 'geometry'
  | 'coordinates'
  | 'data';

export type LabId =
  | 'place-value'
  | 'fractions'
  | 'ringgit'
  | 'clock'
  | 'measurement'
  | 'geometry'
  | 'coordinates-ratio'
  | 'data-probability';

export type KssrAreaId =
  | 'numbers-ops'
  | 'measurement-geometry'
  | 'relationship-algebra'
  | 'statistics-probability'
  | 'discrete';

export type MathToken =
  | { type: 'text'; value: string }
  | { type: 'frac'; numerator: string; denominator: string }
  | { type: 'mixed'; whole: string; numerator: string; denominator: string }
  | { type: 'sup'; base: string; exponent: string }
  | {
      type: 'lazim';
      operator: '+' | '-' | '×' | '÷';
      top: string;
      bottom: string;
      result?: string;
      carry?: string;
    };

export interface LazimLayout {
  operator: '+' | '-' | '×' | '÷';
  top: string;
  bottom: string;
  result: string;
  carry?: string;
  caption?: BilingualText;
}

export interface NoteBlock {
  id: string;
  heading: BilingualText;
  body: BilingualText;
  formula?: string;
  keyPoints?: BilingualText[];
  lazim?: LazimLayout;
  table?: {
    headers: BilingualText[];
    rows: string[][];
  };
}

export interface WorkedExampleStep {
  title: BilingualText;
  math?: string;
  explanation: BilingualText;
  markHint?: BilingualText;
}

export interface WorkedExample {
  id: string;
  title: BilingualText;
  problem: BilingualText;
  problemMath?: string;
  tpLevel?: 2 | 3 | 4 | 5 | 6;
  steps: WorkedExampleStep[];
  finalAnswer: BilingualText;
  finalMath?: string;
}

export interface TipCard {
  id: string;
  kind: 'tip' | 'mistake' | 'kbat';
  title: BilingualText;
  content: BilingualText;
  example?: string;
}

export interface Flashcard {
  id: string;
  front: BilingualText;
  frontMath?: string;
  back: BilingualText;
  backMath?: string;
  hint?: BilingualText;
}

export interface QuizQuestion {
  id: string;
  tpLevel: 2 | 3 | 4 | 5 | 6;
  prompt: BilingualText;
  promptMath?: string;
  options: BilingualText[];
  optionMaths?: (string | undefined)[];
  correctIndex: number;
  explanation: BilingualText;
  steps?: BilingualText[];
}

export interface ChapterData {
  id: string;
  year: YearLevel;
  strandId: StrandId;
  kssrArea: KssrAreaId;
  labId: LabId;
  dskpCode: string;
  title: BilingualText;
  subtitle: BilingualText;
  learningObjectives: BilingualText[];
  estimatedMinutes: number;
  notes: NoteBlock[];
  workedExamples: WorkedExample[];
  tips: TipCard[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}

export interface GlossaryTerm {
  id: string;
  term: BilingualText;
  definition: BilingualText;
  example?: string;
  strandId: StrandId;
  years: YearLevel[];
}

export interface FormulaEntry {
  id: string;
  title: BilingualText;
  formula: string;
  explanation: BilingualText;
  strandId: StrandId;
  years: YearLevel[];
}

export interface UasaMarkingStep {
  step: BilingualText;
  marks: number;
}

export interface UasaQuestion {
  id: string;
  section: 'A' | 'B';
  questionNumber: number;
  strandId: StrandId;
  marks: number;
  tpLevel: 2 | 3 | 4 | 5 | 6;
  prompt: BilingualText;
  promptMath?: string;
  options: BilingualText[];
  optionMaths?: (string | undefined)[];
  correctIndex: number;
  markingScheme: UasaMarkingStep[];
  explanation: BilingualText;
}

export interface UasaPaper {
  id: string;
  year: YearLevel;
  title: BilingualText;
  subtitle: BilingualText;
  durationMinutes: number;
  totalMarks: number;
  questions: UasaQuestion[];
}

export interface MediaCredit {
  id: string;
  title: string;
  author: string;
  license: string;
  sourceUrl: string;
  kind: 'image' | 'video';
  localPath: string;
}

export interface StrandMediaBundle {
  strandId: StrandId;
  imagePath: string;
  imageCreditId: string;
  videoPath: string;
  posterPath: string;
  videoCreditId: string;
  alt: BilingualText;
  videoCaption: BilingualText;
  realWorldNote: BilingualText;
}

export interface QuizScoreRecord {
  chapterId: string;
  bestScore: number;
  totalQuestions: number;
  lastScore: number;
  highestTp: TpLevel;
  attempts: number;
  updatedAt: string;
}

export interface UasaResultRecord {
  paperId: string;
  year: YearLevel;
  score: number;
  totalMarks: number;
  percentage: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'E';
  completedAt: string;
}

export type WorldId = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type AvatarId =
  | 'kira-bot'
  | 'kancil'
  | 'harimau'
  | 'enggang'
  | 'penyu'
  | 'angkasawan';

export type ArcadeGameId =
  | 'kira-epal'
  | 'bayangan-corak'
  | 'memori-math'
  | 'labirin-nombor'
  | 'congkak'
  | 'batu-seremban'
  | 'sudoku-mini'
  | 'kilat-sifir'
  | 'arena-ox';

export type ArcadeAgeBand = 'preschool' | 'tahap1' | 'tahap2' | 'heritage';

export type ArcadeDifficulty = 'easy' | 'medium' | 'hard';

export interface ArcadeGameRecord {
  bestScore: number;
  bestStars: 1 | 2 | 3;
  plays: number;
  lastPlayedAt: string;
}

export interface ArcadeGameMeta {
  id: ArcadeGameId;
  ageBand: ArcadeAgeBand;
  ageRange: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  skillFocus: BilingualText;
  inspirationNote: BilingualText;
  xpBase: number;
  supportsTwoPlayer?: boolean;
  linkedLabId?: LabId;
}

export type QuestVisualSpec =
  | {
      kind: 'ten-frame';
      count: number;
      highlightCount?: number;
      compareCount?: number;
      max?: 10 | 20;
    }
  | {
      kind: 'number-line';
      min: number;
      max: number;
      start: number;
      jump: number;
      showJump?: boolean;
      markers?: number[];
      maskValue?: number;
    }
  | {
      kind: 'base-ten';
      value: number;
      secondValue?: number;
      operation?: '+' | '-';
      showRegroup?: boolean;
    }
  | {
      kind: 'array-groups';
      rows: number;
      cols: number;
      mode: 'multiply' | 'divide';
      remainder?: number;
    }
  | {
      kind: 'fraction-visual';
      mode: 'bar' | 'pie' | 'grid100' | 'area-mul';
      num: number;
      den: number;
      num2?: number;
      den2?: number;
    }
  | {
      kind: 'money-clock';
      mode: 'money' | 'clock';
      notes?: number[];
      coins?: number[];
      hour?: number;
      minute?: number;
      is24h?: boolean;
    }
  | {
      kind: 'geometry-grid';
      mode: 'rect' | 'circle' | 'polygon';
      width?: number;
      height?: number;
      radius?: number;
      sides?: number;
      highlight?: 'perimeter' | 'area' | 'radius' | 'diameter';
    }
  | {
      kind: 'data-bars';
      mode: 'bars' | 'probability';
      values?: { label: string; value: number }[];
      highlightStat?: 'mode' | 'median' | 'range' | 'mean';
      likelihoodIndex?: 0 | 1 | 2 | 3 | 4;
    };

export interface QuestQuestion {
  id: string;
  prompt: BilingualText;
  promptMath?: string;
  visual: QuestVisualSpec;
  options: BilingualText[];
  correctIndex: number;
  hint1: BilingualText;
  hint2: BilingualText;
  explanation: BilingualText;
  stepTip?: BilingualText;
}

export interface QuestStage {
  id: string;
  worldId: WorldId;
  stageIndex: 1 | 2 | 3 | 4;
  globalOrder: number;
  isBoss: boolean;
  title: BilingualText;
  subtitle: BilingualText;
  skillTag: BilingualText;
  storyHook: BilingualText;
  questionCount: number;
  xpReward: number;
  linkedChapterId?: string;
  linkedLabId?: LabId;
}

export interface QuestWorld {
  id: WorldId;
  yearLabel: BilingualText;
  title: BilingualText;
  storyIntro: BilingualText;
  badgeName: BilingualText;
  accentTone: 'emerald' | 'amber';
  stages: QuestStage[];
}

export interface QuestProgress {
  stageStars: Record<string, 1 | 2 | 3>;
  stageBestAccuracy: Record<string, number>;
  soundEnabled: boolean;
  unlockAllMode: boolean;
  recommendedWorld: WorldId | null;
  placementCompleted: boolean;
  avatarId: AvatarId;
  arcadeRecords: Record<string, ArcadeGameRecord>;
}

export interface StudentProgress {
  lang: Lang;
  theme: Theme;
  selectedYear: YearLevel;
  completedNotes: string[];
  masteredFlashcards: string[];
  quizScores: Record<string, QuizScoreRecord>;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  uasaResults: UasaResultRecord[];
  quest: QuestProgress;
}
