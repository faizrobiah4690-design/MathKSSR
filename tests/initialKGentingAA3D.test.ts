import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCarSpec } from '../src/games/initialKGenting/cars';
import { GamepadInputPoller } from '../src/games/initialKGenting/gamepad';
import { createInitialPhysicsState, stepPhysics } from '../src/games/initialKGenting/physics';
import {
  getQualityProfile,
  resolveQualityTier,
  toLegacyQuality,
} from '../src/games/initialKGenting/qualityTier';
import {
  DEFAULT_INITIAL_K_STORAGE,
  INITIAL_K_STORAGE_KEY,
  readInitialKStorage,
  updatePreferences,
  writeInitialKStorage,
} from '../src/games/initialKGenting/storage';
import { generateTrack } from '../src/games/initialKGenting/track';
import type { GameRunConfig } from '../src/games/initialKGenting/types';

const BASE_CONFIG: GameRunConfig = {
  scene: 'day',
  mode: 'ranked',
  trackLength: 'sprint',
  difficulty: 'easy',
  carId: 'kira-v-gt',
  paintId: 'myvi-blue',
  graphics: 'auto',
  controls: 'keyboard',
  musicEnabled: true,
  sfxEnabled: true,
  motionBlur: true,
  nickname: 'TEST',
  plateText: 'KSR 2026',
};

describe('INITIAL K AA 3D — qualityTier', () => {
  it('maps lite and legacy low to lite tier with zero shadows/bloom/GLB', () => {
    expect(resolveQualityTier('lite')).toBe('lite');
    expect(resolveQualityTier('low')).toBe('lite');
    expect(resolveQualityTier('medium')).toBe('balanced');
    expect(resolveQualityTier('high')).toBe('high');

    const lite = getQualityProfile('lite');
    expect(lite.shadowsEnabled).toBe(false);
    expect(lite.bloomEnabled).toBe(false);
    expect(lite.useHeroGlb).toBe(false);
    expect(lite.roadShaderEnabled).toBe(false);
    expect(toLegacyQuality('lite')).toBe('low');

    const high = getQualityProfile('high', false);
    expect(high.shadowsEnabled).toBe(true);
    expect(high.shadowMapSize).toBe(2048);
    expect(high.bloomEnabled).toBe(true);
    expect(high.useHeroGlb).toBe(true);
    expect(high.roadShaderEnabled).toBe(true);

    const highSw = getQualityProfile('high', true);
    expect(highSw.shadowsEnabled).toBe(false);
    expect(highSw.bloomEnabled).toBe(false);
    expect(highSw.pixelRatioCap).toBe(1.0);
  });
});

describe('INITIAL K AA 3D — Surface Grip & Fixed-Timestep Determinism', () => {
  it('detects asphalt, wet, and kerb surfaces cleanly', () => {
    const track = generateTrack('sprint', 'easy');
    const car = getCarSpec('kira-v-gt');

    const dryState = stepPhysics(
      createInitialPhysicsState(track),
      track,
      car,
      { ...BASE_CONFIG, scene: 'day' },
      { throttle: 1, brake: 0, steer: 0, drift: false, boost: false, lookBack: false },
      1 / 60
    );
    expect(dryState.surface).toBe('asphalt');

    const wetState = stepPhysics(
      createInitialPhysicsState(track),
      track,
      car,
      { ...BASE_CONFIG, scene: 'rain' },
      { throttle: 1, brake: 0, steer: 0, drift: false, boost: false, lookBack: false },
      1 / 60
    );
    expect(wetState.surface).toBe('wet');

    const kerbInit = createInitialPhysicsState(track);
    kerbInit.lateral = track.samples[0].roadHalfWidth - 0.6;
    const kerbState = stepPhysics(
      kerbInit,
      track,
      car,
      { ...BASE_CONFIG, scene: 'day' },
      { throttle: 1, brake: 0, steer: 0, drift: false, boost: false, lookBack: false },
      1 / 60
    );
    expect(kerbState.surface).toBe('kerb');
  });

  it('produces deterministic progress across 60 fixed 1/60s steps', () => {
    const track = generateTrack('sprint', 'easy');
    const car = getCarSpec('kira-v-gt');
    const input = { throttle: 1, brake: 0, steer: 0, drift: false, boost: false, lookBack: false };

    let a = createInitialPhysicsState(track);
    let b = createInitialPhysicsState(track);
    for (let i = 0; i < 60; i++) {
      a = stepPhysics(a, track, car, BASE_CONFIG, input, 1 / 60);
      b = stepPhysics(b, track, car, BASE_CONFIG, input, 1 / 60);
    }
    expect(a.s).toBeCloseTo(b.s, 8);
    expect(a.speedKmh).toBeCloseTo(b.speedKmh, 8);
    expect(a.s).toBeGreaterThan(2);
  });
});

describe('INITIAL K AA 3D — GamepadInputPoller', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('applies stick deadzone and maps triggers/buttons', () => {
    const mockPad = {
      connected: true,
      id: 'Test Controller',
      axes: [0.05, 0],
      buttons: Array.from({ length: 16 }, (_, idx) => ({
        pressed: idx === 2 || idx === 9,
        value: idx === 7 ? 0.85 : idx === 2 || idx === 9 ? 1 : 0,
      })),
    } as unknown as Gamepad;

    const getGamepads = vi.fn(() => [mockPad]);
    Object.defineProperty(navigator, 'getGamepads', {
      value: getGamepads,
      configurable: true,
    });

    const poller = new GamepadInputPoller();
    const res = poller.poll();
    expect(res.connected).toBe(true);
    expect(res.input.steer).toBe(0);
    expect(res.input.throttle).toBeCloseTo(0.85, 2);
    expect(res.input.drift).toBe(true);
    expect(res.pausePressed).toBe(true);

    const res2 = poller.poll();
    expect(res2.pausePressed).toBe(false);
    poller.dispose();
  });
});

describe('INITIAL K AA 3D — Storage Backwards Compatibility', () => {
  it('persists lite graphics preference and keeps legacy low valid', () => {
    const liteSaved = updatePreferences(DEFAULT_INITIAL_K_STORAGE, { graphics: 'lite' });
    writeInitialKStorage(liteSaved);
    expect(readInitialKStorage().preferences.graphics).toBe('lite');

    localStorage.setItem(
      INITIAL_K_STORAGE_KEY,
      JSON.stringify({
        ...DEFAULT_INITIAL_K_STORAGE,
        preferences: { ...DEFAULT_INITIAL_K_STORAGE.preferences, graphics: 'low' },
      })
    );
    expect(readInitialKStorage().preferences.graphics).toBe('low');
  });
});
