import { describe, expect, it } from 'vitest';
import {
  balanceMcqQuestions,
  balancedCorrectPositions,
} from '../src/utils/answerShuffle';
import { shuffleDiagnosticItem as shuffleDiag } from '../src/data/diagnosticEngine';
import { generateStageQuestions } from '../src/data/questEngine';
import { generateKilatBossWave, generateArenaOxBossQuestion } from '../src/data/logicGamesEngine';
import { generateBayanganRounds } from '../src/data/earlyGamesEngine';
import { DIAGNOSTIC_BANK } from '../src/data/diagnosticEngine';

// Deliberately B-heavy source bank, like the reported pattern.
const biasedBank = Array.from({ length: 40 }, (_, i) => ({
  id: `q-${i}`,
  options: [
    { label: `wrong-a-${i}`, errorType: 'careless_calc' as string | null },
    { label: `correct-${i}`, errorType: null },
    { label: `wrong-c-${i}`, errorType: 'off_by_one' as string | null },
    { label: `wrong-d-${i}`, errorType: 'unit_error' as string | null },
  ],
  correctIndex: 1,
}));

describe('answerShuffle anti-pattern', () => {
  it('balances correct positions across A/B/C/D', () => {
    const balanced = balanceMcqQuestions(biasedBank, 'session-1');
    const counts = [0, 0, 0, 0];
    for (const q of balanced) counts[q.correctIndex] += 1;
    for (const count of counts) {
      expect(count).toBeGreaterThanOrEqual(8);
      expect(count).toBeLessThanOrEqual(12);
    }
  });

  it('keeps correct option and errorType mapping after shuffle', () => {
    const balanced = balanceMcqQuestions(biasedBank, 'session-2');
    balanced.forEach((q, i) => {
      expect(q.options[q.correctIndex]?.label).toBe(`correct-${i}`);
      expect(q.options[q.correctIndex]?.errorType).toBeNull();
      expect(q.options.map((o) => o.label).sort()).toEqual(
        biasedBank[i]!.options.map((o) => o.label).sort(),
      );
    });
    // Source data untouched
    expect(biasedBank[0]!.correctIndex).toBe(1);
    expect(biasedBank[0]!.options[1]?.label).toBe('correct-0');
  });

  it('is deterministic within a session and differs between sessions', () => {
    const a = balanceMcqQuestions(biasedBank, 'same-seed').map((q) => q.correctIndex);
    const b = balanceMcqQuestions(biasedBank, 'same-seed').map((q) => q.correctIndex);
    const c = balanceMcqQuestions(biasedBank, 'other-seed').map((q) => q.correctIndex);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it('does not produce a fixed letter rhythm', () => {
    for (const seed of ['s1', 's2', 's3', 's4', 's5']) {
      const positions = balancedCorrectPositions(Array(32).fill(4), seed) as number[];
      // No three identical in a row
      for (let i = 2; i < positions.length; i += 1) {
        expect(
          positions[i] === positions[i - 1] && positions[i] === positions[i - 2],
        ).toBe(false);
      }
      // Not a repeating ABAB pattern
      const abab = positions.every((p, i) => i < 2 || p === positions[i - 2]);
      expect(abab).toBe(false);
      // Not ascending ABCABC
      const abc = positions.every((p, i) => i === 0 || p === (positions[i - 1]! + 1) % 4);
      expect(abc).toBe(false);
    }
  });

  it('diagnostic shuffle moves optionErrorTypes with their options', () => {
    const item = DIAGNOSTIC_BANK[0]!;
    const shuffled = shuffleDiag(item, 'diag-session', 3);
    expect(shuffled.correctIndex).toBe(3);
    expect(shuffled.options[3]).toEqual(item.options[item.correctIndex]);
    expect(shuffled.optionErrorTypes[3]).toBeNull();
    shuffled.options.forEach((option, index) => {
      const originalIndex = item.options.findIndex(
        (o) => o.bm === option.bm && o.en === option.en,
      );
      expect(shuffled.optionErrorTypes[index]).toBe(item.optionErrorTypes[originalIndex]);
    });
  });

  it('quest stage questions have balanced correct letters', () => {
    for (const seed of [101, 202, 303]) {
      const questions = generateStageQuestions('w0-s1', seed);
      const counts = [0, 0, 0, 0];
      for (const q of questions) counts[q.correctIndex] += 1;
      expect(Math.max(...counts)).toBeLessThanOrEqual(2);
    }
  });

  it('kilat boss and bayangan rounds are balanced', () => {
    const boss = generateKilatBossWave('medium', 42);
    const bossCounts = [0, 0, 0, 0];
    for (const q of boss.questions) bossCounts[q.correctIndex] += 1;
    expect(Math.max(...bossCounts) - Math.min(...bossCounts)).toBeLessThanOrEqual(2);

    const rounds = generateBayanganRounds('easy', 42);
    const roundCounts = [0, 0, 0, 0];
    for (const r of rounds) roundCounts[r.correctIndex] += 1;
    expect(Math.max(...roundCounts)).toBeLessThanOrEqual(3);
  });

  it('arena OX boss is not always false', () => {
    const results = new Set<boolean>();
    for (let seed = 1; seed <= 40; seed += 1) {
      results.add(generateArenaOxBossQuestion('easy', seed).isTrue);
    }
    expect(results.has(true)).toBe(true);
    expect(results.has(false)).toBe(true);
  });
});
