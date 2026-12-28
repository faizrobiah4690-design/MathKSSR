import { describe, expect, it, vi } from 'vitest';
import { GAME_FEEL_PATTERNS, playGameHaptic } from '../src/utils/gameFeel';

describe('game feel haptics', () => {
  it('uses short, non-punishing patterns', () => {
    for (const pattern of Object.values(GAME_FEEL_PATTERNS)) {
      expect(Math.max(...pattern)).toBeLessThanOrEqual(55);
      expect(pattern.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(220);
    }
    expect(GAME_FEEL_PATTERNS.retry).toEqual([22]);
  });

  it('does nothing when sound/feedback is disabled', () => {
    const vibrate = vi.fn();
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: vibrate });
    playGameHaptic('correct', false);
    expect(vibrate).not.toHaveBeenCalled();
    playGameHaptic('correct', true);
    expect(vibrate).toHaveBeenCalledWith(GAME_FEEL_PATTERNS.correct);
  });
});
