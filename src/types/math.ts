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
    rowsEn?: string[][];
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
  visual?: QuestVisualSpec;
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
  workedExample?: {
    problem: BilingualText;
    steps: BilingualText[];
    visual?: QuestVisualSpec;
  };
}

export interface FormulaEntry {
  id: string;
  title: BilingualText;
  formula: string;
  explanation: BilingualText;
  strandId: StrandId;
  years: YearLevel[];
  workedExample?: {
    problem: BilingualText;
    steps: BilingualText[];
    visual?: QuestVisualSpec;
  };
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

export type UasaMode = 'practice' | 'exam';

export interface UasaResultRecord {
  paperId: string;
  year: YearLevel;
  score: number;
  totalMarks: number;
  percentage: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'E';
  completedAt: string;
  mode?: UasaMode;
  methodMarksEarned?: number;
  answerMarksEarned?: number;
  answeredCount?: number;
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
  | 'arena-ox'
  | 'kira-cerdas-phaser'
  | 'super-kira-bros'
  | 'initial-k-genting'
  | 'kafe-kucing-kira';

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
  skillIds?: SkillId[];
  targetYears?: YearLevel[];
  isTimedOptional?: boolean;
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

export type SkillId =
  | 'counting_100'
  | 'place_value_tens_ones'
  | 'place_value_1000'
  | 'place_value_100k'
  | 'place_value_10m'
  | 'add_sub_20'
  | 'add_regrouping'
  | 'sub_borrow'
  | 'mul_concept'
  | 'sifir_2_9'
  | 'div_remainder'
  | 'mul_div_multidigit'
  | 'fractions_basic'
  | 'fractions_equiv_mixed'
  | 'fractions_ops'
  | 'decimals'
  | 'percentages_profit'
  | 'money_change'
  | 'clock_elapsed'
  | 'measurement_units'
  | 'shapes_angles_perimeter'
  | 'coords_ratio_data_prob'
  | 'word_problems_kbat';

export type ErrorType =
  | 'place_value'
  | 'forgot_regroup'
  | 'borrow_not_reduce'
  | 'operation_choice'
  | 'unit_error'
  | 'fraction_denominator'
  | 'reading_scale'
  | 'guessing'
  | 'off_by_one'
  | 'careless_calc';

export type MasteryTier = 'M-A' | 'M-B' | 'M-C';

export type MasteryStatus = 'unassessed' | 'red' | 'yellow' | 'green';

export type BlueprintEngineId =
  | 'E1'
  | 'E2'
  | 'E3'
  | 'E4'
  | 'E5'
  | 'E6'
  | 'E7'
  | 'E8'
  | 'E9'
  | 'E10';

export type GameLevelId = 1 | 2 | 3 | 4 | 5;

export interface SkillNode {
  id: SkillId;
  title: BilingualText;
  strandId: StrandId;
  years: YearLevel[];
  prerequisiteSkills: SkillId[];
  masteryTier: MasteryTier;
  primaryGameId: string;
  linkedChapterIds: string[];
  linkedStageIds: string[];
  linkedLabId: LabId;
  parentCoachingTip: Partial<Record<ErrorType | 'default', BilingualText>>;
}

export interface SkillMasteryRecord {
  skillId: SkillId;
  attempts: number;
  correct: number;
  freshQuestionIds: string[];
  sessionDates: string[];
  noFullHintCorrect: number;
  wordProblemCorrect: number;
  bossPassed: boolean;
  errorCounts: Partial<Record<ErrorType, number>>;
  recentAccuracyHistory: number[];
  status: MasteryStatus;
  reviewStage: 0 | 1 | 2 | 3;
  nextReviewAt: string | null;
  lastPracticedAt: string | null;
}

export type LearningEventType =
  | 'diagnostic_started'
  | 'diagnostic_completed'
  | 'game_started'
  | 'question_answered'
  | 'hint_used'
  | 'feedback_viewed'
  | 'correction_completed'
  | 'level_up'
  | 'level_down'
  | 'rescue_entered'
  | 'skill_mastered'
  | 'review_due'
  | 'review_completed'
  | 'boss_attempted'
  | 'mission_completed'
  | 'tuition_class_started'
  | 'tuition_class_completed'
  | 'arcade_pass_redeemed'
  | 'mistake_recorded'
  | 'mistake_fixed';

export interface LearningEvent {
  type: LearningEventType;
  timestamp: string;
  skillId?: SkillId;
  gameId?: string;
  level?: GameLevelId;
  correct?: boolean;
  errorType?: ErrorType;
  hintLevel?: number;
  durationMs?: number;
}

export interface ActiveGameSession {
  id: string;
  kind: 'quest' | 'arcade' | 'blueprint';
  itemId: string;
  title?: BilingualText;
  qIndex: number;
  totalQuestions: number;
  score: number;
  level?: GameLevelId;
  correctCount: number;
  hintsUsed: number;
  seed: number;
  updatedAt: string;
  extra?: Record<string, unknown>;
}

export interface DiagnosticSkillOutcome {
  skillId: SkillId;
  status: 'red' | 'yellow' | 'green';
  correct: number;
  total: number;
}

export interface DiagnosticResult {
  completedAt: string;
  targetYear: YearLevel;
  recommendedWorld: WorldId;
  recommendedGameId: string;
  outcomes: DiagnosticSkillOutcome[];
  summaryBm: string;
  summaryEn: string;
}

export interface DailyMissionProgress {
  dateKey: string;
  reviewDone: boolean;
  skillGameDone: boolean;
  wordProblemDone: boolean;
  reflectionText: string;
  reflectionStrategy: string;
  completedAt: string | null;
  minutesLogged: number;
}

export interface BlueprintGameConfig {
  gameId: string;
  catalogNumber: number;
  title: BilingualText;
  subtitle: BilingualText;
  engine: BlueprintEngineId;
  secondaryEngine?: BlueprintEngineId;
  skillId: SkillId;
  tahun: YearLevel[];
  prerequisiteSkills: SkillId[];
  masteryTier: MasteryTier;
  isMvp: boolean;
  mvpOrder?: number;
  progressionSummary: BilingualText;
  generatorConfig: Record<string, unknown>;
  errorTypes: ErrorType[];
}

export interface SkillAttemptInput {
  skillId: SkillId;
  questionId: string;
  correct: boolean;
  hintLevel: number;
  isWordProblem?: boolean;
  isBoss?: boolean;
  errorType?: ErrorType;
  durationMs?: number;
  usedVisualStrategy?: boolean;
  wasCorrection?: boolean;
  dateKey?: string;
  now?: Date;
}

export interface ChildProfileMeta {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileVaultState {
  activeProfileId: string;
  profiles: ChildProfileMeta[];
  parentPinHash: string | null;
}

export type TuitionPhaseId = 'foundation_powerups' | 'core_topics' | 'exam_drills';

export interface TuitionClassRecord {
  skillId: SkillId;
  completedCount: number;
  lastCompletedAt: string;
  bestExamScore: number;
  examTotal: number;
}

export interface MistakeClinicEntry {
  id: string;
  skillId: SkillId;
  year: YearLevel;
  prompt: BilingualText;
  correctAnswer: string;
  studentAnswer: string;
  errorType: ErrorType;
  explanation: BilingualText;
  source: 'uasa' | 'tuition';
  recordedAt: string;
  fixedAt: string | null;
}

export interface TuitionProgressState {
  tokens: number;
  totalTokensEarned: number;
  tokensEarnedToday: number;
  tokensEarnedDateKey: string | null;
  activePassUntil: number | null;
  completedClasses: Record<string, TuitionClassRecord>;
  mistakeQueue?: MistakeClinicEntry[];
  mistakesFixedCount?: number;
}

export interface StudentProgress {
  lang: Lang;
  theme: Theme;
  selectedYear: YearLevel;
  yearChosen?: boolean;
  lastExportAt?: string | null;
  completedNotes: string[];
  masteredFlashcards: string[];
  quizScores: Record<string, QuizScoreRecord>;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  uasaResults: UasaResultRecord[];
  quest: QuestProgress;
  onboardingCompleted: boolean;
  profileName: string;
  activeDates: string[];
  strategyStars: number;
  correctionStars: number;
  skillMastery: Record<string, SkillMasteryRecord>;
  learningEvents: LearningEvent[];
  activeSessions: Record<string, ActiveGameSession>;
  diagnosticResult: DiagnosticResult | null;
  dailyMission: DailyMissionProgress | null;
  totalPracticeMinutes: number;
  tuition?: TuitionProgressState;
  dataVersion?: number;
  legacyNoticePending?: boolean;
}

export type VideoLanguage = 'bm' | 'en';

export type VideoProductionStyle =
  | 'animation'
  | 'motion-graphics'
  | 'visual-walkthrough'
  | 'song-animation'
  | 'studio-lesson';

export interface CuratedYouTubeVideo {
  id: string;
  title: string;
  channel: string;
  duration: string;
  durationSeconds: number;
  language: VideoLanguage;
  hasManualCaptions: boolean;
  captionLanguages: string[];
  isHd: boolean;
  thumbnailUrl: string;
  style: VideoProductionStyle;
  learningFocus: BilingualText;
}

export interface ChapterVideoBundle {
  chapterId: string;
  overview: CuratedYouTubeVideo;
  subtopics: Record<string, CuratedYouTubeVideo>;
}

export type NoteVisualSpec =
  | {
      kind: 'place-value-blocks';
      numberLabel: string;
      columns: { place: BilingualText; digit: string; value: string; highlight?: boolean }[];
      expandedText?: string;
      showBlocks?: { tens: number; ones: number };
    }
  | {
      kind: 'number-line-jump';
      min: number;
      max: number;
      step: number;
      highlights: { value: number; label?: string; tone?: 'brand' | 'amber' | 'danger' }[];
      jumps?: { from: number; to: number; label: string }[];
      caption?: BilingualText;
    }
  | {
      kind: 'fraction-model';
      mode: 'bar' | 'pie' | 'grid100' | 'equiv-bridge';
      parts: { label: string; numerator: number; denominator: number; secondaryLabel?: string }[];
      bridge?: { fraction: string; decimal: string; percent: string };
    }
  | {
      kind: 'operation-steps';
      steps: { badge: string; title: BilingualText; math: string; note?: BilingualText }[];
      caution?: BilingualText;
    }
  | {
      kind: 'array-groups';
      groups: number;
      perGroup: number;
      remainder?: number;
      itemShape?: 'dot' | 'star' | 'box';
      expression: string;
      caption?: BilingualText;
    }
  | {
      kind: 'money-visual';
      mode: 'notes-coins' | 'flow';
      notes?: number[];
      coins?: number[];
      totalLabel?: string;
      flowNodes?: { label: BilingualText; value: string; tone?: 'brand' | 'amber' | 'danger' }[];
      flowOperator?: string;
    }
  | {
      kind: 'clock-timeline';
      mode: 'clock' | 'timeline' | 'timezone';
      hour?: number;
      minute?: number;
      shadeSector?: 'quarter' | 'half' | 'three-quarter';
      clockLabel?: BilingualText;
      stops?: { label: BilingualText; time: string; highlight?: boolean }[];
      durationLabel?: BilingualText;
    }
  | {
      kind: 'unit-staircase';
      steps: { unit: string; example?: string }[];
      downFactors: string[];
      upFactors: string[];
      summaryRule?: BilingualText;
    }
  | {
      kind: 'geometry-diagram';
      shape:
        | 'rect'
        | 'square'
        | 'triangle'
        | 'circle'
        | 'cuboid'
        | 'angle'
        | 'lines'
        | 'polygon'
        | 'net-cube'
        | 'composite-L';
      labels: {
        top?: string;
        right?: string;
        bottom?: string;
        left?: string;
        center?: string;
        extra?: string;
      };
      highlight?: 'perimeter' | 'area' | 'volume' | 'radius' | 'diameter' | 'angle';
      sides?: number;
      angleDeg?: number;
    }
  | {
      kind: 'coordinate-ratio';
      mode: 'cartesian' | 'ratio-tape' | 'scale';
      points?: { label: string; x: number; y: number }[];
      gridMax?: number;
      showDistance?: boolean;
      ratioLeft?: { label: BilingualText; count: number };
      ratioRight?: { label: BilingualText; count: number };
      ratioSummary?: string;
      scaleMap?: string;
      scaleReal?: string;
    }
  | {
      kind: 'data-chart';
      mode: 'tally' | 'pictograph' | 'bar' | 'pie' | 'stats-tiles' | 'likelihood';
      items?: { label: string; value: number; highlight?: boolean }[];
      keyText?: BilingualText;
      stats?: { values: number[]; highlightLabel: BilingualText; formula: string };
      likelihoodIndex?: 0 | 1 | 2 | 3 | 4;
    }
  | {
      kind: 'comparison-cards';
      columns: {
        heading: BilingualText;
        badge?: string;
        points: BilingualText[];
        example?: string;
        tone?: 'brand' | 'amber' | 'danger';
      }[];
    };

export interface NoteInfographicEntry {
  noteId: string;
  title: BilingualText;
  memoryCue: BilingualText;
  spec: NoteVisualSpec;
}

export type YearNoteVisualMap = Record<string, NoteInfographicEntry>;
