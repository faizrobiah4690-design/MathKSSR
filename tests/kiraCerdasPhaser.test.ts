import { afterEach, describe, expect, it } from 'vitest';
import {
  ADVENTURE_BOSS_MAX_HP,
  ADVENTURE_TRAIL_STEPS,
  ADVENTURE_WORLDS,
  buildAdventureResult,
  createAdventureSession,
  getNextAdventureWorld,
  submitAdventureAnswer,
} from '../src/games/kiraCerdasPhaser/adventureEngine';
import {
  buildSessionResult,
  computeStars,
  createSeededRng,
  createSessionState,
  SIFIR_TABLES,
  submitAnswer,
} from '../src/games/kiraCerdasPhaser/engine';
import {
  createDefaultPhaserSave,
  getHighestScoreAcrossModes,
  getMasteredSifirCount,
  getTotalAdventureStars,
  loadPhaserSave,
  PHASER_STORAGE_KEY,
  recordAdventureSessionToSave,
  recordSessionToSave,
  sanitizePhaserSave,
} from '../src/games/kiraCerdasPhaser/storage';
import type { MathMode } from '../src/games/kiraCerdasPhaser/types';
import type { ArcadeDifficulty } from '../src/types/math';

const ALL_MODES: MathMode[] = ['add', 'sub', 'mul', 'div', 'mixed'];
const ALL_LEVELS: ArcadeDifficulty[] = ['easy', 'medium', 'hard'];

afterEach(() => {
  window.localStorage.clear();
});

describe('Kira Cerdas Phaser Adaptive Engine', () => {
  it('generates valid, non-negative, exact-division questions with 4 unique choices across all 5 modes and 3 levels', () => {
    for (const mode of ALL_MODES) {
      for (const level of ALL_LEVELS) {
        const rng = createSeededRng(42 + mode.length * 17);
        const session = createSessionState(mode, level, [], 10, rng);

        for (let i = 0; i < 10; i++) {
          const q = session.currentQuestion;
          expect(q.answer).toBeGreaterThanOrEqual(0);
          expect(q.choices.length).toBe(4);
          expect(new Set(q.choices).size).toBe(4);
          expect(q.choices).toContain(q.answer);
          for (const c of q.choices) {
            expect(c).toBeGreaterThanOrEqual(0);
          }

          if (q.op === 'sub') {
            expect(q.a).toBeGreaterThanOrEqual(q.b);
            expect(q.a - q.b).toBe(q.answer);
          } else if (q.op === 'add') {
            expect(q.a + q.b).toBe(q.answer);
          } else if (q.op === 'mul') {
            expect(q.a * q.b).toBe(q.answer);
            expect(q.sifirTable).toBeGreaterThanOrEqual(2);
            expect(q.sifirTable).toBeLessThanOrEqual(12);
          } else if (q.op === 'div') {
            expect(q.b).toBeGreaterThanOrEqual(2);
            expect(q.a % q.b).toBe(0);
            expect(q.a / q.b).toBe(q.answer);
          }

          expect(q.hint.captionBm.length).toBeGreaterThan(5);
          expect(q.hint.captionEn.length).toBeGreaterThan(5);

          submitAnswer(session, q.answer, rng);
        }

        expect(session.finished).toBe(true);
        const result = buildSessionResult(session);
        expect(result.stars).toBe(3);
        expect(result.accuracyPct).toBe(100);
        expect(result.score).toBeGreaterThan(0);
      }
    }
  });

  it('ramps adaptive difficulty up slowly every 3 consecutive first-try correct answers', () => {
    const rng = createSeededRng(101);
    const session = createSessionState('add', 'easy', [], 10, rng);
    expect(session.adaptiveTier).toBe(1);

    // 1st & 2nd correct -> still tier 1
    let out = submitAnswer(session, session.currentQuestion.answer, rng);
    expect(out.leveledUp).toBe(false);
    expect(session.adaptiveTier).toBe(1);

    out = submitAnswer(session, session.currentQuestion.answer, rng);
    expect(out.leveledUp).toBe(false);
    expect(session.adaptiveTier).toBe(1);

    // 3rd consecutive correct -> tier 2!
    out = submitAnswer(session, session.currentQuestion.answer, rng);
    expect(out.leveledUp).toBe(true);
    expect(session.adaptiveTier).toBe(2);
    expect(session.streak).toBe(3);

    // 4th, 5th, 6th -> tier 3!
    submitAnswer(session, session.currentQuestion.answer, rng);
    submitAnswer(session, session.currentQuestion.answer, rng);
    out = submitAnswer(session, session.currentQuestion.answer, rng);
    expect(out.leveledUp).toBe(true);
    expect(session.adaptiveTier).toBe(3);
  });

  it('handles wrong answers gently with visual hint, zero score penalty, and spaced weak-question retry', () => {
    const rng = createSeededRng(2026);
    const session = createSessionState('mul', 'medium', [], 10, rng);

    // Answer Q1 right to build some score
    submitAnswer(session, session.currentQuestion.answer, rng);
    const scoreBeforeMiss = session.score;
    expect(scoreBeforeMiss).toBeGreaterThan(0);

    // Intentionally miss Q2 once
    const missedQ = session.currentQuestion;
    const wrongVal = missedQ.answer + 1;
    const missOutcome = submitAnswer(session, wrongVal, rng);

    expect(missOutcome.correct).toBe(false);
    expect(missOutcome.showHint).toBe(true);
    expect(missOutcome.revealAndAdvance).toBe(false);
    expect(session.score).toBe(scoreBeforeMiss); // Zero harsh score deduction!
    expect(session.weakQueue.some((w) => w.id === missedQ.id)).toBe(true);

    // Now solve Q2 with the help of the visual hint
    const retrySolve = submitAnswer(session, missedQ.answer, rng);
    expect(retrySolve.correct).toBe(true);
    expect(retrySolve.pointsEarned).toBeGreaterThan(0);

    // Continue answering; the missed question should reappear as isRetry within 2-4 questions
    let sawRetry = false;
    for (let step = 0; step < 5 && !session.finished; step++) {
      if (session.currentQuestion.id === missedQ.id && session.currentQuestion.isRetry) {
        sawRetry = true;
        break;
      }
      submitAnswer(session, session.currentQuestion.answer, rng);
    }
    expect(sawRetry).toBe(true);
  });

  it('computes encouraging 1-3 stars properly', () => {
    expect(computeStars(95)).toBe(3);
    expect(computeStars(90)).toBe(3);
    expect(computeStars(80)).toBe(2);
    expect(computeStars(75)).toBe(2);
    expect(computeStars(40)).toBe(1);
    expect(computeStars(0)).toBe(1);
  });
});

describe('Kira Cerdas Phaser LocalStorage Persistence', () => {
  it('saves high scores, stars, Sifir 2-12 mastery, and weak queue safely', () => {
    const initial = createDefaultPhaserSave();
    expect(Object.keys(initial.sifirMastery).length).toBe(SIFIR_TABLES.length);

    const { updated, isNewBest } = recordSessionToSave(initial, {
      mode: 'mul',
      level: 'medium',
      score: 1450,
      stars: 3,
      accuracyPct: 90,
      bestStreak: 6,
      firstTryCorrect: 9,
      totalQuestions: 10,
      adaptiveTierReached: 3,
      missedSummaries: ['7 × 8 = 56'],
      sifirSessionStats: {
        '7': { correct: 4, attempts: 4 },
        '8': { correct: 2, attempts: 3 },
      },
      weakQueue: [
        {
          id: 'mul:7:8',
          op: 'mul',
          a: 7,
          b: 8,
          tier: 2,
          misses: 1,
          correctStreak: 0,
          cooldown: 2,
        },
      ],
    });

    expect(isNewBest).toBe(true);
    expect(getHighestScoreAcrossModes(updated)).toBe(1450);
    expect(getMasteredSifirCount(updated)).toBe(1); // Sifir 7 has 4/4 >= 80%

    const reloaded = loadPhaserSave();
    expect(reloaded.bestScores.mul).toBe(1450);
    expect(reloaded.bestStars.mul).toBe(3);
    expect(reloaded.totalStars).toBe(3);
    expect(reloaded.sifirMastery['7']).toEqual({ correct: 4, attempts: 4 });
    expect(reloaded.weakQueue.length).toBe(1);
    expect(reloaded.weakQueue[0]?.id).toBe('mul:7:8');
  });

  it('sanitizes malformed or prototype-polluted localStorage payloads safely', () => {
    window.localStorage.setItem(
      PHASER_STORAGE_KEY,
      JSON.stringify({
        bestScores: { add: -50, mul: 999999999, __proto__: { polluted: true } },
        bestStars: { mul: 99 },
        sifirMastery: { __proto__: { hacked: 1 }, '7': { correct: 50, attempts: 5 } },
        weakQueue: [{ id: 'bad', op: 'invalid', a: 1, b: 1 }],
      })
    );

    const loaded = loadPhaserSave();
    expect(loaded.bestScores.add).toBe(0);
    expect(loaded.bestScores.mul).toBe(999999);
    expect(loaded.bestStars.mul).toBe(3);
    expect(loaded.sifirMastery['7']).toEqual({ correct: 5, attempts: 5 });
    expect(loaded.weakQueue).toEqual([]);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();

    // Direct sanitize check on non-object
    expect(sanitizePhaserSave('corrupted').version).toBe(1);
  });
});

describe('Kira Cerdas Adventure World Mini-Game Engine & Persistence', () => {
  it('progresses through 4 trail obstacles, enters 3-HP Boss phase, activates gentle shield on miss, and unlocks next world', () => {
    expect(ADVENTURE_WORLDS.length).toBe(5);
    const rng = createSeededRng(2027);
    const adv = createAdventureSession('pulau-tambah', undefined, [], rng);

    expect(adv.trailStep).toBe(0);
    expect(adv.inBossPhase).toBe(false);
    expect(adv.bossHp).toBe(ADVENTURE_BOSS_MAX_HP);

    // Clear 4 trail obstacles
    for (let i = 0; i < ADVENTURE_TRAIL_STEPS; i++) {
      const out = submitAdventureAnswer(adv, adv.base.currentQuestion.answer, rng);
      expect(out.correct).toBe(true);
      expect(out.trailStep).toBe(i + 1);
      if (i === ADVENTURE_TRAIL_STEPS - 1) {
        expect(out.enteredBossPhase).toBe(true);
      }
    }
    expect(adv.inBossPhase).toBe(true);

    // Miss once during Boss fight -> gentle shield activates, boss HP unchanged, zero score penalty
    const scoreBeforeMiss = adv.base.score;
    const missOut = submitAdventureAnswer(adv, adv.base.currentQuestion.answer + 99, rng);
    expect(missOut.correct).toBe(false);
    expect(missOut.shieldActivated).toBe(true);
    expect(missOut.showHint).toBe(true);
    expect(adv.bossHp).toBe(ADVENTURE_BOSS_MAX_HP);
    expect(adv.base.score).toBe(scoreBeforeMiss);

    // Defeat the 3-HP Boss!
    for (let hit = 0; hit < ADVENTURE_BOSS_MAX_HP; hit++) {
      const out = submitAdventureAnswer(adv, adv.base.currentQuestion.answer, rng);
      expect(out.correct).toBe(true);
      expect(out.hitBoss).toBe(true);
      if (hit === ADVENTURE_BOSS_MAX_HP - 1) {
        expect(out.bossDefeated).toBe(true);
        expect(out.sessionFinished).toBe(true);
      }
    }

    expect(adv.bossHp).toBe(0);
    expect(adv.base.finished).toBe(true);
    expect(getNextAdventureWorld('pulau-tambah')?.id).toBe('lembah-tolak');
    expect(getNextAdventureWorld('istana-campuran')).toBeNull();

    // Persist Adventure World victory & verify World 2 unlocked in localStorage
    const result = buildAdventureResult(adv);
    const save = createDefaultPhaserSave();
    const { updated, unlockedNextWorld } = recordAdventureSessionToSave(
      save,
      'pulau-tambah',
      result
    );
    expect(unlockedNextWorld).toBe(true);
    expect(updated.adventure.unlockedCount).toBe(2);
    expect(updated.adventure.worlds['pulau-tambah'].cleared).toBe(true);
    expect(getTotalAdventureStars(updated)).toBe(result.stars);

    const reloaded = loadPhaserSave();
    expect(reloaded.adventure.unlockedCount).toBe(2);
    expect(reloaded.adventure.worlds['pulau-tambah'].stars).toBe(result.stars);
  });
});
