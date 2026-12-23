import { describe, expect, it, vi, afterEach } from 'vitest';
import {
  FIXED_DT,
  MAX_DT,
  createArcadeStageEngine,
  stepFixedAccumulator,
} from '../src/games/shared/arcadeCanvasEngine';
import {
  computeArcadeRank,
  computeMedalRank,
  getDailyArcadeChallenge,
  getNextDifficulty,
} from '../src/utils/arcadeHook';
import {
  playBossTelegraph,
  playCaptureBoom,
  playComboChime,
  playFeverIgnite,
  playRankFanfare,
  playShieldBlock,
} from '../src/utils/sound';
import { ARCADE_GAMES } from '../src/data/arcadeCatalog';
import type { ArcadeGameRecord } from '../src/types/math';

function makeRecord(stars: 1 | 2 | 3, score = 100): ArcadeGameRecord {
  return {
    bestScore: score,
    bestStars: stars,
    plays: 1,
    lastPlayedAt: '2026-12-23T00:00:00.000Z',
  };
}

describe('arcadeCanvasEngine pure helpers & jsdom safety', () => {
  it('stepFixedAccumulator is frame-rate independent across 60Hz, 144Hz, and 165Hz', () => {
    const runFor = (hz: number, seconds: number) => {
      let acc = 0;
      let steps = 0;
      const frameDt = 1 / hz;
      const totalFrames = Math.round(hz * seconds);
      for (let i = 0; i < totalFrames; i++) {
        acc = stepFixedAccumulator(acc, frameDt, FIXED_DT, () => {
          steps += 1;
        });
      }
      return { steps, acc };
    };

    const r60 = runFor(60, 1);
    const r144 = runFor(144, 1);
    const r165 = runFor(165, 1);

    expect(r60.steps).toBe(60);
    expect(r144.steps).toBe(60);
    expect(r165.steps).toBe(60);
    expect(r144.acc).toBeLessThan(FIXED_DT);
    expect(r165.acc).toBeLessThan(FIXED_DT);
  });

  it('stepFixedAccumulator caps rawDt to MAX_DT and guards invalid inputs', () => {
    let steps = 0;
    const accAfterSpike = stepFixedAccumulator(0, 5.0, FIXED_DT, () => {
      steps += 1;
    });
    expect(steps).toBe(Math.floor((MAX_DT + 1e-9) / FIXED_DT));
    expect(accAfterSpike).toBeCloseTo(MAX_DT - steps * FIXED_DT, 6);

    let badSteps = 0;
    expect(stepFixedAccumulator(0.01, -0.5, FIXED_DT, () => { badSteps += 1; })).toBe(0.01);
    expect(stepFixedAccumulator(0.01, Number.NaN, FIXED_DT, () => { badSteps += 1; })).toBe(0.01);
    expect(stepFixedAccumulator(0.01, 0.02, 0, () => { badSteps += 1; })).toBe(0.01);
    expect(badSteps).toBe(0);
  });

  it('createArcadeStageEngine returns a safe no-op handle when 2D context is null', () => {
    const canvas = document.createElement('canvas');
    const getContextSpy = vi.spyOn(canvas, 'getContext').mockReturnValue(null);
    const fx = createArcadeStageEngine(canvas, { theme: 'orchard' });

    expect(() => {
      fx.burst(0.5, 0.5, '#087246', 12, 'star');
      fx.shockwave(0.5, 0.5);
      fx.floatText(0.5, 0.3, '+10');
      fx.shake(0.8);
      fx.triggerHitstop(40);
      fx.setFever(true);
      fx.setDanger(true);
      fx.setTheme('coliseum');
      fx.setIntensity(1.5);
      fx.setDark(true);
      fx.destroy();
      fx.destroy();
    }).not.toThrow();

    getContextSpy.mockRestore();
  });
});

describe('arcadeHook progression helpers', () => {
  it('computeArcadeRank maps every tier boundary accurately and ignores unknown ids', () => {
    const maxStars = ARCADE_GAMES.length * 3;
    expect(maxStars).toBe(39);

    const buildRecords = (targetStars: number): Record<string, ArcadeGameRecord> => {
      const out: Record<string, ArcadeGameRecord> = {
        'unknown-legacy-game': makeRecord(3, 999),
      };
      let remaining = targetStars;
      for (const game of ARCADE_GAMES) {
        if (remaining <= 0) break;
        const take = Math.min(3, remaining) as 1 | 2 | 3;
        out[game.id] = makeRecord(take, 100);
        remaining -= take;
      }
      return out;
    };

    const t0 = computeArcadeRank(buildRecords(0));
    expect(t0.tierIndex).toBe(0);
    expect(t0.title).toEqual({ bm: 'Perantis Kira', en: 'Math Apprentice' });
    expect(t0.totalStars).toBe(0);
    expect(t0.nextTierStars).toBe(6);
    expect(t0.starsToNext).toBe(6);
    expect(t0.progressPct).toBe(0);

    const t0Top = computeArcadeRank(buildRecords(5));
    expect(t0Top.tierIndex).toBe(0);
    expect(t0Top.starsToNext).toBe(1);

    const t1 = computeArcadeRank(buildRecords(6));
    expect(t1.tierIndex).toBe(1);
    expect(t1.title).toEqual({ bm: 'Pemburu Bintang', en: 'Star Hunter' });
    expect(t1.nextTierStars).toBe(15);

    const t2 = computeArcadeRank(buildRecords(15));
    expect(t2.tierIndex).toBe(2);
    expect(t2.title).toEqual({ bm: 'Jaguh Arena', en: 'Arena Champion' });
    expect(t2.nextTierStars).toBe(25);

    const t3 = computeArcadeRank(buildRecords(25));
    expect(t3.tierIndex).toBe(3);
    expect(t3.title).toEqual({ bm: 'Pendekar Nombor', en: 'Number Master' });
    expect(t3.nextTierStars).toBe(34);

    const t4 = computeArcadeRank(buildRecords(34));
    expect(t4.tierIndex).toBe(4);
    expect(t4.title).toEqual({ bm: 'Legenda KSSR', en: 'KSSR Legend' });
    expect(t4.nextTierStars).toBeNull();
    expect(t4.starsToNext).toBe(0);
    expect(t4.progressPct).toBe(100);

    const tMax = computeArcadeRank(buildRecords(39));
    expect(tMax.totalStars).toBe(39);
    expect(tMax.progressPct).toBe(100);
  });

  it('getDailyArcadeChallenge is deterministic, excludes locked rewards, and tracks completion', () => {
    const locked = new Set([
      'kira-cerdas-phaser',
      'super-kira-bros',
      'initial-k-genting',
      'kafe-kucing-kira',
    ]);

    const first = getDailyArcadeChallenge('2026-12-23', {});
    const second = getDailyArcadeChallenge('2026-12-23', {});
    expect(first).toEqual(second);
    expect(first.completed).toBe(false);

    const done = getDailyArcadeChallenge('2026-12-23', {
      [first.gameId]: makeRecord(first.targetStars, 120),
    });
    expect(done.completed).toBe(true);

    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const key = `2026-01-${String((i % 30) + 1).padStart(2, '0')}-${Math.floor(i / 30)}`;
      const c = getDailyArcadeChallenge(key, {});
      expect(locked.has(c.gameId)).toBe(false);
      expect([2, 3]).toContain(c.targetStars);
      expect(c.bonusXp).toBeGreaterThan(0);
      seen.add(c.gameId);
    }
    expect(seen.size).toBeGreaterThan(3);
  });

  it('computeMedalRank and getNextDifficulty return expected values', () => {
    expect(computeMedalRank(3, 80, 'hard')).toBe('S');
    expect(computeMedalRank(3, 140, 'easy')).toBe('S');
    expect(computeMedalRank(3, 139, 'medium')).toBe('A');
    expect(computeMedalRank(2, 200, 'hard')).toBe('A');
    expect(computeMedalRank(1, 200, 'hard')).toBe('B');

    expect(getNextDifficulty('easy')).toBe('medium');
    expect(getNextDifficulty('medium')).toBe('hard');
    expect(getNextDifficulty('hard')).toBeNull();
  });
});

describe('new arcade sound helpers safety', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('all new sound exports safely no-op when disabled or without AudioContext', () => {
    expect(() => {
      playComboChime(3, false, -0.5);
      playFeverIgnite(false);
      playBossTelegraph(false);
      playShieldBlock(false);
      playCaptureBoom(false);
      playRankFanfare('S', false);
      playRankFanfare('A', false);
      playRankFanfare('B', false);
    }).not.toThrow();

    expect(() => {
      playComboChime(5, true, 0.7);
      playFeverIgnite(true);
      playBossTelegraph(true);
      playShieldBlock(true);
      playCaptureBoom(true);
      playRankFanfare('S', true);
    }).not.toThrow();
  });

  it('gracefully falls back when AudioContext lacks createStereoPanner', () => {
    const connect = vi.fn();
    const start = vi.fn();
    const stop = vi.fn();
    const setValueAtTime = vi.fn();
    const exponentialRampToValueAtTime = vi.fn();

    class MockAudioContext {
      currentTime = 0;
      state = 'running';
      destination = {};
      resume = vi.fn();
      createOscillator() {
        return {
          type: 'sine',
          frequency: { setValueAtTime, exponentialRampToValueAtTime },
          connect,
          start,
          stop,
        };
      }
      createGain() {
        return {
          gain: { setValueAtTime, exponentialRampToValueAtTime },
          connect,
        };
      }
    }

    vi.stubGlobal('AudioContext', MockAudioContext);
    expect(() => {
      playComboChime(4, true, -0.4);
      playFeverIgnite(true);
      playRankFanfare('A', true);
    }).not.toThrow();
    expect(start).toHaveBeenCalled();
  });
});
