import { sampleTrackAtDistance } from './track';
import type {
  CarSpec,
  GameRunConfig,
  InputState,
  LastGateResult,
  MathGate,
  MathGateLane,
  PhysicsState,
  SurfaceType,
  TrackData,
} from './types';

const MAX_DRIFT_ANGLE_RAD = (34 * Math.PI) / 180;
const GUARDRAIL_MARGIN = 1.15;
const GUARDRAIL_PENALTY_COOLDOWN_MS = 1200;
const DRIFT_IDLE_GRACE_SEC = 0.8;
const MATH_GATE_LOOKAHEAD_M = 220;
const MATH_GATE_SLOWMO_START_M = 115;
const MATH_GATE_SLOWMO_FULL_M = 75;
const MATH_GATE_SLOWMO_MIN_SCALE = 0.38;
const MATH_GATE_SLOWMO_MIN_SPEED_MS = 8;
const LANE_BOUNDARY_M = 2.1;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function approach(current: number, target: number, maxDelta: number): number {
  if (current < target) return Math.min(target, current + maxDelta);
  if (current > target) return Math.max(target, current - maxDelta);
  return target;
}

function computeGearAndRpm(
  speedKmh: number,
  maxSpeedKmh: number
): { gear: 1 | 2 | 3 | 4 | 5 | 6; rpm: number } {
  const safeMax = Math.max(120, maxSpeedKmh);
  const ratio = clamp(speedKmh / safeMax, 0, 1.32);

  if (ratio < 0.2) {
    return { gear: 1, rpm: clamp(0.18 + (ratio / 0.2) * 0.74, 0.18, 1) };
  }
  if (ratio < 0.36) {
    return { gear: 2, rpm: clamp(0.48 + ((ratio - 0.2) / 0.16) * 0.46, 0.18, 1) };
  }
  if (ratio < 0.54) {
    return { gear: 3, rpm: clamp(0.52 + ((ratio - 0.36) / 0.18) * 0.42, 0.18, 1) };
  }
  if (ratio < 0.72) {
    return { gear: 4, rpm: clamp(0.54 + ((ratio - 0.54) / 0.18) * 0.4, 0.18, 1) };
  }
  if (ratio < 0.88) {
    return { gear: 5, rpm: clamp(0.56 + ((ratio - 0.72) / 0.16) * 0.38, 0.18, 1) };
  }
  return { gear: 6, rpm: clamp(0.58 + ((ratio - 0.88) / 0.4) * 0.4, 0.18, 1) };
}

export function detectLane(lateral: number): MathGateLane {
  if (lateral < -LANE_BOUNDARY_M) return 'left';
  if (lateral > LANE_BOUNDARY_M) return 'right';
  return 'center';
}

export function createInitialPhysicsState(track: TrackData): PhysicsState {
  return {
    s: 0,
    lateral: 0,
    speed: 0,
    speedKmh: 0,
    headingOffset: 0,
    driftAngle: 0,
    isDrifting: false,
    driftScore: 0,
    driftCombo: 1,
    driftHoldTime: 0,
    driftIdleGrace: 0,
    totalDriftScore: 0,
    gear: 1,
    rpm: 0.22,
    nitro: 45,
    isBoosting: false,
    autoBoostTimer: 0,
    elapsedMs: 0,
    penaltyMs: 0,
    lastPenaltyAtMs: -GUARDRAIL_PENALTY_COOLDOWN_MS,
    altitudeM: track.startAltitudeM,
    progress: 0,
    finished: false,
    busted: false,
    policeDistanceM: 28,
    policeProgress: 0,
    policeLateral: 0,
    policeCloseTimer: 0,
    activeMathGate: null,
    gateTimeScale: 1,
    activeGateDistanceM: null,
    lastGateResult: null,
    mathCorrectCount: 0,
    mathTotalGates: track.mathGates.length,
    passedGateIds: [],
    guardrailHits: 0,
    lastGuardrailSide: 0,
    topSpeedKmh: 0,
    maxCombo: 1,
    wheelSteerAngle: 0,
    wheelSpinAngle: 0,
    bodyRoll: 0,
    bodyPitch: 0,
    hitSparkTimer: 0,
    surface: 'asphalt',
    hitstopTimer: 0,
  };
}

export function stepPhysics(
  state: PhysicsState,
  track: TrackData,
  car: CarSpec,
  config: GameRunConfig,
  input: InputState,
  rawDt: number
): PhysicsState {
  if (state.finished || state.busted) return state;
  const dt = clamp(rawDt, 0, 0.05);
  if (dt <= 0) return state;

  const throttle = clamp(input.throttle, 0, 1);
  const brake = clamp(input.brake, 0, 1);
  const steer = clamp(input.steer, -1, 1);
  const isRain = config.scene === 'rain';
  const curSample = sampleTrackAtDistance(track, state.s);
  const kerbThreshold = Math.max(2, curSample.roadHalfWidth - 1.35);
  const surface: SurfaceType =
    Math.abs(state.lateral) > kerbThreshold ? 'kerb' : isRain ? 'wet' : 'asphalt';
  const gripMultiplier = surface === 'wet' ? 0.86 : surface === 'kerb' ? 0.91 : 1.0;

  let {
    s,
    lateral,
    speed,
    headingOffset,
    driftAngle,
    isDrifting,
    driftScore,
    driftCombo,
    driftHoldTime,
    driftIdleGrace,
    totalDriftScore,
    nitro,
    autoBoostTimer,
    elapsedMs,
    penaltyMs,
    lastPenaltyAtMs,
    policeDistanceM,
    policeLateral,
    policeCloseTimer,
    lastGateResult,
    mathCorrectCount,
    passedGateIds,
    guardrailHits,
    lastGuardrailSide,
    topSpeedKmh,
    maxCombo,
    wheelSteerAngle,
    wheelSpinAngle,
    bodyRoll,
    bodyPitch,
    hitSparkTimer,
    hitstopTimer: prevHitstopTimer,
  } = state;
  let hitstopTimer = Math.max(0, (prevHitstopTimer ?? 0) - dt);
  let gateTimeScale = state.gateTimeScale ?? 1;

  // Brief Speedbreaker-style slow-motion while approaching an unpassed Turbo Sifir gate
  let targetTimeScale = 1;
  if (config.mode === 'turbo-sifir' && speed > MATH_GATE_SLOWMO_MIN_SPEED_MS) {
    const passedSet = new Set(passedGateIds);
    for (let i = 0; i < track.mathGates.length; i++) {
      const gate = track.mathGates[i];
      if (passedSet.has(gate.id)) continue;
      if (gate.s > s) {
        const distToGate = gate.s - s;
        if (distToGate <= MATH_GATE_SLOWMO_START_M) {
          const ramp = clamp(
            (MATH_GATE_SLOWMO_START_M - distToGate) /
              (MATH_GATE_SLOWMO_START_M - MATH_GATE_SLOWMO_FULL_M),
            0,
            1
          );
          targetTimeScale = 1 - ramp * (1 - MATH_GATE_SLOWMO_MIN_SCALE);
        }
        break;
      }
    }
  }

  if (targetTimeScale < gateTimeScale) {
    gateTimeScale = approach(gateTimeScale, targetTimeScale, 3.0 * dt);
  } else {
    gateTimeScale = approach(gateTimeScale, 1, 4.8 * dt);
  }

  const simDt = dt * gateTimeScale;
  const steerDt = dt * Math.min(1, gateTimeScale * 1.95);

  const prevS = s;
  elapsedMs += simDt * 1000;
  hitSparkTimer = Math.max(0, hitSparkTimer - simDt);

  const sample = sampleTrackAtDistance(track, s);

  // Boost logic
  const autoBoostActive = autoBoostTimer > 0;
  if (autoBoostTimer > 0) {
    autoBoostTimer = Math.max(0, autoBoostTimer - simDt);
  }
  const manualBoostActive = input.boost && nitro > 2;
  const isBoosting = autoBoostActive || manualBoostActive;

  if (manualBoostActive && !autoBoostActive) {
    const normalizedDrain = car.nitroDrainRate * (100 / Math.max(1, car.nitroCapacity));
    nitro = Math.max(0, nitro - normalizedDrain * simDt);
  }

  // Longitudinal speed & downhill gravity feel
  const baseMaxSpeedMs = car.topSpeedKmh / 3.6;
  const effectiveMaxSpeedMs = isBoosting ? baseMaxSpeedMs * 1.28 : baseMaxSpeedMs;
  const accelBoostMul = isBoosting ? 1.45 : 1.0;
  const downhillSlope = clamp(-sample.tangent[1], 0, 0.28);
  const gravityAssist = downhillSlope * 4.5;

  const forwardThrottle = isBoosting ? Math.max(throttle, 0.9) : throttle;
  const accelForce = car.accelRate * accelBoostMul * forwardThrottle;
  const brakeForce = car.brakeRate * brake;
  const aeroDrag = 0.28 + speed * 0.0115;

  const prevSpeed = speed;
  speed += (accelForce + gravityAssist - brakeForce - aeroDrag) * simDt;

  // Hard cap during normal accel; smooth coast-down only when leaving boost
  if (speed > effectiveMaxSpeedMs) {
    if (prevSpeed <= effectiveMaxSpeedMs) {
      speed = effectiveMaxSpeedMs;
    } else {
      speed = approach(prevSpeed, effectiveMaxSpeedMs, 18 * simDt);
    }
  }
  speed = Math.max(0, speed);

  const speedKmh = speed * 3.6;

  // Drift engagement & arcade steering
  const canDrift = input.drift && speedKmh > 35 && Math.abs(steer) > 0.05;
  const keepDrifting = isDrifting && input.drift && speedKmh > 30;
  isDrifting = canDrift || keepDrifting;

  if (isDrifting) {
    const targetDrift =
      Math.abs(steer) > 0.05
        ? steer * MAX_DRIFT_ANGLE_RAD
        : Math.sign(driftAngle || 1) * MAX_DRIFT_ANGLE_RAD * 0.65;
    const driftResponsiveness = (3.4 + (1 - car.driftGrip * gripMultiplier) * 2.5) * simDt;
    driftAngle = approach(driftAngle, targetDrift, driftResponsiveness);

    driftHoldTime += simDt;
    driftCombo = Math.min(5, 1 + Math.floor(driftHoldTime / 1.4));
    const speedFactor = clamp(speedKmh / 95, 0.45, 2.4);
    const angleFactor = clamp(Math.abs(driftAngle) / MAX_DRIFT_ANGLE_RAD, 0.35, 1.0);
    driftScore += 190 * speedFactor * angleFactor * simDt;

    const normalizedCharge =
      car.nitroChargeRate * (100 / Math.max(1, car.nitroCapacity));
    nitro = Math.min(100, nitro + normalizedCharge * (0.7 + 0.6 * angleFactor) * simDt);

    driftIdleGrace = DRIFT_IDLE_GRACE_SEC;
    if (driftCombo > maxCombo) maxCombo = driftCombo;
  } else {
    driftAngle = approach(driftAngle, 0, (4.2 * gripMultiplier) * simDt);
    if (driftScore > 0) {
      driftIdleGrace -= simDt;
      if (driftIdleGrace <= 0) {
        totalDriftScore += Math.round(driftScore * driftCombo);
        driftScore = 0;
        driftCombo = 1;
        driftHoldTime = 0;
        driftIdleGrace = 0;
      }
    }
  }

  // Lateral steering + centrifugal curve push
  const speedSteerScale = clamp(speed / 14, 0.28, 1.0);
  const lateralSteerSpeed =
    car.turnRate * (isDrifting ? 3.5 : 3.1) * speedSteerScale * (isRain ? 0.94 : 1.0);
  // Positive curvature = turning right -> centrifugal pushes toward left (-lateral)
  const centrifugalPush = (-sample.curvature * speed * speed * 0.012) / gripMultiplier;
  const driftAssist = isDrifting ? Math.sin(driftAngle) * (speed * 0.06) : 0;

  lateral += steer * lateralSteerSpeed * steerDt + (centrifugalPush + driftAssist) * simDt;
  const targetHeadingOffset = clamp(steer * 0.22 + driftAngle * 0.45, -0.58, 0.58);
  headingOffset = approach(headingOffset, targetHeadingOffset, 3.8 * steerDt);

  // Advance distance along spline (tiny cosine loss at big drift angle keeps feel realistic)
  const cosLoss = Math.max(0.82, Math.cos(driftAngle * 0.7));
  s += speed * cosLoss * simDt;

  // Guardrail collision & penalty
  const maxLateral = Math.max(2, sample.roadHalfWidth - GUARDRAIL_MARGIN);
  let hitGuardrailThisStep = false;
  if (Math.abs(lateral) > maxLateral) {
    hitGuardrailThisStep = true;
    const side: -1 | 1 = lateral > 0 ? 1 : -1;
    lateral = side * (maxLateral - 0.18);
    speed *= 0.86;
    driftAngle *= 0.45;
    headingOffset *= 0.4;
    guardrailHits += 1;
    lastGuardrailSide = side;
    hitSparkTimer = 0.35;
    hitstopTimer = Math.max(hitstopTimer, 0.045);

    if (config.mode === 'ranked' && elapsedMs - lastPenaltyAtMs >= GUARDRAIL_PENALTY_COOLDOWN_MS) {
      penaltyMs += 1000;
      lastPenaltyAtMs = elapsedMs;
    }
  } else if (hitSparkTimer <= 0) {
    lastGuardrailSide = 0;
  }

  // Turbo Sifir math gates
  let activeMathGate: MathGate | null = null;
  let nextPassedGateIds = passedGateIds;
  if (config.mode === 'turbo-sifir') {
    const passedSet = new Set(passedGateIds);
    for (let i = 0; i < track.mathGates.length; i++) {
      const gate = track.mathGates[i];
      if (passedSet.has(gate.id)) continue;

      if (prevS <= gate.s && s >= gate.s) {
        if (nextPassedGateIds === passedGateIds) {
          nextPassedGateIds = [...passedGateIds];
        }
        nextPassedGateIds.push(gate.id);
        passedSet.add(gate.id);
        // Snappy bullet-time release right as the car clears the gate
        gateTimeScale = 1;

        const chosenLane = detectLane(lateral);
        const correct = chosenLane === gate.correctLane;
        if (correct) {
          mathCorrectCount += 1;
          nitro = Math.min(100, nitro + 60);
          autoBoostTimer = 1.6;
          totalDriftScore += 500;
          hitstopTimer = Math.max(hitstopTimer, 0.045);
          lastGateResult = {
            gateId: gate.id,
            correct: true,
            chosenLane,
            correctLane: gate.correctLane,
            timestampMs: elapsedMs,
            bonusNitro: 60,
            bonusScore: 500,
          } satisfies LastGateResult;
        } else {
          // Kid-friendly wrong answer: no crash, no penalty!
          lastGateResult = {
            gateId: gate.id,
            correct: false,
            chosenLane,
            correctLane: gate.correctLane,
            timestampMs: elapsedMs,
            bonusNitro: 0,
            bonusScore: 0,
          } satisfies LastGateResult;
        }
        continue;
      }

      if (!activeMathGate && gate.s > s && gate.s - s <= MATH_GATE_LOOKAHEAD_M) {
        activeMathGate = gate;
      }
    }
  }

  // Hot Pursuit police AI
  let busted = false;
  if (config.mode === 'pursuit') {
    const diffFactor =
      config.difficulty === 'hard' ? 0.8 : config.difficulty === 'medium' ? 0.73 : 0.66;
    const cruisePoliceSpeed = baseMaxSpeedMs * diffFactor;
    const rubberBand =
      policeDistanceM > 36
        ? 8.5
        : policeDistanceM < 12
          ? -3.5
          : 0;
    const policeSpeed = Math.max(12, cruisePoliceSpeed + rubberBand + (hitGuardrailThisStep ? 6 : 0));

    // When player crawls slowly, interceptor surges in to close the gap quickly
    const relativeSpeed = speed - policeSpeed;
    policeDistanceM = clamp(policeDistanceM + relativeSpeed * simDt, 1.5, 68);
    policeLateral = approach(policeLateral, lateral, 3.2 * simDt);

    if (policeDistanceM <= 4.5 && speedKmh < 38) {
      policeCloseTimer += simDt;
      if (policeCloseTimer >= 1.8) {
        busted = true;
      }
    } else {
      policeCloseTimer = Math.max(0, policeCloseTimer - simDt * 1.6);
    }
  } else {
    policeCloseTimer = 0;
  }

  // Finish check
  let finished = false;
  if (!busted && s >= track.totalLengthM) {
    s = track.totalLengthM;
    finished = true;
    if (driftScore > 0) {
      totalDriftScore += Math.round(driftScore * driftCombo);
      driftScore = 0;
      driftCombo = 1;
      driftHoldTime = 0;
      driftIdleGrace = 0;
    }
  }

  const nextSample = sampleTrackAtDistance(track, s);
  const progress = clamp(s / track.totalLengthM, 0, 1);
  const policeProgress = clamp((s - policeDistanceM) / track.totalLengthM, 0, 1);

  const { gear, rpm } = computeGearAndRpm(speedKmh, car.topSpeedKmh);
  if (speedKmh > topSpeedKmh) topSpeedKmh = speedKmh;

  // Secondary vehicle kinematics
  wheelSteerAngle = approach(wheelSteerAngle, steer * 0.48, 4.2 * steerDt);
  wheelSpinAngle += (speed / 0.34) * simDt;
  const targetRoll = clamp(-steer * (speedKmh / 180) * 0.095 - driftAngle * 0.08, -0.14, 0.14);
  bodyRoll = approach(bodyRoll, targetRoll, 2.2 * simDt);
  const targetPitch = clamp(forwardThrottle * accelBoostMul * 0.032 - brake * 0.06, -0.08, 0.05);
  bodyPitch = approach(bodyPitch, targetPitch, 1.8 * simDt);

  const activeGateDistanceM = activeMathGate ? Math.max(0, activeMathGate.s - s) : null;

  return {
    s,
    lateral,
    speed,
    speedKmh,
    headingOffset,
    driftAngle,
    isDrifting,
    driftScore,
    driftCombo,
    driftHoldTime,
    driftIdleGrace,
    totalDriftScore,
    gear,
    rpm,
    nitro,
    isBoosting,
    autoBoostTimer,
    elapsedMs,
    penaltyMs,
    lastPenaltyAtMs,
    altitudeM: nextSample.altitudeM,
    progress,
    finished,
    busted,
    policeDistanceM,
    policeProgress,
    policeLateral,
    policeCloseTimer,
    activeMathGate,
    gateTimeScale,
    activeGateDistanceM,
    lastGateResult,
    mathCorrectCount,
    mathTotalGates: state.mathTotalGates,
    passedGateIds: nextPassedGateIds,
    guardrailHits,
    lastGuardrailSide,
    topSpeedKmh,
    maxCombo,
    wheelSteerAngle,
    wheelSpinAngle,
    bodyRoll,
    bodyPitch,
    hitSparkTimer,
    surface,
    hitstopTimer,
  };
}

export function resetCarToRoad(state: PhysicsState): void {
  state.lateral = 0;
  state.driftAngle = 0;
  state.headingOffset = 0;
  state.speed = Math.min(state.speed, 16);
  state.speedKmh = state.speed * 3.6;
  state.bodyRoll = 0;
  state.isDrifting = false;
  state.gateTimeScale = 1;
}

export function computeRunStars(state: PhysicsState, config: GameRunConfig): 1 | 2 | 3 {
  if (state.busted || !state.finished) return 1;

  if (config.mode === 'turbo-sifir') {
    const total = Math.max(1, state.mathTotalGates);
    const ratio = state.mathCorrectCount / total;
    if (ratio >= 0.8) return 3;
    if (ratio >= 0.5) return 2;
    return 1;
  }

  if (config.mode === 'pursuit') {
    if (state.guardrailHits <= 4 && state.policeDistanceM >= 10) return 3;
    return 2;
  }

  const totalTimeSec = (state.elapsedMs + state.penaltyMs) / 1000;
  const parThreeStarSec = config.trackLength === 'full' ? 195 : 82;
  const parTwoStarSec = config.trackLength === 'full' ? 255 : 112;
  const effectiveDrift = state.totalDriftScore + Math.round(state.driftScore * state.driftCombo);

  if (
    totalTimeSec <= parThreeStarSec &&
    state.guardrailHits <= 5 &&
    effectiveDrift >= (config.trackLength === 'full' ? 1800 : 800)
  ) {
    return 3;
  }
  if (totalTimeSec <= parTwoStarSec || effectiveDrift >= 1200) {
    return 2;
  }
  return 1;
}

export function computeArcadeScore(state: PhysicsState, config: GameRunConfig): number {
  const bankedDrift = state.totalDriftScore + Math.round(state.driftScore * state.driftCombo);
  const finishBonus = state.finished ? (config.trackLength === 'full' ? 3000 : 1500) : 0;
  const mathBonus = config.mode === 'turbo-sifir' ? state.mathCorrectCount * 650 : 0;
  const pursuitBonus =
    config.mode === 'pursuit' && state.finished && !state.busted
      ? Math.round(1200 + clamp(state.policeDistanceM, 0, 60) * 20)
      : 0;
  const speedBonus = Math.round(state.topSpeedKmh * 6);
  const penaltyDeduction =
    config.mode === 'ranked' ? Math.round((state.penaltyMs / 1000) * 250) : 0;

  return Math.max(0, bankedDrift + finishBonus + mathBonus + pursuitBonus + speedBonus - penaltyDeduction);
}
