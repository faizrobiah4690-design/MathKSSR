let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  try {
    if (!audioCtx) {
      audioCtx = new AudioCtor();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  delaySec = 0,
  volume = 0.08
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Audio unavailable or blocked
  }
}

// Rising marimba scale (C5..E6) for tap-by-tap finger/dot/row counting
const STEP_SCALE_HZ = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  698.46, // F5
  783.99, // G5
  880.0,  // A5
  987.77, // B5
  1046.5, // C6
  1174.66, // D6
  1318.51, // E6
];

export function playStepNote(stepIndex: number, enabled: boolean): void {
  if (!enabled) return;
  const freq = STEP_SCALE_HZ[Math.max(0, stepIndex) % STEP_SCALE_HZ.length] ?? 523.25;
  playTone(freq, 0.16, 'triangle', 0, 0.085);
  playTone(freq * 2, 0.08, 'sine', 0.01, 0.025);
}

export function playPopSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(620, 0.09, 'sine', 0, 0.06);
}

export function playBundleWhoosh(enabled: boolean): void {
  if (!enabled) return;
  playTone(392, 0.12, 'triangle', 0, 0.07);
  playTone(587.33, 0.16, 'triangle', 0.06, 0.08);
}

export function playCompleteSparkle(enabled: boolean): void {
  if (!enabled) return;
  playTone(659.25, 0.12, 'triangle', 0, 0.07);
  playTone(783.99, 0.14, 'triangle', 0.07, 0.07);
  playTone(1046.5, 0.24, 'triangle', 0.14, 0.09);
}

export function playCorrectChime(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.14, 'triangle', 0, 0.08);
  playTone(659.25, 0.16, 'triangle', 0.09, 0.08);
  playTone(783.99, 0.22, 'triangle', 0.18, 0.08);
}

export function playGentleNudge(enabled: boolean): void {
  if (!enabled) return;
  playTone(330, 0.14, 'sine', 0, 0.05);
  playTone(293.66, 0.18, 'sine', 0.1, 0.04);
}

export function playBossHit(enabled: boolean): void {
  if (!enabled) return;
  playTone(440, 0.1, 'square', 0, 0.05);
  playTone(659.25, 0.18, 'triangle', 0.07, 0.08);
}

export function playStageVictory(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.15, 'triangle', 0, 0.08);
  playTone(659.25, 0.15, 'triangle', 0.1, 0.08);
  playTone(783.99, 0.15, 'triangle', 0.2, 0.08);
  playTone(1046.5, 0.35, 'triangle', 0.3, 0.09);
}

export function playSeedDrop(stepIndex: number, enabled: boolean): void {
  if (!enabled) return;
  const base = 392 + (Math.max(0, stepIndex) % 8) * 44;
  playTone(base, 0.08, 'triangle', 0, 0.07);
  playTone(base * 1.45, 0.05, 'sine', 0.015, 0.03);
}

export function playCardFlip(enabled: boolean): void {
  if (!enabled) return;
  playTone(510, 0.055, 'sine', 0, 0.045);
  playTone(740, 0.06, 'triangle', 0.03, 0.035);
}

export function playAvatarStep(enabled: boolean): void {
  if (!enabled) return;
  playTone(460, 0.07, 'sine', 0, 0.05);
  playTone(610, 0.09, 'triangle', 0.04, 0.055);
}

function playPannedTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  delaySec = 0,
  volume = 0.08,
  pan = 0,
  endFreq?: number
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (typeof endFreq === 'number' && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    osc.connect(gain);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      const clampedPan = Number.isFinite(pan) ? Math.max(-1, Math.min(1, pan)) : 0;
      panner.pan.setValueAtTime(clampedPan, now);
      gain.connect(panner);
      panner.connect(ctx.destination);
    } else {
      gain.connect(ctx.destination);
    }

    osc.start(now);
    osc.stop(now + durationSec + 0.025);
  } catch {
    // Audio unavailable or blocked
  }
}

export function playComboChime(streak: number, enabled: boolean, pan = 0): void {
  if (!enabled) return;
  const step = Math.max(0, Math.min(streak, 12));
  const semitoneBoost = Math.pow(2, step / 12);
  const base = 523.25 * semitoneBoost;
  playPannedTone(base, 0.13, 'triangle', 0, 0.075, pan);
  playPannedTone(base * 1.5, 0.11, 'sine', 0.045, 0.04, pan);
}

export function playFeverIgnite(enabled: boolean): void {
  if (!enabled) return;
  playPannedTone(440, 0.14, 'triangle', 0, 0.07, -0.35, 659.25);
  playPannedTone(659.25, 0.16, 'triangle', 0.06, 0.075, 0, 880);
  playPannedTone(880, 0.28, 'sine', 0.12, 0.085, 0.35, 1318.51);
}

export function playBossTelegraph(enabled: boolean): void {
  if (!enabled) return;
  playPannedTone(220, 0.18, 'sawtooth', 0, 0.04, 0, 146.83);
  playPannedTone(185, 0.22, 'triangle', 0.14, 0.05, 0, 110);
}

export function playShieldBlock(enabled: boolean): void {
  if (!enabled) return;
  playPannedTone(320, 0.1, 'triangle', 0, 0.07, -0.15, 190);
  playPannedTone(640, 0.12, 'sine', 0.02, 0.045, 0.15, 480);
}

export function playCaptureBoom(enabled: boolean): void {
  if (!enabled) return;
  playPannedTone(196, 0.22, 'triangle', 0, 0.09, 0, 73.42);
  playPannedTone(523.25, 0.16, 'sine', 0.05, 0.065, -0.25, 783.99);
  playPannedTone(783.99, 0.2, 'triangle', 0.11, 0.06, 0.25, 1046.5);
}

export function playRankFanfare(rank: 'S' | 'A' | 'B', enabled: boolean): void {
  if (!enabled) return;
  if (rank === 'S') {
    playPannedTone(523.25, 0.14, 'triangle', 0, 0.08, -0.3);
    playPannedTone(659.25, 0.14, 'triangle', 0.09, 0.08, -0.1);
    playPannedTone(783.99, 0.14, 'triangle', 0.18, 0.085, 0.1);
    playPannedTone(1046.5, 0.22, 'triangle', 0.27, 0.09, 0.3);
    playPannedTone(1318.51, 0.42, 'sine', 0.36, 0.085, 0);
  } else if (rank === 'A') {
    playPannedTone(523.25, 0.14, 'triangle', 0, 0.075, -0.2);
    playPannedTone(659.25, 0.15, 'triangle', 0.1, 0.075, 0);
    playPannedTone(783.99, 0.28, 'triangle', 0.2, 0.085, 0.2);
  } else {
    playPannedTone(440, 0.14, 'triangle', 0, 0.065, -0.15);
    playPannedTone(523.25, 0.26, 'sine', 0.11, 0.07, 0.15);
  }
}
