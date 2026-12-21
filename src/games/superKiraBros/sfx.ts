// 0 KB procedural retro chiptune Web Audio SFX (original oscillators, zero copyrighted samples)

let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  type: OscillatorType = 'square',
  gainPeak = 0.08,
  delaySec = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore autoplay/headless audio errors
  }
}

export const marioSfx = {
  jump(muted: boolean): void {
    if (muted) return;
    playTone(230, 580, 0.12, 'square', 0.065);
  },

  bounce(muted: boolean): void {
    if (muted) return;
    playTone(280, 740, 0.16, 'triangle', 0.09);
  },

  coin(muted: boolean): void {
    if (muted) return;
    playTone(988, 988, 0.06, 'square', 0.055, 0);
    playTone(1319, 1319, 0.16, 'square', 0.055, 0.06);
  },

  blockCorrect(muted: boolean): void {
    if (muted) return;
    playTone(523, 523, 0.07, 'square', 0.065, 0);
    playTone(659, 659, 0.07, 'square', 0.065, 0.065);
    playTone(784, 784, 0.09, 'square', 0.07, 0.13);
    playTone(1047, 1047, 0.16, 'triangle', 0.08, 0.21);
  },

  blockWrong(muted: boolean): void {
    if (muted) return;
    playTone(195, 130, 0.13, 'triangle', 0.085);
  },

  stomp(muted: boolean): void {
    if (muted) return;
    playTone(340, 140, 0.07, 'sawtooth', 0.07, 0);
    playTone(260, 480, 0.09, 'square', 0.055, 0.06);
  },

  powerUp(muted: boolean): void {
    if (muted) return;
    const notes = [392, 494, 587, 784, 988, 1175];
    notes.forEach((n, idx) => {
      playTone(n, n, 0.07, 'square', 0.055, idx * 0.055);
    });
  },

  hurt(muted: boolean): void {
    if (muted) return;
    playTone(320, 150, 0.14, 'sawtooth', 0.065, 0);
    playTone(210, 110, 0.15, 'triangle', 0.065, 0.1);
  },

  flagpole(muted: boolean): void {
    if (muted) return;
    const melody: [number, number, number][] = [
      [523, 0.09, 0],
      [659, 0.09, 0.09],
      [784, 0.09, 0.18],
      [1047, 0.14, 0.27],
      [784, 0.09, 0.42],
      [1047, 0.28, 0.52],
    ];
    for (const [freq, dur, delay] of melody) {
      playTone(freq, freq, dur, 'square', 0.06, delay);
    }
  },

  tap(muted: boolean): void {
    if (muted) return;
    playTone(620, 740, 0.045, 'triangle', 0.05);
  },

  hintSparkle(muted: boolean): void {
    if (muted) return;
    playTone(587, 587, 0.06, 'triangle', 0.055, 0);
    playTone(880, 1047, 0.12, 'triangle', 0.06, 0.055);
  },

  bossRoar(muted: boolean): void {
    if (muted) return;
    playTone(150, 72, 0.28, 'sawtooth', 0.085, 0);
    playTone(110, 58, 0.34, 'square', 0.075, 0.14);
  },

  fireball(muted: boolean): void {
    if (muted) return;
    playTone(460, 180, 0.16, 'sawtooth', 0.045, 0);
  },

  bossHit(muted: boolean): void {
    if (muted) return;
    playTone(740, 1280, 0.09, 'square', 0.07, 0);
    playTone(220, 90, 0.18, 'sawtooth', 0.085, 0.08);
    playTone(659, 988, 0.14, 'triangle', 0.07, 0.18);
  },

  bossDefeat(muted: boolean): void {
    if (muted) return;
    const fanfare: [number, number, number][] = [
      [523, 0.09, 0],
      [659, 0.09, 0.09],
      [784, 0.09, 0.18],
      [1047, 0.12, 0.27],
      [988, 0.08, 0.40],
      [1047, 0.12, 0.49],
      [1319, 0.32, 0.62],
    ];
    for (const [freq, dur, delay] of fanfare) {
      playTone(freq, freq, dur, 'square', 0.065, delay);
    }
  },
};
