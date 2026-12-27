export interface AudioUpdateState {
  active: boolean;
  rpm: number;
  gear: number;
  speedKmh: number;
  isDrifting: boolean;
  driftAngle: number;
  isBoosting: boolean;
  isPursuit: boolean;
  policeDistanceM: number;
  policeLateralOffset?: number;
  sfxEnabled: boolean;
  musicEnabled: boolean;
  timeScale?: number;
}

export class InitialKAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private screechGain: GainNode | null = null;
  private screechFilter: BiquadFilterNode | null = null;
  private screechPanner: StereoPannerNode | null = null;
  private screechSource: AudioBufferSourceNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenPanner: StereoPannerNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private bgmTimer: number | null = null;
  private pendingTimeouts = new Set<number>();
  private bgmStep = 0;
  private lastGear = 1;
  private wasBoosting = false;
  private wasSlowMo = false;
  private initialized = false;
  private disposed = false;
  private sirenPhase = 0;

  unlock(): void {
    if (this.disposed || this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.42;
      this.masterGain.connect(this.ctx.destination);

      // Engine twin-oscillator synth (warm inline-4 touge buzz)
      const engineFilter = this.ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 520;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.masterGain);

      this.engineOsc1 = this.ctx.createOscillator();
      this.engineOsc1.type = 'sawtooth';
      this.engineOsc1.frequency.value = 72;
      this.engineOsc1.connect(engineFilter);
      this.engineOsc1.start();

      this.engineOsc2 = this.ctx.createOscillator();
      this.engineOsc2.type = 'triangle';
      this.engineOsc2.frequency.value = 144;
      this.engineOsc2.connect(engineFilter);
      this.engineOsc2.start();

      // Bandpass filtered noise tire screech
      const bufSize = this.ctx.sampleRate * 2;
      const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.screechSource = this.ctx.createBufferSource();
      this.screechSource.buffer = noiseBuf;
      this.screechSource.loop = true;

      this.screechFilter = this.ctx.createBiquadFilter();
      this.screechFilter.type = 'bandpass';
      this.screechFilter.frequency.value = 1450;
      this.screechFilter.Q.value = 4.2;

      this.screechGain = this.ctx.createGain();
      this.screechGain.gain.value = 0;
      this.screechSource.connect(this.screechFilter);
      this.screechFilter.connect(this.screechGain);
      if (typeof this.ctx.createStereoPanner === 'function') {
        this.screechPanner = this.ctx.createStereoPanner();
        this.screechGain.connect(this.screechPanner);
        this.screechPanner.connect(this.masterGain);
      } else {
        this.screechGain.connect(this.masterGain);
      }
      this.screechSource.start();

      // Police two-tone pursuit siren
      this.sirenOsc = this.ctx.createOscillator();
      this.sirenOsc.type = 'sine';
      this.sirenOsc.frequency.value = 660;
      this.sirenGain = this.ctx.createGain();
      this.sirenGain.gain.value = 0;
      this.sirenOsc.connect(this.sirenGain);
      if (typeof this.ctx.createStereoPanner === 'function') {
        this.sirenPanner = this.ctx.createStereoPanner();
        this.sirenGain.connect(this.sirenPanner);
        this.sirenPanner.connect(this.masterGain);
      } else {
        this.sirenGain.connect(this.masterGain);
      }
      this.sirenOsc.start();

      this.initialized = true;
    } catch {
      this.initialized = false;
    }
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    pan = 0
  ): void {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    if (pan !== 0 && typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);
      gain.connect(panner);
      panner.connect(this.masterGain);
    } else {
      gain.connect(this.masterGain);
    }
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  update(state: AudioUpdateState, dt: number): void {
    if (this.disposed) return;

    // Manage procedural Eurobeat touge BGM loop
    const wantMusic = state.active && state.musicEnabled && this.initialized;
    if (wantMusic && this.bgmTimer === null) {
      this.startBgm();
    } else if (!wantMusic && this.bgmTimer !== null) {
      this.stopBgm();
    }

    if (!this.ctx || !this.initialized) return;
    const now = this.ctx.currentTime;
    const sfxOn = state.active && state.sfxEnabled && this.ctx.state === 'running';

    if (!sfxOn) {
      this.engineGain?.gain.setTargetAtTime(0, now, 0.06);
      this.screechGain?.gain.setTargetAtTime(0, now, 0.06);
      this.sirenGain?.gain.setTargetAtTime(0, now, 0.08);
      this.wasBoosting = false;
      this.wasSlowMo = false;
      return;
    }

    // Subtle slow-motion focus pitch modulation
    const ts = Math.max(0.35, Math.min(1, state.timeScale ?? 1));
    const isSlowMo = ts < 0.85;
    if (isSlowMo && !this.wasSlowMo) {
      this.playTone(310, 155, 0.22, 'sine', 0.06);
    }
    this.wasSlowMo = isSlowMo;

    // Engine RPM pitch
    const pitchMul = 0.64 + 0.36 * ts;
    const baseFreq = (58 + state.rpm * 145 + (state.isBoosting ? 24 : 0)) * pitchMul;
    this.engineOsc1?.frequency.setTargetAtTime(baseFreq, now, 0.04);
    this.engineOsc2?.frequency.setTargetAtTime(baseFreq * 1.98, now, 0.04);
    const engVol = (0.065 + Math.min(0.11, (state.speedKmh / 240) * 0.11)) * (0.72 + 0.28 * ts);
    this.engineGain?.gain.setTargetAtTime(engVol, now, 0.06);

    // Gear shift turbo chirp
    if (state.gear > this.lastGear && state.speedKmh > 30) {
      this.playTone(1350, 2100, 0.075, 'sine', 0.055);
    }
    this.lastGear = state.gear;

    // Nitro ignition whoosh + sub punch
    if (state.isBoosting && !this.wasBoosting) {
      this.playTone(135, 42, 0.34, 'sawtooth', 0.18);
      this.playTone(420, 1280, 0.25, 'triangle', 0.08);
    }
    this.wasBoosting = state.isBoosting;

    // Tire screech modulated by drift angle + spatial stereo pan
    const angleMag = Math.min(1, Math.abs(state.driftAngle) / 0.52);
    const screechTarget = state.isDrifting && state.speedKmh > 34 ? angleMag * 0.13 : 0;
    this.screechGain?.gain.setTargetAtTime(screechTarget, now, 0.05);
    this.screechFilter?.frequency.setTargetAtTime(1250 + angleMag * 550, now, 0.05);
    if (this.screechPanner) {
      const driftPan = Math.max(-0.85, Math.min(0.85, state.driftAngle * 1.4));
      this.screechPanner.pan.setTargetAtTime(driftPan, now, 0.06);
    }

    // Police siren in pursuit mode + spatial pan
    if (state.isPursuit) {
      this.sirenPhase += dt * 4.2;
      const hiLo = Math.sin(this.sirenPhase) > 0 ? 790 : 590;
      const proximity = Math.max(0, Math.min(1, 1 - state.policeDistanceM / 85));
      this.sirenOsc?.frequency.setTargetAtTime(hiLo, now, 0.04);
      this.sirenGain?.gain.setTargetAtTime(proximity * 0.095, now, 0.08);
      if (this.sirenPanner) {
        const pPan = Math.max(-0.9, Math.min(0.9, (state.policeLateralOffset ?? 0) / 6));
        this.sirenPanner.pan.setTargetAtTime(pPan, now, 0.08);
      }
    } else {
      this.sirenGain?.gain.setTargetAtTime(0, now, 0.1);
    }
  }

  private startBgm(): void {
    if (this.bgmTimer !== null || !this.ctx) return;
    // Driving Eurobeat-inspired octave bass + touge synth riff in A minor (~144 BPM 8th notes)
    const bassNotes = [110, 110, 130.81, 146.83, 164.81, 146.83, 130.81, 98];
    const arpNotes = [440, 523.25, 659.25, 587.33, 659.25, 783.99, 659.25, 523.25];
    this.bgmTimer = window.setInterval(() => {
      if (this.disposed || !this.ctx || this.ctx.state !== 'running') return;
      const i = this.bgmStep % bassNotes.length;
      const bass = bassNotes[i];
      this.playTone(bass, bass * 0.99, 0.16, 'sawtooth', 0.048);
      if (this.bgmStep % 2 === 0) {
        const arp = arpNotes[(this.bgmStep / 2) % arpNotes.length];
        this.playTone(arp, arp, 0.11, 'square', 0.018);
      }
      if (this.bgmStep % 4 === 0) {
        // Punchy kick drum
        this.playTone(145, 42, 0.11, 'sine', 0.09);
      }
      this.bgmStep++;
    }, 208);
  }

  private stopBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playCountdown(step: number, enabled: boolean): void {
    if (!enabled) return;
    if (step > 0) {
      this.playTone(520, 480, 0.14, 'square', 0.11);
    } else {
      this.playTone(880, 1046.5, 0.28, 'sawtooth', 0.13);
    }
  }

  playGuardrailHit(enabled: boolean, side: -1 | 0 | 1 = 0): void {
    if (!enabled) return;
    this.playTone(210, 68, 0.22, 'sawtooth', 0.16, side * 0.78);
  }

  playGateResult(correct: boolean, enabled: boolean, streak = 0): void {
    if (!enabled) return;
    if (correct) {
      const clampedStep = Math.max(0, Math.min(12, streak));
      const rootFreq = 440 * Math.pow(2, clampedStep / 12);
      this.playTone(rootFreq, rootFreq, 0.11, 'triangle', 0.12);
      const id = window.setTimeout(() => {
        this.pendingTimeouts.delete(id);
        if (!this.disposed) this.playTone(rootFreq * 1.5, rootFreq * 2, 0.24, 'triangle', 0.12);
      }, 85);
      this.pendingTimeouts.add(id);
    } else {
      this.playTone(320, 240, 0.18, 'sine', 0.08);
    }
  }

  playFinish(enabled: boolean): void {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      const id = window.setTimeout(() => {
        this.pendingTimeouts.delete(id);
        if (!this.disposed) this.playTone(n, n, 0.22, 'triangle', 0.12);
      }, idx * 95);
      this.pendingTimeouts.add(id);
    });
  }

  playBusted(enabled: boolean): void {
    if (!enabled) return;
    this.playTone(620, 240, 0.45, 'sawtooth', 0.15);
    const id = window.setTimeout(() => {
      this.pendingTimeouts.delete(id);
      if (!this.disposed) this.playTone(540, 180, 0.55, 'sawtooth', 0.13);
    }, 260);
    this.pendingTimeouts.add(id);
  }

  dispose(): void {
    this.disposed = true;
    this.stopBgm();
    for (const id of this.pendingTimeouts) {
      window.clearTimeout(id);
    }
    this.pendingTimeouts.clear();
    try {
      this.engineOsc1?.stop();
      this.engineOsc2?.stop();
      this.screechSource?.stop();
      this.sirenOsc?.stop();
    } catch {
      // ignore already-stopped oscillators
    }
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.screechSource = null;
    this.sirenOsc = null;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.initialized = false;
  }
}
