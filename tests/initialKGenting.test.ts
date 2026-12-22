import { describe, expect, it, beforeEach } from 'vitest';
import {
  CAR_SPECS,
  PAINT_PRESETS,
  getCarSpec,
  getPaintPreset,
  isCarUnlocked,
} from '../src/games/initialKGenting/cars';
import {
  createInitialPhysicsState,
  stepPhysics,
  resetCarToRoad,
  computeArcadeScore,
  computeRunStars,
} from '../src/games/initialKGenting/physics';
import {
  DEFAULT_INITIAL_K_STORAGE,
  INITIAL_K_STORAGE_KEY,
  filterLeaderboard,
  readInitialKStorage,
  recordRunToStorage,
  updatePreferences,
  writeInitialKStorage,
} from '../src/games/initialKGenting/storage';
import {
  generateTrack,
  getNextPaceNote,
  sampleTrackAtDistance,
} from '../src/games/initialKGenting/track';
import { CHAPTERS_BY_YEAR } from '../src/data/curriculum';
import { evaluateRewardGate } from '../src/games/initialKGenting/rewardGate';
import { DEFAULT_PROGRESS } from '../src/utils/storage';
import type { StudentProgress } from '../src/types/math';
import type { GameRunConfig, InputState, RunCompletePayload } from '../src/games/initialKGenting/types';

const BASE_CONFIG: GameRunConfig = {
  scene: 'sunset',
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
  nickname: 'AKIRA',
  plateText: 'KSR 2026',
};

const IDLE_INPUT: InputState = {
  throttle: 0,
  brake: 0,
  steer: 0,
  drift: false,
  boost: false,
  lookBack: false,
};

function dot(a: [number, number, number], b: [number, number, number]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function len(a: [number, number, number]): number {
  return Math.hypot(a[0], a[1], a[2]);
}

describe('Initial K: Genting Drift 3D — Track Generator', () => {
  it('generates deterministic sprint (3200m) and full (8000m) downhill tracks with orthonormal frames', () => {
    const sprintA = generateTrack('sprint', 'easy');
    const sprintB = generateTrack('sprint', 'easy');
    const full = generateTrack('full', 'medium');

    expect(sprintA.totalLengthM).toBe(3200);
    expect(sprintA.startAltitudeM).toBe(1673);
    expect(sprintA.endAltitudeM).toBe(1210);
    expect(sprintA.sampleStepM).toBe(4);
    expect(sprintA.samples[0].pos).toEqual(sprintB.samples[0].pos);
    expect(sprintA.samples[200].pos).toEqual(sprintB.samples[200].pos);

    expect(full.totalLengthM).toBe(8000);
    expect(full.startAltitudeM).toBe(1673);
    expect(full.endAltitudeM).toBe(540);

    for (const track of [sprintA, full]) {
      for (let i = 1; i < track.samples.length; i++) {
        const prev = track.samples[i - 1];
        const curr = track.samples[i];
        expect(curr.s).toBeGreaterThan(prev.s);
        expect(curr.altitudeM).toBeLessThanOrEqual(prev.altitudeM);
        // Strictly decreasing Z prevents self-intersections
        expect(curr.pos[2]).toBeLessThan(prev.pos[2]);
      }

      // Check orthonormal basis on sampled points
      for (const idx of [0, Math.floor(track.samples.length / 2), track.samples.length - 1]) {
        const s = track.samples[idx];
        expect(len(s.tangent)).toBeCloseTo(1, 4);
        expect(len(s.right)).toBeCloseTo(1, 4);
        expect(len(s.up)).toBeCloseTo(1, 4);
        expect(Math.abs(dot(s.tangent, s.right))).toBeLessThan(1e-4);
        expect(Math.abs(dot(s.tangent, s.up))).toBeLessThan(1e-4);
        expect(Math.abs(dot(s.right, s.up))).toBeLessThan(1e-4);
      }

      // Pace notes include hairpins
      expect(track.paceNotes.length).toBeGreaterThan(3);
      expect(track.paceNotes.some((n) => n.severity === 3)).toBe(true);

      // Required landmarks present
      const kinds = new Set(track.landmarks.map((l) => l.kind));
      expect(kinds.has('sign-genting')).toBe(true);
      expect(kinds.has('pagoda')).toBe(true);
      expect(kinds.has('cable-pylon')).toBe(true);
      expect(kinds.has('sign-warning')).toBe(true);
      expect(kinds.has('sign-karak')).toBe(true);

      // Bounds & minimap
      expect(track.minimapPoints.length).toBeGreaterThan(10);
      expect(track.bounds.maxX).toBeGreaterThan(track.bounds.minX);
      expect(track.bounds.maxZ).toBeGreaterThan(track.bounds.minZ);
    }

    const interpolated = sampleTrackAtDistance(sprintA, 42);
    expect(interpolated.s).toBeCloseTo(42, 4);
    expect(len(interpolated.tangent)).toBeCloseTo(1, 4);

    const firstNote = sprintA.paceNotes[0];
    const next = getNextPaceNote(sprintA, Math.max(0, firstNote.sStart - 120));
    expect(next).not.toBeNull();
    expect(next?.id).toBe(firstNote.id);
    expect(getNextPaceNote(sprintA, sprintA.totalLengthM)).toBeNull();
  });

  it('generates Turbo Sifir math gates with 3 unique choices across easy, medium, and hard', () => {
    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      const track = generateTrack('sprint', difficulty);
      expect(track.mathGates.length).toBeGreaterThanOrEqual(5);
      for (const gate of track.mathGates) {
        expect(gate.s).toBeGreaterThanOrEqual(300);
        expect(gate.s).toBeLessThanOrEqual(track.totalLengthM - 250);
        expect(new Set(gate.choices).size).toBe(3);
        const laneIndex =
          gate.correctLane === 'left' ? 0 : gate.correctLane === 'center' ? 1 : 2;
        expect(gate.choices[laneIndex]).toBe(gate.answerText);
        expect(Number(gate.answerText)).toBeGreaterThanOrEqual(0);
        expect(gate.hint.bm.length).toBeGreaterThan(0);
        expect(gate.hint.en.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('Initial K: Genting Drift 3D — Physics Engine', () => {
  it('accelerates smoothly, shifts gears 1 through 6, and boosts faster with nitro', () => {
    const track = generateTrack('sprint', 'easy');
    const car = getCarSpec('kira-v-gt');
    let state = createInitialPhysicsState(track);
    const seenGears = new Set<number>([state.gear]);

    // Accelerate straight without boost
    for (let i = 0; i < 420; i++) {
      state = stepPhysics(
        state,
        track,
        car,
        BASE_CONFIG,
        { ...IDLE_INPUT, throttle: 1 },
        0.04
      );
      seenGears.add(state.gear);
    }

    expect(seenGears.has(1)).toBe(true);
    expect(seenGears.has(2)).toBe(true);
    expect(seenGears.has(4)).toBe(true);
    expect(seenGears.has(6)).toBe(true);
    const topNoBoost = state.speedKmh;
    expect(topNoBoost).toBeGreaterThan(190);
    expect(topNoBoost).toBeLessThanOrEqual(car.topSpeedKmh + 2);

    // Apply manual boost
    const nitroBefore = state.nitro;
    for (let i = 0; i < 30; i++) {
      state = stepPhysics(
        state,
        track,
        car,
        BASE_CONFIG,
        { ...IDLE_INPUT, throttle: 1, boost: true },
        0.04
      );
    }
    expect(state.isBoosting).toBe(true);
    expect(state.nitro).toBeLessThan(nitroBefore);
    expect(state.speedKmh).toBeGreaterThan(topNoBoost + 15);
  });

  it('builds drift combo, charges nitro, and banks drift score after grace period', () => {
    const track = generateTrack('sprint', 'easy');
    const car = getCarSpec('satria-neo');
    let state = createInitialPhysicsState(track);
    state = { ...state, speed: 32, speedKmh: 115.2, nitro: 20 };

    // Carve an S-drift for ~2.2 seconds without staying pinned on a wall
    for (let i = 0; i < 55; i++) {
      const steerDir = Math.floor(i / 18) % 2 === 0 ? 0.65 : -0.65;
      state = stepPhysics(
        state,
        track,
        car,
        BASE_CONFIG,
        { ...IDLE_INPUT, throttle: 1, steer: steerDir, drift: true },
        0.04
      );
    }

    expect(state.isDrifting).toBe(true);
    expect(state.driftCombo).toBeGreaterThanOrEqual(2);
    expect(state.driftScore).toBeGreaterThan(0);
    expect(state.nitro).toBeGreaterThan(20);

    // Release drift and wait past 0.8s grace to bank points
    for (let i = 0; i < 28; i++) {
      state = stepPhysics(
        state,
        track,
        car,
        BASE_CONFIG,
        { ...IDLE_INPUT, throttle: 1 },
        0.04
      );
    }

    expect(state.totalDriftScore).toBeGreaterThan(0);
    expect(state.driftScore).toBe(0);
    expect(state.driftCombo).toBe(1);
  });

  it('applies guardrail bounce, +1.0s ranked penalty with cooldown, and resetCarToRoad', () => {
    const track = generateTrack('sprint', 'easy');
    const car = getCarSpec('kira-v-gt');
    let state = createInitialPhysicsState(track);
    state = { ...state, s: 50, lateral: 6.2, speed: 30, speedKmh: 108 };

    // Force slam into right wall twice inside cooldown window
    state = stepPhysics(
      state,
      track,
      car,
      BASE_CONFIG,
      { ...IDLE_INPUT, throttle: 1, steer: 1 },
      0.04
    );
    expect(state.guardrailHits).toBe(1);
    expect(state.penaltyMs).toBe(1000);
    expect(state.lastGuardrailSide).toBe(1);
    expect(state.speed).toBeLessThan(30);

    state = { ...state, lateral: 6.4 };
    state = stepPhysics(
      state,
      track,
      car,
      BASE_CONFIG,
      { ...IDLE_INPUT, throttle: 1, steer: 1 },
      0.04
    );
    expect(state.guardrailHits).toBe(2);
    // Cooldown prevents stacking another +1000ms immediately
    expect(state.penaltyMs).toBe(1000);

    resetCarToRoad(state);
    expect(state.lateral).toBe(0);
    expect(state.driftAngle).toBe(0);
    expect(state.speed).toBeLessThanOrEqual(16);
  });

  it('handles Hot Pursuit bust (>=1.8s slow & close) and clean escape finish', () => {
    const track = generateTrack('sprint', 'easy');
    const car = getCarSpec('kira-v-gt');
    const pursuitConfig: GameRunConfig = { ...BASE_CONFIG, mode: 'pursuit' };

    // Scenario A: stop car -> police closes in and busts player
    let bustedState = createInitialPhysicsState(track);
    for (let i = 0; i < 120 && !bustedState.busted; i++) {
      bustedState = stepPhysics(
        bustedState,
        track,
        car,
        pursuitConfig,
        { ...IDLE_INPUT, brake: 1 },
        0.04
      );
    }
    expect(bustedState.busted).toBe(true);
    expect(computeRunStars(bustedState, pursuitConfig)).toBe(1);

    // Scenario B: full throttle escape -> finish cleanly
    let escapeState = createInitialPhysicsState(track);
    for (let i = 0; i < 2000 && !escapeState.finished && !escapeState.busted; i++) {
      escapeState = stepPhysics(
        escapeState,
        track,
        car,
        pursuitConfig,
        { ...IDLE_INPUT, throttle: 1 },
        0.04
      );
    }
    expect(escapeState.finished).toBe(true);
    expect(escapeState.busted).toBe(false);
    expect(computeArcadeScore(escapeState, pursuitConfig)).toBeGreaterThan(1500);
  });

  it('rewards correct Turbo Sifir gate lane and leaves wrong lane crash-free', () => {
    const track = generateTrack('sprint', 'easy');
    const car = getCarSpec('kira-v-gt');
    const sifirConfig: GameRunConfig = { ...BASE_CONFIG, mode: 'turbo-sifir' };

    const gate1 = track.mathGates[0];
    const gate2 = track.mathGates[1];
    const laneToLat = (lane: 'left' | 'center' | 'right') =>
      lane === 'left' ? -4 : lane === 'right' ? 4 : 0;
    const wrongLane = gate2.correctLane === 'left' ? 'right' : 'left';

    // Drive through gate 1 in the CORRECT lane
    let state = createInitialPhysicsState(track);
    state = {
      ...state,
      s: gate1.s - 1,
      lateral: laneToLat(gate1.correctLane),
      speed: 35,
      speedKmh: 126,
      nitro: 10,
    };
    state = stepPhysics(
      state,
      track,
      car,
      sifirConfig,
      { ...IDLE_INPUT, throttle: 1 },
      0.05
    );
    expect(state.mathCorrectCount).toBe(1);
    expect(state.nitro).toBe(70);
    expect(state.autoBoostTimer).toBeGreaterThan(1);
    expect(state.totalDriftScore).toBe(500);
    expect(state.lastGateResult?.correct).toBe(true);

    // Drive through gate 2 in a WRONG lane: no crash, no penalty
    const speedBefore = 35;
    state = {
      ...state,
      s: gate2.s - 1,
      lateral: laneToLat(wrongLane),
      speed: speedBefore,
      speedKmh: speedBefore * 3.6,
      autoBoostTimer: 0,
      penaltyMs: 0,
      guardrailHits: 0,
    };
    state = stepPhysics(
      state,
      track,
      car,
      sifirConfig,
      { ...IDLE_INPUT, throttle: 1 },
      0.05
    );
    expect(state.mathCorrectCount).toBe(1);
    expect(state.lastGateResult?.correct).toBe(false);
    expect(state.penaltyMs).toBe(0);
    expect(state.guardrailHits).toBe(0);
    expect(state.speed).toBeGreaterThanOrEqual(speedBefore);
  });

  it('triggers slow-motion focus near Turbo Sifir gates, keeps steering responsive, and snaps back on crossing', () => {
    const track = generateTrack('sprint', 'easy');
    const car = getCarSpec('kira-v-gt');
    const sifirConfig: GameRunConfig = { ...BASE_CONFIG, mode: 'turbo-sifir' };
    const gate = track.mathGates[0];

    // 1. Approaching gate in ranked mode keeps gateTimeScale at 1
    let rankedState = createInitialPhysicsState(track);
    rankedState = { ...rankedState, s: gate.s - 60, speed: 35, speedKmh: 126 };
    for (let i = 0; i < 15; i++) {
      rankedState = stepPhysics(
        rankedState,
        track,
        car,
        BASE_CONFIG,
        { ...IDLE_INPUT, throttle: 1 },
        0.04
      );
    }
    expect(rankedState.gateTimeScale).toBe(1);
    expect(rankedState.activeGateDistanceM).toBeNull();

    // 2. Approaching gate in turbo-sifir ramps gateTimeScale down below 0.5 and sets distance
    let slowMoState = createInitialPhysicsState(track);
    slowMoState = { ...slowMoState, s: gate.s - 65, lateral: 0, speed: 35, speedKmh: 126 };
    for (let i = 0; i < 12; i++) {
      slowMoState = stepPhysics(
        slowMoState,
        track,
        car,
        sifirConfig,
        { ...IDLE_INPUT, throttle: 1, steer: 1 },
        0.04
      );
    }
    expect(slowMoState.gateTimeScale).toBeLessThan(0.5);
    expect(slowMoState.activeGateDistanceM).not.toBeNull();
    expect(slowMoState.activeGateDistanceM!).toBeGreaterThan(0);
    // 3. Steering stays crisp during slow-mo (able to switch into right lane > 2.1m before gate)
    expect(Math.abs(slowMoState.lateral)).toBeGreaterThan(2.1);
    // Forward progress over 0.48s real time is noticeably reduced compared to full speed (35 * 0.48 = 16.8m)
    const forwardMoved = slowMoState.s - (gate.s - 65);
    expect(forwardMoved).toBeLessThan(14);

    // 4. Crossing the gate immediately snaps gateTimeScale back to 1
    let crossedState = {
      ...slowMoState,
      s: gate.s - 0.5,
      speed: 35,
      speedKmh: 126,
    };
    crossedState = stepPhysics(
      crossedState,
      track,
      car,
      sifirConfig,
      { ...IDLE_INPUT, throttle: 1 },
      0.05
    );
    expect(crossedState.passedGateIds).toContain(gate.id);
    expect(crossedState.gateTimeScale).toBe(1);
  });
});

describe('Initial K: Genting Drift 3D — Cars & Storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defines 4 cars, 5 paints, and evaluates all unlock pathways', () => {
    expect(CAR_SPECS).toHaveLength(4);
    expect(PAINT_PRESETS).toHaveLength(5);
    expect(getCarSpec('kira-v-gt').topSpeedKmh).toBe(205);
    expect(getCarSpec('kira-x-hyper').topSpeedKmh).toBe(245);
    expect(getPaintPreset('myvi-blue').primary).toMatch(/^#/);

    const fresh = DEFAULT_INITIAL_K_STORAGE;
    expect(isCarUnlocked('kira-v-gt', fresh, 0, false)).toBe(true);
    expect(isCarUnlocked('satria-neo', fresh, 0, false)).toBe(false);
    expect(isCarUnlocked('satria-neo', fresh, 3, false)).toBe(true);
    expect(
      isCarUnlocked('satria-neo', { ...fresh, runsCompleted: 1 }, 0, false)
    ).toBe(true);
    expect(
      isCarUnlocked('saga-knight', { ...fresh, runsCompleted: 2 }, 0, false)
    ).toBe(true);
    expect(isCarUnlocked('kira-x-hyper', fresh, 12, false)).toBe(true);
    expect(
      isCarUnlocked('kira-x-hyper', { ...fresh, bestStarsEarned: 3 }, 0, false)
    ).toBe(true);
    expect(isCarUnlocked('kira-x-hyper', fresh, 0, true)).toBe(true);
  });

  it('persists safely, records leaderboard entries, unlocks cars, and survives corrupted JSON', () => {
    window.localStorage.setItem(INITIAL_K_STORAGE_KEY, '{not-valid-json');
    expect(readInitialKStorage().preferences.carId).toBe('kira-v-gt');

    let storage = updatePreferences(DEFAULT_INITIAL_K_STORAGE, {
      scene: 'night',
      difficulty: 'medium',
      nickname: 'HAFIZ',
    });

    const payload: RunCompletePayload = {
      outcome: 'finished',
      mode: 'ranked',
      scene: 'night',
      trackLength: 'sprint',
      difficulty: 'medium',
      carId: 'kira-v-gt',
      paintId: 'myvi-blue',
      timeMs: 74000,
      penaltyMs: 1000,
      driftScore: 1400,
      topSpeedKmh: 212,
      maxCombo: 4,
      guardrailHits: 1,
      mathCorrect: 0,
      mathTotal: 0,
      stars: 3,
      score: 4850,
    };

    const recorded = recordRunToStorage(storage, payload, 'HAFIZ', 'wxy 88', 0);
    expect(recorded.rank).toBe(1);
    expect(recorded.isNewBest).toBe(true);
    expect(recorded.newlyUnlockedCars).toContain('satria-neo');
    expect(recorded.newlyUnlockedCars).toContain('kira-x-hyper');

    storage = recorded.next;
    writeInitialKStorage(storage);

    const reloaded = readInitialKStorage();
    expect(reloaded.runsCompleted).toBe(1);
    expect(reloaded.bestStarsEarned).toBe(3);
    expect(reloaded.leaderboard).toHaveLength(1);
    expect(reloaded.leaderboard[0].plateText).toBe('WXY 88');

    const nightRanked = filterLeaderboard(reloaded.leaderboard, {
      trackLength: 'sprint',
      scene: 'night',
      mode: 'ranked',
    });
    expect(nightRanked).toHaveLength(1);
    expect(filterLeaderboard(reloaded.leaderboard, { scene: 'rain' })).toHaveLength(0);
  });
});

describe('Student Reward Exam Gate (Option 1)', () => {
  function makeProgress(
    year: 1 | 2 | 3 | 4 | 5 | 6,
    passedCount: number,
    uasaGrade?: 'A' | 'B' | 'C' | 'D' | 'E',
    uasaPercent = 0,
    unlockAllMode = false
  ): StudentProgress {
    const chapters = CHAPTERS_BY_YEAR[year];
    const quizScores: StudentProgress['quizScores'] = {};
    chapters.slice(0, passedCount).forEach((ch) => {
      quizScores[ch.id] = {
        chapterId: ch.id,
        bestScore: 3,
        totalQuestions: 5,
        lastScore: 3,
        highestTp: 4,
        attempts: 1,
        updatedAt: '2026-12-22T00:00:00.000Z',
      };
    });
    const uasaResults: StudentProgress['uasaResults'] = uasaGrade
      ? [
          {
            paperId: `uasa-y${year}`,
            year,
            score: uasaPercent,
            totalMarks: 100,
            percentage: uasaPercent,
            grade: uasaGrade,
            completedAt: '2026-12-22T00:00:00.000Z',
          },
        ]
      : [];
    return {
      ...DEFAULT_PROGRESS,
      quizScores,
      uasaResults,
      quest: {
        ...DEFAULT_PROGRESS.quest,
        unlockAllMode,
      },
    };
  }

  it('locks reward on fresh progress (0/8 quizzes, no UASA)', () => {
    const status = evaluateRewardGate(makeProgress(4, 0), 4);
    expect(status.totalChapters).toBe(8);
    expect(status.passedChaptersCount).toBe(0);
    expect(status.uasaPassed).toBe(false);
    expect(status.unlocked).toBe(false);
    expect(status.examsAllPassed).toBe(false);
    expect(status.progressPercent).toBe(0);
  });

  it('stays locked with 8/8 quizzes passed but no UASA', () => {
    const status = evaluateRewardGate(makeProgress(4, 8), 4);
    expect(status.passedChaptersCount).toBe(8);
    expect(status.uasaPassed).toBe(false);
    expect(status.unlocked).toBe(false);
    expect(status.progressPercent).toBe(89);
  });

  it('stays locked with 7/8 quizzes passed + UASA Grade A', () => {
    const status = evaluateRewardGate(makeProgress(4, 7, 'A', 90), 4);
    expect(status.passedChaptersCount).toBe(7);
    expect(status.uasaPassed).toBe(true);
    expect(status.unlocked).toBe(false);
  });

  it('stays locked with 8/8 quizzes passed + UASA Grade D (40%)', () => {
    const status = evaluateRewardGate(makeProgress(4, 8, 'D', 40), 4);
    expect(status.passedChaptersCount).toBe(8);
    expect(status.uasaPassed).toBe(false);
    expect(status.unlocked).toBe(false);
  });

  it('unlocks with 8/8 quizzes passed (>=60%) + UASA Grade C (50%)', () => {
    const status = evaluateRewardGate(makeProgress(4, 8, 'C', 50), 4);
    expect(status.passedChaptersCount).toBe(8);
    expect(status.uasaPassed).toBe(true);
    expect(status.examsAllPassed).toBe(true);
    expect(status.unlocked).toBe(true);
    expect(status.progressPercent).toBe(100);
  });

  it('unlocks via Parent/Teacher unlockAllMode bypass even with 0 exams passed', () => {
    const status = evaluateRewardGate(makeProgress(4, 0, undefined, 0, true), 4);
    expect(status.unlocked).toBe(true);
    expect(status.bypassedByUnlockAll).toBe(true);
    expect(status.examsAllPassed).toBe(false);
  });
});
