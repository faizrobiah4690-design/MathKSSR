export type GameFeelEvent = 'tap' | 'hint' | 'correct' | 'retry' | 'complete';

export const GAME_FEEL_PATTERNS: Record<GameFeelEvent, number[]> = {
  tap: [8],
  hint: [12, 35, 12],
  correct: [18, 45, 28],
  retry: [22],
  complete: [25, 55, 25, 55, 45],
};

/** Optional, gentle haptics. Never required to understand feedback. */
export function playGameHaptic(event: GameFeelEvent, enabled: boolean): void {
  if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(GAME_FEEL_PATTERNS[event]);
  } catch {
    // Some browsers expose vibrate but reject it outside a user gesture.
  }
}
