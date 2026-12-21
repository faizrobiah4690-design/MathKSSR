import type { ArcadeDifficulty, Lang } from '../../types/math';
import {
  getHighestScoreAcrossModes,
  getMasteredSifirCount,
  loadPhaserSave,
  recordAdventureSessionToSave,
  recordSessionToSave,
  savePhaserSave,
} from './storage';
import type {
  AdventureWorldId,
  InputStyle,
  MathMode,
  PhaserSaveData,
  SessionResult,
  SessionState,
} from './types';

export interface PhaserDebugSnapshot {
  scene: 'title' | 'select' | 'play' | 'result' | 'adventure-map' | 'adventure-play';
  mode: MathMode;
  level: ArcadeDifficulty;
  muted: boolean;
  inputStyle: InputStyle;
  score: number;
  questionIndex: number;
  totalQuestions: number;
  prompt: string;
  answer: number | null;
  choices: number[];
  streak: number;
  adaptiveTier: number;
  hintVisible: boolean;
  inputLocked: boolean;
  isRetry: boolean;
  typedBuffer: string;
  attemptsOnCurrent: number;
  firstTryCorrect: number;
  stars: number;
  highestScore: number;
  masteredSifirCount: number;
  weakQueueSize: number;
  adventureWorld: AdventureWorldId;
  adventureUnlockedCount: number;
  trailStep: number;
  bossHp: number;
  inBossPhase: boolean;
  shieldActivated: boolean;
}

export interface PhaserHostCallbacks {
  lang: Lang;
  initialDifficulty: ArcadeDifficulty;
  initialMuted: boolean;
  onScoreChange: (score: number, roundLabel?: string) => void;
  onMutedChange?: (muted: boolean) => void;
  onSessionRecorded?: (result: SessionResult, isNewBest: boolean) => void;
  onStatusAnnouncement?: (text: string) => void;
}

declare global {
  interface Window {
    __KIRA_CERDAS_PHASER__?: PhaserDebugSnapshot;
  }
}

export class KiraCerdasController {
  save: PhaserSaveData;
  selectedMode: MathMode = 'add';
  selectedLevel: ArcadeDifficulty;
  selectedAdventureWorld: AdventureWorldId = 'pulau-tambah';
  lastSessionKind: 'classic' | 'adventure' = 'classic';
  lastUnlockedNextWorld = false;
  lang: Lang;
  lastResult: SessionResult | null = null;
  lastIsNewBest = false;
  activeSession: SessionState | null = null;
  readonly callbacks: PhaserHostCallbacks;

  constructor(callbacks: PhaserHostCallbacks) {
    this.callbacks = callbacks;
    this.lang = callbacks.lang;
    this.selectedLevel = callbacks.initialDifficulty;
    this.save = loadPhaserSave();
    this.save.muted = callbacks.initialMuted;
  }

  get muted(): boolean {
    return this.save.muted;
  }

  toggleMute(): boolean {
    this.save.muted = !this.save.muted;
    savePhaserSave(this.save);
    this.callbacks.onMutedChange?.(this.save.muted);
    return this.save.muted;
  }

  setMuted(muted: boolean): void {
    this.save.muted = muted;
    savePhaserSave(this.save);
  }

  setInputStyle(style: InputStyle): void {
    this.save.inputStyle = style;
    savePhaserSave(this.save);
  }

  recordResult(result: SessionResult): { isNewBest: boolean } {
    const { updated, isNewBest } = recordSessionToSave(this.save, result);
    this.save = updated;
    this.lastSessionKind = 'classic';
    this.lastUnlockedNextWorld = false;
    this.lastResult = result;
    this.lastIsNewBest = isNewBest;
    this.callbacks.onSessionRecorded?.(result, isNewBest);
    return { isNewBest };
  }

  recordAdventureResult(
    worldId: AdventureWorldId,
    result: SessionResult
  ): { isNewBest: boolean; unlockedNextWorld: boolean } {
    const { updated, isNewBest, unlockedNextWorld } = recordAdventureSessionToSave(
      this.save,
      worldId,
      result
    );
    this.save = updated;
    this.lastSessionKind = 'adventure';
    this.lastUnlockedNextWorld = unlockedNextWorld;
    this.lastResult = result;
    this.lastIsNewBest = isNewBest;
    this.callbacks.onSessionRecorded?.(result, isNewBest);
    return { isNewBest, unlockedNextWorld };
  }

  publishSnapshot(partial: Partial<PhaserDebugSnapshot> & { scene: PhaserDebugSnapshot['scene'] }): void {
    if (typeof window === 'undefined') return;
    const s = this.activeSession;
    window.__KIRA_CERDAS_PHASER__ = {
      scene: partial.scene,
      mode: partial.mode ?? this.selectedMode,
      level: partial.level ?? this.selectedLevel,
      muted: this.save.muted,
      inputStyle: this.save.inputStyle,
      score: partial.score ?? s?.score ?? this.lastResult?.score ?? 0,
      questionIndex: partial.questionIndex ?? s?.questionIndex ?? 0,
      totalQuestions: partial.totalQuestions ?? s?.totalQuestions ?? 10,
      prompt: partial.prompt ?? s?.currentQuestion.prompt ?? '',
      answer: partial.answer !== undefined ? partial.answer : (s?.currentQuestion.answer ?? null),
      choices: partial.choices ?? s?.currentQuestion.choices ?? [],
      streak: partial.streak ?? s?.streak ?? 0,
      adaptiveTier: partial.adaptiveTier ?? s?.adaptiveTier ?? 1,
      hintVisible: partial.hintVisible ?? false,
      inputLocked: partial.inputLocked ?? false,
      isRetry: partial.isRetry ?? s?.currentQuestion.isRetry ?? false,
      typedBuffer: partial.typedBuffer ?? '',
      attemptsOnCurrent: s?.currentAttemptsOnQuestion ?? 0,
      firstTryCorrect: s?.firstTryCorrect ?? 0,
      stars: partial.stars ?? this.lastResult?.stars ?? 0,
      highestScore: getHighestScoreAcrossModes(this.save),
      masteredSifirCount: getMasteredSifirCount(this.save),
      weakQueueSize: this.save.weakQueue.length,
      adventureWorld: partial.adventureWorld ?? this.selectedAdventureWorld,
      adventureUnlockedCount: this.save.adventure.unlockedCount,
      trailStep: partial.trailStep ?? 0,
      bossHp: partial.bossHp ?? 3,
      inBossPhase: partial.inBossPhase ?? false,
      shieldActivated: partial.shieldActivated ?? false,
    };
  }

  announce(text: string): void {
    this.callbacks.onStatusAnnouncement?.(text);
  }

  dispose(): void {
    if (typeof window !== 'undefined') {
      delete window.__KIRA_CERDAS_PHASER__;
    }
  }
}
