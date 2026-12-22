export class KafeAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicEnabled = true;
  private sfxEnabled = true;
  private chordStep = 0;
  private disposed = false;
  private readonly onVisibilityChangeBound: () => void;

  constructor() {
    this.onVisibilityChangeBound = () => {
      if (typeof document === 'undefined') return;
      if (document.hidden) {
        this.stopMusicLoop();
      } else if (!this.disposed && this.musicEnabled && this.ctx && this.ctx.state === 'running') {
        this.startMusicLoop();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.onVisibilityChangeBound);
    }
  }

  // Warm cozy patisserie lo-fi kalimba/rhodes chord progression (Fmaj7 - Dm7 - Gm7 - C9)
  private readonly chords: number[][] = [
    [261.63, 329.63, 392.0, 493.88],
    [293.66, 349.23, 440.0, 523.25],
    [246.94, 293.66, 392.0, 440.0],
    [261.63, 329.63, 392.0, 466.16],
  ];

  private readonly melodyNotes: number[] = [
    523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33,
  ];

  public setEnabled(musicEnabled: boolean, sfxEnabled: boolean): void {
    this.musicEnabled = musicEnabled;
    this.sfxEnabled = sfxEnabled;
    if (!musicEnabled) {
      this.stopMusicLoop();
    } else if (this.ctx && this.ctx.state === 'running') {
      this.startMusicLoop();
    }
  }

  public unlock(): void {
    if (this.disposed) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext
        || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
      } catch {
        this.ctx = null;
        return;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.musicEnabled) {
      this.startMusicLoop();
    }
  }

  private startMusicLoop(): void {
    if (this.disposed || this.musicTimer !== null || !this.musicEnabled) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const playStep = () => {
      if (
        this.disposed ||
        !this.musicEnabled ||
        !this.ctx ||
        this.ctx.state !== 'running' ||
        (typeof document !== 'undefined' && document.hidden)
      ) {
        return;
      }
      const now = this.ctx.currentTime;
      const chord = this.chords[this.chordStep % this.chords.length];

      // Soft warm rhodes pad chord
      chord.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * 0.5, now + i * 0.045);
        gain.gain.setValueAtTime(0.0001, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.016, now + i * 0.045 + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 1.9);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 1.95);
      });

      // Gentle twinkling kalimba melody note
      const melFreq = this.melodyNotes[(this.chordStep * 2) % this.melodyNotes.length];
      this.playTone(melFreq, 0.36, 0.018, 'triangle', 0.28);
      const melFreq2 = this.melodyNotes[(this.chordStep * 2 + 1) % this.melodyNotes.length];
      this.playTone(melFreq2, 0.34, 0.014, 'triangle', 0.92);

      this.chordStep = (this.chordStep + 1) % this.chords.length;
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, 2100);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    delay = 0,
    endFreq?: number,
  ): void {
    if (this.disposed || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  public playClick(pitchIdx = 0): void {
    this.unlock();
    if (!this.sfxEnabled) return;
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = pentatonic[Math.abs(pitchIdx) % pentatonic.length];
    this.playTone(freq, 0.11, 0.06, 'triangle', 0, freq * 1.04);
  }

  public playCatMeow(): void {
    this.unlock();
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    // Adorable rising-falling meow chirp
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(610, now + 0.34);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);

    // Subtle warm purr vibrato
    const purr = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const purrGain = this.ctx.createGain();
    purr.type = 'sine';
    purr.frequency.setValueAtTime(118, now + 0.22);
    lfo.frequency.setValueAtTime(24, now + 0.22);
    lfoGain.gain.setValueAtTime(14, now + 0.22);
    lfo.connect(lfoGain);
    lfoGain.connect(purr.frequency);

    purrGain.gain.setValueAtTime(0.0001, now + 0.22);
    purrGain.gain.exponentialRampToValueAtTime(0.025, now + 0.34);
    purrGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);

    purr.connect(purrGain);
    purrGain.connect(this.ctx.destination);
    lfo.start(now + 0.22);
    purr.start(now + 0.22);
    lfo.stop(now + 0.8);
    purr.stop(now + 0.8);
  }

  public playOrderSuccess(): void {
    this.unlock();
    if (!this.sfxEnabled) return;
    // Bright cash register ka-ching! + patisserie bell
    this.playTone(987.77, 0.14, 0.075, 'triangle', 0);
    this.playTone(1318.51, 0.22, 0.08, 'sine', 0.07);
    this.playTone(1567.98, 0.38, 0.07, 'sine', 0.14);
    this.playTone(2093.0, 0.46, 0.055, 'sine', 0.22);
  }

  public playOrderEncourage(): void {
    this.unlock();
    if (!this.sfxEnabled) return;
    // Warm gentle descending wooden chime (never harsh!)
    this.playTone(392.0, 0.18, 0.055, 'sine', 0);
    this.playTone(329.63, 0.26, 0.05, 'sine', 0.13);
  }

  public playDecorUnlock(): void {
    this.unlock();
    if (!this.sfxEnabled) return;
    const sparkle = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    sparkle.forEach((f, idx) => {
      this.playTone(f, 0.36, 0.06, 'triangle', idx * 0.065);
    });
  }

  public dispose(): void {
    this.disposed = true;
    this.stopMusicLoop();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChangeBound);
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
