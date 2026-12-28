import type {
  BilingualText,
  BlueprintEngineId,
  BlueprintGameConfig,
  ErrorType,
  GameLevelId,
  Lang,
  SkillId,
} from '../types/math';
import { balancedCorrectPositions, shuffleMcqOptions } from '../utils/answerShuffle';

export interface EngineSubmitPayload {
  correct: boolean;
  studentAnswer: string;
  correctAnswer: string;
  errorType: ErrorType | null;
  usedVisualStrategy: boolean;
  wrongExplanation?: BilingualText;
}

export interface BlueprintQuestion {
  id: string;
  gameId: string;
  engine: BlueprintEngineId;
  skillId: SkillId;
  level: GameLevelId;
  isWordProblem: boolean;
  isBoss: boolean;
  prompt: BilingualText;
  promptMath?: string;
  hints: [BilingualText, BilingualText, BilingualText];
  explanation: BilingualText;
  data: Record<string, unknown>;
  answerLabel: BilingualText;
  options: { label: BilingualText; errorType: ErrorType | null }[];
  correctIndex: number;
}

export interface E1Data {
  mode: 'group' | 'count' | 'perimeter' | 'ratio';
  groupCount: number;
  targetPerGroup: number;
  totalObjects: number;
  itemLabel: BilingualText;
  zoneLabel: BilingualText;
}

export interface E2Data {
  min: number;
  max: number;
  start: number;
  target: number;
  stepSizes: number[];
  isDecimal?: boolean;
}

export interface E3Data {
  mode: 'build' | 'add-regroup' | 'sub-borrow';
  a: number;
  b?: number;
  target: number;
  showHundreds?: boolean;
  showThousands?: boolean;
}

export interface E4Data {
  pairs: {
    id: string;
    left: BilingualText;
    right: BilingualText;
    relationNote: BilingualText;
  }[];
}

export interface E5Data {
  bins: { id: string; label: BilingualText }[];
  items: {
    id: string;
    label: BilingualText;
    binId: string;
    reason: BilingualText;
  }[];
}

export interface E6Data {
  mode: 'division-remainder' | 'coordinate' | 'checkpoints';
  checkpoints: {
    id: number;
    prompt: BilingualText;
    options: { label: BilingualText; errorType: ErrorType | null }[];
    correctIndex: number;
    hint: BilingualText;
  }[];
  gridSize?: number;
  targetCoord?: { x: number; y: number };
}

export interface E7Data {
  mode: 'pay' | 'change' | 'discount';
  itemName: BilingualText;
  priceCents: number;
  paidCents?: number;
  discountPct?: number;
  targetCents: number;
}

export interface E8Data {
  mode: 'clock' | 'ruler' | 'scale';
  targetHour?: number;
  targetMinute?: number;
  startHour?: number;
  startMinute?: number;
  targetValue?: number;
  unitLabel: string;
  maxScale: number;
  step: number;
}

export interface E9Data {
  mode: 'shade' | 'equiv' | 'add-bars';
  totalParts: number;
  targetNum: number;
  shape: 'bar' | 'pie';
  multiplier?: number;
  secondNum?: number;
}

export interface E10Data {
  story: BilingualText;
  clues: BilingualText[];
  operationOptions: { label: BilingualText; correct: boolean; errorType: ErrorType | null }[];
  calcOptions: { label: BilingualText; correct: boolean; errorType: ErrorType | null }[];
  unitOptions: { label: BilingualText; correct: boolean; errorType: ErrorType | null }[];
  finalExplanation: BilingualText;
}

export interface RescueMiniLesson {
  title: BilingualText;
  workedSteps: BilingualText[];
  fillPrompt: BilingualText;
  fillOptions: { label: BilingualText; correct: boolean }[];
}

function makeRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  if (max <= min) return min;
  return min + Math.floor(rng() * (max - min + 1));
}

function pick<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length) % list.length];
}

function shuffleWithRng<T>(rng: () => number, arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOptions(
  rng: () => number,
  correct: BilingualText,
  distractors: { label: BilingualText; errorType: ErrorType }[]
): { options: { label: BilingualText; errorType: ErrorType | null }[]; correctIndex: number } {
  const seen = new Set<string>([correct.bm.trim().toLowerCase()]);
  const unique: { label: BilingualText; errorType: ErrorType | null }[] = [
    { label: correct, errorType: null },
  ];
  for (const d of distractors) {
    const key = d.label.bm.trim().toLowerCase();
    if (!seen.has(key) && unique.length < 4) {
      seen.add(key);
      unique.push({ label: d.label, errorType: d.errorType });
    }
  }
  let fallback = 1;
  while (unique.length < 4) {
    const numeric = Number(correct.bm);
    const val = Number.isFinite(numeric) ? String(numeric + fallback * 2) : `${correct.bm} (+${fallback})`;
    if (!seen.has(val.toLowerCase())) {
      seen.add(val.toLowerCase());
      unique.push({ label: { bm: val, en: val }, errorType: 'careless_calc' });
    }
    fallback++;
  }
  const shuffled = shuffleWithRng(rng, unique);
  const correctIndex = shuffled.findIndex((o) => o.errorType === null);
  return { options: shuffled, correctIndex: Math.max(0, correctIndex) };
}

function fmtRM(cents: number): string {
  const rm = Math.floor(cents / 100);
  const sen = Math.abs(cents % 100);
  return `RM${rm}.${String(sen).padStart(2, '0')}`;
}

function fmtTime(h: number, m: number): string {
  const hh = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hh}:${String(m).padStart(2, '0')}`;
}

function generateE1(
  config: BlueprintGameConfig,
  level: GameLevelId,
  rng: () => number,
  rescue: boolean
): Omit<BlueprintQuestion, 'id' | 'gameId' | 'engine' | 'skillId' | 'level' | 'isWordProblem' | 'isBoss'> {
  const cfgMode = (config.generatorConfig.mode as E1Data['mode']) || 'group';
  const mode: E1Data['mode'] =
    cfgMode === 'count' || cfgMode === 'perimeter' || cfgMode === 'ratio' ? cfgMode : 'group';

  if (mode === 'count') {
    const total = rescue ? randInt(rng, 4, 8) : level <= 2 ? randInt(rng, 6, 12) : randInt(rng, 10, 18);
    const groupCount = 1;
    const targetPerGroup = total;
    const data: E1Data = {
      mode: 'count',
      groupCount,
      targetPerGroup,
      totalObjects: total,
      itemLabel: { bm: 'bintang', en: 'stars' },
      zoneLabel: { bm: 'Langit', en: 'Sky' },
    };
    const opts = buildOptions(rng, { bm: `${total}`, en: `${total}` }, [
      { label: { bm: `${total - 1}`, en: `${total - 1}` }, errorType: 'off_by_one' },
      { label: { bm: `${total + 1}`, en: `${total + 1}` }, errorType: 'off_by_one' },
      { label: { bm: `${total + 2}`, en: `${total + 2}` }, errorType: 'guessing' },
    ]);
    return {
      prompt: {
        bm: `Masukkan tepat ${total} bintang ke dalam kotak Langit. Sentuh setiap bintang sekali sahaja!`,
        en: `Place exactly ${total} stars into the Sky zone. Touch each star once!`,
      },
      promptMath: `${total}`,
      hints: [
        { bm: 'Susun bintang dalam barisan 5 supaya senang dikira.', en: 'Line stars up in rows of 5 for easy counting.' },
        { bm: `Kamu perlukan ${total} bintang semuanya. Kira semula dari 1.`, en: `You need ${total} stars in total. Recount from 1.` },
        { bm: `Contoh: 5 bintang di atas + ${Math.max(0, total - 5)} bintang lagi = ${total}.`, en: `Example: 5 on top + ${Math.max(0, total - 5)} more = ${total}.` },
      ],
      explanation: {
        bm: `Ada tepat ${total} bintang apabila setiap satu ditanda sekali sahaja.`,
        en: `There are exactly ${total} stars when each one is counted once.`,
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: { bm: `${total} bintang`, en: `${total} stars` },
      ...opts,
    };
  }

  if (mode === 'perimeter') {
    const w = rescue ? 2 : randInt(rng, 2, 4);
    const h = rescue ? 2 : randInt(rng, 2, 3);
    const perim = 2 * (w + h);
    const data: E1Data = {
      mode: 'perimeter',
      groupCount: 4,
      targetPerGroup: Math.ceil(perim / 4),
      totalObjects: perim,
      itemLabel: { bm: 'pagar', en: 'fence pieces' },
      zoneLabel: { bm: 'Sisi Kebun', en: 'Garden Side' },
    };
    const exactPerim = 2 * (w + h);
    const correctedData: E1Data = {
      ...data,
      groupCount: 2,
      targetPerGroup: w + h,
      totalObjects: exactPerim,
    };
    const opts = buildOptions(rng, { bm: `${exactPerim} unit`, en: `${exactPerim} units` }, [
      { label: { bm: `${w * h} unit`, en: `${w * h} units` }, errorType: 'operation_choice' },
      { label: { bm: `${w + h} unit`, en: `${w + h} units` }, errorType: 'careless_calc' },
      { label: { bm: `${exactPerim - 1} unit`, en: `${exactPerim - 1} units` }, errorType: 'off_by_one' },
    ]);
    return {
      prompt:
        level === 4
          ? {
              bm: `Kebun segi empat tepat panjang ${w} unit dan lebar ${h} unit. Agihkan ${exactPerim} pagar ke 2 pasangan sisi (panjang + lebar setiap satu)!`,
              en: `A garden rectangle is ${w} units by ${h} units. Share ${exactPerim} fence pieces into 2 pairs of sides (length + width each)!`,
            }
          : {
              bm: `Bina perimeter ${exactPerim} unit: masukkan ${w + h} keping pagar ke setiap pasangan sisi kebun.`,
              en: `Build perimeter ${exactPerim} units: place ${w + h} fence pieces into each pair of garden sides.`,
            },
      promptMath: `${w} + ${h} + ${w} + ${h} = ${exactPerim}`,
      hints: [
        { bm: 'Perimeter ialah jumlah panjang di KELILING luar sahaja.', en: 'Perimeter is the total length around the OUTSIDE only.' },
        { bm: `Satu panjang + satu lebar = ${w} + ${h} = ${w + h}.`, en: `One length + one width = ${w} + ${h} = ${w + h}.` },
        { bm: `Jadi 2 × (${w} + ${h}) = ${exactPerim} keping pagar.`, en: `So 2 × (${w} + ${h}) = ${exactPerim} fence pieces.` },
      ],
      explanation: {
        bm: `Perimeter = ${w} + ${h} + ${w} + ${h} = ${exactPerim} unit, bukan ${w * h} (itu luas).`,
        en: `Perimeter = ${w} + ${h} + ${w} + ${h} = ${exactPerim} units, not ${w * h} (that is area).`,
      },
      data: correctedData as unknown as Record<string, unknown>,
      answerLabel: { bm: `${exactPerim} unit`, en: `${exactPerim} units` },
      ...opts,
    };
  }

  if (mode === 'ratio') {
    const groups = rescue ? 2 : randInt(rng, 2, 3);
    const perGroup = rescue ? 2 : randInt(rng, 2, 4);
    const total = groups * perGroup;
    const data: E1Data = {
      mode: 'ratio',
      groupCount: groups,
      targetPerGroup: perGroup,
      totalObjects: total,
      itemLabel: { bm: 'cawan tepung', en: 'cups of flour' },
      zoneLabel: { bm: 'Adunan', en: 'Batch' },
    };
    const opts = buildOptions(rng, { bm: `${perGroup}`, en: `${perGroup}` }, [
      { label: { bm: `${perGroup + 1}`, en: `${perGroup + 1}` }, errorType: 'off_by_one' },
      { label: { bm: `${total}`, en: `${total}` }, errorType: 'operation_choice' },
      { label: { bm: `${groups}`, en: `${groups}` }, errorType: 'careless_calc' },
    ]);
    return {
      prompt: {
        bm: `Untuk ${groups} adunan kek yang sama nisbah, agihkan ${total} cawan tepung sama banyak ke dalam setiap adunan.`,
        en: `For ${groups} batches with the same ratio, share ${total} cups of flour equally into each batch.`,
      },
      promptMath: `${total} ÷ ${groups} = ${perGroup}`,
      hints: [
        { bm: 'Setiap adunan mesti mendapat bilangan cawan yang sama.', en: 'Each batch must get the same number of cups.' },
        { bm: 'Masukkan 1 cawan ke setiap adunan mengikut giliran.', en: 'Drop 1 cup into each batch in turns.' },
        { bm: `${groups} × ${perGroup} = ${total}. Jadi setiap adunan dapat ${perGroup}.`, en: `${groups} × ${perGroup} = ${total}. So each batch gets ${perGroup}.` },
      ],
      explanation: {
        bm: `Nisbah sekata: ${total} ÷ ${groups} = ${perGroup} cawan bagi setiap adunan.`,
        en: `Equal ratio: ${total} ÷ ${groups} = ${perGroup} cups per batch.`,
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: { bm: `${perGroup} cawan setiap adunan`, en: `${perGroup} cups each` },
      ...opts,
    };
  }

  // Default: 'group' (multiplication equal groups or division fair-sharing)
  const isDiv = Boolean(config.generatorConfig.isDivision) || config.skillId === 'div_remainder';
  const groupCount = rescue ? 2 : level <= 2 ? randInt(rng, 2, 3) : randInt(rng, 2, 4);
  const targetPerGroup = rescue ? randInt(rng, 2, 3) : level <= 2 ? randInt(rng, 2, 4) : randInt(rng, 3, 5);
  const totalObjects = groupCount * targetPerGroup;
  const itemLabel: BilingualText = isDiv
    ? { bm: 'gula-gula', en: 'sweets' }
    : { bm: 'epal', en: 'apples' };
  const zoneLabel: BilingualText = isDiv
    ? { bm: 'Bakul', en: 'Basket' }
    : { bm: 'Pinggan', en: 'Plate' };

  const data: E1Data = {
    mode: 'group',
    groupCount,
    targetPerGroup,
    totalObjects,
    itemLabel,
    zoneLabel,
  };

  const correctVal = isDiv ? targetPerGroup : totalObjects;
  const opts = buildOptions(rng, { bm: `${correctVal}`, en: `${correctVal}` }, [
    { label: { bm: `${correctVal + 1}`, en: `${correctVal + 1}` }, errorType: 'off_by_one' },
    {
      label: { bm: `${groupCount + targetPerGroup}`, en: `${groupCount + targetPerGroup}` },
      errorType: 'operation_choice',
    },
    { label: { bm: `${Math.max(1, correctVal - targetPerGroup)}`, en: `${Math.max(1, correctVal - targetPerGroup)}` }, errorType: 'careless_calc' },
  ]);

  const prompt: BilingualText = isDiv
    ? level === 4
      ? {
          bm: `Aina ada ${totalObjects} ${itemLabel.bm}. Dia mahu bahagikan sama rata ke dalam ${groupCount} ${zoneLabel.bm.toLowerCase()}. Agihkan semua!`,
          en: `Aina has ${totalObjects} ${itemLabel.en}. She shares them equally into ${groupCount} ${zoneLabel.en.toLowerCase()}s. Share them all!`,
        }
      : {
          bm: `Agihkan ${totalObjects} ${itemLabel.bm} sama banyak ke dalam ${groupCount} ${zoneLabel.bm.toLowerCase()}.`,
          en: `Share ${totalObjects} ${itemLabel.en} equally into ${groupCount} ${zoneLabel.en.toLowerCase()}s.`,
        }
    : level === 4
      ? {
          bm: `Ada ${groupCount} ${zoneLabel.bm.toLowerCase()}. Setiap satu ada ${targetPerGroup} ${itemLabel.bm}. Susun semua kumpulan sama banyak!`,
          en: `There are ${groupCount} ${zoneLabel.en.toLowerCase()}s. Each has ${targetPerGroup} ${itemLabel.en}. Build all equal groups!`,
        }
      : {
          bm: `Bina ${groupCount} kumpulan dengan ${targetPerGroup} ${itemLabel.bm} dalam setiap ${zoneLabel.bm.toLowerCase()}.`,
          en: `Build ${groupCount} groups with ${targetPerGroup} ${itemLabel.en} in each ${zoneLabel.en.toLowerCase()}.`,
        };

  return {
    prompt,
    promptMath: isDiv ? `${totalObjects} ÷ ${groupCount} = ?` : `${groupCount} × ${targetPerGroup} = ?`,
    hints: [
      {
        bm: `Semua ${groupCount} ${zoneLabel.bm.toLowerCase()} mesti ada bilangan yang SAMA banyak.`,
        en: `All ${groupCount} ${zoneLabel.en.toLowerCase()}s must hold the SAME amount.`,
      },
      {
        bm: `Masukkan ${targetPerGroup} ${itemLabel.bm} ke dalam setiap ${zoneLabel.bm.toLowerCase()}.`,
        en: `Put ${targetPerGroup} ${itemLabel.en} into each ${zoneLabel.en.toLowerCase()}.`,
      },
      {
        bm: isDiv
          ? `${totalObjects} ÷ ${groupCount} = ${targetPerGroup} (kerana ${groupCount} × ${targetPerGroup} = ${totalObjects}).`
          : `${groupCount} kumpulan × ${targetPerGroup} = ${Array(groupCount).fill(targetPerGroup).join(' + ')} = ${totalObjects}.`,
        en: isDiv
          ? `${totalObjects} ÷ ${groupCount} = ${targetPerGroup} (because ${groupCount} × ${targetPerGroup} = ${totalObjects}).`
          : `${groupCount} groups × ${targetPerGroup} = ${Array(groupCount).fill(targetPerGroup).join(' + ')} = ${totalObjects}.`,
      },
    ],
    explanation: {
      bm: isDiv
        ? `${totalObjects} ÷ ${groupCount} = ${targetPerGroup} setiap ${zoneLabel.bm.toLowerCase()}.`
        : `${groupCount} × ${targetPerGroup} = ${totalObjects} ${itemLabel.bm} semuanya.`,
      en: isDiv
        ? `${totalObjects} ÷ ${groupCount} = ${targetPerGroup} per ${zoneLabel.en.toLowerCase()}.`
        : `${groupCount} × ${targetPerGroup} = ${totalObjects} ${itemLabel.en} altogether.`,
    },
    data: data as unknown as Record<string, unknown>,
    answerLabel: { bm: `${correctVal}`, en: `${correctVal}` },
    ...opts,
  };
}

function generateE2(
  config: BlueprintGameConfig,
  level: GameLevelId,
  rng: () => number,
  rescue: boolean
): Omit<BlueprintQuestion, 'id' | 'gameId' | 'engine' | 'skillId' | 'level' | 'isWordProblem' | 'isBoss'> {
  const isDecimal = Boolean(config.generatorConfig.isDecimal);
  if (isDecimal) {
    const start = Number((randInt(rng, 4, 18) / 10).toFixed(1));
    const delta = rescue ? 0.5 : Number((randInt(rng, 3, 14) / 10).toFixed(1));
    const target = Number((start + delta).toFixed(1));
    const min = 0;
    const max = Math.max(3, Math.ceil(target + 0.5));
    const data: E2Data = {
      min,
      max,
      start,
      target,
      stepSizes: [-1, -0.1, 0.1, 1],
      isDecimal: true,
    };
    const opts = buildOptions(rng, { bm: target.toFixed(1), en: target.toFixed(1) }, [
      { label: { bm: (target + 0.1).toFixed(1), en: (target + 0.1).toFixed(1) }, errorType: 'off_by_one' },
      { label: { bm: Math.max(0, target - 0.1).toFixed(1), en: Math.max(0, target - 0.1).toFixed(1) }, errorType: 'off_by_one' },
      { label: { bm: (start + delta * 10).toFixed(1), en: (start + delta * 10).toFixed(1) }, errorType: 'place_value' },
    ]);
    return {
      prompt: {
        bm: `Mula pada ${start.toFixed(1)}. Lompat ke hadapan sebanyak +${delta.toFixed(1)} pada garis nombor.`,
        en: `Start at ${start.toFixed(1)}. Hop forward by +${delta.toFixed(1)} on the number line.`,
      },
      promptMath: `${start.toFixed(1)} + ${delta.toFixed(1)} = ?`,
      hints: [
        { bm: 'Setiap senggatan kecil bernilai 0.1 (satu persepuluh).', en: 'Each small tick is 0.1 (one tenth).' },
        { bm: `Guna butang +1 untuk lompatan besar dan +0.1 untuk langkah kecil.`, en: `Use +1 for big jumps and +0.1 for small steps.` },
        { bm: `${start.toFixed(1)} + ${delta.toFixed(1)} = ${target.toFixed(1)}.`, en: `${start.toFixed(1)} + ${delta.toFixed(1)} = ${target.toFixed(1)}.` },
      ],
      explanation: {
        bm: `Titik perpuluhan kekal sejajar: ${start.toFixed(1)} + ${delta.toFixed(1)} = ${target.toFixed(1)}.`,
        en: `Keep decimal points aligned: ${start.toFixed(1)} + ${delta.toFixed(1)} = ${target.toFixed(1)}.`,
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: { bm: target.toFixed(1), en: target.toFixed(1) },
      ...opts,
    };
  }

  const isSub = config.generatorConfig.op === '-';
  const smallRange = rescue || level === 1;
  let start = 0;
  let delta = 0;
  let target = 0;
  let min = 0;
  let max = 20;

  if (isSub) {
    start = smallRange ? randInt(rng, 10, 18) : randInt(rng, 25, 68);
    delta = smallRange ? randInt(rng, 3, 7) : randInt(rng, 12, 24);
    target = start - delta;
    min = Math.max(0, Math.floor((target - 4) / 10) * 10);
    max = Math.ceil((start + 4) / 10) * 10;
    if (max - min < 20) max = min + 20;
  } else {
    start = smallRange ? randInt(rng, 4, 9) : randInt(rng, 16, 48);
    delta = smallRange ? randInt(rng, 4, 8) : randInt(rng, 13, 27);
    target = start + delta;
    min = Math.max(0, Math.floor((start - 2) / 10) * 10);
    max = Math.ceil((target + 4) / 10) * 10;
    if (max - min < 20) max = min + 20;
  }

  const data: E2Data = {
    min,
    max,
    start,
    target,
    stepSizes: smallRange ? [-1, 1] : [-10, -1, 1, 10],
  };

  const opts = buildOptions(rng, { bm: `${target}`, en: `${target}` }, [
    { label: { bm: `${target + 1}`, en: `${target + 1}` }, errorType: 'off_by_one' },
    { label: { bm: `${Math.max(0, target - 1)}`, en: `${Math.max(0, target - 1)}` }, errorType: 'off_by_one' },
    {
      label: { bm: `${isSub ? start + delta : Math.max(0, start - delta)}`, en: `${isSub ? start + delta : Math.max(0, start - delta)}` },
      errorType: 'operation_choice',
    },
  ]);

  const prompt: BilingualText = isSub
    ? level === 4
      ? {
          bm: `Katak berada di batu ${start}. Ia undur ${delta} langkah ke belakang. Di batu nombor berapakah katak berhenti?`,
          en: `The frog sits on stone ${start}. It hops back ${delta} steps. Which stone does it land on?`,
        }
      : {
          bm: `Mula pada ${start}, lompat ke BELAKANG sebanyak ${delta} langkah.`,
          en: `Start at ${start}, hop BACKWARD ${delta} steps.`,
        }
    : level === 4
      ? {
          bm: `Amir ada ${start} pelekat. Dia dapat ${delta} pelekat lagi. Lompat pada garis nombor untuk cari jumlah.`,
          en: `Amir has ${start} stickers. He gets ${delta} more. Hop along the number line to find the total.`,
        }
      : {
          bm: `Mula pada ${start}, lompat ke HADAPAN sebanyak ${delta} langkah.`,
          en: `Start at ${start}, hop FORWARD ${delta} steps.`,
        };

  return {
    prompt,
    promptMath: `${start} ${isSub ? '−' : '+'} ${delta} = ?`,
    hints: [
      {
        bm: isSub ? 'Tolak bermaksud bergerak ke KIRI.' : 'Tambah bermaksud bergerak ke KANAN.',
        en: isSub ? 'Subtract means moving LEFT.' : 'Add means moving RIGHT.',
      },
      {
        bm: smallRange
          ? `Gunakan strategi buat 10 dahulu dari ${start}.`
          : `Lompat puluh (±10) dahulu, kemudian lompat baki sa (±1).`,
        en: smallRange
          ? `Use the make-10 bridge starting from ${start}.`
          : `Jump by tens (±10) first, then jump the remaining ones (±1).`,
      },
      {
        bm: `${start} ${isSub ? '−' : '+'} ${delta} = ${target}.`,
        en: `${start} ${isSub ? '−' : '+'} ${delta} = ${target}.`,
      },
    ],
    explanation: {
      bm: `Bermula dari ${start}, lompat ${isSub ? 'undur' : 'maju'} ${delta} membawa kamu ke ${target}.`,
      en: `Starting at ${start}, jumping ${isSub ? 'back' : 'forward'} ${delta} lands on ${target}.`,
    },
    data: data as unknown as Record<string, unknown>,
    answerLabel: { bm: `${target}`, en: `${target}` },
    ...opts,
  };
}

function generateE3(
  config: BlueprintGameConfig,
  level: GameLevelId,
  rng: () => number,
  rescue: boolean
): Omit<BlueprintQuestion, 'id' | 'gameId' | 'engine' | 'skillId' | 'level' | 'isWordProblem' | 'isBoss'> {
  const modeCfg = (config.generatorConfig.mode as E3Data['mode']) || 'build';
  const showHundreds = Boolean(config.generatorConfig.showHundreds) || config.skillId === 'place_value_1000';
  const showThousands = Boolean(config.generatorConfig.showThousands) || config.skillId === 'place_value_100k';

  if (modeCfg === 'add-regroup') {
    const t1 = rescue ? randInt(rng, 1, 2) : randInt(rng, 1, 5);
    const o1 = rescue ? randInt(rng, 6, 9) : randInt(rng, 4, 9);
    const t2 = rescue ? randInt(rng, 1, 2) : randInt(rng, 1, 3);
    const o2 = randInt(rng, 10 - o1, 9);
    const a = t1 * 10 + o1;
    const b = t2 * 10 + o2;
    const target = a + b;
    const forgotRegroup = (t1 + t2) * 10 + ((o1 + o2) % 10);
    const concatPlace = Number(`${t1 + t2}${o1 + o2}`);
    const data: E3Data = { mode: 'add-regroup', a, b, target };
    const opts = buildOptions(rng, { bm: `${target}`, en: `${target}` }, [
      { label: { bm: `${forgotRegroup}`, en: `${forgotRegroup}` }, errorType: 'forgot_regroup' },
      { label: { bm: `${concatPlace}`, en: `${concatPlace}` }, errorType: 'place_value' },
      { label: { bm: `${target + 10}`, en: `${target + 10}` }, errorType: 'off_by_one' },
    ]);
    return {
      prompt:
        level === 4
          ? {
              bm: `Siti ada ${a} guli, kemudian beli ${b} guli lagi. Bina blok dan tukar 10 sa → 1 puluh untuk cari jumlah.`,
              en: `Siti has ${a} marbles and buys ${b} more. Build blocks and trade 10 ones → 1 ten to find the total.`,
            }
          : {
              bm: `Kira ${a} + ${b} dengan blok nilai tempat. Tukar 10 sa menjadi 1 puluh apabila sa cukup 10!`,
              en: `Solve ${a} + ${b} with base-10 blocks. Trade 10 ones into 1 ten when ones reach 10!`,
            },
      promptMath: `lazim(+,${a},${b},?,${o1 + o2 >= 10 ? '1 ' : ''})`,
      hints: [
        { bm: `Tambah sa dahulu: ${o1} + ${o2} = ${o1 + o2}. Lebih daripada 9!`, en: `Add ones first: ${o1} + ${o2} = ${o1 + o2}. That is 10 or more!` },
        { bm: `Tekan "Tukar 10 Sa → 1 Puluh", kemudian tambah lajur puluh.`, en: `Tap "Trade 10 Ones → 1 Ten", then add the tens column.` },
        { bm: `${o1 + o2} = 1 puluh ${((o1 + o2) % 10)} sa. Puluh: ${t1} + ${t2} + 1 = ${Math.floor(target / 10)}. Jawapan: ${target}.`, en: `${o1 + o2} = 1 ten ${(o1 + o2) % 10} ones. Tens: ${t1} + ${t2} + 1 = ${Math.floor(target / 10)}. Answer: ${target}.` },
      ],
      explanation: {
        bm: `${a} + ${b}: ${o1} + ${o2} = ${o1 + o2}, tukar 10 sa jadi 1 puluh, jumlah = ${target}.`,
        en: `${a} + ${b}: ${o1} + ${o2} = ${o1 + o2}, trade 10 ones into 1 ten, total = ${target}.`,
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: { bm: `${target}`, en: `${target}` },
      ...opts,
    };
  }

  if (modeCfg === 'sub-borrow') {
    const t1 = rescue ? randInt(rng, 3, 4) : randInt(rng, 4, 8);
    const o1 = randInt(rng, 0, 5);
    const t2 = rescue ? 1 : randInt(rng, 1, t1 - 2);
    const o2 = randInt(rng, o1 + 1, 9);
    const a = t1 * 10 + o1;
    const b = t2 * 10 + o2;
    const target = a - b;
    const notReduce = (t1 - t2) * 10 + (o1 + 10 - o2);
    const revSub = (t1 - t2) * 10 + (o2 - o1);
    const data: E3Data = { mode: 'sub-borrow', a, b, target };
    const opts = buildOptions(rng, { bm: `${target}`, en: `${target}` }, [
      { label: { bm: `${notReduce}`, en: `${notReduce}` }, errorType: 'borrow_not_reduce' },
      { label: { bm: `${revSub}`, en: `${revSub}` }, errorType: 'place_value' },
      { label: { bm: `${target + 1}`, en: `${target + 1}` }, errorType: 'off_by_one' },
    ]);
    return {
      prompt:
        level === 4
          ? {
              bm: `Ada ${a} buku di rak. ${b} buku dipinjam. Pinjam 1 puluh → 10 sa untuk cari baki buku.`,
              en: `There are ${a} books on a shelf. ${b} are borrowed. Borrow 1 ten → 10 ones to find how many remain.`,
            }
          : {
              bm: `Kira ${a} − ${b}. Sa atas (${o1}) lebih kecil daripada ${o2}, jadi pinjam 1 puluh dahulu!`,
              en: `Solve ${a} − ${b}. Top ones (${o1}) is smaller than ${o2}, so borrow 1 ten first!`,
            },
      promptMath: `lazim(-,${a},${b},?)`,
      hints: [
        { bm: `Kita tidak boleh tolak ${o2} daripada ${o1}. Pinjam 1 puluh menjadi 10 sa.`, en: `We cannot take ${o2} from ${o1}. Borrow 1 ten into 10 ones.` },
        { bm: `Puluh berkurang: ${t1} jadi ${t1 - 1}. Sa jadi ${o1 + 10}.`, en: `Tens reduce: ${t1} becomes ${t1 - 1}. Ones become ${o1 + 10}.` },
        { bm: `${o1 + 10} − ${o2} = ${o1 + 10 - o2} sa, dan ${t1 - 1} − ${t2} = ${t1 - 1 - t2} puluh → ${target}.`, en: `${o1 + 10} − ${o2} = ${o1 + 10 - o2} ones, and ${t1 - 1} − ${t2} = ${t1 - 1 - t2} tens → ${target}.` },
      ],
      explanation: {
        bm: `Pinjam 1 puluh: ${t1} menjadi ${t1 - 1}, sa menjadi ${o1 + 10}. Baki = ${target}.`,
        en: `Borrow 1 ten: ${t1} drops to ${t1 - 1}, ones become ${o1 + 10}. Difference = ${target}.`,
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: { bm: `${target}`, en: `${target}` },
      ...opts,
    };
  }

  // 'build' mode (tens/ones, hundreds, thousands)
  const target = showThousands
    ? rescue
      ? 1234
      : randInt(rng, 1105, 3458)
    : showHundreds
      ? rescue
        ? 125
        : randInt(rng, 112, 489)
      : rescue
        ? randInt(rng, 12, 29)
        : randInt(rng, 21, 89);

  const tens = Math.floor((target % 100) / 10);
  const ones = target % 10;
  const swapTO = showHundreds || showThousands ? target + 10 : ones * 10 + tens;
  const data: E3Data = { mode: 'build', a: target, target, showHundreds, showThousands };
  const opts = buildOptions(rng, { bm: `${target}`, en: `${target}` }, [
    { label: { bm: `${swapTO}`, en: `${swapTO}` }, errorType: 'place_value' },
    { label: { bm: `${target + 10}`, en: `${target + 10}` }, errorType: 'off_by_one' },
    { label: { bm: `${Math.max(1, target - 1)}`, en: `${Math.max(1, target - 1)}` }, errorType: 'off_by_one' },
  ]);

  return {
    prompt: {
      bm: `Bina nombor ${target} menggunakan blok nilai tempat yang betul.`,
      en: `Build the number ${target} using the right place value blocks.`,
    },
    promptMath: `${target}`,
    hints: [
      { bm: 'Baca digit dari kiri ke kanan mengikut nilai tempat.', en: 'Read digits left to right by place value column.' },
      { bm: `Perlukan ${tens} puluh dan ${ones} sa${showHundreds ? ` serta ${Math.floor((target % 1000) / 100)} ratus` : ''}${showThousands ? ` dan ${Math.floor(target / 1000)} ribu` : ''}.`, en: `Need ${tens} tens and ${ones} ones${showHundreds ? ` plus ${Math.floor((target % 1000) / 100)} hundreds` : ''}${showThousands ? ` and ${Math.floor(target / 1000)} thousands` : ''}.` },
      { bm: `${target} = ${showThousands ? `${Math.floor(target / 1000) * 1000} + ` : ''}${showHundreds ? `${Math.floor((target % 1000) / 100) * 100} + ` : ''}${tens * 10} + ${ones}.`, en: `${target} = ${showThousands ? `${Math.floor(target / 1000) * 1000} + ` : ''}${showHundreds ? `${Math.floor((target % 1000) / 100) * 100} + ` : ''}${tens * 10} + ${ones}.` },
    ],
    explanation: {
      bm: `Setiap lajur mewakili nilai tempatnya: ${target} = ${tens * 10} (puluh) + ${ones} (sa)${showHundreds ? ` + ${Math.floor((target % 1000) / 100) * 100} (ratus)` : ''}.`,
      en: `Each column holds its value: ${target} has ${tens} tens and ${ones} ones${showHundreds ? ` plus ${Math.floor((target % 1000) / 100)} hundreds` : ''}.`,
    },
    data: data as unknown as Record<string, unknown>,
    answerLabel: { bm: `${target}`, en: `${target}` },
    ...opts,
  };
}

function generateE4(
  config: BlueprintGameConfig,
  level: GameLevelId,
  rng: () => number,
  rescue: boolean
): Omit<BlueprintQuestion, 'id' | 'gameId' | 'engine' | 'skillId' | 'level' | 'isWordProblem' | 'isBoss'> {
  const isFdp = config.generatorConfig.mode === 'fdp_pairs';
  const count = rescue ? 3 : level <= 2 ? 4 : level <= 4 ? 5 : 6; // max 6 pairs = 12 cards

  if (isFdp) {
    const bank = [
      { id: 'f1', l: '1/2', r: '50%', noteBm: '1/2 = 0.5 = 50% (separuh daripada 100)', noteEn: '1/2 = 0.5 = 50% (half of 100)' },
      { id: 'f2', l: '1/4', r: '25%', noteBm: '1/4 = 0.25 = 25% (suku daripada 100)', noteEn: '1/4 = 0.25 = 25% (quarter of 100)' },
      { id: 'f3', l: '3/4', r: '75%', noteBm: '3/4 = 0.75 = 75% (tiga suku daripada 100)', noteEn: '3/4 = 0.75 = 75% (three quarters of 100)' },
      { id: 'f4', l: '1/5', r: '20%', noteBm: '1/5 = 20/100 = 0.2 = 20%', noteEn: '1/5 = 20/100 = 0.2 = 20%' },
      { id: 'f5', l: '3/10', r: '0.3', noteBm: '3/10 = 0.3 = 30%', noteEn: '3/10 = 0.3 = 30%' },
      { id: 'f6', l: '2/5', r: '40%', noteBm: '2/5 = 40/100 = 0.4 = 40%', noteEn: '2/5 = 40/100 = 0.4 = 40%' },
    ];
    const pairs = shuffleWithRng(rng, bank).slice(0, count).map((p) => ({
      id: p.id,
      left: { bm: p.l, en: p.l },
      right: { bm: p.r, en: p.r },
      relationNote: { bm: p.noteBm, en: p.noteEn },
    }));
    const data: E4Data = { pairs };
    return {
      prompt: {
        bm: `Padankan ${count} pasangan pecahan, perpuluhan dan peratus yang setara.`,
        en: `Match ${count} equivalent fraction, decimal and percentage pairs.`,
      },
      hints: [
        { bm: 'Ingat: peratus bermaksud per 100.', en: 'Remember: percent means out of 100.' },
        { bm: 'Contoh: 1/2 = 50/100 = 50% = 0.5.', en: 'Example: 1/2 = 50/100 = 50% = 0.5.' },
        { bm: 'Cari penyebut yang boleh didarab jadi 100.', en: 'Find what multiplies the denominator to 100.' },
      ],
      explanation: {
        bm: 'Pecahan, perpuluhan dan peratus ialah tiga cara menulis nilai yang sama.',
        en: 'Fractions, decimals and percentages are three ways to write the same value.',
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: { bm: `${count}/${count} pasangan`, en: `${count}/${count} pairs` },
      ...buildOptions(rng, { bm: '50%', en: '50%' }, [
        { label: { bm: '20%', en: '20%' }, errorType: 'place_value' },
        { label: { bm: '5%', en: '5%' }, errorType: 'place_value' },
        { label: { bm: '25%', en: '25%' }, errorType: 'fraction_denominator' },
      ]),
    };
  }

  // Sifir Ladang pairs
  const tablePool = rescue ? [2, 3] : level <= 2 ? [2, 3, 4, 5] : [3, 4, 6, 7, 8, 9];
  const usedProducts = new Set<number>();
  const pairs: E4Data['pairs'] = [];
  let guard = 0;
  while (pairs.length < count && guard < 60) {
    guard++;
    const a = pick(rng, tablePool);
    const b = randInt(rng, 2, rescue ? 5 : 9);
    const prod = a * b;
    if (usedProducts.has(prod)) continue;
    usedProducts.add(prod);
    pairs.push({
      id: `sifir-${a}-${b}`,
      left: { bm: `${a} × ${b}`, en: `${a} × ${b}` },
      right: { bm: `${prod}`, en: `${prod}` },
      relationNote: {
        bm: `${a} × ${b} = ${prod} (${a} kumpulan ${b})`,
        en: `${a} × ${b} = ${prod} (${a} groups of ${b})`,
      },
    });
  }
  const data: E4Data = { pairs };
  const sample = pairs[0];
  return {
    prompt: {
      bm: `Padankan ${pairs.length} kad sifir dengan hasil darab yang betul!`,
      en: `Match ${pairs.length} times-table cards with their exact products!`,
    },
    hints: [
      { bm: 'Darab ialah tambah berulang yang sama besar.', en: 'Multiplication is repeated addition of equal groups.' },
      { bm: 'Mulakan dengan pasangan sifir 2, 5 atau gandaan yang paling kamu kenal.', en: 'Start with the 2s, 5s or pairs you know best.' },
      { bm: sample ? sample.relationNote.bm : 'Guna skip counting.', en: sample ? sample.relationNote.en : 'Use skip counting.' },
    ],
    explanation: {
      bm: 'Setiap pasangan menyambungkan fakta sifir dengan hasil darabnya.',
      en: 'Each pair links a multiplication fact to its product.',
    },
    data: data as unknown as Record<string, unknown>,
    answerLabel: { bm: `${pairs.length}/${pairs.length} pasangan`, en: `${pairs.length}/${pairs.length} pairs` },
    ...buildOptions(
      rng,
      sample ? sample.right : { bm: '12', en: '12' },
      [
        { label: { bm: `${Number(sample?.right.bm ?? 12) + 2}`, en: `${Number(sample?.right.en ?? 12) + 2}` }, errorType: 'careless_calc' },
        { label: { bm: `${Math.max(2, Number(sample?.right.bm ?? 12) - 3)}`, en: `${Math.max(2, Number(sample?.right.en ?? 12) - 3)}` }, errorType: 'careless_calc' },
        { label: { bm: `${Number(sample?.right.bm ?? 12) + 6}`, en: `${Number(sample?.right.en ?? 12) + 6}` }, errorType: 'operation_choice' },
      ]
    ),
  };
}

function generateE5(
  config: BlueprintGameConfig,
  _level: GameLevelId,
  rng: () => number,
  rescue: boolean
): Omit<BlueprintQuestion, 'id' | 'gameId' | 'engine' | 'skillId' | 'level' | 'isWordProblem' | 'isBoss'> {
  const topic = String(config.generatorConfig.topic || 'shapes');

  let bins: E5Data['bins'];
  let pool: E5Data['items'];
  let prompt: BilingualText;

  if (topic === 'angles') {
    bins = [
      { id: 'acute', label: { bm: 'Sudut Tirus (<90°)', en: 'Acute (<90°)' } },
      { id: 'right', label: { bm: 'Sudut Tegak (90°)', en: 'Right (90°)' } },
      { id: 'obtuse', label: { bm: 'Sudut Cakah (>90°)', en: 'Obtuse (>90°)' } },
    ];
    pool = [
      { id: 'a1', label: { bm: '35°', en: '35°' }, binId: 'acute', reason: { bm: '35° lebih kecil daripada 90° (tirus).', en: '35° is smaller than 90° (acute).' } },
      { id: 'a2', label: { bm: '90° (bucu buku)', en: '90° (book corner)' }, binId: 'right', reason: { bm: 'Tepat 90° ialah sudut tegak berbentuk L.', en: 'Exactly 90° is an L-shaped right angle.' } },
      { id: 'a3', label: { bm: '120°', en: '120°' }, binId: 'obtuse', reason: { bm: '120° lebih besar daripada 90° (cakah).', en: '120° is wider than 90° (obtuse).' } },
      { id: 'a4', label: { bm: '65°', en: '65°' }, binId: 'acute', reason: { bm: '65° kurang daripada 90°.', en: '65° is less than 90°.' } },
      { id: 'a5', label: { bm: '145°', en: '145°' }, binId: 'obtuse', reason: { bm: '145° lebih buka daripada sudut tegak.', en: '145° opens wider than a right angle.' } },
      { id: 'a6', label: { bm: '90° (bucu kertas)', en: '90° (paper corner)' }, binId: 'right', reason: { bm: 'Bucu kertas sentiasa tepat 90°.', en: 'A paper corner is always 90°.' } },
    ];
    prompt = { bm: 'Asingkan setiap sudut ke tong yang betul.', en: 'Sort each angle into the correct bin.' };
  } else if (topic === 'compare_1000') {
    bins = [
      { id: 'lt500', label: { bm: 'Kurang drp 500', en: 'Less than 500' } },
      { id: 'gt500', label: { bm: '500 atau Lebih', en: '500 or More' } },
    ];
    pool = [
      { id: 'n1', label: { bm: '348', en: '348' }, binId: 'lt500', reason: { bm: 'Digit ratus ialah 3 (< 5).', en: 'Hundreds digit is 3 (< 5).' } },
      { id: 'n2', label: { bm: '612', en: '612' }, binId: 'gt500', reason: { bm: 'Digit ratus ialah 6 (≥ 5).', en: 'Hundreds digit is 6 (≥ 5).' } },
      { id: 'n3', label: { bm: '499', en: '499' }, binId: 'lt500', reason: { bm: '499 kurang 1 daripada 500.', en: '499 is 1 less than 500.' } },
      { id: 'n4', label: { bm: '505', en: '505' }, binId: 'gt500', reason: { bm: '505 melebihi 500 sebanyak 5.', en: '505 is 5 above 500.' } },
      { id: 'n5', label: { bm: '289', en: '289' }, binId: 'lt500', reason: { bm: '2 ratus lebih kecil daripada 5 ratus.', en: '2 hundreds is less than 5 hundreds.' } },
      { id: 'n6', label: { bm: '820', en: '820' }, binId: 'gt500', reason: { bm: '8 ratus lebih besar daripada 5 ratus.', en: '8 hundreds is larger than 5 hundreds.' } },
    ];
    prompt = { bm: 'Kelaskan nombor mengikut nilai lebih kecil atau ≥ 500.', en: 'Classify numbers as less than 500 or 500 and above.' };
  } else if (topic === 'stats_sort') {
    bins = [
      { id: 'mod', label: { bm: 'Mod (Paling Kerap)', en: 'Mode (Most Often)' } },
      { id: 'julat', label: { bm: 'Julat (Maks − Min)', en: 'Range (Max − Min)' } },
    ];
    pool = [
      { id: 's1', label: { bm: 'Mod bagi 2, 5, 5, 7 = 5', en: 'Mode of 2, 5, 5, 7 = 5' }, binId: 'mod', reason: { bm: '5 muncul 2 kali, paling kerap.', en: '5 appears twice, most often.' } },
      { id: 's2', label: { bm: 'Beza besar & kecil: 9 − 2 = 7', en: 'Largest − smallest: 9 − 2 = 7' }, binId: 'julat', reason: { bm: 'Julat ialah maksimum tolak minimum.', en: 'Range is maximum minus minimum.' } },
      { id: 's3', label: { bm: 'Kekerapan tertinggi', en: 'Highest frequency' }, binId: 'mod', reason: { bm: 'Mod ialah nilai dengan kekerapan tertinggi.', en: 'Mode is the value with highest frequency.' } },
      { id: 's4', label: { bm: 'Beza 12 − 4 = 8', en: 'Gap 12 − 4 = 8' }, binId: 'julat', reason: { bm: 'Ini mengukur serakan data (julat).', en: 'This measures data spread (range).' } },
    ];
    prompt = { bm: 'Asingkan pernyataan mengikut Mod atau Julat.', en: 'Sort each statement into Mode or Range.' };
  } else if (topic === 'data_bars') {
    bins = [
      { id: 'genap', label: { bm: 'Bilangan Genap', en: 'Even Count' } },
      { id: 'ganjil', label: { bm: 'Bilangan Ganjil', en: 'Odd Count' } },
    ];
    pool = [
      { id: 'd1', label: { bm: 'Mangga: 8 murid', en: 'Mango: 8 pupils' }, binId: 'genap', reason: { bm: '8 boleh dibahagi tepat dengan 2.', en: '8 divides evenly by 2.' } },
      { id: 'd2', label: { bm: 'Epal: 5 murid', en: 'Apple: 5 pupils' }, binId: 'ganjil', reason: { bm: '5 ada baki 1 bila dibahagi 2.', en: '5 leaves remainder 1 when ÷ 2.' } },
      { id: 'd3', label: { bm: 'Betik: 12 murid', en: 'Papaya: 12 pupils' }, binId: 'genap', reason: { bm: '12 berakhir digit genap (2).', en: '12 ends in an even digit (2).' } },
      { id: 'd4', label: { bm: 'Oren: 7 murid', en: 'Orange: 7 pupils' }, binId: 'ganjil', reason: { bm: '7 ialah nombor ganjil.', en: '7 is an odd number.' } },
    ];
    prompt = { bm: 'Asingkan data buah kelas ke tong Genap atau Ganjil.', en: 'Sort the class fruit counts into Even or Odd bins.' };
  } else {
    bins = [
      { id: '2d', label: { bm: 'Bentuk 2D (Rata)', en: '2D Shapes (Flat)' } },
      { id: '3d', label: { bm: 'Bentuk 3D (Padu)', en: '3D Shapes (Solid)' } },
    ];
    pool = [
      { id: 'sh1', label: { bm: 'Segi tiga', en: 'Triangle' }, binId: '2d', reason: { bm: 'Ada 3 sisi rata sahaja, tiada isi padu.', en: 'Has 3 flat sides only, no volume.' } },
      { id: 'sh2', label: { bm: 'Kubus', en: 'Cube' }, binId: '3d', reason: { bm: 'Bentuk padu dengan 6 muka segi empat sama.', en: 'Solid shape with 6 square faces.' } },
      { id: 'sh3', label: { bm: 'Bulatan', en: 'Circle' }, binId: '2d', reason: { bm: 'Bentuk rata 1 sisi melengkung.', en: 'Flat shape with 1 curved edge.' } },
      { id: 'sh4', label: { bm: 'Silinder', en: 'Cylinder' }, binId: '3d', reason: { bm: 'Bentuk padu seperti tin minuman.', en: 'Solid shape like a drink can.' } },
      { id: 'sh5', label: { bm: 'Segi empat tepat', en: 'Rectangle' }, binId: '2d', reason: { bm: 'Ada 4 sisi lurus rata.', en: 'Has 4 flat straight sides.' } },
      { id: 'sh6', label: { bm: 'Piramid', en: 'Pyramid' }, binId: '3d', reason: { bm: 'Bentuk padu dengan bucu di atas.', en: 'Solid shape with a point at top.' } },
    ];
    prompt = { bm: 'Asingkan setiap kad ke tong Bentuk 2D atau Bentuk 3D.', en: 'Sort each card into 2D or 3D shapes.' };
  }

  const items = shuffleWithRng(rng, pool).slice(0, rescue ? Math.min(3, pool.length) : Math.min(5, pool.length));
  const data: E5Data = { bins, items };
  return {
    prompt,
    hints: [
      { bm: 'Pilih satu kad, kemudian ketik tong yang sesuai.', en: 'Tap one card, then tap the matching bin.' },
      { bm: 'Baca ciri penentu setiap tong sebelum meletakkan kad.', en: 'Read the defining rule of each bin before placing.' },
      { bm: items[0].reason.bm, en: items[0].reason.en },
    ],
    explanation: {
      bm: 'Pengelasan yang betul melihat sifat matematik, bukan sekadar meneka.',
      en: 'Accurate sorting uses mathematical properties rather than guessing.',
    },
    data: data as unknown as Record<string, unknown>,
    answerLabel: { bm: `${items.length}/${items.length} betul`, en: `${items.length}/${items.length} sorted` },
    ...buildOptions(
      rng,
      bins[0].label,
      bins.slice(1).map((b) => ({ label: b.label, errorType: 'guessing' as ErrorType }))
    ),
  };
}

function generateE6(
  config: BlueprintGameConfig,
  _level: GameLevelId,
  rng: () => number,
  rescue: boolean
): Omit<BlueprintQuestion, 'id' | 'gameId' | 'engine' | 'skillId' | 'level' | 'isWordProblem' | 'isBoss'> {
  const mode = (config.generatorConfig.mode as E6Data['mode']) || 'coordinate';
  const gridSize = Number(config.generatorConfig.gridSize) || 6;

  if (mode === 'coordinate') {
    const x = rescue ? randInt(rng, 1, 3) : randInt(rng, 1, gridSize - 1);
    const y = rescue ? randInt(rng, 1, 3) : randInt(rng, 1, gridSize - 1);
    const targetCoord = { x, y };
    const correctLabel = { bm: `(${x}, ${y})`, en: `(${x}, ${y})` };
    const swappedLabel = { bm: `(${y}, ${x})`, en: `(${y}, ${x})` };
    const cp1Opts = buildOptions(rng, { bm: `${x}`, en: `${x}` }, [
      { label: { bm: `${y}`, en: `${y}` }, errorType: 'place_value' },
      { label: { bm: `${x + 1}`, en: `${x + 1}` }, errorType: 'reading_scale' },
      { label: { bm: `${Math.max(0, x - 1)}`, en: `${Math.max(0, x - 1)}` }, errorType: 'off_by_one' },
    ]);
    const cp2Opts = buildOptions(rng, { bm: `${y}`, en: `${y}` }, [
      { label: { bm: `${x}`, en: `${x}` }, errorType: 'place_value' },
      { label: { bm: `${y + 1}`, en: `${y + 1}` }, errorType: 'reading_scale' },
      { label: { bm: `${Math.max(0, y - 1)}`, en: `${Math.max(0, y - 1)}` }, errorType: 'off_by_one' },
    ]);
    const cp3Opts = buildOptions(rng, correctLabel, [
      { label: swappedLabel, errorType: 'place_value' },
      { label: { bm: `(${x + 1}, ${y})`, en: `(${x + 1}, ${y})` }, errorType: 'reading_scale' },
      { label: { bm: `(${x}, ${y + 1})`, en: `(${x}, ${y + 1})` }, errorType: 'off_by_one' },
    ]);
    const data: E6Data = {
      mode: 'coordinate',
      gridSize,
      targetCoord,
      checkpoints: [
        {
          id: 1,
          prompt: { bm: 'Langkah 1: Berapa petak ke KANAN (paksi-x)?', en: 'Step 1: How many steps RIGHT (x-axis)?' },
          options: cp1Opts.options,
          correctIndex: cp1Opts.correctIndex,
          hint: { bm: 'Jalan di lantai (melintang x) dahulu!', en: 'Walk along the floor (x) first!' },
        },
        {
          id: 2,
          prompt: { bm: 'Langkah 2: Berapa petak ke ATAS (paksi-y)?', en: 'Step 2: How many steps UP (y-axis)?' },
          options: cp2Opts.options,
          correctIndex: cp2Opts.correctIndex,
          hint: { bm: 'Kemudian naik tangga (menegak y).', en: 'Then climb the stairs (y).' },
        },
        {
          id: 3,
          prompt: { bm: 'Langkah 3: Tulis koordinat harta karun.', en: 'Step 3: Write the treasure coordinates.' },
          options: cp3Opts.options,
          correctIndex: cp3Opts.correctIndex,
          hint: { bm: 'Format sentiasa (x, y).', en: 'Format is always (x, y).' },
        },
      ],
    };
    return {
      prompt: {
        bm: `Cari harta karun di koordinat (${x}, ${y}) dengan melengkapkan 3 checkpoint!`,
        en: `Reach the treasure at (${x}, ${y}) by completing 3 checkpoints!`,
      },
      promptMath: `(x, y) = (${x}, ${y})`,
      hints: [
        { bm: 'Mantra: jalan kanan (x) dahulu, baru naik atas (y).', en: 'Mantra: along the corridor (x) first, then up the stairs (y).' },
        { bm: `Titik berada di ${x} kanan dan ${y} atas.`, en: `The point sits ${x} right and ${y} up.` },
        { bm: `Koordinat tepat ialah (${x}, ${y}).`, en: `The exact coordinates are (${x}, ${y}).` },
      ],
      explanation: {
        bm: `Jangan terbalikkan (x, y): gerak kanan ${x}, kemudian naik ${y} → (${x}, ${y}).`,
        en: `Never swap (x, y): move right ${x}, then up ${y} → (${x}, ${y}).`,
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: correctLabel,
      ...cp3Opts,
    };
  }

  // Fallback checkpoints mode (division with remainder)
  const divisor = rescue ? 3 : randInt(rng, 3, 6);
  const quot = randInt(rng, 2, 5);
  const rem = randInt(rng, 1, divisor - 1);
  const total = divisor * quot + rem;
  const c1 = buildOptions(rng, { bm: `${quot}`, en: `${quot}` }, [
    { label: { bm: `${quot + 1}`, en: `${quot + 1}` }, errorType: 'off_by_one' },
    { label: { bm: `${rem}`, en: `${rem}` }, errorType: 'operation_choice' },
    { label: { bm: `${divisor}`, en: `${divisor}` }, errorType: 'careless_calc' },
  ]);
  const c2 = buildOptions(rng, { bm: `${rem}`, en: `${rem}` }, [
    { label: { bm: `${divisor}`, en: `${divisor}` }, errorType: 'careless_calc' },
    { label: { bm: '0', en: '0' }, errorType: 'operation_choice' },
    { label: { bm: `${rem + 1}`, en: `${rem + 1}` }, errorType: 'off_by_one' },
  ]);
  const data: E6Data = {
    mode: 'division-remainder',
    checkpoints: [
      {
        id: 1,
        prompt: { bm: `Bahagi ${total} ÷ ${divisor}: berapa setiap kumpulan penuh?`, en: `Divide ${total} ÷ ${divisor}: how many in each full group?` },
        options: c1.options,
        correctIndex: c1.correctIndex,
        hint: { bm: `${divisor} × ${quot} = ${divisor * quot}`, en: `${divisor} × ${quot} = ${divisor * quot}` },
      },
      {
        id: 2,
        prompt: { bm: 'Berapa baki yang tinggal?', en: 'What is the remainder left over?' },
        options: c2.options,
        correctIndex: c2.correctIndex,
        hint: { bm: `${total} − ${divisor * quot} = ${rem}`, en: `${total} − ${divisor * quot} = ${rem}` },
      },
    ],
  };
  return {
    prompt: { bm: `Selesaikan laluan bahagi berbaki: ${total} ÷ ${divisor}.`, en: `Complete the remainder division path: ${total} ÷ ${divisor}.` },
    promptMath: `${total} ÷ ${divisor} = ?`,
    hints: [
      { bm: 'Baki mesti sentiasa lebih kecil daripada pembahagi.', en: 'The remainder must always be smaller than the divisor.' },
      { bm: `${divisor} × ${quot} = ${divisor * quot}.`, en: `${divisor} × ${quot} = ${divisor * quot}.` },
      { bm: `${total} ÷ ${divisor} = ${quot} baki ${rem}.`, en: `${total} ÷ ${divisor} = ${quot} remainder ${rem}.` },
    ],
    explanation: {
      bm: `${total} ÷ ${divisor} = ${quot} baki ${rem} (kerana ${divisor} × ${quot} + ${rem} = ${total}).`,
      en: `${total} ÷ ${divisor} = ${quot} remainder ${rem} (since ${divisor} × ${quot} + ${rem} = ${total}).`,
    },
    data: data as unknown as Record<string, unknown>,
    answerLabel: { bm: `${quot} baki ${rem}`, en: `${quot} R ${rem}` },
    ...c1,
  };
}

function generateE7(
  config: BlueprintGameConfig,
  level: GameLevelId,
  rng: () => number,
  rescue: boolean
): Omit<BlueprintQuestion, 'id' | 'gameId' | 'engine' | 'skillId' | 'level' | 'isWordProblem' | 'isBoss'> {
  const modeCfg = (config.generatorConfig.mode as E7Data['mode']) || 'change';
  const items: BilingualText[] = [
    { bm: 'Buku Latihan', en: 'Exercise Book' },
    { bm: 'Jus Mangga', en: 'Mango Juice' },
    { bm: 'Bola Sepak', en: 'Football' },
    { bm: 'Kotak Pensel', en: 'Pencil Case' },
    { bm: 'Roti Bakar', en: 'Toast Set' },
  ];
  const itemName = pick(rng, items);

  if (modeCfg === 'discount') {
    const basePrices = rescue ? [1000, 2000] : [2000, 4000, 5000, 8000];
    const priceCents = pick(rng, basePrices);
    const discountPct = rescue ? 10 : pick(rng, [10, 20, 50]);
    const discAmount = Math.round((priceCents * discountPct) / 100);
    const targetCents = priceCents - discAmount;
    const data: E7Data = { mode: 'discount', itemName, priceCents, discountPct, targetCents };
    const opts = buildOptions(rng, { bm: fmtRM(targetCents), en: fmtRM(targetCents) }, [
      { label: { bm: fmtRM(discAmount), en: fmtRM(discAmount) }, errorType: 'operation_choice' },
      { label: { bm: fmtRM(priceCents + discAmount), en: fmtRM(priceCents + discAmount) }, errorType: 'operation_choice' },
      { label: { bm: fmtRM(Math.max(100, targetCents - 100)), en: fmtRM(Math.max(100, targetCents - 100)) }, errorType: 'careless_calc' },
    ]);
    return {
      prompt: {
        bm: `${itemName.bm} berharga ${fmtRM(priceCents)} dengan diskaun ${discountPct}%. Berapakah harga selepas diskaun?`,
        en: `${itemName.en} costs ${fmtRM(priceCents)} with ${discountPct}% off. What is the sale price?`,
      },
      promptMath: `${fmtRM(priceCents)} − ${discountPct}% = ?`,
      hints: [
        { bm: `Cari potongan 10% dahulu dengan membahagi 10.`, en: `Find 10% first by dividing the price by 10.` },
        { bm: `Potongan ${discountPct}% = ${fmtRM(discAmount)}.`, en: `${discountPct}% discount = ${fmtRM(discAmount)}.` },
        { bm: `${fmtRM(priceCents)} − ${fmtRM(discAmount)} = ${fmtRM(targetCents)}.`, en: `${fmtRM(priceCents)} − ${fmtRM(discAmount)} = ${fmtRM(targetCents)}.` },
      ],
      explanation: {
        bm: `Diskaun ${discountPct}% = ${fmtRM(discAmount)}. Harga baharu = ${fmtRM(priceCents)} − ${fmtRM(discAmount)} = ${fmtRM(targetCents)}.`,
        en: `${discountPct}% off = ${fmtRM(discAmount)}. Sale price = ${fmtRM(priceCents)} − ${fmtRM(discAmount)} = ${fmtRM(targetCents)}.`,
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: { bm: fmtRM(targetCents), en: fmtRM(targetCents) },
      ...opts,
    };
  }

  if (modeCfg === 'pay') {
    const priceCents = rescue
      ? pick(rng, [50, 100, 150, 200])
      : pick(rng, [150, 220, 350, 480, 650]);
    const data: E7Data = { mode: 'pay', itemName, priceCents, targetCents: priceCents };
    const opts = buildOptions(rng, { bm: fmtRM(priceCents), en: fmtRM(priceCents) }, [
      { label: { bm: fmtRM(priceCents + 100), en: fmtRM(priceCents + 100) }, errorType: 'off_by_one' },
      { label: { bm: fmtRM(Math.max(50, priceCents - 50)), en: fmtRM(Math.max(50, priceCents - 50)) }, errorType: 'careless_calc' },
      { label: { bm: fmtRM(priceCents * 10), en: fmtRM(priceCents * 10) }, errorType: 'place_value' },
    ]);
    return {
      prompt: {
        bm: `Bayar tepat ${fmtRM(priceCents)} untuk membeli ${itemName.bm}.`,
        en: `Pay exact amount ${fmtRM(priceCents)} to buy ${itemName.en}.`,
      },
      promptMath: fmtRM(priceCents),
      hints: [
        { bm: 'Ingat: 100 sen = RM1.00.', en: 'Remember: 100 sen = RM1.00.' },
        { bm: 'Ketik wang kertas RM dahulu, kemudian syiling sen.', en: 'Tap RM notes first, then sen coins.' },
        { bm: `Jumlah tepat ialah ${fmtRM(priceCents)}.`, en: `The exact total is ${fmtRM(priceCents)}.` },
      ],
      explanation: {
        bm: `Bayaran tepat sepadan dengan harga ${fmtRM(priceCents)}.`,
        en: `Exact payment matches the price tag of ${fmtRM(priceCents)}.`,
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: { bm: fmtRM(priceCents), en: fmtRM(priceCents) },
      ...opts,
    };
  }

  // 'change' mode
  const paidOptions = rescue ? [500, 1000] : level <= 2 ? [1000, 2000] : [2000, 5000];
  const paidCents = pick(rng, paidOptions);
  const priceCents = rescue
    ? randInt(rng, 2, 4) * 100
    : randInt(rng, 2, Math.floor(paidCents / 100) - 2) * 100 + pick(rng, [0, 50]);
  const targetCents = paidCents - priceCents;
  const data: E7Data = { mode: 'change', itemName, priceCents, paidCents, targetCents };
  const opts = buildOptions(rng, { bm: fmtRM(targetCents), en: fmtRM(targetCents) }, [
    { label: { bm: fmtRM(targetCents + 100), en: fmtRM(targetCents + 100) }, errorType: 'off_by_one' },
    { label: { bm: fmtRM(Math.max(50, targetCents - 50)), en: fmtRM(Math.max(50, targetCents - 50)) }, errorType: 'careless_calc' },
    { label: { bm: fmtRM(paidCents + priceCents), en: fmtRM(paidCents + priceCents) }, errorType: 'operation_choice' },
  ]);

  return {
    prompt: {
      bm: `${itemName.bm} berharga ${fmtRM(priceCents)}. Pembeli bayar ${fmtRM(paidCents)}. Kira baki!`,
      en: `${itemName.en} costs ${fmtRM(priceCents)}. Customer pays ${fmtRM(paidCents)}. Give the exact change!`,
    },
    promptMath: `${fmtRM(paidCents)} − ${fmtRM(priceCents)} = ?`,
    hints: [
      { bm: 'Baki = Wang dibayar − Harga barang.', en: 'Change = Amount paid − Item price.' },
      { bm: `Cuba kira naik dari ${fmtRM(priceCents)} ke ${fmtRM(paidCents)}.`, en: `Try counting up from ${fmtRM(priceCents)} to ${fmtRM(paidCents)}.` },
      { bm: `${fmtRM(paidCents)} − ${fmtRM(priceCents)} = ${fmtRM(targetCents)}.`, en: `${fmtRM(paidCents)} − ${fmtRM(priceCents)} = ${fmtRM(targetCents)}.` },
    ],
    explanation: {
      bm: `Resit: ${fmtRM(paidCents)} − ${fmtRM(priceCents)} = ${fmtRM(targetCents)}.`,
      en: `Receipt: ${fmtRM(paidCents)} − ${fmtRM(priceCents)} = ${fmtRM(targetCents)}.`,
    },
    data: data as unknown as Record<string, unknown>,
    answerLabel: { bm: fmtRM(targetCents), en: fmtRM(targetCents) },
    ...opts,
  };
}

function generateE8(
  config: BlueprintGameConfig,
  level: GameLevelId,
  rng: () => number,
  rescue: boolean
): Omit<BlueprintQuestion, 'id' | 'gameId' | 'engine' | 'skillId' | 'level' | 'isWordProblem' | 'isBoss'> {
  const mode = (config.generatorConfig.mode as E8Data['mode']) || 'clock';
  if (mode === 'ruler' || mode === 'scale') {
    const maxScale = Number(config.generatorConfig.maxScale) || 20;
    const targetValue = rescue ? randInt(rng, 3, 7) : randInt(rng, 4, maxScale - 2);
    const data: E8Data = {
      mode,
      targetValue,
      unitLabel: String(config.generatorConfig.unitLabel || 'cm'),
      maxScale,
      step: 1,
    };
    const opts = buildOptions(rng, { bm: `${targetValue} ${data.unitLabel}`, en: `${targetValue} ${data.unitLabel}` }, [
      { label: { bm: `${targetValue + 1} ${data.unitLabel}`, en: `${targetValue + 1} ${data.unitLabel}` }, errorType: 'reading_scale' },
      { label: { bm: `${Math.max(1, targetValue - 1)} ${data.unitLabel}`, en: `${Math.max(1, targetValue - 1)} ${data.unitLabel}` }, errorType: 'reading_scale' },
      { label: { bm: `${targetValue} m`, en: `${targetValue} m` }, errorType: 'unit_error' },
    ]);
    return {
      prompt: {
        bm: `Gerakkan penanda untuk mengukur tepat ${targetValue} ${data.unitLabel} dari tanda 0.`,
        en: `Move the marker to measure exactly ${targetValue} ${data.unitLabel} starting from 0.`,
      },
      promptMath: `${targetValue} ${data.unitLabel}`,
      hints: [
        { bm: 'Sentiasa mula membaca pada tanda 0, bukan tepi pembaris.', en: 'Always start at the 0 mark, not the plastic edge.' },
        { bm: `Guna butang +1 / −1 ${data.unitLabel} untuk snap tepat.`, en: `Use +1 / −1 ${data.unitLabel} buttons to snap accurately.` },
        { bm: `Tanda bacaan tepat ialah ${targetValue} ${data.unitLabel}.`, en: `The exact reading is ${targetValue} ${data.unitLabel}.` },
      ],
      explanation: {
        bm: `Dari 0 hingga tanda ${targetValue}, bacaan ialah ${targetValue} ${data.unitLabel}.`,
        en: `From 0 to mark ${targetValue}, the reading is ${targetValue} ${data.unitLabel}.`,
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: { bm: `${targetValue} ${data.unitLabel}`, en: `${targetValue} ${data.unitLabel}` },
      ...opts,
    };
  }

  // clock mode
  const elapsed = Boolean(config.generatorConfig.elapsed);
  const startHour = randInt(rng, 7, 10);
  const startMinute = pick(rng, [0, 15, 30]);
  const addMins = pick(rng, [30, 60, 90]);
  const totalStartMins = startHour * 60 + startMinute;
  const totalEndMins = totalStartMins + addMins;
  const minStep = rescue ? 30 : level <= 2 ? 15 : 5;
  const targetMinute = elapsed
    ? totalEndMins % 60
    : randInt(rng, 0, Math.floor(55 / minStep)) * minStep;
  const targetHour = elapsed
    ? Math.floor(totalEndMins / 60) % 12 || 12
    : randInt(rng, 1, 12);
  const finalHour = targetHour;
  const finalMinute = targetMinute;
  const durLabelBm = addMins === 30 ? '30 minit' : addMins === 60 ? '1 jam' : '1 jam 30 minit';
  const durLabelEn = addMins === 30 ? '30 min' : addMins === 60 ? '1 hour' : '1 hour 30 min';

  const data: E8Data = {
    mode: 'clock',
    targetHour: finalHour,
    targetMinute: finalMinute,
    startHour: elapsed ? startHour : undefined,
    startMinute: elapsed ? startMinute : undefined,
    unitLabel: 'min',
    maxScale: 60,
    step: 5,
  };
  const label = fmtTime(finalHour, finalMinute);
  const opts = buildOptions(rng, { bm: label, en: label }, [
    { label: { bm: fmtTime(finalHour, (finalMinute + 5) % 60), en: fmtTime(finalHour, (finalMinute + 5) % 60) }, errorType: 'reading_scale' },
    { label: { bm: fmtTime((finalHour % 12) + 1, finalMinute), en: fmtTime((finalHour % 12) + 1, finalMinute) }, errorType: 'reading_scale' },
    { label: { bm: fmtTime(finalHour, (finalMinute + 30) % 60), en: fmtTime(finalHour, (finalMinute + 30) % 60) }, errorType: 'unit_error' },
  ]);

  return {
    prompt: elapsed
      ? {
          bm: `Bas bertolak pukul ${fmtTime(startHour, startMinute)}. Tempoh perjalanan ${durLabelBm}. Set jarum jam tiba!`,
          en: `The bus leaves at ${fmtTime(startHour, startMinute)}. Journey takes ${durLabelEn}. Set the arrival clock!`,
        }
      : {
          bm: `Set jarum jam analog untuk menunjukkan pukul ${label}.`,
          en: `Set the analogue clock hands to show ${label}.`,
        },
    promptMath: label,
    hints: [
      { bm: 'Jarum pendek = JAM. Jarum panjang = MINIT.', en: 'Short hand = HOUR. Long hand = MINUTES.' },
      { bm: 'Setiap nombor pada jam mewakili gandaan 5 minit.', en: 'Each number on the clock stands for 5 minutes.' },
      { bm: `Jarum jam pada ${finalHour > 12 ? finalHour - 12 : finalHour}, jarum minit pada ${finalMinute} minit.`, en: `Hour hand on ${finalHour > 12 ? finalHour - 12 : finalHour}, minute hand at ${finalMinute} min.` },
    ],
    explanation: {
      bm: `Pukul ${label}: ingat 1 jam = 60 minit, bukan 100 minit.`,
      en: `${label}: remember 1 hour = 60 minutes, never 100 minutes.`,
    },
    data: data as unknown as Record<string, unknown>,
    answerLabel: { bm: label, en: label },
    ...opts,
  };
}

function generateE9(
  config: BlueprintGameConfig,
  _level: GameLevelId,
  rng: () => number,
  rescue: boolean
): Omit<BlueprintQuestion, 'id' | 'gameId' | 'engine' | 'skillId' | 'level' | 'isWordProblem' | 'isBoss'> {
  const modeCfg = (config.generatorConfig.mode as E9Data['mode']) || 'shade';
  const shape: 'bar' | 'pie' = config.generatorConfig.shape === 'pie' ? 'pie' : 'bar';

  if (modeCfg === 'equiv') {
    const baseDen = rescue ? 2 : pick(rng, [2, 3, 4]);
    const baseNum = randInt(rng, 1, baseDen - 1);
    const multiplier = 2;
    const totalParts = baseDen * multiplier;
    const targetNum = baseNum * multiplier;
    const data: E9Data = { mode: 'equiv', totalParts, targetNum, shape: 'bar', multiplier };
    const opts = buildOptions(rng, { bm: `${targetNum}/${totalParts}`, en: `${targetNum}/${totalParts}` }, [
      { label: { bm: `${baseNum}/${totalParts}`, en: `${baseNum}/${totalParts}` }, errorType: 'fraction_denominator' },
      { label: { bm: `${targetNum + 1}/${totalParts}`, en: `${targetNum + 1}/${totalParts}` }, errorType: 'off_by_one' },
      { label: { bm: `${totalParts}/${targetNum}`, en: `${totalParts}/${targetNum}` }, errorType: 'fraction_denominator' },
    ]);
    return {
      prompt: {
        bm: `Warnakan bar bawah supaya setara dengan ${baseNum}/${baseDen} (dalam ${totalParts} bahagian sama).`,
        en: `Shade the bottom bar so it equals ${baseNum}/${baseDen} (out of ${totalParts} equal parts).`,
      },
      promptMath: `frac(${baseNum},${baseDen}) = frac(?,${totalParts})`,
      hints: [
        { bm: 'Pecahan setara meliputi kawasan yang SAMA panjang.', en: 'Equivalent fractions cover the SAME length.' },
        { bm: `Penyebut didarab ${multiplier}: ${baseDen} × ${multiplier} = ${totalParts}.`, en: `Denominator multiplied by ${multiplier}: ${baseDen} × ${multiplier} = ${totalParts}.` },
        { bm: `Pengangka juga darab ${multiplier}: ${baseNum} × ${multiplier} = ${targetNum}.`, en: `Multiply numerator by ${multiplier}: ${baseNum} × ${multiplier} = ${targetNum}.` },
      ],
      explanation: {
        bm: `${baseNum}/${baseDen} = (${baseNum}×${multiplier})/(${baseDen}×${multiplier}) = ${targetNum}/${totalParts}.`,
        en: `${baseNum}/${baseDen} = (${baseNum}×${multiplier})/(${baseDen}×${multiplier}) = ${targetNum}/${totalParts}.`,
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: { bm: `${targetNum}/${totalParts}`, en: `${targetNum}/${totalParts}` },
      ...opts,
    };
  }

  if (modeCfg === 'add-bars') {
    const totalParts = rescue ? 4 : pick(rng, [4, 6, 8]);
    const first = randInt(rng, 1, Math.floor(totalParts / 2));
    const second = randInt(rng, 1, totalParts - first - 1);
    const targetNum = first + second;
    const data: E9Data = { mode: 'add-bars', totalParts, targetNum, secondNum: second, shape: 'bar' };
    const opts = buildOptions(rng, { bm: `${targetNum}/${totalParts}`, en: `${targetNum}/${totalParts}` }, [
      { label: { bm: `${targetNum}/${totalParts * 2}`, en: `${targetNum}/${totalParts * 2}` }, errorType: 'fraction_denominator' },
      { label: { bm: `${Math.max(1, targetNum - 1)}/${totalParts}`, en: `${Math.max(1, targetNum - 1)}/${totalParts}` }, errorType: 'off_by_one' },
      { label: { bm: `${first}/${totalParts}`, en: `${first}/${totalParts}` }, errorType: 'careless_calc' },
    ]);
    return {
      prompt: {
        bm: `Warnakan jumlah pecahan: ${first}/${totalParts} + ${second}/${totalParts}. Penyebut kekal ${totalParts}!`,
        en: `Shade the sum: ${first}/${totalParts} + ${second}/${totalParts}. Keep denominator ${totalParts}!`,
      },
      promptMath: `frac(${first},${totalParts}) + frac(${second},${totalParts}) = ?`,
      hints: [
        { bm: 'Apabila penyebut sama, tambah PENGANGKA sahaja.', en: 'When denominators match, add only the NUMERATORS.' },
        { bm: `Jangan tambah penyebut! Kekalkan ${totalParts}.`, en: `Never add denominators! Keep ${totalParts}.` },
        { bm: `${first} + ${second} = ${targetNum}. Jawapan: ${targetNum}/${totalParts}.`, en: `${first} + ${second} = ${targetNum}. Answer: ${targetNum}/${totalParts}.` },
      ],
      explanation: {
        bm: `Tambah pengangka sahaja: ${first}/${totalParts} + ${second}/${totalParts} = ${targetNum}/${totalParts}.`,
        en: `Add numerators only: ${first}/${totalParts} + ${second}/${totalParts} = ${targetNum}/${totalParts}.`,
      },
      data: data as unknown as Record<string, unknown>,
      answerLabel: { bm: `${targetNum}/${totalParts}`, en: `${targetNum}/${totalParts}` },
      ...opts,
    };
  }

  // 'shade' mode (pizza/bar)
  const totalParts = rescue ? pick(rng, [2, 4]) : pick(rng, [3, 4, 6, 8]);
  const targetNum = randInt(rng, 1, totalParts - 1);
  const data: E9Data = { mode: 'shade', totalParts, targetNum, shape };
  const opts = buildOptions(rng, { bm: `${targetNum}/${totalParts}`, en: `${targetNum}/${totalParts}` }, [
    { label: { bm: `${totalParts}/${targetNum}`, en: `${totalParts}/${targetNum}` }, errorType: 'fraction_denominator' },
    { label: { bm: `${targetNum}/${Math.max(1, totalParts - targetNum)}`, en: `${targetNum}/${Math.max(1, totalParts - targetNum)}` }, errorType: 'fraction_denominator' },
    { label: { bm: `${Math.min(totalParts, targetNum + 1)}/${totalParts}`, en: `${Math.min(totalParts, targetNum + 1)}/${totalParts}` }, errorType: 'off_by_one' },
  ]);
  return {
    prompt: {
      bm: `Warnakan ${targetNum}/${totalParts} daripada ${shape === 'pie' ? 'piza' : 'bar'} ini.`,
      en: `Shade ${targetNum}/${totalParts} of this ${shape === 'pie' ? 'pizza' : 'bar'}.`,
    },
    promptMath: `frac(${targetNum},${totalParts})`,
    hints: [
      { bm: `Penyebut (${totalParts}) ialah jumlah SEMUA bahagian sama besar.`, en: `Denominator (${totalParts}) counts ALL equal parts.` },
      { bm: `Pengangka (${targetNum}) ialah bahagian yang perlu diwarnakan.`, en: `Numerator (${targetNum}) is how many parts to shade.` },
      { bm: `Ketik ${targetNum} daripada ${totalParts} keping.`, en: `Tap ${targetNum} out of ${totalParts} slices.` },
    ],
    explanation: {
      bm: `${targetNum} bahagian diwarnakan daripada ${totalParts} bahagian sama besar = ${targetNum}/${totalParts}.`,
      en: `${targetNum} parts shaded out of ${totalParts} equal parts = ${targetNum}/${totalParts}.`,
    },
    data: data as unknown as Record<string, unknown>,
    answerLabel: { bm: `${targetNum}/${totalParts}`, en: `${targetNum}/${totalParts}` },
    ...opts,
  };
}

function generateE10(
  config: BlueprintGameConfig,
  _level: GameLevelId,
  rng: () => number,
  rescue: boolean
): Omit<BlueprintQuestion, 'id' | 'gameId' | 'engine' | 'skillId' | 'level' | 'isWordProblem' | 'isBoss'> {
  const topic = String(config.generatorConfig.topic || 'word_problem');
  const scenarios =
    topic === 'long_division'
      ? [
          {
            story: {
              bm: 'Pak Ali memetik 84 biji mangga dan memasukkan sama banyak ke dalam 4 bakul. Berapakah mangga dalam setiap bakul?',
              en: 'Pak Ali picks 84 mangoes and packs them equally into 4 baskets. How many mangoes are in each basket?',
            },
            clues: [
              { bm: 'Jumlah mangga = 84 biji', en: 'Total mangoes = 84' },
              { bm: 'Sama banyak dalam 4 bakul', en: 'Equally into 4 baskets' },
            ],
            opCorrect: '84 ÷ 4',
            opWrong: ['84 × 4', '84 + 4'],
            calcCorrect: '21',
            calcWrong: ['24', '19'],
            unitCorrect: { bm: 'biji mangga', en: 'mangoes' },
            unitWrong: { bm: 'bakul', en: 'baskets' },
            promptMath: 'lazim(÷,84,4,?)',
            explanation: { bm: '84 ÷ 4 = 21 biji mangga dalam setiap bakul (semak: 21 × 4 = 84).', en: '84 ÷ 4 = 21 mangoes in each basket (check: 21 × 4 = 84).' },
          },
        ]
      : topic === 'ratio_kbat'
        ? [
            {
              story: {
                bm: '3 buah buku nota berharga RM15. Berapakah harga bagi 5 buah buku nota yang sama?',
                en: '3 notebooks cost RM15. What is the cost of 5 identical notebooks?',
              },
              clues: [
                { bm: '3 buku = RM15 → 1 buku = RM5', en: '3 books = RM15 → 1 book = RM5' },
                { bm: 'Cari harga 5 buah buku', en: 'Find cost of 5 books' },
              ],
              opCorrect: '(RM15 ÷ 3) × 5',
              opWrong: ['RM15 + 5', 'RM15 × 3'],
              calcCorrect: 'RM25',
              calcWrong: ['RM20', 'RM45'],
              unitCorrect: { bm: 'RM', en: 'RM' },
              unitWrong: { bm: 'buah buku', en: 'books' },
              promptMath: 'RM15 ÷ 3 × 5 = ?',
              explanation: { bm: 'Kadar unit: RM15 ÷ 3 = RM5/buku. 5 buku = 5 × RM5 = RM25.', en: 'Unit rate: RM15 ÷ 3 = RM5/book. 5 books = 5 × RM5 = RM25.' },
            },
          ]
        : [
            {
              story: rescue
                ? {
                    bm: 'Sebuah kedai mempunyai 6 kotak pensel. Setiap kotak ada 4 batang pensel. Jika 10 batang telah dijual, berapa baki pensel?',
                    en: 'A shop has 6 boxes of pencils. Each box holds 4 pencils. If 10 pencils are sold, how many are left?',
                  }
                : {
                    bm: 'Sebuah kedai mempunyai 12 kotak pensel. Setiap kotak ada 4 batang pensel. Jika 24 batang telah dijual, berapa baki pensel?',
                    en: 'A shop has 12 boxes of pencils. Each box holds 4 pencils. If 24 pencils are sold, how many are left?',
                  },
              clues: rescue
                ? [
                    { bm: '6 kotak × 4 batang = 24 batang', en: '6 boxes × 4 = 24 pencils' },
                    { bm: 'Cari baki selepas jual 10', en: 'Find left after selling 10' },
                  ]
                : [
                    { bm: '12 kotak × 4 batang setiap kotak', en: '12 boxes × 4 pencils each' },
                    { bm: 'Tolak 24 batang yang dijual', en: 'Subtract 24 pencils sold' },
                  ],
              opCorrect: rescue ? '(6 × 4) − 10' : '(12 × 4) − 24',
              opWrong: rescue ? ['(6 + 4) − 10', '(6 × 4) + 10'] : ['(12 + 4) + 24', '(12 × 4) + 24'],
              calcCorrect: rescue ? '14' : '24',
              calcWrong: rescue ? ['34', '16'] : ['72', '40'],
              unitCorrect: { bm: 'batang pensel', en: 'pencils' },
              unitWrong: { bm: 'kotak', en: 'boxes' },
              promptMath: rescue ? '(6 × 4) − 10 = ?' : '(12 × 4) − 24 = ?',
              explanation: rescue
                ? { bm: 'Jumlah = 6 × 4 = 24. Baki = 24 − 10 = 14 batang pensel.', en: 'Total = 6 × 4 = 24. Left = 24 − 10 = 14 pencils.' }
                : { bm: 'Jumlah = 12 × 4 = 48. Baki = 48 − 24 = 24 batang pensel.', en: 'Total = 12 × 4 = 48. Left = 48 − 24 = 24 pencils.' },
            },
            {
              story: {
                bm: 'Farah menyimpan RM48. Dia membeli sebuah beg berharga RM29. Berapakah baki wang Farah?',
                en: 'Farah saves RM48. She buys a bag costing RM29. How much money does she have left?',
              },
              clues: [
                { bm: 'Wang asal = RM48', en: 'Starting money = RM48' },
                { bm: 'Membeli = tolak RM29', en: 'Buys = subtract RM29' },
              ],
              opCorrect: 'RM48 − RM29',
              opWrong: ['RM48 + RM29', 'RM48 × RM29'],
              calcCorrect: 'RM19',
              calcWrong: ['RM29', 'RM21'],
              unitCorrect: { bm: 'RM', en: 'RM' },
              unitWrong: { bm: 'beg', en: 'bags' },
              promptMath: 'RM48 − RM29 = ?',
              explanation: { bm: 'Pinjam 1 puluh: 48 − 29 = RM19.', en: 'Borrow 1 ten: 48 − 29 = RM19.' },
            },
          ];

  const sc = pick(rng, scenarios);
  const data: E10Data = {
    story: sc.story,
    clues: sc.clues,
    operationOptions: shuffleWithRng(rng, [
      { label: { bm: sc.opCorrect, en: sc.opCorrect }, correct: true, errorType: null },
      { label: { bm: sc.opWrong[0], en: sc.opWrong[0] }, correct: false, errorType: 'operation_choice' },
      { label: { bm: sc.opWrong[1], en: sc.opWrong[1] }, correct: false, errorType: 'operation_choice' },
    ]),
    calcOptions: shuffleWithRng(rng, [
      { label: { bm: sc.calcCorrect, en: sc.calcCorrect }, correct: true, errorType: null },
      { label: { bm: sc.calcWrong[0], en: sc.calcWrong[0] }, correct: false, errorType: 'careless_calc' },
      { label: { bm: sc.calcWrong[1], en: sc.calcWrong[1] }, correct: false, errorType: 'off_by_one' },
    ]),
    unitOptions: shuffleWithRng(rng, [
      { label: sc.unitCorrect, correct: true, errorType: null },
      { label: sc.unitWrong, correct: false, errorType: 'unit_error' },
    ]),
    finalExplanation: sc.explanation,
  };

  return {
    prompt: sc.story,
    promptMath: sc.promptMath,
    hints: [
      { bm: 'Langkah 1: Gariskan fakta diberi dan apa yang ditanya.', en: 'Step 1: Underline given facts and what is asked.' },
      { bm: `Ayat matematik yang sesuai: ${sc.opCorrect}.`, en: `Matching equation: ${sc.opCorrect}.` },
      { bm: sc.explanation.bm, en: sc.explanation.en },
    ],
    explanation: sc.explanation,
    data: data as unknown as Record<string, unknown>,
    answerLabel: { bm: `${sc.calcCorrect} ${sc.unitCorrect.bm}`, en: `${sc.calcCorrect} ${sc.unitCorrect.en}` },
    ...buildOptions(
      rng,
      { bm: sc.calcCorrect, en: sc.calcCorrect },
      sc.calcWrong.map((w) => ({ label: { bm: w, en: w }, errorType: 'careless_calc' as ErrorType }))
    ),
  };
}

export function generateBlueprintQuestion(
  config: BlueprintGameConfig,
  level: GameLevelId,
  seed: number,
  qIndex: number,
  isRescueWarmup = false
): BlueprintQuestion {
  const combinedSeed = (seed * 31 + qIndex * 997 + config.catalogNumber * 131 + level * 17 + (isRescueWarmup ? 7777 : 0)) | 0;
  const rng = makeRng(combinedSeed);
  const effectiveLevel: GameLevelId = isRescueWarmup ? 1 : level;

  let core: Omit<BlueprintQuestion, 'id' | 'gameId' | 'engine' | 'skillId' | 'level' | 'isWordProblem' | 'isBoss'>;
  switch (config.engine) {
    case 'E1':
      core = generateE1(config, effectiveLevel, rng, isRescueWarmup);
      break;
    case 'E2':
      core = generateE2(config, effectiveLevel, rng, isRescueWarmup);
      break;
    case 'E3':
      core = generateE3(config, effectiveLevel, rng, isRescueWarmup);
      break;
    case 'E4':
      core = generateE4(config, effectiveLevel, rng, isRescueWarmup);
      break;
    case 'E5':
      core = generateE5(config, effectiveLevel, rng, isRescueWarmup);
      break;
    case 'E6':
      core = generateE6(config, effectiveLevel, rng, isRescueWarmup);
      break;
    case 'E7':
      core = generateE7(config, effectiveLevel, rng, isRescueWarmup);
      break;
    case 'E8':
      core = generateE8(config, effectiveLevel, rng, isRescueWarmup);
      break;
    case 'E9':
      core = generateE9(config, effectiveLevel, rng, isRescueWarmup);
      break;
    case 'E10':
    default:
      core = generateE10(config, effectiveLevel, rng, isRescueWarmup);
      break;
  }

  return {
    id: `${config.gameId}-L${level}-s${seed}-q${qIndex}${isRescueWarmup ? '-r' : ''}`,
    gameId: config.gameId,
    engine: config.engine,
    skillId: config.skillId,
    level,
    isWordProblem: level === 4 || config.engine === 'E10',
    isBoss: level === 5 || Boolean(config.generatorConfig.isBoss),
    ...core,
  };
}


/**
 * Re-place correct answers for one blueprint question within a session:
 * top-level options to the balanced target position, nested checkpoint
 * steps balanced across the steps, and E10 operation/calc/unit choices
 * shuffled (their `correct`/`errorType` flags move with each option).
 */
export function shuffleBlueprintQuestion(
  question: BlueprintQuestion,
  seed: string,
  targetCorrectPosition?: number | null,
): BlueprintQuestion {
  const shuffledTop = shuffleMcqOptions(question, seed, targetCorrectPosition);
  const data = { ...(question.data as Record<string, unknown>) };

  const checkpoints = data.checkpoints as E6Data['checkpoints'] | undefined;
  if (Array.isArray(checkpoints) && checkpoints.length > 0) {
    const positions = balancedCorrectPositions(
      checkpoints.map((cp) => cp.options.length),
      `${seed}:${question.id}:checkpoints`,
    );
    data.checkpoints = checkpoints.map((cp, index) =>
      shuffleMcqOptions(
        { ...cp, id: `${question.id}-cp-${cp.id}` },
        `${seed}:checkpoints`,
        positions[index],
      ),
    ).map((cp, index) => ({ ...cp, id: checkpoints[index]!.id }));
  }

  for (const key of ['operationOptions', 'calcOptions', 'unitOptions'] as const) {
    const opts = data[key] as { label: BilingualText; correct: boolean; errorType: ErrorType | null }[] | undefined;
    if (Array.isArray(opts) && opts.length >= 2) {
      const correctIndex = opts.findIndex((o) => o.correct);
      if (correctIndex >= 0) {
        data[key] = shuffleMcqOptions(
          { id: `${question.id}-${key}`, options: opts, correctIndex },
          seed,
        ).options;
      }
    }
  }

  return { ...shuffledTop, data };
}

export function generateRescueMiniLesson(
  q: BlueprintQuestion,
  _lang?: Lang
): RescueMiniLesson {
  const correctOption = q.options.find((o) => o.errorType === null);
  const distractors = q.options.filter((o) => o.errorType !== null).slice(0, 2);
  const fillBase = [
    { label: correctOption?.label ?? q.answerLabel, correct: true },
    ...distractors.map((o) => ({ label: o.label, correct: false })),
  ];
  const fillOptions = shuffleMcqOptions(
    { id: `${q.id}-rescue-fill`, options: fillBase, correctIndex: 0 },
    `rescue:${q.id}`,
  ).options;

  return {
    title: {
      bm: 'Tak apa! Mari pecahkan kepada langkah kecil',
      en: "That's okay! Let's break it into small steps",
    },
    workedSteps: [
      q.hints[0],
      q.hints[1],
      q.explanation,
    ],
    fillPrompt: {
      bm: 'Sekarang kamu buat langkah terakhir sahaja — jawapan mana yang betul?',
      en: 'Now you finish just the last step — which answer is right?',
    },
    fillOptions,
  };
}
