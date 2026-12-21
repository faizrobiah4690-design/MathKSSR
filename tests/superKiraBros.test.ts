import { afterEach, describe, expect, it } from 'vitest';
import {
  buildStageLayout,
  calculateStageStars,
  generateWorldQuestions,
  getNextMarioWorldId,
  MARIO_WORLDS,
} from '../src/games/superKiraBros/engine';
import {
  createDefaultMarioSave,
  isMarioWorldUnlocked,
  loadMarioSave,
  MARIO_STORAGE_KEY,
  recordMarioStageClear,
} from '../src/games/superKiraBros/storage';
import type { ArcadeDifficulty } from '../src/types/math';

const DIFFICULTIES: ArcadeDifficulty[] = ['easy', 'medium', 'hard'];

afterEach(() => {
  window.localStorage.clear();
});

describe('Super Kira Bros Engine & Levels', () => {
  it('generates 4 valid math questions with 3 unique non-negative choices for every world and difficulty', () => {
    for (const world of MARIO_WORLDS) {
      for (const diff of DIFFICULTIES) {
        const questions = generateWorldQuestions(world.id, diff, 2026);
        expect(questions.length).toBe(4);

        for (const q of questions) {
          expect(q.choices.length).toBe(3);
          expect(new Set(q.choices).size).toBe(3);
          expect(q.choices[q.correctIndex]).toBe(q.answer);
          expect(q.answer).toBeGreaterThanOrEqual(0);
          for (const c of q.choices) {
            expect(c).toBeGreaterThanOrEqual(0);
          }

          // Exact math verification
          if (q.op === 'add') expect(q.a + q.b).toBe(q.answer);
          if (q.op === 'sub') expect(q.a - q.b).toBe(q.answer);
          if (q.op === 'mul') expect(q.a * q.b).toBe(q.answer);
          if (q.op === 'div') {
            expect(q.b).toBeGreaterThan(0);
            expect(q.a % q.b).toBe(0);
            expect(q.a / q.b).toBe(q.answer);
          }

          expect(q.hintBm.trim().length).toBeGreaterThan(0);
          expect(q.hintEn.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('builds valid stage layouts with 4 spaced math gates, pipes, enemies, and flagpole before castle', () => {
    for (const world of MARIO_WORLDS) {
      const layout = buildStageLayout(world.id);
      expect(layout.gates.length).toBe(4);
      expect(layout.flagX).toBeLessThan(layout.castleX);
      expect(layout.castleX).toBeLessThan(layout.worldWidth);
      expect(layout.coins.length).toBeGreaterThanOrEqual(10);
      expect(layout.enemies.length).toBeGreaterThanOrEqual(3);

      for (const gate of layout.gates) {
        expect(gate.blockXs[1] - gate.blockXs[0]).toBeGreaterThanOrEqual(72);
        expect(gate.blockXs[2] - gate.blockXs[1]).toBeGreaterThanOrEqual(72);
        expect(gate.barrierX).toBeGreaterThan(gate.blockXs[2]);
        expect(gate.barrierX).toBeLessThan(layout.flagX);
      }

      if (world.id !== 'world-1-1') {
        expect(layout.bounceClouds.length).toBeGreaterThanOrEqual(2);
      }

      // Ensure no floating brick ledge overhangs a pipe jump approach (minimum 24px horizontal clearance)
      for (const pipe of layout.pipes) {
        const pipeLeft = pipe.x - 19;
        const pipeRight = pipe.x + 19;
        for (const plat of layout.platforms) {
          if (plat.kind !== 'brick') continue;
          const platLeft = plat.x;
          const platRight = plat.x + plat.tiles * layout.tileSize;
          const overlapsPipeJumpZone = platRight > pipeLeft - 24 && platLeft < pipeRight + 24;
          expect(overlapsPipeJumpZone).toBe(false);
        }
      }
    }
  });

  it('awards 1-3 stars fairly and resolves sequential world ids', () => {
    expect(calculateStageStars(4, 4, 1)).toBe(3);
    expect(calculateStageStars(3, 4, 2)).toBe(3);
    expect(calculateStageStars(2, 4, 1)).toBe(2);
    expect(calculateStageStars(1, 4, 1)).toBe(1);

    expect(getNextMarioWorldId('world-1-1')).toBe('world-1-2');
    expect(getNextMarioWorldId('world-1-2')).toBe('world-1-3');
    expect(getNextMarioWorldId('world-1-3')).toBeNull();
  });
});

describe('Super Kira Bros Storage & Unlock Progression', () => {
  it('unlocks World 1-2 upon clearing World 1-1 and persists to localStorage', () => {
    const initial = createDefaultMarioSave();
    expect(isMarioWorldUnlocked(initial, 'world-1-1')).toBe(true);
    expect(isMarioWorldUnlocked(initial, 'world-1-2')).toBe(false);

    const { nextSave, newlyUnlockedWorldId } = recordMarioStageClear(initial, {
      worldId: 'world-1-1',
      worldCode: '1-1',
      score: 1240,
      coins: 14,
      stomps: 2,
      firstTryGates: 4,
      totalGates: 4,
      livesRemaining: 3,
      stars: 3,
      unlockedNextWorldId: null,
    });

    expect(newlyUnlockedWorldId).toBe('world-1-2');
    expect(nextSave.unlockedWorlds).toBe(2);
    expect(isMarioWorldUnlocked(nextSave, 'world-1-2')).toBe(true);

    const reloaded = loadMarioSave();
    expect(reloaded.unlockedWorlds).toBe(2);
    expect(reloaded.worlds['world-1-1'].bestScore).toBe(1240);
    expect(reloaded.worlds['world-1-1'].bestStars).toBe(3);
    expect(reloaded.worlds['world-1-1'].cleared).toBe(true);
  });

  it('sanitizes malformed or prototype-polluting localStorage payloads safely', () => {
    window.localStorage.setItem(
      MARIO_STORAGE_KEY,
      '{"unlockedWorlds":99,"totalCoins":-50,"worlds":{"__proto__":{"bestScore":999},"world-1-1":{"bestScore":500,"bestStars":9,"bestCoins":-4,"cleared":true}}}'
    );

    const loaded = loadMarioSave();
    expect(loaded.unlockedWorlds).toBe(3);
    expect(loaded.totalCoins).toBe(0);
    expect(Object.prototype.hasOwnProperty.call(loaded.worlds, '__proto__')).toBe(false);
    expect(loaded.worlds['world-1-1']).toEqual({
      bestScore: 500,
      bestStars: 3,
      bestCoins: 0,
      cleared: true,
    });
  });
});
