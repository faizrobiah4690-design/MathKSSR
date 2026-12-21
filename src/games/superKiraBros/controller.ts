import type { ArcadeDifficulty, Lang } from '../../types/math';
import {
  isMarioWorldUnlocked,
  loadMarioSave,
  recordMarioStageClear,
  recordWeakQuestionMiss,
  resolveWeakQuestionMastered,
  saveMarioData,
} from './storage';
import type {
  MarioHostCallbacks,
  MarioOp,
  MarioSaveData,
  MarioSnapshot,
  MarioStageResult,
  MarioWorldId,
  VirtualInputState,
} from './types';

declare global {
  interface Window {
    __SUPER_KIRA_BROS__?: MarioSnapshot;
  }
}

export class SuperKiraBrosController {
  lang: Lang;
  difficulty: ArcadeDifficulty;
  selectedWorldId: MarioWorldId = 'world-1-1';
  save: MarioSaveData;
  lastResult: MarioStageResult | null = null;
  callbacks: MarioHostCallbacks;

  virtualInput: VirtualInputState = {
    left: false,
    right: false,
    jump: false,
    jumpBufferedUntil: 0,
  };

  helpRequestNonce = 0;

  snapshot: MarioSnapshot;

  constructor(callbacks: MarioHostCallbacks) {
    this.callbacks = callbacks;
    this.lang = callbacks.lang;
    this.difficulty = callbacks.initialDifficulty;
    this.save = loadMarioSave();
    this.save.muted = callbacks.initialMuted;
    saveMarioData(this.save);

    this.snapshot = {
      scene: 'TitleScene',
      worldId: this.selectedWorldId,
      score: 0,
      coins: 0,
      lives: 3,
      streak: 0,
      stomps: 0,
      gateIndex: 0,
      gatesCleared: 0,
      totalGates: 4,
      activePrompt: null,
      activeAnswer: null,
      activeChoices: null,
      activeHint: null,
      playerX: 72,
      playerY: 276,
      onGround: true,
      powerUp: false,
      finished: false,
      stars: 0,
      unlockedWorlds: this.save.unlockedWorlds,
      muted: this.save.muted,
      guidedMode: this.save.guidedMode,
      visualAidVisible: false,
      visualAidKind: null,
      bossActive: false,
      bossHp: 0,
      bossMaxHp: 0,
      bossDefeated: false,
      weakQueueCount: this.save.weakQuestions.length,
      lastEvent: 'init',
    };
    this.publishSnapshot();
  }

  get muted(): boolean {
    return this.save.muted;
  }

  get guidedMode(): boolean {
    return this.save.guidedMode;
  }

  toggleGuidedMode(): boolean {
    this.save = { ...this.save, guidedMode: !this.save.guidedMode };
    saveMarioData(this.save);
    this.snapshot.guidedMode = this.save.guidedMode;
    this.publishSnapshot();
    return this.save.guidedMode;
  }

  requestVisualHelp(): void {
    this.helpRequestNonce += 1;
  }

  recordMissedQuestion(op: MarioOp, a: number, b: number, answer: number): void {
    this.save = recordWeakQuestionMiss(this.save, op, a, b, answer);
    this.snapshot.weakQueueCount = this.save.weakQuestions.length;
    this.publishSnapshot();
  }

  markQuestionMastered(op: MarioOp, a: number, b: number): boolean {
    const { nextSave, wasWeak } = resolveWeakQuestionMastered(this.save, op, a, b);
    this.save = nextSave;
    this.snapshot.weakQueueCount = this.save.weakQuestions.length;
    this.publishSnapshot();
    return wasWeak;
  }

  setMuted(muted: boolean, notifyHost = false): void {
    this.save.muted = muted;
    saveMarioData(this.save);
    this.snapshot.muted = muted;
    this.publishSnapshot();
    if (notifyHost) {
      this.callbacks.onMutedChange?.(muted);
    }
  }

  toggleMuted(): boolean {
    const next = !this.save.muted;
    this.setMuted(next, true);
    return next;
  }

  setVirtualControl(control: 'left' | 'right' | 'jump', pressed: boolean): void {
    this.virtualInput[control] = pressed;
    if (control === 'jump' && pressed) {
      this.virtualInput.jumpBufferedUntil = performance.now() + 140;
    }
  }

  clearVirtualControls(): void {
    this.virtualInput.left = false;
    this.virtualInput.right = false;
    this.virtualInput.jump = false;
    this.virtualInput.jumpBufferedUntil = 0;
  }

  isWorldUnlocked(worldId: MarioWorldId): boolean {
    return isMarioWorldUnlocked(this.save, worldId);
  }

  selectWorld(worldId: MarioWorldId): boolean {
    if (!this.isWorldUnlocked(worldId)) return false;
    this.selectedWorldId = worldId;
    this.snapshot.worldId = worldId;
    this.publishSnapshot();
    return true;
  }

  recordStageClear(result: MarioStageResult): MarioStageResult {
    const { nextSave, newlyUnlockedWorldId } = recordMarioStageClear(this.save, result);
    this.save = nextSave;
    const enriched: MarioStageResult = {
      ...result,
      unlockedNextWorldId: newlyUnlockedWorldId,
    };
    this.lastResult = enriched;
    this.callbacks.onStageRecorded(enriched);
    this.updateSnapshot({
      score: enriched.score,
      coins: enriched.coins,
      stars: enriched.stars,
      finished: true,
      unlockedWorlds: this.save.unlockedWorlds,
      lastEvent: 'stage_clear',
    });
    return enriched;
  }

  updateSnapshot(patch: Partial<MarioSnapshot>): void {
    this.snapshot = {
      ...this.snapshot,
      ...patch,
      unlockedWorlds: this.save.unlockedWorlds,
      muted: this.save.muted,
      guidedMode: this.save.guidedMode,
      weakQueueCount: this.save.weakQuestions.length,
    };
    this.publishSnapshot();
  }

  announce(text: string): void {
    this.callbacks.onStatusAnnouncement?.(text);
  }

  private publishSnapshot(): void {
    if (typeof window !== 'undefined') {
      window.__SUPER_KIRA_BROS__ = { ...this.snapshot };
    }
  }

  dispose(): void {
    this.clearVirtualControls();
    if (typeof window !== 'undefined') {
      delete window.__SUPER_KIRA_BROS__;
    }
  }
}
