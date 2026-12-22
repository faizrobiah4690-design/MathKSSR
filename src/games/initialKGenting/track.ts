import type {
  ArcadeDifficulty,
  MathGate,
  MathGateLane,
  MinimapPoint,
  PaceNote,
  PaceNoteDirection,
  TrackBounds,
  TrackData,
  TrackLandmark,
  TrackLengthId,
  TrackSample,
  Vec3Tuple,
} from './types';

const ROAD_HALF_WIDTH = 6.5;
const SAMPLE_STEP_M = 4;
const MAX_HEADING_RAD = 1.28; // Guarantees strictly decreasing Z (zero self-intersections)

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function normalize3(v: Vec3Tuple): Vec3Tuple {
  const len = Math.hypot(v[0], v[1], v[2]);
  if (len < 1e-8) return [0, 0, -1];
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross3(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface HeadingSegment {
  sStart: number;
  sEnd: number;
  fromTheta: number;
  toTheta: number;
}

function buildHeadingSegments(totalLengthM: number, rand: () => number): HeadingSegment[] {
  const segments: HeadingSegment[] = [];
  const startStraight = 160;
  const finishStraight = 190;
  const playableEnd = totalLengthM - finishStraight;

  let cursor = startStraight;
  let theta = 0;
  let dir: 1 | -1 = 1;

  // Initial scenic opening straight
  segments.push({ sStart: 0, sEnd: startStraight, fromTheta: 0, toTheta: 0 });

  let sectorIndex = 0;
  while (cursor < playableEnd - 110) {
    const remaining = playableEnd - cursor;
    // Guarantee dramatic hairpins periodically alongside sweeping S-curves
    const isHairpin = sectorIndex === 1 || sectorIndex % 3 === 1;
    const isGentleS = !isHairpin && sectorIndex % 2 === 0;

    if (remaining < 240) {
      const target = 0;
      segments.push({ sStart: cursor, sEnd: playableEnd, fromTheta: theta, toTheta: target });
      cursor = playableEnd;
      theta = target;
      break;
    }

    if (isHairpin) {
      // Swing hard from one side to the opposite side across a compact arc -> high curvature!
      const mag = 1.05 + rand() * 0.2;
      const target = dir * Math.min(MAX_HEADING_RAD, mag);
      const length = Math.min(remaining - 60, 108 + rand() * 24);
      segments.push({ sStart: cursor, sEnd: cursor + length, fromTheta: theta, toTheta: target });
      cursor += length;
      theta = target;
      dir = dir === 1 ? -1 : 1;

      // Short dramatic chute after hairpin
      const chuteLen = Math.min(playableEnd - cursor, 78 + rand() * 48);
      if (chuteLen > 20) {
        segments.push({ sStart: cursor, sEnd: cursor + chuteLen, fromTheta: theta, toTheta: theta });
        cursor += chuteLen;
      }
    } else if (isGentleS) {
      const mag = 0.56 + rand() * 0.34;
      const target = dir * mag;
      const length = Math.min(remaining - 60, 130 + rand() * 45);
      segments.push({ sStart: cursor, sEnd: cursor + length, fromTheta: theta, toTheta: target });
      cursor += length;
      theta = target;
      dir = dir === 1 ? -1 : 1;

      const midLen = Math.min(playableEnd - cursor, 50 + rand() * 35);
      if (midLen > 18) {
        segments.push({ sStart: cursor, sEnd: cursor + midLen, fromTheta: theta, toTheta: theta });
        cursor += midLen;
      }
    } else {
      // Fast sweeping bend
      const mag = 0.38 + rand() * 0.32;
      const target = dir * mag;
      const length = Math.min(remaining - 40, 165 + rand() * 50);
      segments.push({ sStart: cursor, sEnd: cursor + length, fromTheta: theta, toTheta: target });
      cursor += length;
      theta = target;
      dir = dir === 1 ? -1 : 1;
    }

    sectorIndex++;
  }

  // Smoothly straighten into the Karak finish chute
  if (cursor < totalLengthM) {
    const straightenEnd = Math.min(totalLengthM - 90, cursor + 120);
    if (straightenEnd > cursor) {
      segments.push({
        sStart: cursor,
        sEnd: straightenEnd,
        fromTheta: theta,
        toTheta: 0,
      });
      cursor = straightenEnd;
    }
    if (cursor < totalLengthM) {
      segments.push({ sStart: cursor, sEnd: totalLengthM, fromTheta: 0, toTheta: 0 });
    }
  }

  return segments;
}

/**
 * Evaluate smooth C1 cosine-bell heading theta(s) and its exact derivative dTheta/ds (curvature).
 */
function evalHeadingAndCurvature(
  segments: HeadingSegment[],
  s: number
): { theta: number; curvature: number } {
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (s <= seg.sEnd || i === segments.length - 1) {
      const span = Math.max(1e-4, seg.sEnd - seg.sStart);
      const u = clamp((s - seg.sStart) / span, 0, 1);
      // Cosine ease: theta(u) = from + delta * 0.5 * (1 - cos(pi * u))
      // dTheta/ds = delta * (pi / (2 * span)) * sin(pi * u)
      const delta = seg.toTheta - seg.fromTheta;
      const theta = seg.fromTheta + delta * 0.5 * (1 - Math.cos(Math.PI * u));
      const curvature = delta * (Math.PI / (2 * span)) * Math.sin(Math.PI * u);
      return { theta, curvature };
    }
  }
  return { theta: 0, curvature: 0 };
}

function buildAltitudes(
  count: number,
  totalLengthM: number,
  startAltitudeM: number,
  endAltitudeM: number,
  curvatures: number[]
): number[] {
  // Strictly positive downhill grade weights so altitude monotonically decreases
  const weights = new Array<number>(Math.max(1, count - 1));
  let totalWeight = 0;
  for (let i = 0; i < weights.length; i++) {
    const s = (i / Math.max(1, count - 1)) * totalLengthM;
    const edgeFactor = s < 140 ? 0.72 : s > totalLengthM - 160 ? 0.7 : 1.0;
    const curvBoost = 1 + Math.min(0.32, Math.abs(curvatures[i]) * 8.5);
    const wave = 1 + 0.08 * Math.sin((s / 480) * Math.PI * 2);
    const w = edgeFactor * curvBoost * wave;
    weights[i] = w;
    totalWeight += w;
  }

  const drop = startAltitudeM - endAltitudeM;
  const alts = new Array<number>(count);
  alts[0] = startAltitudeM;
  let accum = 0;
  for (let i = 1; i < count; i++) {
    accum += weights[i - 1];
    alts[i] = startAltitudeM - (accum / totalWeight) * drop;
  }
  alts[count - 1] = endAltitudeM;
  return alts;
}

function detectPaceNotes(samples: TrackSample[]): PaceNote[] {
  const notes: PaceNote[] = [];
  const startThreshold = 0.0055;
  const endThreshold = 0.0038;

  let inTurn = false;
  let sign = 0;
  let startIdx = 0;
  let apexIdx = 0;
  let maxAbsCurv = 0;

  const commit = (endIdx: number) => {
    if (endIdx - startIdx < 4 || maxAbsCurv < startThreshold) return;
    const isHairpin = maxAbsCurv >= 0.0185;
    const severity: 1 | 2 | 3 =
      maxAbsCurv >= 0.0185 ? 3 : maxAbsCurv >= 0.011 ? 2 : 1;
    const direction: PaceNoteDirection =
      sign > 0
        ? isHairpin
          ? 'hairpin-right'
          : 'right'
        : isHairpin
          ? 'hairpin-left'
          : 'left';
    const sStart = samples[startIdx].s;
    const sApex = samples[apexIdx].s;
    notes.push({
      id: `note-${notes.length + 1}`,
      sStart,
      sApex,
      direction,
      severity,
      distanceFromStart: sStart,
    });
  };

  for (let i = 0; i < samples.length; i++) {
    const c = samples[i].curvature;
    const absC = Math.abs(c);
    const cSign = c > 0 ? 1 : c < 0 ? -1 : 0;

    if (!inTurn) {
      if (absC >= startThreshold) {
        inTurn = true;
        sign = cSign;
        startIdx = i;
        apexIdx = i;
        maxAbsCurv = absC;
      }
    } else {
      if (absC < endThreshold || (cSign !== 0 && cSign !== sign)) {
        commit(i - 1);
        inTurn = false;
        if (absC >= startThreshold) {
          inTurn = true;
          sign = cSign;
          startIdx = i;
          apexIdx = i;
          maxAbsCurv = absC;
        }
      } else if (absC > maxAbsCurv) {
        maxAbsCurv = absC;
        apexIdx = i;
      }
    }
  }

  if (inTurn) {
    commit(samples.length - 1);
  }

  return notes;
}

function buildUniqueChoices(
  answer: number,
  rand: () => number,
  spreads: number[]
): { choices: [string, string, string]; correctLane: MathGateLane } {
  const seen = new Set<number>([answer]);
  const distractors: number[] = [];

  for (let attempt = 0; attempt < 40 && distractors.length < 2; attempt++) {
    const spread = spreads[Math.floor(rand() * spreads.length)];
    const dir = rand() < 0.5 ? -1 : 1;
    let candidate = answer + dir * spread;
    if (candidate < 0) candidate = answer + Math.abs(spread) + attempt;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      distractors.push(candidate);
    }
  }

  let fallback = answer + 1;
  while (distractors.length < 2) {
    if (!seen.has(fallback)) {
      seen.add(fallback);
      distractors.push(fallback);
    }
    fallback++;
  }

  const lanes: MathGateLane[] = ['left', 'center', 'right'];
  const correctIdx = Math.floor(rand() * 3);
  const values: [string, string, string] = ['', '', ''];
  values[correctIdx] = String(answer);
  let dIdx = 0;
  for (let i = 0; i < 3; i++) {
    if (i !== correctIdx) {
      values[i] = String(distractors[dIdx++]);
    }
  }

  return { choices: values, correctLane: lanes[correctIdx] };
}

function generateMathGate(
  index: number,
  s: number,
  difficulty: ArcadeDifficulty,
  rand: () => number
): MathGate {
  let prompt = '';
  let answer = 0;
  let spreads = [1, 2, 3, 5, 10];
  let hint = { bm: 'Kira dengan teliti!', en: 'Calculate carefully!' };

  if (difficulty === 'easy') {
    const roll = Math.floor(rand() * 3);
    if (roll === 0) {
      const a = 4 + Math.floor(rand() * 17);
      const b = 2 + Math.floor(rand() * 15);
      answer = a + b;
      prompt = `${a} + ${b} = ?`;
      spreads = [1, 2, 3, 4, 10];
      hint = { bm: 'Tambah langkah demi langkah.', en: 'Add the numbers step by step.' };
    } else if (roll === 1) {
      const b = 2 + Math.floor(rand() * 10);
      const a = b + 2 + Math.floor(rand() * 15);
      answer = a - b;
      prompt = `${a} - ${b} = ?`;
      spreads = [1, 2, 3, 4, 5];
      hint = { bm: 'Kira baki selepas tolak.', en: 'Count what remains after subtracting.' };
    } else {
      const tables = [2, 5, 10];
      const base = tables[Math.floor(rand() * tables.length)];
      const mult = 1 + Math.floor(rand() * 10);
      answer = base * mult;
      prompt = `${base} × ${mult} = ?`;
      spreads = [base, 2, 5, 10];
      hint = {
        bm: `Guna sifir ${base}.`,
        en: `Use the ${base} times table.`,
      };
    }
  } else if (difficulty === 'medium') {
    const roll = Math.floor(rand() * 3);
    if (roll === 0) {
      const a = 2 + Math.floor(rand() * 8); // 2..9
      const b = 2 + Math.floor(rand() * 9); // 2..10
      answer = a * b;
      prompt = `${a} × ${b} = ?`;
      spreads = [a, b, 2, 3, 4, 6];
      hint = { bm: `Sifir ${a} × ${b}.`, en: `Recall ${a} × ${b} from your tables.` };
    } else if (roll === 1) {
      const a = 24 + Math.floor(rand() * 65);
      const b = 12 + Math.floor(rand() * 48);
      answer = a + b;
      prompt = `${a} + ${b} = ?`;
      spreads = [2, 5, 10, 12];
      hint = { bm: 'Tambah puluh dahulu, kemudian sa.', en: 'Add tens first, then ones.' };
    } else {
      const b = 14 + Math.floor(rand() * 45);
      const a = b + 15 + Math.floor(rand() * 55);
      answer = a - b;
      prompt = `${a} - ${b} = ?`;
      spreads = [2, 5, 8, 10];
      hint = { bm: 'Semak semula dengan operasi tambah.', en: 'Check by adding back.' };
    }
  } else {
    const roll = Math.floor(rand() * 3);
    if (roll === 0) {
      const a = 6 + Math.floor(rand() * 7); // 6..12
      const b = 4 + Math.floor(rand() * 9); // 4..12
      answer = a * b;
      prompt = `${a} × ${b} = ?`;
      spreads = [a, b, 4, 6, 12];
      hint = { bm: `Pecahkan ${b} jika perlu.`, en: `Split ${b} into tens and ones.` };
    } else if (roll === 1) {
      const divisor = 4 + Math.floor(rand() * 9); // 4..12
      const quotient = 3 + Math.floor(rand() * 10); // 3..12
      const dividend = divisor * quotient;
      answer = quotient;
      prompt = `${dividend} ÷ ${divisor} = ?`;
      spreads = [1, 2, 3, 4];
      hint = {
        bm: `Fikir: ${divisor} × ? = ${dividend}.`,
        en: `Think: ${divisor} × ? = ${dividend}.`,
      };
    } else {
      const a = 4 + Math.floor(rand() * 6);
      const b = 3 + Math.floor(rand() * 7);
      const add = rand() < 0.5;
      const c = add ? 4 + Math.floor(rand() * 14) : 2 + Math.floor(rand() * (a * b - 2));
      answer = add ? a * b + c : a * b - c;
      prompt = add ? `${a} × ${b} + ${c} = ?` : `${a} × ${b} - ${c} = ?`;
      spreads = [2, 4, 5, 6, 10];
      hint = {
        bm: 'Darab dahulu, baru tambah atau tolak.',
        en: 'Multiply first, then add or subtract.',
      };
    }
  }

  const { choices, correctLane } = buildUniqueChoices(answer, rand, spreads);

  return {
    id: `gate-${difficulty}-${index + 1}`,
    s,
    prompt,
    choices,
    correctLane,
    answerText: String(answer),
    hint,
    difficulty,
  };
}

function buildMathGates(
  totalLengthM: number,
  lengthId: TrackLengthId,
  difficulty: ArcadeDifficulty
): MathGate[] {
  const rand = mulberry32(hashSeed(`initial-k-gates-${lengthId}-${difficulty}`));
  const gates: MathGate[] = [];
  const spacing = 450;
  const maxS = totalLengthM - 250;
  let index = 0;

  for (let s = spacing; s <= maxS; s += spacing) {
    if (s < 300) continue;
    gates.push(generateMathGate(index++, s, difficulty, rand));
  }
  return gates;
}

function buildLandmarks(
  totalLengthM: number,
  paceNotes: PaceNote[],
  samples: TrackSample[]
): TrackLandmark[] {
  const landmarks: TrackLandmark[] = [
    {
      kind: 'sign-genting',
      s: 40,
      side: 1,
      lateralOffset: 0,
      label: 'GENTING HIGHLANDS',
    },
    {
      kind: 'pagoda',
      s: Math.min(totalLengthM - 400, 480),
      side: 1,
      lateralOffset: 28,
      label: 'CHIN SWEE',
    },
  ];

  // Cable car pylons along valley side
  for (let s = 260; s < totalLengthM - 260; s += 420) {
    landmarks.push({
      kind: 'cable-pylon',
      s,
      side: 1,
      lateralOffset: 30,
    });
  }

  // Warning signs ahead of sharp hairpins
  for (const note of paceNotes) {
    if (note.severity === 3) {
      const signS = clamp(note.sStart - 48, 80, totalLengthM - 160);
      const sampleIdx = Math.min(samples.length - 1, Math.round(signS / SAMPLE_STEP_M));
      const sample = samples[sampleIdx];
      // Place warning sign on outside edge of the bend
      const side: -1 | 1 = note.direction === 'hairpin-right' ? -1 : 1;
      landmarks.push({
        kind: 'sign-warning',
        s: signS,
        side,
        lateralOffset: sample.roadHalfWidth + 1.8,
        label: note.direction === 'hairpin-right' ? 'HAIRPIN R' : 'HAIRPIN L',
      });
    }
  }

  landmarks.push({
    kind: 'sign-karak',
    s: totalLengthM - 60,
    side: 1,
    lateralOffset: 0,
    label: 'KARAK HIGHWAY',
  });

  return landmarks;
}

export function generateTrack(
  lengthId: TrackLengthId,
  difficulty: ArcadeDifficulty
): TrackData {
  const isFull = lengthId === 'full';
  const totalLengthM = isFull ? 8000 : 3200;
  const startAltitudeM = 1673;
  const endAltitudeM = isFull ? 540 : 1210;

  const rand = mulberry32(hashSeed(`initial-k-genting-track-${lengthId}`));
  const segments = buildHeadingSegments(totalLengthM, rand);
  const sampleCount = Math.floor(totalLengthM / SAMPLE_STEP_M) + 1;

  const xs = new Array<number>(sampleCount).fill(0);
  const zs = new Array<number>(sampleCount).fill(0);
  const curvatures = new Array<number>(sampleCount).fill(0);

  let x = 0;
  let z = 0;
  for (let i = 0; i < sampleCount; i++) {
    const s = Math.min(totalLengthM, i * SAMPLE_STEP_M);
    const { curvature } = evalHeadingAndCurvature(segments, s);
    curvatures[i] = curvature;
    if (i > 0) {
      const prevS = Math.min(totalLengthM, (i - 1) * SAMPLE_STEP_M);
      const ds = s - prevS;
      const midTheta = evalHeadingAndCurvature(segments, prevS + ds * 0.5).theta;
      x += Math.sin(midTheta) * ds;
      z -= Math.cos(midTheta) * ds;
    }
    xs[i] = x;
    zs[i] = z;
  }

  const altitudes = buildAltitudes(
    sampleCount,
    totalLengthM,
    startAltitudeM,
    endAltitudeM,
    curvatures
  );

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  const worldUp: Vec3Tuple = [0, 1, 0];
  const samples: TrackSample[] = new Array<TrackSample>(sampleCount);

  for (let i = 0; i < sampleCount; i++) {
    const s = Math.min(totalLengthM, i * SAMPLE_STEP_M);
    const pos: Vec3Tuple = [xs[i], altitudes[i], zs[i]];

    const iPrev = Math.max(0, i - 1);
    const iNext = Math.min(sampleCount - 1, i + 1);
    const tangent = normalize3([
      xs[iNext] - xs[iPrev],
      altitudes[iNext] - altitudes[iPrev],
      zs[iNext] - zs[iPrev],
    ]);

    const right0 = normalize3(cross3(tangent, worldUp));
    const up0 = normalize3(cross3(right0, tangent));

    // Negative bank on right turns lowers the inside (right) edge.
    const bankAngle = clamp(-curvatures[i] * 3.2, -0.12, 0.12);
    const cb = Math.cos(bankAngle);
    const sb = Math.sin(bankAngle);
    const right: Vec3Tuple = [
      right0[0] * cb + up0[0] * sb,
      right0[1] * cb + up0[1] * sb,
      right0[2] * cb + up0[2] * sb,
    ];
    const up: Vec3Tuple = [
      up0[0] * cb - right0[0] * sb,
      up0[1] * cb - right0[1] * sb,
      up0[2] * cb - right0[2] * sb,
    ];

    if (pos[0] < minX) minX = pos[0];
    if (pos[0] > maxX) maxX = pos[0];
    if (pos[2] < minZ) minZ = pos[2];
    if (pos[2] > maxZ) maxZ = pos[2];

    samples[i] = {
      s,
      pos,
      tangent,
      right,
      up,
      curvature: curvatures[i],
      bankAngle,
      roadHalfWidth: ROAD_HALF_WIDTH,
      altitudeM: altitudes[i],
    };
  }

  const paceNotes = detectPaceNotes(samples);
  const mathGates = buildMathGates(totalLengthM, lengthId, difficulty);
  const landmarks = buildLandmarks(totalLengthM, paceNotes, samples);

  const minimapPoints: MinimapPoint[] = [];
  const stride = Math.max(1, Math.round(40 / SAMPLE_STEP_M));
  for (let i = 0; i < samples.length; i += stride) {
    minimapPoints.push({ x: samples[i].pos[0], z: samples[i].pos[2] });
  }
  const lastSample = samples[samples.length - 1];
  const lastPoint = minimapPoints[minimapPoints.length - 1];
  if (!lastPoint || lastPoint.x !== lastSample.pos[0] || lastPoint.z !== lastSample.pos[2]) {
    minimapPoints.push({ x: lastSample.pos[0], z: lastSample.pos[2] });
  }

  const bounds: TrackBounds = { minX, maxX, minZ, maxZ };

  return {
    lengthId,
    totalLengthM,
    startAltitudeM,
    endAltitudeM,
    sampleStepM: SAMPLE_STEP_M,
    samples,
    paceNotes,
    mathGates,
    landmarks,
    minimapPoints,
    bounds,
  };
}

export function sampleTrackAtDistance(track: TrackData, s: number): TrackSample {
  const clampedS = clamp(s, 0, track.totalLengthM);
  const floatIdx = clampedS / track.sampleStepM;
  const maxIdx = track.samples.length - 1;
  const i0 = clamp(Math.floor(floatIdx), 0, maxIdx);
  const i1 = Math.min(maxIdx, i0 + 1);
  if (i0 === i1) return track.samples[i0];

  const a = track.samples[i0];
  const b = track.samples[i1];
  const span = Math.max(1e-6, b.s - a.s);
  const t = clamp((clampedS - a.s) / span, 0, 1);

  return {
    s: clampedS,
    pos: [
      lerp(a.pos[0], b.pos[0], t),
      lerp(a.pos[1], b.pos[1], t),
      lerp(a.pos[2], b.pos[2], t),
    ],
    tangent: normalize3([
      lerp(a.tangent[0], b.tangent[0], t),
      lerp(a.tangent[1], b.tangent[1], t),
      lerp(a.tangent[2], b.tangent[2], t),
    ]),
    right: normalize3([
      lerp(a.right[0], b.right[0], t),
      lerp(a.right[1], b.right[1], t),
      lerp(a.right[2], b.right[2], t),
    ]),
    up: normalize3([
      lerp(a.up[0], b.up[0], t),
      lerp(a.up[1], b.up[1], t),
      lerp(a.up[2], b.up[2], t),
    ]),
    curvature: lerp(a.curvature, b.curvature, t),
    bankAngle: lerp(a.bankAngle, b.bankAngle, t),
    roadHalfWidth: lerp(a.roadHalfWidth, b.roadHalfWidth, t),
    altitudeM: lerp(a.altitudeM, b.altitudeM, t),
  };
}

export function getNextPaceNote(
  track: TrackData,
  s: number
): (PaceNote & { distanceAheadM: number }) | null {
  for (let i = 0; i < track.paceNotes.length; i++) {
    const note = track.paceNotes[i];
    if (note.sApex < s) continue;
    const distanceAheadM = Math.max(0, note.sStart - s);
    if (distanceAheadM <= 320) {
      return { ...note, distanceAheadM };
    }
    return null;
  }
  return null;
}
