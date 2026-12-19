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
