import type { ArcadeDifficulty, BilingualText } from '../types/math';

export interface CongkakBoardState {
  p1Holes: number[];
  p2Holes: number[];
  p1Store: number;
  p2Store: number;
  currentPlayer: 1 | 2;
  holesPerSide: number;
  seedsPerHole: number;
  gameOver: boolean;
  winner: 1 | 2 | 'draw' | null;
}

export type CongkakSowTarget =
  | { kind: 'p1Hole'; index: number }
  | { kind: 'p2Hole'; index: number }
  | { kind: 'p1Store' }
  | { kind: 'p2Store' };

export type CongkakSowEvent =
  | 'pickup'
  | 'drop'
  | 'relay'
  | 'capture'
  | 'extraTurn'
  | 'sweep';

export interface CongkakSowFrame {
  board: CongkakBoardState;
  target: CongkakSowTarget;
  seedsInHand: number;
  event: CongkakSowEvent;
  capturedCount?: number;
  oppositeIndex?: number;
  step: number;
}

export interface CongkakMoveResult {
  frames: CongkakSowFrame[];
  nextBoard: CongkakBoardState;
  extraTurn: boolean;
  capturedSeeds: number;
  relayCount: number;
}

export interface BatuSerembanStage {
  id: 'buah-satu' | 'buah-dua' | 'buah-tiga' | 'buah-empat' | 'timbang-mata';
  stageNumber: number;
  title: BilingualText;
  instruction: BilingualText;
  groups: number[];
  equation: string;
  isBonusCatch: boolean;
}

export interface BonusSumQuestion {
  a: number;
  b: number;
  op: '+' | '-';
  answer: number;
  options: number[];
  prompt: BilingualText;
}

export interface CongkakOpponent {
  id: string;
  name: string;
  title: BilingualText;
  tauntStart: BilingualText;
  tauntCapture: BilingualText;
  tauntExtraTurn: BilingualText;
  tauntRelay: BilingualText;
}

export const CONGKAK_OPPONENTS: Record<ArcadeDifficulty, CongkakOpponent> = {
  easy: {
    id: 'adik-amin',
    name: 'Adik Amin',
    title: {
      bm: 'Rakan Kampung',
      en: 'Village Friend',
    },
    tauntStart: {
      bm: 'Jom main santai! Kira langkah satu demi satu.',
      en: "Let's play calmly! Count each step one by one.",
    },
    tauntCapture: {
      bm: 'Wah, tepat menembak! Bijaknya kamu mengira.',
      en: 'Whoa, sharp capture! Nice counting.',
    },
    tauntExtraTurn: {
      bm: 'Seronoknya! Giliran percuma lagi.',
      en: 'Awesome! Another free turn.',
    },
    tauntRelay: {
      bm: 'Terus jalan lagi! Banyak guli di tangan.',
      en: 'Keep sowing! Plenty of seeds in hand.',
    },
  },
  medium: {
    id: 'tok-penghulu',
    name: 'Tok Penghulu',
    title: {
      bm: 'Jaguh Liga Nusantara',
      en: 'Nusantara League Master',
    },
    tauntStart: {
      bm: 'Rancang baki guli sebelum menabur, anak muda.',
      en: 'Plan your seed remainder before you sow, young player.',
    },
    tauntCapture: {
      bm: 'Tembakan kemas! Lubang bertentangan habis disapu.',
      en: 'Clean shot! The opposite house is swept clear.',
    },
    tauntExtraTurn: {
      bm: 'Langkah tepat masuk rumah — dapat pusingan percuma!',
      en: 'Exact landing in the store — free turn earned!',
    },
    tauntRelay: {
      bm: 'Jalan terus! Gunakan kiraan pusingan untuk membaca tempat jatuh.',
      en: 'Relay chain! Use loop math to read where the last seed lands.',
    },
  },
  hard: {
    id: 'pendekar-congkak',
    name: 'Pendekar Congkak',
    title: {
      bm: 'Mahaguru Warisan',
      en: 'Grandmaster of Heritage',
    },
    tauntStart: {
      bm: 'Setiap lubang menyimpan rahsia bahagi berbaki. Bersedialah!',
      en: 'Every pit hides a remainder secret. Prepare yourself!',
    },
    tauntCapture: {
      bm: 'Hebat! Strategi tembak kamu tajam seperti pendekar.',
      en: 'Impressive! Your capture strategy strikes like a warrior.',
    },
    tauntExtraTurn: {
      bm: 'Kiraan sempurna! Pusingan tambahan milikmu.',
      en: 'Perfect arithmetic! The extra turn is yours.',
    },
    tauntRelay: {
      bm: 'Rantaian jalan terus yang panjang! Siapa yang dapat membaca pendaratan akhir?',
      en: 'A long relay chain! Who can predict the final landing?',
    },
  },
};

export interface SowPreview {
  target: CongkakSowTarget;
  extraTurn: boolean;
  capturesSeeds: number;
  triggersRelay: boolean;
  seedsPicked: number;
  mathInsight: BilingualText;
}

export function previewSowLanding(
  board: CongkakBoardState,
  player: 1 | 2,
  holeIndex: number
): SowPreview | null {
  if (board.gameOver || holeIndex < 0 || holeIndex >= board.holesPerSide) {
    return null;
  }
  const ownHoles = player === 1 ? board.p1Holes : board.p2Holes;
  const seedsPicked = ownHoles[holeIndex] ?? 0;
  if (seedsPicked <= 0) return null;

  const sim = sowFromHole(board, player, holeIndex);
  const loopSize = board.holesPerSide * 2 + 1;
  const laps = Math.floor(seedsPicked / loopSize);
  const rem = seedsPicked % loopSize;
  const stepsToStore =
    player === 1 ? board.holesPerSide - holeIndex : holeIndex + 1;

  // Determine the primary landing target from the simulation frames
  const keyFrame =
    [...sim.frames]
      .reverse()
      .find(
        (f) =>
          f.event === 'extraTurn' ||
          f.event === 'capture' ||
          f.event === 'drop'
      ) ?? sim.frames[sim.frames.length - 1];

  const target: CongkakSowTarget =
    keyFrame?.target ??
    (player === 1
      ? { kind: 'p1Hole', index: holeIndex }
      : { kind: 'p2Hole', index: holeIndex });

  let mathInsight: BilingualText;
  if (sim.extraTurn) {
    mathInsight = {
      bm: `${seedsPicked} guli, jarak ke rumah = ${stepsToStore} (${seedsPicked} ≡ ${rem} mod ${loopSize}) → Giliran Percuma!`,
      en: `${seedsPicked} seeds, store is ${stepsToStore} away (${seedsPicked} ≡ ${rem} mod ${loopSize}) → Free Turn!`,
    };
  } else if (sim.capturedSeeds > 0) {
    mathInsight = {
      bm: `${seedsPicked} guli → Tembak! Ambil ${sim.capturedSeeds} guli (${laps > 0 ? `${laps} pusingan + baki ${rem}` : `${seedsPicked} langkah`}).`,
      en: `${seedsPicked} seeds → Capture! Win ${sim.capturedSeeds} seeds (${laps > 0 ? `${laps} lap + rem ${rem}` : `${seedsPicked} steps`}).`,
    };
  } else if (sim.relayCount > 0) {
    mathInsight = {
      bm: `${seedsPicked} guli ÷ ${loopSize} = ${laps} baki ${rem} → Jalan Terus (${sim.relayCount}× rantaian)!`,
      en: `${seedsPicked} ÷ ${loopSize} = ${laps} rem ${rem} → Relay (${sim.relayCount}× chain)!`,
    };
  } else {
    mathInsight = {
      bm: `${seedsPicked} guli (${seedsPicked} ÷ ${loopSize} = ${laps} baki ${rem}) → tamat giliran.`,
      en: `${seedsPicked} seeds (${seedsPicked} ÷ ${loopSize} = ${laps} rem ${rem}) → turn ends.`,
    };
  }

  return {
    target,
    extraTurn: sim.extraTurn,
    capturesSeeds: sim.capturedSeeds,
    triggersRelay: sim.relayCount > 0,
    seedsPicked,
    mathInsight,
  };
}

export type BatuSerembanTimingResult = 'perfect' | 'great' | 'safe' | 'miss';

export function evaluateCatchTiming(airProgress: number): {
  result: BatuSerembanTimingResult;
  bonusPoints: number;
  label: BilingualText;
} {
  if (!Number.isFinite(airProgress)) {
    return {
      result: 'miss',
      bonusPoints: 0,
      label: { bm: 'Terlepas!', en: 'Missed!' },
    };
  }
  if (airProgress >= 0.68 && airProgress <= 0.86) {
    return {
      result: 'perfect',
      bonusPoints: 25,
      label: { bm: 'Tepat Sempurna! +25', en: 'Perfect Catch! +25' },
    };
  }
  if (airProgress >= 0.55 && airProgress <= 0.92) {
    return {
      result: 'great',
      bonusPoints: 15,
      label: { bm: 'Mantap! +15', en: 'Great Catch! +15' },
    };
  }
  if (airProgress >= 0.40 && airProgress <= 0.96) {
    return {
      result: 'safe',
      bonusPoints: 8,
      label: { bm: 'Selamat! +8', en: 'Safe Catch! +8' },
    };
  }
  return {
    result: 'miss',
    bonusPoints: 0,
    label: { bm: 'Terlepas!', en: 'Missed!' },
  };
}

const MAX_SOW_STEPS = 120;

function cloneBoard(board: CongkakBoardState): CongkakBoardState {
  return {
    p1Holes: [...board.p1Holes],
    p2Holes: [...board.p2Holes],
    p1Store: board.p1Store,
    p2Store: board.p2Store,
    currentPlayer: board.currentPlayer,
    holesPerSide: board.holesPerSide,
    seedsPerHole: board.seedsPerHole,
    gameOver: board.gameOver,
    winner: board.winner,
  };
}

function createRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createCongkakBoard(difficulty: ArcadeDifficulty): CongkakBoardState {
  const holesPerSide = difficulty === 'easy' ? 5 : 7;
  const seedsPerHole = difficulty === 'easy' ? 5 : 7;
  return {
    p1Holes: Array.from({ length: holesPerSide }, () => seedsPerHole),
    p2Holes: Array.from({ length: holesPerSide }, () => seedsPerHole),
    p1Store: 0,
    p2Store: 0,
    currentPlayer: 1,
    holesPerSide,
    seedsPerHole,
    gameOver: false,
    winner: null,
  };
}

export function getTotalSeeds(board: CongkakBoardState): number {
  let sum = board.p1Store + board.p2Store;
  for (let i = 0; i < board.holesPerSide; i += 1) {
    sum += board.p1Holes[i] ?? 0;
    sum += board.p2Holes[i] ?? 0;
  }
  return sum;
}

export function getValidMoves(board: CongkakBoardState, player: 1 | 2): number[] {
  if (board.gameOver) return [];
  const holes = player === 1 ? board.p1Holes : board.p2Holes;
  const moves: number[] = [];
  for (let i = 0; i < holes.length; i += 1) {
    if ((holes[i] ?? 0) > 0) moves.push(i);
  }
  return moves;
}

function getOppositeIndex(holesPerSide: number, idx: number): number {
  return holesPerSide - 1 - idx;
}

/**
 * Returns the next sowing slot in authentic counter-clockwise Malaysian Congkak order,
 * skipping the opponent's store (rumah).
 */
function nextSowTarget(
  current: CongkakSowTarget,
  player: 1 | 2,
  holesPerSide: number
): CongkakSowTarget {
  if (current.kind === 'p1Hole') {
    if (current.index < holesPerSide - 1) {
      return { kind: 'p1Hole', index: current.index + 1 };
    }
    if (player === 1) {
      return { kind: 'p1Store' };
    }
    // Player 2 skips p1Store and wraps to own right-most kampung
    return { kind: 'p2Hole', index: holesPerSide - 1 };
  }

  if (current.kind === 'p1Store') {
    return { kind: 'p2Hole', index: holesPerSide - 1 };
  }

  if (current.kind === 'p2Hole') {
    if (current.index > 0) {
      return { kind: 'p2Hole', index: current.index - 1 };
    }
    if (player === 2) {
      return { kind: 'p2Store' };
    }
    // Player 1 skips p2Store and wraps to own left-most kampung
    return { kind: 'p1Hole', index: 0 };
  }

  // current.kind === 'p2Store'
  return { kind: 'p1Hole', index: 0 };
}

function getWinner(p1Store: number, p2Store: number): 1 | 2 | 'draw' {
  if (p1Store > p2Store) return 1;
  if (p2Store > p1Store) return 2;
  return 'draw';
}

export function sowFromHole(
  board: CongkakBoardState,
  player: 1 | 2,
  holeIndex: number
): CongkakMoveResult {
  const work = cloneBoard(board);
  const frames: CongkakSowFrame[] = [];
  const holesPerSide = work.holesPerSide;
  const ownHoles = () => (player === 1 ? work.p1Holes : work.p2Holes);
  const oppHoles = () => (player === 1 ? work.p2Holes : work.p1Holes);

  if (
    work.gameOver ||
    holeIndex < 0 ||
    holeIndex >= holesPerSide ||
    (ownHoles()[holeIndex] ?? 0) <= 0
  ) {
    return {
      frames,
      nextBoard: work,
      extraTurn: false,
      capturedSeeds: 0,
      relayCount: 0,
    };
  }

  const startTarget: CongkakSowTarget =
    player === 1
      ? { kind: 'p1Hole', index: holeIndex }
      : { kind: 'p2Hole', index: holeIndex };

  let hand = ownHoles()[holeIndex] ?? 0;
  ownHoles()[holeIndex] = 0;

  let step = 0;
  let cursor: CongkakSowTarget = startTarget;
  let extraTurn = false;
  let capturedSeeds = 0;
  let relayCount = 0;

  frames.push({
    board: cloneBoard(work),
    target: startTarget,
    seedsInHand: hand,
    event: 'pickup',
    step,
  });

  while (hand > 0) {
    if (step >= MAX_SOW_STEPS) {
      // Safety guard: place remaining seeds in active player's store to strictly conserve total seeds
      if (player === 1) {
        work.p1Store += hand;
      } else {
        work.p2Store += hand;
      }
      hand = 0;
      frames.push({
        board: cloneBoard(work),
        target: player === 1 ? { kind: 'p1Store' } : { kind: 'p2Store' },
        seedsInHand: 0,
        event: 'sweep',
        step: step + 1,
      });
      break;
    }

    cursor = nextSowTarget(cursor, player, holesPerSide);
    hand -= 1;
    step += 1;

    if (cursor.kind === 'p1Hole') {
      work.p1Holes[cursor.index] = (work.p1Holes[cursor.index] ?? 0) + 1;
    } else if (cursor.kind === 'p2Hole') {
      work.p2Holes[cursor.index] = (work.p2Holes[cursor.index] ?? 0) + 1;
    } else if (cursor.kind === 'p1Store') {
      work.p1Store += 1;
    } else {
      work.p2Store += 1;
    }

    const isLastSeed = hand === 0;
    const isOwnStore =
      (player === 1 && cursor.kind === 'p1Store') ||
      (player === 2 && cursor.kind === 'p2Store');

    if (isLastSeed && isOwnStore) {
      extraTurn = true;
      frames.push({
        board: cloneBoard(work),
        target: cursor,
        seedsInHand: 0,
        event: 'extraTurn',
        step,
      });
      break;
    }

    if (isLastSeed && (cursor.kind === 'p1Hole' || cursor.kind === 'p2Hole')) {
      const landedSeeds =
        cursor.kind === 'p1Hole'
          ? (work.p1Holes[cursor.index] ?? 0)
          : (work.p2Holes[cursor.index] ?? 0);

      // Relay (jalan terus): landed in a non-empty kampung (count > 1 after drop)
      if (landedSeeds > 1) {
        frames.push({
          board: cloneBoard(work),
          target: cursor,
          seedsInHand: 0,
          event: 'drop',
          step,
        });
        hand = landedSeeds;
        if (cursor.kind === 'p1Hole') {
          work.p1Holes[cursor.index] = 0;
        } else {
          work.p2Holes[cursor.index] = 0;
        }
        relayCount += 1;
        frames.push({
          board: cloneBoard(work),
          target: cursor,
          seedsInHand: hand,
          event: 'relay',
          step,
        });
        continue;
      }

      // Check Tembak capture: empty own kampung + opposite kampung has > 0 seeds
      const isOwnHole =
        (player === 1 && cursor.kind === 'p1Hole') ||
        (player === 2 && cursor.kind === 'p2Hole');

      if (isOwnHole && landedSeeds === 1) {
        const oppositeIdx = getOppositeIndex(holesPerSide, cursor.index);
        const oppCount = oppHoles()[oppositeIdx] ?? 0;
        if (oppCount > 0) {
          frames.push({
            board: cloneBoard(work),
            target: cursor,
            seedsInHand: 0,
            event: 'drop',
            step,
          });
          const totalCaptured = 1 + oppCount;
          ownHoles()[cursor.index] = 0;
          oppHoles()[oppositeIdx] = 0;
          if (player === 1) {
            work.p1Store += totalCaptured;
          } else {
            work.p2Store += totalCaptured;
          }
          capturedSeeds += totalCaptured;
          frames.push({
            board: cloneBoard(work),
            target: cursor,
            seedsInHand: 0,
            event: 'capture',
            capturedCount: totalCaptured,
            oppositeIndex: oppositeIdx,
            step,
          });
          break;
        }
      }
    }

    frames.push({
      board: cloneBoard(work),
      target: cursor,
      seedsInHand: hand,
      event: 'drop',
      step,
    });
  }

  const nextPlayer: 1 | 2 = extraTurn ? player : player === 1 ? 2 : 1;
  work.currentPlayer = nextPlayer;

  const nextMoves = getValidMoves(work, nextPlayer);
  if (nextMoves.length === 0) {
    let p1Sweep = 0;
    let p2Sweep = 0;
    for (let i = 0; i < holesPerSide; i += 1) {
      p1Sweep += work.p1Holes[i] ?? 0;
      p2Sweep += work.p2Holes[i] ?? 0;
      work.p1Holes[i] = 0;
      work.p2Holes[i] = 0;
    }
    work.p1Store += p1Sweep;
    work.p2Store += p2Sweep;
    work.gameOver = true;
    work.winner = getWinner(work.p1Store, work.p2Store);
    frames.push({
      board: cloneBoard(work),
      target: player === 1 ? { kind: 'p1Store' } : { kind: 'p2Store' },
      seedsInHand: 0,
      event: 'sweep',
      step: step + 1,
    });
  }

  return {
    frames,
    nextBoard: work,
    extraTurn,
    capturedSeeds,
    relayCount,
  };
}

export function chooseAiMove(
  board: CongkakBoardState,
  difficulty: ArcadeDifficulty,
  rngSeed?: number
): number {
  const player = board.currentPlayer;
  const moves = getValidMoves(board, player);
  if (moves.length === 0) return -1;
  if (moves.length === 1) return moves[0] ?? -1;

  const rng = createRng(rngSeed ?? (board.p1Store * 31 + board.p2Store * 17 + 7));

  if (difficulty === 'easy') {
    const idx = Math.floor(rng() * moves.length);
    return moves[idx] ?? moves[0] ?? -1;
  }

  const holes = player === 1 ? board.p1Holes : board.p2Holes;
  const startStore = player === 1 ? board.p1Store : board.p2Store;

  let bestMove = moves[0] ?? -1;
  let bestScore = -Infinity;

  for (const move of moves) {
    const result = sowFromHole(board, player, move);
    const endStore = player === 1 ? result.nextBoard.p1Store : result.nextBoard.p2Store;
    const gained = endStore - startStore;
    const seedsAtHole = holes[move] ?? 0;

    // Priority: 1. Extra turn, 2. Largest capture, 3. Highest-seed hole (with store gain nuance on hard)
    let score = 0;
    if (result.extraTurn) score += 10000;
    score += result.capturedSeeds * 100;
    if (difficulty === 'hard') {
      score += gained * 8;
      score += seedsAtHole;
    } else {
      score += seedsAtHole * 2;
    }
    // Tiny deterministic jitter to break exact ties naturally
    score += rng() * 0.5;

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

export const BATU_SEREMBAN_STAGES: BatuSerembanStage[] = [
  {
    id: 'buah-satu',
    stageNumber: 1,
    title: { bm: 'Buah Satu', en: 'Buah Satu (Ones)' },
    instruction: {
      bm: 'Lambung buah ibu, kutip 1 batu setiap kali sehingga cukup 4 batu.',
      en: 'Toss the mother stone, then pick 1 stone each round until all 4 are collected.',
    },
    groups: [1, 1, 1, 1],
    equation: '1 + 1 + 1 + 1 = 4',
    isBonusCatch: false,
  },
  {
    id: 'buah-dua',
    stageNumber: 2,
    title: { bm: 'Buah Dua', en: 'Buah Dua (Twos)' },
    instruction: {
      bm: 'Lambung buah ibu dan kutip 2 batu sekaligus dalam dua pusingan.',
      en: 'Toss the mother stone and pick 2 stones together in two rounds.',
    },
    groups: [2, 2],
    equation: '2 + 2 = 4',
    isBonusCatch: false,
  },
  {
    id: 'buah-tiga',
    stageNumber: 3,
    title: { bm: 'Buah Tiga', en: 'Buah Tiga (1 & 3)' },
    instruction: {
      bm: 'Kutip 1 batu dahulu, kemudian lambung semula dan kutip 3 batu serentak.',
      en: 'Pick 1 stone first, then toss again and pick 3 stones together.',
    },
    groups: [1, 3],
    equation: '1 + 3 = 4',
    isBonusCatch: false,
  },
  {
    id: 'buah-empat',
    stageNumber: 4,
    title: { bm: 'Buah Empat', en: 'Buah Empat (All 4)' },
    instruction: {
      bm: 'Kutip kesemua 4 batu serentak sebelum buah ibu jatuh!',
      en: 'Pick all 4 stones together before the mother stone lands!',
    },
    groups: [4],
    equation: '4 = 4',
    isBonusCatch: false,
  },
  {
    id: 'timbang-mata',
    stageNumber: 5,
    title: { bm: 'Timbang Mata', en: 'Timbang Mata (Bonus)' },
    instruction: {
      bm: 'Pusingan bonus! Kutip 2 pasangan (2 + 2) dan tangkap tepat masa untuk mata gandaan.',
      en: 'Bonus round! Gather pairs (2 + 2) and catch cleanly for bonus points.',
    },
    groups: [2, 2],
    equation: '2 + 2 = 4',
    isBonusCatch: true,
  },
];

export function generateBonusSumQuestion(seed: number): BonusSumQuestion {
  const rng = createRng(seed);
  const isAdd = rng() >= 0.35;
  let a = 0;
  let b = 0;
  let answer = 0;
  let op: '+' | '-' = '+';

  if (isAdd) {
    a = 4 + Math.floor(rng() * 14); // 4..17
    b = 3 + Math.floor(rng() * 13); // 3..15
    answer = a + b;
    op = '+';
  } else {
    answer = 4 + Math.floor(rng() * 12); // 4..15
    b = 3 + Math.floor(rng() * 10); // 3..12
    a = answer + b;
    op = '-';
  }

  const optionSet = new Set<number>([answer]);
  const deltas = [-4, -3, -2, -1, 1, 2, 3, 4, 5];
  while (optionSet.size < 4) {
    const delta = deltas[Math.floor(rng() * deltas.length)] ?? 1;
    const candidate = answer + delta;
    if (candidate > 0) optionSet.add(candidate);
  }

  const options = Array.from(optionSet);
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = options[i]!;
    options[i] = options[j]!;
    options[j] = tmp;
  }

  return {
    a,
    b,
    op,
    answer,
    options,
    prompt: {
      bm: `Bonus Kira Cepat: ${a} ${op} ${b} = ?`,
      en: `Quick Sum Bonus: ${a} ${op} ${b} = ?`,
    },
  };
}
