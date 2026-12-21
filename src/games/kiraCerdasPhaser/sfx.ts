import {
  playBundleWhoosh,
  playCompleteSparkle,
  playCorrectChime,
  playGentleNudge,
  playPopSound,
  playStepNote,
} from '../../utils/sound';

export const gameSfx = {
  tap(muted: boolean): void {
    playPopSound(!muted);
  },

  correct(combo: number, muted: boolean): void {
    if (muted) return;
    if (combo >= 3) {
      // Rising marimba combo sparkle
      playStepNote(Math.min(combo + 1, 9), true);
      playCompleteSparkle(true);
    } else {
      playCorrectChime(true);
    }
  },

  levelUp(muted: boolean): void {
    if (muted) return;
    playBundleWhoosh(true);
    playCompleteSparkle(true);
  },

  gentleHint(muted: boolean): void {
    playGentleNudge(!muted);
  },

  result(stars: 1 | 2 | 3, muted: boolean): void {
    if (muted) return;
    playCompleteSparkle(true);
    if (stars >= 2) {
      playStepNote(7, true);
    }
    if (stars >= 3) {
      playStepNote(9, true);
    }
  },
};
