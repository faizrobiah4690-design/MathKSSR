import type { ArcadeDifficulty, BilingualText } from '../types/math';
import { balanceMcqQuestions } from '../utils/answerShuffle';

export interface SudokuPuzzle {
  size: 4 | 6;
  boxRows: number;
  boxCols: number;
  grid: number[][];
  givens: boolean[][];
  solution: number[][];
}

export interface SudokuHint {
  r: number;
  c: number;
  value: number;
  reason: BilingualText;
}

export interface SudokuLogicCoach {
  r: number;
  c: number;
  value: number;
  scope: 'row' | 'col' | 'box' | 'naked-single';
  eliminated: number[];
  explanation: BilingualText;
  title: BilingualText;
}

export interface KilatQuestion {
  id: string;
  expression: string;
  prompt: BilingualText;
  options: string[];
  correctIndex: number;
  category: 'add' | 'sub' | 'mul' | 'div' | 'bodmas' | 'percent' | 'square';
  explanation: BilingualText;
}

export interface ArenaOxQuestion {
  id: string;
  statement: BilingualText;
  mathExpr?: string;
  isTrue: boolean;
  topic: BilingualText;
  explanation: BilingualText;
}

// Deterministic PRNG (Mulberry32)
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

function getBoxDims(size: 4 | 6): { boxRows: number; boxCols: number } {
  return size === 4 ? { boxRows: 2, boxCols: 2 } : { boxRows: 2, boxCols: 3 };
}

// Verified base Sudoku solutions
const BASE_4X4: number[][] = [
  [1, 2, 3, 4],
  [3, 4, 1, 2],
  [2, 1, 4, 3],
  [4, 3, 2, 1],
];

const BASE_6X6: number[][] = [
  [1, 2, 3, 4, 5, 6],
  [4, 5, 6, 1, 2, 3],
  [2, 3, 1, 5, 6, 4],
  [5, 6, 4, 2, 3, 1],
  [3, 1, 2, 6, 4, 5],
  [6, 4, 5, 3, 1, 2],
];

// Guaranteed uniquely-solvable fallback masks (true = given)
const FALLBACK_4X4_EASY: boolean[][] = [
  [true, true, false, false],
  [false, false, true, false],
  [false, true, false, false],
  [true, false, true, true],
];

const FALLBACK_4X4_MEDIUM: boolean[][] = [
  [true, false, false, true],
  [false, false, true, false],
  [false, true, false, false],
  [false, false, true, false],
];

const FALLBACK_6X6_HARD: boolean[][] = [
  [true, true, false, false, true, false],
  [false, false, true, true, false, true],
  [true, false, false, true, true, false],
  [false, true, true, false, false, true],
  [true, false, true, false, true, false],
  [false, true, false, false, false, true],
];

function transformSolution(size: 4 | 6, rng: () => number): number[][] {
  const base = size === 4 ? BASE_4X4 : BASE_6X6;
  const { boxRows, boxCols } = getBoxDims(size);

  // 1. Permute digits 1..size
  const digits = shuffle(
    Array.from({ length: size }, (_, i) => i + 1),
    rng
  );
  let grid = base.map((row) => row.map((v) => digits[v - 1]));

  // 2. Permute rows within bands and permute band order
  const bandCount = size / boxRows;
  const bandOrder = shuffle(
    Array.from({ length: bandCount }, (_, i) => i),
    rng
  );
  const newRows: number[][] = [];
  for (const bandIdx of bandOrder) {
    const insideOrder = shuffle(
      Array.from({ length: boxRows }, (_, i) => bandIdx * boxRows + i),
      rng
    );
    for (const r of insideOrder) {
      newRows.push([...grid[r]]);
    }
  }
  grid = newRows;

  // 3. Permute cols within stacks and permute stack order
  const stackCount = size / boxCols;
  const stackOrder = shuffle(
    Array.from({ length: stackCount }, (_, i) => i),
    rng
  );
  const colOrder: number[] = [];
  for (const stackIdx of stackOrder) {
    const insideOrder = shuffle(
      Array.from({ length: boxCols }, (_, i) => stackIdx * boxCols + i),
      rng
    );
    colOrder.push(...insideOrder);
  }
  return grid.map((row) => colOrder.map((c) => row[c]));
}

function getCandidates(grid: number[][], r: number, c: number, size: 4 | 6): number[] {
  if (grid[r][c] !== 0) return [];
  const { boxRows, boxCols } = getBoxDims(size);
  const used = new Set<number>();

  for (let i = 0; i < size; i += 1) {
    if (grid[r][i] !== 0) used.add(grid[r][i]);
    if (grid[i][c] !== 0) used.add(grid[i][c]);
  }

  const startR = Math.floor(r / boxRows) * boxRows;
  const startC = Math.floor(c / boxCols) * boxCols;
  for (let dr = 0; dr < boxRows; dr += 1) {
    for (let dc = 0; dc < boxCols; dc += 1) {
      const val = grid[startR + dr][startC + dc];
      if (val !== 0) used.add(val);
    }
  }

  const result: number[] = [];
  for (let d = 1; d <= size; d += 1) {
    if (!used.has(d)) result.push(d);
  }
  return result;
}

function countSolutions(grid: number[][], size: 4 | 6, limit = 2): number {
  let bestR = -1;
  let bestC = -1;
  let bestCands: number[] | null = null;

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (grid[r][c] === 0) {
        const cands = getCandidates(grid, r, c, size);
        if (cands.length === 0) return 0;
        if (!bestCands || cands.length < bestCands.length) {
          bestR = r;
          bestC = c;
          bestCands = cands;
          if (cands.length === 1) break;
        }
      }
    }
    if (bestCands && bestCands.length === 1) break;
  }

  if (!bestCands) return 1;

  let total = 0;
  for (const val of bestCands) {
    grid[bestR][bestC] = val;
    total += countSolutions(grid, size, limit - total);
    grid[bestR][bestC] = 0;
    if (total >= limit) return total;
  }
  return total;
}

function buildGridFromMask(solution: number[][], mask: boolean[][]): number[][] {
  return solution.map((row, r) => row.map((v, c) => (mask[r][c] ? v : 0)));
}

function countTrueCells(mask: boolean[][]): number {
  let count = 0;
  for (const row of mask) {
    for (const flag of row) {
      if (flag) count += 1;
    }
  }
  return count;
}

function buildSymmetricMask(size: 4 | 6, givenCount: number, rng: () => number): boolean[][] {
  const mask: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const pairs: [number, number][][] = [];
  const totalCells = size * size;

  for (let idx = 0; idx < totalCells; idx += 1) {
    const r = Math.floor(idx / size);
    const c = idx % size;
    const mr = size - 1 - r;
    const mc = size - 1 - c;
    const mIdx = mr * size + mc;
    if (idx <= mIdx) {
      pairs.push(idx === mIdx ? [[r, c]] : [[r, c], [mr, mc]]);
    }
  }

  const shuffledPairs = shuffle(pairs, rng);
  let remaining = givenCount;

  // Fill symmetric pairs first
  for (const pair of shuffledPairs) {
    if (pair.length === 2 && remaining >= 2) {
      for (const [r, c] of pair) {
        mask[r][c] = true;
      }
      remaining -= 2;
    }
  }

  // If odd givenCount, place one extra cell deterministically
  if (remaining > 0) {
    const emptyCells: [number, number][] = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!mask[r][c]) emptyCells.push([r, c]);
      }
    }
    const extra = shuffle(emptyCells, rng);
    for (let i = 0; i < Math.min(remaining, extra.length); i += 1) {
      mask[extra[i][0]][extra[i][1]] = true;
    }
  }

  return mask;
}

export function generateSudokuPuzzle(difficulty: ArcadeDifficulty, seed: number): SudokuPuzzle {
  const rng = createRng((seed ^ (difficulty === 'easy' ? 101 : difficulty === 'medium' ? 202 : 303)) >>> 0);
  const size: 4 | 6 = difficulty === 'hard' ? 6 : 4;
  const { boxRows, boxCols } = getBoxDims(size);
  const targetGivens = difficulty === 'easy' ? 7 : difficulty === 'medium' ? 5 : 16;

  const solution = transformSolution(size, rng);

  // Try symmetric masks that guarantee a unique solution
  const maxAttempts = size === 4 ? 120 : 80;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const mask = buildSymmetricMask(size, targetGivens, rng);
    const candidateGrid = buildGridFromMask(solution, mask);
    if (countSolutions(cloneGrid(candidateGrid), size, 2) === 1) {
      return {
        size,
        boxRows,
        boxCols,
        grid: candidateGrid,
        givens: mask,
        solution,
      };
    }
  }

  // Fallback: carve down from solution while checking uniqueness
  const fallbackMask =
    difficulty === 'easy'
      ? FALLBACK_4X4_EASY.map((r) => [...r])
      : difficulty === 'medium'
        ? FALLBACK_4X4_MEDIUM.map((r) => [...r])
        : FALLBACK_6X6_HARD.map((r) => [...r]);

  const fallbackGrid = buildGridFromMask(solution, fallbackMask);
  if (countSolutions(cloneGrid(fallbackGrid), size, 2) === 1 && countTrueCells(fallbackMask) === targetGivens) {
    return {
      size,
      boxRows,
      boxCols,
      grid: fallbackGrid,
      givens: fallbackMask,
      solution,
    };
  }

  // Guaranteed safe fallback: start full, remove cells while keeping unique solution down to targetGivens
  const carvedMask: boolean[][] = Array.from({ length: size }, () => Array(size).fill(true));
  const coords = shuffle(
    Array.from({ length: size * size }, (_, i) => [Math.floor(i / size), i % size] as [number, number]),
    rng
  );
  let givensNow = size * size;
  for (const [r, c] of coords) {
    if (givensNow <= targetGivens) break;
    carvedMask[r][c] = false;
    const testGrid = buildGridFromMask(solution, carvedMask);
    if (countSolutions(cloneGrid(testGrid), size, 2) !== 1) {
      carvedMask[r][c] = true;
    } else {
      givensNow -= 1;
    }
  }

  return {
    size,
    boxRows,
    boxCols,
    grid: buildGridFromMask(solution, carvedMask),
    givens: carvedMask,
    solution,
  };
}

export function findSudokuConflicts(grid: number[][], size: 4 | 6): Set<string> {
  const conflicts = new Set<string>();
  const { boxRows, boxCols } = getBoxDims(size);

  // Check rows
  for (let r = 0; r < size; r += 1) {
    const seen = new Map<number, number[]>();
    for (let c = 0; c < size; c += 1) {
      const val = grid[r]?.[c] ?? 0;
      if (val <= 0) continue;
      const list = seen.get(val) ?? [];
      list.push(c);
      seen.set(val, list);
    }
    for (const cols of seen.values()) {
      if (cols.length > 1) {
        for (const c of cols) conflicts.add(`${r}-${c}`);
      }
    }
  }

  // Check columns
  for (let c = 0; c < size; c += 1) {
    const seen = new Map<number, number[]>();
    for (let r = 0; r < size; r += 1) {
      const val = grid[r]?.[c] ?? 0;
      if (val <= 0) continue;
      const list = seen.get(val) ?? [];
      list.push(r);
      seen.set(val, list);
    }
    for (const rows of seen.values()) {
      if (rows.length > 1) {
        for (const r of rows) conflicts.add(`${r}-${c}`);
      }
    }
  }

  // Check sub-boxes
  for (let br = 0; br < size; br += boxRows) {
    for (let bc = 0; bc < size; bc += boxCols) {
      const seen = new Map<number, [number, number][]>();
      for (let dr = 0; dr < boxRows; dr += 1) {
        for (let dc = 0; dc < boxCols; dc += 1) {
          const r = br + dr;
          const c = bc + dc;
          const val = grid[r]?.[c] ?? 0;
          if (val <= 0) continue;
          const list = seen.get(val) ?? [];
          list.push([r, c]);
          seen.set(val, list);
        }
      }
      for (const cells of seen.values()) {
        if (cells.length > 1) {
          for (const [r, c] of cells) conflicts.add(`${r}-${c}`);
        }
      }
    }
  }

  return conflicts;
}

export function isSudokuSolved(grid: number[][], size: 4 | 6): boolean {
  if (grid.length !== size) return false;
  for (let r = 0; r < size; r += 1) {
    if (grid[r].length !== size) return false;
    for (let c = 0; c < size; c += 1) {
      const v = grid[r][c];
      if (!Number.isInteger(v) || v < 1 || v > size) return false;
    }
  }
  return findSudokuConflicts(grid, size).size === 0;
}

export function getSudokuHint(
  grid: number[][],
  solution: number[][],
  size: 4 | 6
): SudokuHint | null {
  const { boxRows, boxCols } = getBoxDims(size);

  // If the board already has a wrong entry, point it out first so the student isn't misled
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const cur = grid[r][c];
      const expected = solution[r][c];
      if (cur !== 0 && cur !== expected) {
        const boxNum = Math.floor(r / boxRows) * (size / boxCols) + Math.floor(c / boxCols) + 1;
        return {
          r,
          c,
          value: expected,
          reason: {
            bm: `Baris ${r + 1}, Lajur ${c + 1} (Kotak ${boxNum}): nombor ${cur} tidak tepat di sini. Gantikan dengan ${expected} supaya tiada pertindihan baris, lajur atau kotak.`,
            en: `Row ${r + 1}, Column ${c + 1} (Box ${boxNum}): ${cur} does not belong here. Replace it with ${expected} to keep every row, column, and box unique.`,
          },
        };
      }
    }
  }

  // Find empty cell with fewest remaining candidates (naked single first!)
  let best: { r: number; c: number; cands: number[] } | null = null;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (grid[r][c] === 0) {
        const cands = getCandidates(grid, r, c, size);
        if (!best || cands.length < best.cands.length) {
          best = { r, c, cands };
          if (cands.length === 1) break;
        }
      }
    }
    if (best && best.cands.length === 1) break;
  }

  if (!best) return null;

  const { r, c, cands } = best;
  const value = solution[r][c];
  const boxNum = Math.floor(r / boxRows) * (size / boxCols) + Math.floor(c / boxCols) + 1;

  if (cands.length === 1) {
    return {
      r,
      c,
      value,
      reason: {
        bm: `Calon tunggal! Di Baris ${r + 1}, Lajur ${c + 1} (Kotak ${boxNum}), semua nombor lain sudah digunakan. Hanya nombor ${value} yang muat di sini.`,
        en: `Naked single! At Row ${r + 1}, Column ${c + 1} (Box ${boxNum}), every other digit is already used. Only ${value} fits here.`,
      },
    };
  }

  return {
    r,
    c,
    value,
    reason: {
      bm: `Di Baris ${r + 1}, Lajur ${c + 1} (Kotak ${boxNum}), calon yang mungkin ialah ${cands.join(', ')}. Berdasarkan logik keseluruhan grid, jawapan tepat ialah ${value}.`,
      en: `At Row ${r + 1}, Column ${c + 1} (Box ${boxNum}), possible candidates are ${cands.join(', ')}. By overall grid deduction, the exact digit is ${value}.`,
    },
  };
}

export function getSudokuLogicCoach(
  grid: number[][],
  puzzle: SudokuPuzzle
): SudokuLogicCoach | null {
  const { size, boxRows, boxCols, solution } = puzzle;

  // 1. Flag incorrect entry if present
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const cur = grid[r]?.[c] ?? 0;
      const expected = solution[r]?.[c] ?? 0;
      if (cur !== 0 && cur !== expected) {
        const boxNum = Math.floor(r / boxRows) * (size / boxCols) + Math.floor(c / boxCols) + 1;
        return {
          r,
          c,
          value: expected,
          scope: 'box',
          eliminated: [cur],
          title: {
            bm: 'Semakan Ralat Grid',
            en: 'Grid Error Check',
          },
          explanation: {
            bm: `Baris ${r + 1}, Lajur ${c + 1} (Kotak ${boxNum}) mengandungi ${cur} yang bercanggah dengan logik grid. Gantikan dengan ${expected}.`,
            en: `Row ${r + 1}, Column ${c + 1} (Box ${boxNum}) has ${cur}, which conflicts with grid logic. Replace it with ${expected}.`,
          },
        };
      }
    }
  }

  // 2. Look for Naked Single (only 1 candidate fits in cell)
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if ((grid[r]?.[c] ?? 0) === 0) {
        const cands = getCandidates(grid, r, c, size);
        if (cands.length === 1) {
          const value = cands[0]!;
          const eliminated = Array.from({ length: size }, (_, i) => i + 1).filter(
            (d) => d !== value
          );
          const boxNum = Math.floor(r / boxRows) * (size / boxCols) + Math.floor(c / boxCols) + 1;
          return {
            r,
            c,
            value,
            scope: 'naked-single',
            eliminated,
            title: {
              bm: 'Calon Tunggal (Naked Single)',
              en: 'Naked Single Deduction',
            },
            explanation: {
              bm: `Di Baris ${r + 1}, Lajur ${c + 1} (Kotak ${boxNum}), digit ${eliminated.join(', ')} sudah terhalang. Hanya ${value} sahaja yang boleh diisi!`,
              en: `At Row ${r + 1}, Column ${c + 1} (Box ${boxNum}), digits ${eliminated.join(', ')} are blocked. Only ${value} can go here!`,
            },
          };
        }
      }
    }
  }

  // 3. Look for Hidden Single in a Row
  for (let r = 0; r < size; r += 1) {
    for (let d = 1; d <= size; d += 1) {
      const spots: number[] = [];
      let alreadyPlaced = false;
      for (let c = 0; c < size; c += 1) {
        if (grid[r][c] === d) {
          alreadyPlaced = true;
          break;
        }
        if (grid[r][c] === 0 && getCandidates(grid, r, c, size).includes(d)) {
          spots.push(c);
        }
      }
      if (!alreadyPlaced && spots.length === 1) {
        const c = spots[0]!;
        const eliminated = Array.from({ length: size }, (_, i) => i + 1).filter((v) => v !== d);
        return {
          r,
          c,
          value: d,
          scope: 'row',
          eliminated,
          title: {
            bm: 'Penghapusan Baris',
            en: 'Row Elimination',
          },
          explanation: {
            bm: `Dalam Baris ${r + 1}, hanya petak Lajur ${c + 1} sahaja yang muat untuk nombor ${d} kerana petak lain telah dihalang oleh lajur atau kotak.`,
            en: `In Row ${r + 1}, Column ${c + 1} is the only cell left where ${d} fits because every other cell is blocked.`,
          },
        };
      }
    }
  }

  // 4. Look for Hidden Single in a Column
  for (let c = 0; c < size; c += 1) {
    for (let d = 1; d <= size; d += 1) {
      const spots: number[] = [];
      let alreadyPlaced = false;
      for (let r = 0; r < size; r += 1) {
        if (grid[r][c] === d) {
          alreadyPlaced = true;
          break;
        }
        if (grid[r][c] === 0 && getCandidates(grid, r, c, size).includes(d)) {
          spots.push(r);
        }
      }
      if (!alreadyPlaced && spots.length === 1) {
        const r = spots[0]!;
        const eliminated = Array.from({ length: size }, (_, i) => i + 1).filter((v) => v !== d);
        return {
          r,
          c,
          value: d,
          scope: 'col',
          eliminated,
          title: {
            bm: 'Penghapusan Lajur',
            en: 'Column Elimination',
          },
          explanation: {
            bm: `Dalam Lajur ${c + 1}, hanya petak Baris ${r + 1} yang boleh menerima nombor ${d}. Semua petak kosong lain sudah disekat.`,
            en: `In Column ${c + 1}, Row ${r + 1} is the only empty cell that can hold ${d}. Every other cell is blocked.`,
          },
        };
      }
    }
  }

  // 5. Look for Hidden Single in a Box
  for (let br = 0; br < size; br += boxRows) {
    for (let bc = 0; bc < size; bc += boxCols) {
      const boxNum = (br / boxRows) * (size / boxCols) + bc / boxCols + 1;
      for (let d = 1; d <= size; d += 1) {
        const spots: [number, number][] = [];
        let alreadyPlaced = false;
        for (let dr = 0; dr < boxRows; dr += 1) {
          for (let dc = 0; dc < boxCols; dc += 1) {
            const rr = br + dr;
            const cc = bc + dc;
            if (grid[rr][cc] === d) {
              alreadyPlaced = true;
              break;
            }
            if (grid[rr][cc] === 0 && getCandidates(grid, rr, cc, size).includes(d)) {
              spots.push([rr, cc]);
            }
          }
          if (alreadyPlaced) break;
        }
        if (!alreadyPlaced && spots.length === 1) {
          const [r, c] = spots[0]!;
          const eliminated = Array.from({ length: size }, (_, i) => i + 1).filter((v) => v !== d);
          return {
            r,
            c,
            value: d,
            scope: 'box',
            eliminated,
            title: {
              bm: `Penghapusan Kotak ${boxNum}`,
              en: `Box ${boxNum} Elimination`,
            },
            explanation: {
              bm: `Dalam Kotak ${boxNum}, nombor ${d} hanya boleh diletakkan di Baris ${r + 1}, Lajur ${c + 1}.`,
              en: `Inside Box ${boxNum}, digit ${d} can only fit at Row ${r + 1}, Column ${c + 1}.`,
            },
          };
        }
      }
    }
  }

  // 6. Fallback to cell with fewest candidates, reporting strongest eliminating unit
  let best: { r: number; c: number; cands: number[] } | null = null;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if ((grid[r]?.[c] ?? 0) === 0) {
        const cands = getCandidates(grid, r, c, size);
        if (!best || cands.length < best.cands.length) {
          best = { r, c, cands };
        }
      }
    }
  }
  if (!best) return null;

  const { r, c, cands } = best;
  const value = solution[r][c];
  const eliminated = Array.from({ length: size }, (_, i) => i + 1).filter(
    (d) => !cands.includes(d)
  );
  const rowUsed = new Set(grid[r].filter((v) => v !== 0)).size;
  const colUsed = new Set(grid.map((row) => row[c]).filter((v) => v !== 0)).size;
  const scope: SudokuLogicCoach['scope'] = rowUsed >= colUsed ? 'row' : 'col';

  return {
    r,
    c,
    value,
    scope,
    eliminated,
    title: {
      bm: scope === 'row' ? 'Fokus Calon Baris' : 'Fokus Calon Lajur',
      en: scope === 'row' ? 'Row Candidate Focus' : 'Column Candidate Focus',
    },
    explanation: {
      bm: `Di Baris ${r + 1}, Lajur ${c + 1}, digit ${eliminated.join(', ')} sudah dihapuskan; calon tinggal ${cands.join(', ')}. Pilihan tepat ialah ${value}.`,
      en: `At Row ${r + 1}, Column ${c + 1}, digits ${eliminated.join(', ')} are eliminated; remaining candidates are ${cands.join(', ')}. The right digit is ${value}.`,
    },
  };
}

// =========================================================================
// KILAT SIFIR (MENTAL MATH SPRINT)
// =========================================================================

function buildNumericOptions(correct: number, rng: () => number, offsets: number[]): { options: string[]; correctIndex: number } {
  const safeCorrect = Math.round(correct);
  const chosen = new Set<number>([safeCorrect]);

  const shuffledOffsets = shuffle(offsets, rng);
  for (const delta of shuffledOffsets) {
    if (chosen.size >= 4) break;
    const candidate = safeCorrect + delta;
    if (candidate >= 0 && candidate !== safeCorrect) {
      chosen.add(candidate);
    }
  }

  // Fallback loop to guarantee exactly 4 unique non-negative integers
  let step = 1;
  while (chosen.size < 4) {
    const plus = safeCorrect + step;
    if (!chosen.has(plus)) chosen.add(plus);
    if (chosen.size < 4 && safeCorrect - step >= 0 && !chosen.has(safeCorrect - step)) {
      chosen.add(safeCorrect - step);
    }
    step += 1;
  }

  const ordered = shuffle(Array.from(chosen), rng);
  const options = ordered.map((n) => String(n));
  const correctIndex = ordered.indexOf(safeCorrect);
  return { options, correctIndex };
}

export function generateKilatQuestion(
  difficulty: ArcadeDifficulty,
  seed: number,
  index: number
): KilatQuestion {
  const mixedSeed = (seed * 131 + index * 977 + (difficulty === 'easy' ? 17 : difficulty === 'medium' ? 53 : 97)) >>> 0;
  const rng = createRng(mixedSeed);

  if (difficulty === 'easy') {
    const kind = index % 3;
    if (kind === 0) {
      const a = randInt(rng, 2, 12);
      const b = randInt(rng, 2, 20 - a);
      const ans = a + b;
      const { options, correctIndex } = buildNumericOptions(ans, rng, [-2, -1, 1, 2, 3, 10]);
      return {
        id: `kilat-e-${seed}-${index}`,
        expression: `${a} + ${b} = ?`,
        prompt: { bm: `Berapakah hasil tambah ${a} dan ${b}?`, en: `What is ${a} plus ${b}?` },
        options,
        correctIndex,
        category: 'add',
        explanation: { bm: `${a} + ${b} = ${ans}.`, en: `${a} + ${b} = ${ans}.` },
      };
    }
    if (kind === 1) {
      const a = randInt(rng, 6, 20);
      const b = randInt(rng, 2, a - 1);
      const ans = a - b;
      const { options, correctIndex } = buildNumericOptions(ans, rng, [-3, -2, -1, 1, 2, 3, 4]);
      return {
        id: `kilat-e-${seed}-${index}`,
        expression: `${a} - ${b} = ?`,
        prompt: { bm: `Berapakah baki ${a} tolak ${b}?`, en: `What is ${a} minus ${b}?` },
        options,
        correctIndex,
        category: 'sub',
        explanation: { bm: `${a} - ${b} = ${ans}.`, en: `${a} - ${b} = ${ans}.` },
      };
    }
    const tables = [2, 5, 10];
    const t = tables[randInt(rng, 0, tables.length - 1)];
    const m = randInt(rng, 1, 10);
    const ans = t * m;
    const { options, correctIndex } = buildNumericOptions(ans, rng, [-t, t, -2, 2, 5, 10]);
    return {
      id: `kilat-e-${seed}-${index}`,
      expression: `${m} × ${t} = ?`,
      prompt: { bm: `Sifir ${t}: berapa ${m} × ${t}?`, en: `Times table ${t}: what is ${m} × ${t}?` },
      options,
      correctIndex,
      category: 'mul',
      explanation: { bm: `${m} × ${t} = ${ans}.`, en: `${m} × ${t} = ${ans}.` },
    };
  }

  if (difficulty === 'medium') {
    const kind = index % 4;
    if (kind === 0) {
      const a = randInt(rng, 2, 10);
      const b = randInt(rng, 2, 10);
      const ans = a * b;
      const { options, correctIndex } = buildNumericOptions(ans, rng, [-a, a, -b, b, -2, 2, 10]);
      return {
        id: `kilat-m-${seed}-${index}`,
        expression: `${a} × ${b} = ?`,
        prompt: { bm: `Kira pantas sifir ${a} × ${b}.`, en: `Quick multiply: ${a} × ${b}.` },
        options,
        correctIndex,
        category: 'mul',
        explanation: { bm: `${a} × ${b} = ${ans}.`, en: `${a} × ${b} = ${ans}.` },
      };
    }
    if (kind === 1) {
      const divisor = randInt(rng, 2, 10);
      const quotient = randInt(rng, 2, 10);
      const dividend = divisor * quotient;
      const { options, correctIndex } = buildNumericOptions(quotient, rng, [-2, -1, 1, 2, 3, 4]);
      return {
        id: `kilat-m-${seed}-${index}`,
        expression: `${dividend} ÷ ${divisor} = ?`,
        prompt: { bm: `Berapakah ${dividend} bahagi ${divisor}?`, en: `What is ${dividend} divided by ${divisor}?` },
        options,
        correctIndex,
        category: 'div',
        explanation: {
          bm: `Kerana ${quotient} × ${divisor} = ${dividend}, maka ${dividend} ÷ ${divisor} = ${quotient}.`,
          en: `Since ${quotient} × ${divisor} = ${dividend}, ${dividend} ÷ ${divisor} = ${quotient}.`,
        },
      };
    }
    if (kind === 2) {
      const a = randInt(rng, 18, 65);
      const b = randInt(rng, 11, 100 - a);
      const ans = a + b;
      const { options, correctIndex } = buildNumericOptions(ans, rng, [-10, -2, -1, 1, 2, 10]);
      return {
        id: `kilat-m-${seed}-${index}`,
        expression: `${a} + ${b} = ?`,
        prompt: { bm: `Congak hasil tambah ${a} + ${b}.`, en: `Mental add: ${a} + ${b}.` },
        options,
        correctIndex,
        category: 'add',
        explanation: { bm: `${a} + ${b} = ${ans}.`, en: `${a} + ${b} = ${ans}.` },
      };
    }
    const a = randInt(rng, 45, 100);
    const b = randInt(rng, 12, a - 10);
    const ans = a - b;
    const { options, correctIndex } = buildNumericOptions(ans, rng, [-10, -2, -1, 1, 2, 10]);
    return {
      id: `kilat-m-${seed}-${index}`,
      expression: `${a} - ${b} = ?`,
      prompt: { bm: `Congak baki ${a} - ${b}.`, en: `Mental subtract: ${a} - ${b}.` },
      options,
      correctIndex,
      category: 'sub',
      explanation: { bm: `${a} - ${b} = ${ans}.`, en: `${a} - ${b} = ${ans}.` },
    };
  }

  // Hard: KSSR Tahun 5–6 mental challenges (tables to 12, 2-step KUDABATAK, % of RM/quantities, squares & roots, fast regrouping)
  const kind = index % 6;
  if (kind === 0) {
    const a = randInt(rng, 6, 12);
    const b = randInt(rng, 5, 12);
    const ans = a * b;
    const { options, correctIndex } = buildNumericOptions(ans, rng, [-a, a, -b, b, -4, 4, 12]);
    return {
      id: `kilat-h-${seed}-${index}`,
      expression: `${a} × ${b} = ?`,
      prompt: { bm: `Sifir mencabar: ${a} × ${b}.`, en: `Challenge table: ${a} × ${b}.` },
      options,
      correctIndex,
      category: 'mul',
      explanation: { bm: `${a} × ${b} = ${ans}.`, en: `${a} × ${b} = ${ans}.` },
    };
  }
  if (kind === 1) {
    const variant = randInt(rng, 0, 3);
    if (variant === 0) {
      const a = randInt(rng, 4, 18);
      const b = randInt(rng, 2, 9);
      const c = randInt(rng, 2, 9);
      const ans = a + b * c;
      const wrongOrder = (a + b) * c;
      const { options, correctIndex } = buildNumericOptions(ans, rng, [wrongOrder - ans, -b, b, -c, c, 2, -2]);
      return {
        id: `kilat-h-${seed}-${index}`,
        expression: `${a} + ${b} × ${c} = ?`,
        prompt: { bm: `Ikut KUDABATAK: darab dahulu sebelum tambah.`, en: `Follow BODMAS: multiply before adding.` },
        options,
        correctIndex,
        category: 'bodmas',
        explanation: {
          bm: `Darab dahulu: ${b} × ${c} = ${b * c}, kemudian ${a} + ${b * c} = ${ans}.`,
          en: `Multiply first: ${b} × ${c} = ${b * c}, then ${a} + ${b * c} = ${ans}.`,
        },
      };
    }
    if (variant === 1) {
      const a = randInt(rng, 2, 9);
      const b = randInt(rng, 2, 8);
      const c = randInt(rng, 2, 7);
      const ans = (a + b) * c;
      const wrongOrder = a + b * c;
      const { options, correctIndex } = buildNumericOptions(ans, rng, [wrongOrder - ans, -c, c, -a, a, 4]);
      return {
        id: `kilat-h-${seed}-${index}`,
        expression: `(${a} + ${b}) × ${c} = ?`,
        prompt: { bm: `Selesaikan dalam kurungan dahulu!`, en: `Solve inside the brackets first!` },
        options,
        correctIndex,
        category: 'bodmas',
        explanation: {
          bm: `Kurungan dahulu: ${a} + ${b} = ${a + b}, kemudian ${a + b} × ${c} = ${ans}.`,
          en: `Brackets first: ${a} + ${b} = ${a + b}, then ${a + b} × ${c} = ${ans}.`,
        },
      };
    }
    if (variant === 2) {
      const b = randInt(rng, 2, 9);
      const q = randInt(rng, 3, 10);
      const dividend = b * q;
      const a = randInt(rng, 6, 28);
      const ans = a + q;
      const { options, correctIndex } = buildNumericOptions(ans, rng, [-3, -2, -1, 1, 2, 4, b]);
      return {
        id: `kilat-h-${seed}-${index}`,
        expression: `${a} + ${dividend} ÷ ${b} = ?`,
        prompt: { bm: `Bahagi dahulu sebelum tambah!`, en: `Divide before adding!` },
        options,
        correctIndex,
        category: 'bodmas',
        explanation: {
          bm: `Bahagi dahulu: ${dividend} ÷ ${b} = ${q}, kemudian ${a} + ${q} = ${ans}.`,
          en: `Divide first: ${dividend} ÷ ${b} = ${q}, then ${a} + ${q} = ${ans}.`,
        },
      };
    }
    const a = randInt(rng, 4, 9);
    const b = randInt(rng, 3, 8);
    const c = randInt(rng, 2, Math.max(2, a * b - 5));
    const ans = a * b - c;
    const wrongOrder = a * Math.max(1, b - c);
    const { options, correctIndex } = buildNumericOptions(ans, rng, [wrongOrder - ans, -a, a, -3, 3, 6]);
    return {
      id: `kilat-h-${seed}-${index}`,
      expression: `${a} × ${b} − ${c} = ?`,
      prompt: { bm: `Darab dahulu sebelum tolak!`, en: `Multiply before subtracting!` },
      options,
      correctIndex,
      category: 'bodmas',
      explanation: {
        bm: `Darab dahulu: ${a} × ${b} = ${a * b}, kemudian ${a * b} − ${c} = ${ans}.`,
        en: `Multiply first: ${a} × ${b} = ${a * b}, then ${a * b} − ${c} = ${ans}.`,
      },
    };
  }
  if (kind === 2) {
    const pctOptions: { pct: number; step: number; maxFactor: number; isMoney: boolean }[] = [
      { pct: 10, step: 10, maxFactor: 24, isMoney: true },
      { pct: 20, step: 5, maxFactor: 25, isMoney: true },
      { pct: 25, step: 4, maxFactor: 30, isMoney: false },
      { pct: 50, step: 2, maxFactor: 50, isMoney: false },
      { pct: 75, step: 4, maxFactor: 20, isMoney: true },
    ];
    const pick = pctOptions[randInt(rng, 0, pctOptions.length - 1)]!;
    const factor = randInt(rng, 2, pick.maxFactor);
    const base = pick.step * factor;
    const ans = (pick.pct * base) / 100;
    const { options, correctIndex } = buildNumericOptions(ans, rng, [-10, -5, -2, 2, 5, 10, Math.round(base / 2) - ans]);
    return {
      id: `kilat-h-${seed}-${index}`,
      expression: pick.isMoney ? `${pick.pct}% × RM${base} = RM ?` : `${pick.pct}% × ${base} = ?`,
      prompt: pick.isMoney
        ? { bm: `Diskaun / peratus wang: berapakah ${pick.pct}% daripada RM${base}?`, en: `Money percent: what is ${pick.pct}% of RM${base}?` }
        : { bm: `Berapakah ${pick.pct}% daripada ${base}?`, en: `What is ${pick.pct}% of ${base}?` },
      options,
      correctIndex,
      category: 'percent',
      explanation: {
        bm: `${pick.pct}% daripada ${pick.isMoney ? `RM${base}` : base} = (${pick.pct} ÷ 100) × ${base} = ${pick.isMoney ? `RM${ans}` : ans}.`,
        en: `${pick.pct}% of ${pick.isMoney ? `RM${base}` : base} = (${pick.pct} ÷ 100) × ${base} = ${pick.isMoney ? `RM${ans}` : ans}.`,
      },
    };
  }
  if (kind === 3) {
    const isRoot = rng() < 0.45;
    if (isRoot) {
      const root = randInt(rng, 4, 12);
      const sq = root * root;
      const { options, correctIndex } = buildNumericOptions(root, rng, [-3, -2, -1, 1, 2, 3, 4]);
      return {
        id: `kilat-h-${seed}-${index}`,
        expression: `√${sq} = ?`,
        prompt: { bm: `Nombor manakah jika didarab dengan dirinya menjadi ${sq}?`, en: `Which number multiplied by itself equals ${sq}?` },
        options,
        correctIndex,
        category: 'square',
        explanation: {
          bm: `Kerana ${root} × ${root} = ${sq}, maka √${sq} = ${root}.`,
          en: `Since ${root} × ${root} = ${sq}, √${sq} = ${root}.`,
        },
      };
    }
    const n = randInt(rng, 2, 12);
    const ans = n * n;
    const { options, correctIndex } = buildNumericOptions(ans, rng, [n * 2 - ans, -n, n, -4, 4, 1, -1]);
    return {
      id: `kilat-h-${seed}-${index}`,
      expression: `${n}² = ?`,
      prompt: { bm: `Berapakah nilai kuasa dua ${n}?`, en: `What is ${n} squared?` },
      options,
      correctIndex,
      category: 'square',
      explanation: { bm: `${n}² bermaksud ${n} × ${n} = ${ans}.`, en: `${n}² means ${n} × ${n} = ${ans}.` },
    };
  }
  if (kind === 4) {
    // Fast regrouping addition: e.g. 198 + 47 = 200 + 45 = 245
    const hundreds = randInt(rng, 1, 4) * 100;
    const nearOffset = randInt(rng, 1, 4);
    const a = hundreds - nearOffset;
    const b = randInt(rng, 25, 89);
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(ans, rng, [-10, -2, -1, 1, 2, 10, nearOffset]);
    return {
      id: `kilat-h-${seed}-${index}`,
      expression: `${a} + ${b} = ?`,
      prompt: { bm: `Congak pantas (bundar & laras): ${a} + ${b}.`, en: `Fast regrouping (compensate): ${a} + ${b}.` },
      options,
      correctIndex,
      category: 'add',
      explanation: {
        bm: `Genapkan ${a} → ${hundreds} (+${nearOffset}), jadi ${hundreds} + ${b - nearOffset} = ${ans}.`,
        en: `Round ${a} → ${hundreds} (+${nearOffset}), so ${hundreds} + ${b - nearOffset} = ${ans}.`,
      },
    };
  }
  // Fast regrouping subtraction: e.g. 304 - 59 = 245
  const hundreds = randInt(rng, 2, 5) * 100;
  const over = randInt(rng, 1, 6);
  const a = hundreds + over;
  const b = randInt(rng, 3, 9) * 10 - randInt(rng, 1, 3);
  const ans = a - b;
  const { options, correctIndex } = buildNumericOptions(ans, rng, [-10, -2, -1, 1, 2, 10, 4]);
  return {
    id: `kilat-h-${seed}-${index}`,
    expression: `${a} − ${b} = ?`,
    prompt: { bm: `Congak pantas (tolak bundar): ${a} − ${b}.`, en: `Fast regrouping subtract: ${a} − ${b}.` },
    options,
    correctIndex,
    category: 'sub',
    explanation: {
      bm: `Bundarkan ${b} kepada ${Math.ceil(b / 10) * 10}, tolak dari ${a}, kemudian tambah semula baki perbezaan = ${ans}.`,
      en: `Round ${b} up to ${Math.ceil(b / 10) * 10}, subtract from ${a}, then add back the difference = ${ans}.`,
    },
  };
}

export interface KilatBossProfile {
  wave1Label: BilingualText;
  wave2Label: BilingualText;
  bossName: BilingualText;
  bossHp: 4 | 5 | 6;
  chargeSeconds: number;
  questions: KilatQuestion[];
}

export function generateKilatBossWave(
  difficulty: ArcadeDifficulty,
  seed: number
): KilatBossProfile {
  const bossHp: 4 | 5 | 6 =
    difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6;
  const chargeSeconds =
    difficulty === 'easy' ? 18 : difficulty === 'medium' ? 14 : 11;
  const totalQuestions = bossHp + 4;
  const generated: KilatQuestion[] = [];
  for (let i = 0; i < totalQuestions; i += 1) {
    generated.push(generateKilatQuestion(difficulty, seed ^ 0x4b494c54, i + 10));
  }
  const questions = balanceMcqQuestions(generated, `kilat-boss:${difficulty}:${seed}`);

  if (difficulty === 'easy') {
    return {
      wave1Label: { bm: 'Gelombang 1: Pemanas Sifir', en: 'Wave 1: Warm-Up Spark' },
      wave2Label: { bm: 'Gelombang 2: Pecutan Awan', en: 'Wave 2: Cloud Surge' },
      bossName: { bm: 'Raksasa Guruh Kecil', en: 'Mini Thunder Imp' },
      bossHp,
      chargeSeconds,
      questions,
    };
  }
  if (difficulty === 'medium') {
    return {
      wave1Label: { bm: 'Gelombang 1: Arus Menara', en: 'Wave 1: Tower Current' },
      wave2Label: { bm: 'Gelombang 2: Badai Congak', en: 'Wave 2: Mental Storm' },
      bossName: { bm: 'Panglima Kilat', en: 'Lightning Commander' },
      bossHp,
      chargeSeconds,
      questions,
    };
  }
  return {
    wave1Label: { bm: 'Gelombang 1: Ujian Kuasa Dua', en: 'Wave 1: Square Pulse' },
    wave2Label: { bm: 'Gelombang 2: Ribut KUDABATAK', en: 'Wave 2: BODMAS Tempest' },
    bossName: { bm: 'Raja Petir KUDABATAK', en: 'Storm King of Logic' },
    bossHp,
    chargeSeconds,
    questions,
  };
}

// =========================================================================
// ARENA OX (ZEP-STYLE TRUE / FALSE SURVIVAL)
// =========================================================================

const OX_BANK: Record<ArcadeDifficulty, Omit<ArenaOxQuestion, 'id'>[]> = {
  easy: [
    // True statements (Tahun 1-2)
    {
      statement: { bm: 'Nombor 14 ialah nombor genap.', en: 'The number 14 is an even number.' },
      isTrue: true,
      topic: { bm: 'Genap & Ganjil', en: 'Even & Odd' },
      explanation: {
        bm: 'Betul! Nombor yang berakhir dengan 0, 2, 4, 6 atau 8 ialah nombor genap. 14 boleh dibahagi tepat dengan 2.',
        en: 'True! Numbers ending in 0, 2, 4, 6, or 8 are even. 14 divides evenly by 2.',
      },
    },
    {
      statement: { bm: 'Segi tiga mempunyai 3 sisi dan 3 bucu.', en: 'A triangle has 3 sides and 3 corners.' },
      isTrue: true,
      topic: { bm: 'Bentuk 2D', en: '2D Shapes' },
      explanation: {
        bm: 'Betul! Setiap segi tiga sentiasa mempunyai 3 sisi lurus dan 3 bucu.',
        en: 'True! Every triangle always has 3 straight sides and 3 vertices.',
      },
    },
    {
      statement: { bm: 'RM1 bersamaan dengan 100 sen.', en: 'RM1 is equal to 100 sen.' },
      isTrue: true,
      topic: { bm: 'Wang', en: 'Money' },
      explanation: {
        bm: 'Betul! 10 keping syiling 10 sen atau 2 keping syiling 50 sen membentuk RM1.',
        en: 'True! Ten 10-sen coins or two 50-sen coins make RM1.',
      },
    },
    {
      statement: { bm: 'Dua kali ganda bagi 8 ialah 16.', en: 'Double of 8 is 16.' },
      mathExpr: '8 + 8 = 16',
      isTrue: true,
      topic: { bm: 'Tambah Asas', en: 'Doubling' },
      explanation: {
        bm: 'Betul! 8 + 8 = 16 (atau 2 × 8 = 16).',
        en: 'True! 8 + 8 = 16 (or 2 × 8 = 16).',
      },
    },
    {
      statement: { bm: 'Nilai digit 3 dalam nombor 37 ialah 30.', en: 'The value of digit 3 in 37 is 30.' },
      isTrue: true,
      topic: { bm: 'Nilai Tempat', en: 'Place Value' },
      explanation: {
        bm: 'Betul! Digit 3 berada di tempat puluh, jadi nilainya ialah 30.',
        en: 'True! Digit 3 is in the tens place, so its value is 30.',
      },
    },
    {
      statement: { bm: '1 minggu mempunyai 7 hari.', en: '1 week has 7 days.' },
      isTrue: true,
      topic: { bm: 'Masa & Kalendar', en: 'Time' },
      explanation: {
        bm: 'Betul! Isnin, Selasa, Rabu, Khamis, Jumaat, Sabtu, Ahad: semuanya 7 hari.',
        en: 'True! Monday through Sunday gives 7 days in total.',
      },
    },
    // False statements (Tahun 1-2)
    {
      statement: { bm: 'Nombor 9 ialah nombor genap.', en: 'The number 9 is an even number.' },
      isTrue: false,
      topic: { bm: 'Genap & Ganjil', en: 'Even & Odd' },
      explanation: {
        bm: 'Salah! Nombor 9 ialah nombor ganjil kerana jika dibahagi 2, ada baki 1.',
        en: 'False! 9 is an odd number because dividing by 2 leaves a remainder of 1.',
      },
    },
    {
      statement: { bm: '7 + 6 bersamaan dengan 14.', en: '7 + 6 equals 14.' },
      mathExpr: '7 + 6 = 14',
      isTrue: false,
      topic: { bm: 'Tambah Asas', en: 'Addition' },
      explanation: {
        bm: 'Salah! 7 + 6 = 13 (bukan 14). Cuba genapkan 7 + 3 = 10, lalu tambah lagi 3 = 13.',
        en: 'False! 7 + 6 = 13 (not 14). Make ten first: 7 + 3 = 10, then add 3 = 13.',
      },
    },
    {
      statement: { bm: 'Bulatan mempunyai 4 bucu tajam.', en: 'A circle has 4 sharp corners.' },
      isTrue: false,
      topic: { bm: 'Bentuk 2D', en: '2D Shapes' },
      explanation: {
        bm: 'Salah! Bulatan hanya ada 1 sisi melengkung dan tiada bucu langsung.',
        en: 'False! A circle has 1 curved side and zero corners.',
      },
    },
    {
      statement: { bm: '15 tolak 9 bersamaan dengan 7.', en: '15 minus 9 equals 7.' },
      mathExpr: '15 - 9 = 7',
      isTrue: false,
      topic: { bm: 'Tolak Asas', en: 'Subtraction' },
      explanation: {
        bm: 'Salah! 15 - 9 = 6 kerana 6 + 9 = 15.',
        en: 'False! 15 - 9 = 6 because 6 + 9 = 15.',
      },
    },
    {
      statement: { bm: '5 keping duit 10 sen sama dengan RM1.', en: 'Five 10-sen coins equal RM1.' },
      isTrue: false,
      topic: { bm: 'Wang', en: 'Money' },
      explanation: {
        bm: 'Salah! 5 × 10 sen = 50 sen sahaja. Kita perlukan 10 keping 10 sen untuk menjadi RM1.',
        en: 'False! 5 × 10 sen = 50 sen. You need ten 10-sen coins to make RM1.',
      },
    },
    {
      statement: { bm: '63 lebih besar daripada 72.', en: '63 is greater than 72.' },
      mathExpr: '63 > 72',
      isTrue: false,
      topic: { bm: 'Banding Nombor', en: 'Comparing' },
      explanation: {
        bm: 'Salah! Pada nilai tempat puluh, 6 puluh kurang daripada 7 puluh. Jadi 63 < 72.',
        en: 'False! Looking at the tens place, 6 tens is less than 7 tens. So 63 < 72.',
      },
    },
  ],
  medium: [
    // True statements (Tahun 3-4)
    {
      statement: { bm: '1/2 adalah setara dengan 2/4.', en: '1/2 is equivalent to 2/4.' },
      mathExpr: '1/2 = 2/4',
      isTrue: true,
      topic: { bm: 'Pecahan', en: 'Fractions' },
      explanation: {
        bm: 'Betul! Darab pengangka dan penyebut 1/2 dengan 2 akan memberi 2/4.',
        en: 'True! Multiplying both top and bottom of 1/2 by 2 gives 2/4.',
      },
    },
    {
      statement: { bm: '2 jam bersamaan dengan 120 minit.', en: '2 hours equals 120 minutes.' },
      mathExpr: '2 × 60 min = 120 min',
      isTrue: true,
      topic: { bm: 'Masa & Waktu', en: 'Time' },
      explanation: {
        bm: 'Betul! 1 jam = 60 minit, jadi 2 jam = 60 + 60 = 120 minit.',
        en: 'True! 1 hour = 60 minutes, so 2 hours = 2 × 60 = 120 minutes.',
      },
    },
    {
      statement: { bm: 'Perimeter segi empat sama bersisi 5 cm ialah 20 cm.', en: 'The perimeter of a 5 cm square is 20 cm.' },
      mathExpr: '4 × 5 cm = 20 cm',
      isTrue: true,
      topic: { bm: 'Perimeter', en: 'Perimeter' },
      explanation: {
        bm: 'Betul! Segi empat sama ada 4 sisi sama panjang: 5 + 5 + 5 + 5 = 20 cm.',
        en: 'True! A square has 4 equal sides: 5 + 5 + 5 + 5 = 20 cm.',
      },
    },
    {
      statement: { bm: '24 ialah gandaan bagi 6 dan juga 8.', en: '24 is a multiple of both 6 and 8.' },
      isTrue: true,
      topic: { bm: 'Gandaan', en: 'Multiples' },
      explanation: {
        bm: 'Betul! 6 × 4 = 24 dan 8 × 3 = 24.',
        en: 'True! 6 × 4 = 24 and 8 × 3 = 24.',
      },
    },
    {
      statement: { bm: '1 km bersamaan dengan 1 000 meter.', en: '1 km equals 1,000 metres.' },
      isTrue: true,
      topic: { bm: 'Panjang', en: 'Length' },
      explanation: {
        bm: 'Betul! Awalan "kilo" bermaksud seribu, jadi 1 km = 1 000 m.',
        en: 'True! The prefix "kilo" means one thousand, so 1 km = 1,000 m.',
      },
    },
    {
      statement: { bm: '7 × 8 bersamaan dengan 56.', en: '7 × 8 equals 56.' },
      mathExpr: '7 × 8 = 56',
      isTrue: true,
      topic: { bm: 'Sifir', en: 'Times Tables' },
      explanation: {
        bm: 'Betul! 7 × 8 = 56 (mudah diingat: 5-6-7-8).',
        en: 'True! 7 × 8 = 56 (easy memory trick: 5-6-7-8).',
      },
    },
    // False statements (Tahun 3-4)
    {
      statement: { bm: '1/4 lebih besar daripada 1/2.', en: '1/4 is greater than 1/2.' },
      mathExpr: '1/4 > 1/2',
      isTrue: false,
      topic: { bm: 'Pecahan', en: 'Fractions' },
      explanation: {
        bm: 'Salah! Bila kek dipotong lebih banyak bahagian sama rata, setiap potongan lebih kecil. Jadi 1/4 < 1/2.',
        en: 'False! Cutting a cake into more equal slices makes each slice smaller. So 1/4 < 1/2.',
      },
    },
    {
      statement: { bm: '1 jam mempunyai 100 minit.', en: '1 hour has 100 minutes.' },
      isTrue: false,
      topic: { bm: 'Masa & Waktu', en: 'Time' },
      explanation: {
        bm: 'Salah! 1 jam hanya ada 60 minit, bukan 100 minit.',
        en: 'False! 1 hour has 60 minutes, not 100 minutes.',
      },
    },
    {
      statement: { bm: '27 ialah gandaan tepat bagi 4.', en: '27 is an exact multiple of 4.' },
      isTrue: false,
      topic: { bm: 'Gandaan', en: 'Multiples' },
      explanation: {
        bm: 'Salah! 4 × 6 = 24 dan 4 × 7 = 28. Jadi 27 meninggalkan baki 3 apabila dibahagi 4.',
        en: 'False! 4 × 6 = 24 and 4 × 7 = 28. Dividing 27 by 4 leaves a remainder of 3.',
      },
    },
    {
      statement: { bm: 'Luas segi empat tepat 6 cm × 3 cm ialah 9 cm².', en: 'The area of a 6 cm by 3 cm rectangle is 9 cm².' },
      isTrue: false,
      topic: { bm: 'Luas', en: 'Area' },
      explanation: {
        bm: 'Salah! Luas ialah panjang × lebar: 6 × 3 = 18 cm² (9 ialah hasil tambah, bukan darab).',
        en: 'False! Area is length × width: 6 × 3 = 18 cm² (9 is adding instead of multiplying).',
      },
    },
    {
      statement: { bm: '1/3 + 1/3 bersamaan dengan 2/6.', en: '1/3 + 1/3 equals 2/6.' },
      mathExpr: '1/3 + 1/3 = 2/6',
      isTrue: false,
      topic: { bm: 'Pecahan', en: 'Fractions' },
      explanation: {
        bm: 'Salah! Apabila penyebut sama, tambah pengangka sahaja: 1/3 + 1/3 = 2/3.',
        en: 'False! With the same denominator, add only the numerators: 1/3 + 1/3 = 2/3.',
      },
    },
    {
      statement: { bm: '36 dibahagi 9 bersamaan dengan 6.', en: '36 divided by 9 equals 6.' },
      mathExpr: '36 ÷ 9 = 6',
      isTrue: false,
      topic: { bm: 'Bahagi', en: 'Division' },
      explanation: {
        bm: 'Salah! 9 × 4 = 36, jadi 36 ÷ 9 = 4.',
        en: 'False! 9 × 4 = 36, so 36 ÷ 9 = 4.',
      },
    },
  ],
  hard: [
    // True statements (Tahun 5-6)
    {
      statement: { bm: 'Nombor 2 ialah satu-satunya nombor perdana yang genap.', en: 'The number 2 is the only even prime number.' },
      isTrue: true,
      topic: { bm: 'Nombor Perdana', en: 'Prime Numbers' },
      explanation: {
        bm: 'Betul! Semua nombor genap lain boleh dibahagi dengan 2, jadi hanya 2 yang mempunyai tepat dua faktor (1 dan 2).',
        en: 'True! Every other even number is divisible by 2, so only 2 has exactly two factors (1 and 2).',
      },
    },
    {
      statement: { bm: '25% bersamaan dengan pecahan 1/4 dan perpuluhan 0.25.', en: '25% equals the fraction 1/4 and decimal 0.25.' },
      mathExpr: '25% = 1/4 = 0.25',
      isTrue: true,
      topic: { bm: 'Peratus & Perpuluhan', en: 'Percentages' },
      explanation: {
        bm: 'Betul! 25/100 dipermudahkan menjadi 1/4, dan nilainya dalam perpuluhan ialah 0.25.',
        en: 'True! 25/100 simplifies to 1/4, which equals 0.25 as a decimal.',
      },
    },
    {
      statement: { bm: 'Diameter bulatan adalah dua kali ganda jejarinya.', en: 'A circle diameter is twice its radius.' },
      mathExpr: 'd = 2 × r',
      isTrue: true,
      topic: { bm: 'Bulatan', en: 'Circles' },
      explanation: {
        bm: 'Betul! Jejari ialah jarak pusat ke lilitan, manakala diameter merentas pusat dari tepi ke tepi.',
        en: 'True! Radius goes from center to edge, while diameter crosses straight through the center.',
      },
    },
    {
      statement: { bm: 'Mengikut KUDABATAK, nilai 2 + 3 × 4 ialah 14.', en: 'By BODMAS, 2 + 3 × 4 equals 14.' },
      mathExpr: '2 + 3 × 4 = 14',
      isTrue: true,
      topic: { bm: 'KUDABATAK', en: 'BODMAS' },
      explanation: {
        bm: 'Betul! Lakukan darab dahulu (3 × 4 = 12), barulah tambah (2 + 12 = 14).',
        en: 'True! Multiply first (3 × 4 = 12), then add (2 + 12 = 14).',
      },
    },
    {
      statement: { bm: 'Jumlah sudut dalam bagi mana-mana segi tiga ialah 180°.', en: 'The interior angles of any triangle add up to 180°.' },
      isTrue: true,
      topic: { bm: 'Sudut', en: 'Angles' },
      explanation: {
        bm: 'Betul! Sama ada segi tiga sama sisi, sama kaki atau bersudut tegak, jumlah ketiga-tiga sudut sentiasa 180°.',
        en: 'True! Whether equilateral, isosceles, or right-angled, a triangle’s three angles always sum to 180°.',
      },
    },
    {
      statement: { bm: '0.5 × 0.4 bersamaan dengan 0.2.', en: '0.5 × 0.4 equals 0.2.' },
      mathExpr: '0.5 × 0.4 = 0.20',
      isTrue: true,
      topic: { bm: 'Perpuluhan', en: 'Decimals' },
      explanation: {
        bm: 'Betul! 5 × 4 = 20, kemudian gerak titik perpuluhan 2 tempat ke kiri menjadi 0.20 = 0.2.',
        en: 'True! 5 × 4 = 20, then move the decimal point 2 places left to get 0.20 = 0.2.',
      },
    },
    // False statements (Tahun 5-6)
    {
      statement: { bm: 'Nombor 1 ialah nombor perdana.', en: 'The number 1 is a prime number.' },
      isTrue: false,
      topic: { bm: 'Nombor Perdana', en: 'Prime Numbers' },
      explanation: {
        bm: 'Salah! Nombor perdana mesti ada TEPAT dua faktor berbeza. Nombor 1 hanya mempunyai satu faktor (dirinya sendiri).',
        en: 'False! A prime number must have EXACTLY two distinct factors. 1 only has one factor.',
      },
    },
    {
      statement: { bm: 'Nombor 9 ialah nombor perdana.', en: 'The number 9 is a prime number.' },
      isTrue: false,
      topic: { bm: 'Nombor Perdana', en: 'Prime Numbers' },
      explanation: {
        bm: 'Salah! 9 ialah nombor gubahan kerana 9 = 3 × 3 (faktornya ialah 1, 3, dan 9).',
        en: 'False! 9 is a composite number because 9 = 3 × 3 (factors: 1, 3, and 9).',
      },
    },
    {
      statement: { bm: 'Nilai 2 + 3 × 4 ialah 20.', en: 'The value of 2 + 3 × 4 is 20.' },
      mathExpr: '2 + 3 × 4 = 20',
      isTrue: false,
      topic: { bm: 'KUDABATAK', en: 'BODMAS' },
      explanation: {
        bm: 'Salah! Jangan tambah dahulu. Mengikut KUDABATAK, 3 × 4 = 12 dahulu, kemudian 2 + 12 = 14.',
        en: 'False! Do not add first. By BODMAS, 3 × 4 = 12 first, then 2 + 12 = 14.',
      },
    },
    {
      statement: { bm: '0.6 lebih kecil daripada 0.45.', en: '0.6 is smaller than 0.45.' },
      mathExpr: '0.6 < 0.45',
      isTrue: false,
      topic: { bm: 'Perpuluhan', en: 'Decimals' },
      explanation: {
        bm: 'Salah! 0.6 sama dengan 0.60, dan 0.60 jauh lebih besar daripada 0.45.',
        en: 'False! 0.6 equals 0.60, which is larger than 0.45.',
      },
    },
    {
      statement: { bm: '50% daripada 80 ialah 30.', en: '50% of 80 is 30.' },
      mathExpr: '50% × 80 = 30',
      isTrue: false,
      topic: { bm: 'Peratus', en: 'Percentages' },
      explanation: {
        bm: 'Salah! 50% bermaksud separuh. Separuh daripada 80 ialah 40.',
        en: 'False! 50% means half. Half of 80 is 40.',
      },
    },
    {
      statement: { bm: '1/2 + 1/4 bersamaan dengan 2/6.', en: '1/2 + 1/4 equals 2/6.' },
      mathExpr: '1/2 + 1/4 = 2/6',
      isTrue: false,
      topic: { bm: 'Pecahan', en: 'Fractions' },
      explanation: {
        bm: 'Salah! Samakan penyebut dahulu: 1/2 = 2/4, jadi 2/4 + 1/4 = 3/4.',
        en: 'False! Match denominators first: 1/2 = 2/4, so 2/4 + 1/4 = 3/4.',
      },
    },
  ],
};

export function generateArenaOxQuestions(
  difficulty: ArcadeDifficulty,
  seed: number
): ArenaOxQuestion[] {
  const rng = createRng((seed ^ (difficulty === 'easy' ? 401 : difficulty === 'medium' ? 502 : 603)) >>> 0);
  const bank = OX_BANK[difficulty];
  const trues = shuffle(
    bank.filter((q) => q.isTrue),
    rng
  ).slice(0, 4);
  const falses = shuffle(
    bank.filter((q) => !q.isTrue),
    rng
  ).slice(0, 4);
  const combined = shuffle([...trues, ...falses], rng);
  return combined.map((item, idx) => ({
    ...item,
    id: `ox-${difficulty}-${seed}-${idx}`,
  }));
}

export interface ArenaOxRival {
  id: string;
  name: BilingualText;
  title: BilingualText;
  taunt: BilingualText;
  accuracyPct: number;
}

export interface ArenaOxStageMeta {
  stageNumber: 1 | 2 | 3;
  stageLabel: BilingualText;
  arenaTitle: BilingualText;
  rival: ArenaOxRival;
  stages: { stageNumber: 1 | 2 | 3; label: BilingualText; rival: ArenaOxRival }[];
}

const ARENA_OX_RIVALS: ArenaOxRival[] = [
  {
    id: 'kancil-kilat',
    name: { bm: 'Rival Kancil Kilat', en: 'Rival Swift Kancil' },
    title: { bm: 'Juara Pusingan Kelayakan', en: 'Qualifier Challenger' },
    taunt: {
      bm: 'Fakta asas nampak senang, tapi jangan terpedaya!',
      en: 'Basic facts look easy, but watch out for traps!',
    },
    accuracyPct: 72,
  },
  {
    id: 'harimau-bijak',
    name: { bm: 'Rival Harimau Bijak', en: 'Rival Clever Tiger' },
    title: { bm: 'Pemburu Fakta Separuh Akhir', en: 'Semifinal Fact Hunter' },
    taunt: {
      bm: 'Semak pecahan dan unit betul-betul sebelum melompat!',
      en: 'Check fractions and units carefully before you jump!',
    },
    accuracyPct: 84,
  },
  {
    id: 'naga-logik',
    name: { bm: 'Juara Naga Logik', en: 'Champion Logic Dragon' },
    title: { bm: 'Raja Coliseum Matematik', en: 'Math Coliseum Champion' },
    taunt: {
      bm: 'Hanya mata tajam KUDABATAK mampu melepasi soalan akhir ini!',
      en: 'Only sharp BODMAS eyes can survive the final trap!',
    },
    accuracyPct: 92,
  },
];

export function generateArenaOxStageMeta(
  difficulty: ArcadeDifficulty,
  _seed: number
): ArenaOxStageMeta {
  const stageNumber: 1 | 2 | 3 =
    difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3;
  const stageLabels: BilingualText[] = [
    { bm: 'Kelayakan', en: 'Qualifiers' },
    { bm: 'Separuh Akhir', en: 'Semifinals' },
    { bm: 'Akhir Juara', en: 'Grand Final' },
  ];
  const stages = ([1, 2, 3] as const).map((num, idx) => ({
    stageNumber: num,
    label: stageLabels[idx]!,
    rival: ARENA_OX_RIVALS[idx]!,
  }));
  const current = stages[stageNumber - 1]!;
  return {
    stageNumber,
    stageLabel: current.label,
    arenaTitle: {
      bm: `Pertarungan Coliseum: ${current.label.bm}`,
      en: `Coliseum Clash: ${current.label.en}`,
    },
    rival: current.rival,
    stages,
  };
}

const OX_BOSS_TRAPS: Record<ArcadeDifficulty, Omit<ArenaOxQuestion, 'id'>[]> = {
  easy: [
    {
      statement: { bm: 'SOALAN BOS: 12 − 5 bersamaan dengan 8.', en: 'BOSS TRAP: 12 − 5 equals 8.' },
      mathExpr: '12 − 5 = 8',
      isTrue: false,
      topic: { bm: 'Tolak Asas', en: 'Subtraction Trap' },
      explanation: {
        bm: 'Salah! Perangkap klasik! 8 + 5 = 13, bukan 12. Jawapan tepat ialah 12 − 5 = 7.',
        en: 'False! Classic trap! 8 + 5 = 13, not 12. The exact answer is 12 − 5 = 7.',
      },
    },
    {
      statement: { bm: 'SOALAN BOS: Nilai digit 4 dalam 45 ialah 4.', en: 'BOSS TRAP: The value of digit 4 in 45 is 4.' },
      isTrue: false,
      topic: { bm: 'Nilai Tempat', en: 'Place Value Trap' },
      explanation: {
        bm: 'Salah! Digit 4 berada di tempat puluh, jadi nilainya ialah 40, bukan 4.',
        en: 'False! Digit 4 is in the tens place, so its value is 40, not 4.',
      },
    },
  ],
  medium: [
    {
      statement: { bm: 'SOALAN BOS: 1/3 lebih besar daripada 1/2.', en: 'BOSS TRAP: 1/3 is greater than 1/2.' },
      mathExpr: '1/3 > 1/2',
      isTrue: false,
      topic: { bm: 'Pecahan', en: 'Fraction Trap' },
      explanation: {
        bm: 'Salah! Penyebut lebih besar bermaksud potongan lebih kecil. 1/3 < 1/2.',
        en: 'False! A bigger bottom number means smaller equal slices. So 1/3 < 1/2.',
      },
    },
    {
      statement: { bm: 'SOALAN BOS: 1/4 + 1/4 bersamaan dengan 2/8.', en: 'BOSS TRAP: 1/4 + 1/4 equals 2/8.' },
      mathExpr: '1/4 + 1/4 = 2/8',
      isTrue: false,
      topic: { bm: 'Pecahan', en: 'Fraction Trap' },
      explanation: {
        bm: 'Salah! Jangan tambah penyebut! Bila penyebut sama, tambah pengangka sahaja: 2/4 = 1/2.',
        en: 'False! Do not add the bottom numbers! Keep the same denominator: 2/4 = 1/2.',
      },
    },
  ],
  hard: [
    {
      statement: { bm: 'SOALAN BOS: 2 + 3 × 4 bersamaan dengan 20.', en: 'BOSS TRAP: 2 + 3 × 4 equals 20.' },
      mathExpr: '2 + 3 × 4 = 20',
      isTrue: false,
      topic: { bm: 'KUDABATAK', en: 'BODMAS Trap' },
      explanation: {
        bm: 'Salah! Ikut KUDABATAK: darab dahulu (3 × 4 = 12), kemudian tambah 2 = 14.',
        en: 'False! Follow BODMAS: multiply first (3 × 4 = 12), then add 2 = 14.',
      },
    },
    {
      statement: { bm: 'SOALAN BOS: 0.5 bersamaan dengan 5%.', en: 'BOSS TRAP: 0.5 equals 5%.' },
      mathExpr: '0.5 = 5%',
      isTrue: false,
      topic: { bm: 'Peratus & Perpuluhan', en: 'Percent Trap' },
      explanation: {
        bm: 'Salah! 0.5 = 0.50 = 50%, manakala 5% ialah 0.05.',
        en: 'False! 0.5 = 0.50 = 50%, whereas 5% equals 0.05.',
      },
    },
    {
      statement: { bm: 'SOALAN BOS: 1/3 lebih besar daripada 1/2.', en: 'BOSS TRAP: 1/3 is greater than 1/2.' },
      mathExpr: '1/3 > 1/2',
      isTrue: false,
      topic: { bm: 'Pecahan', en: 'Fraction Trap' },
      explanation: {
        bm: 'Salah! Apabila satu kek dibahagi 3, setiap bahagian lebih kecil berbanding dibahagi 2. Jadi 1/3 < 1/2.',
        en: 'False! Sharing a cake among 3 gives smaller slices than sharing among 2. So 1/3 < 1/2.',
      },
    },
  ],
};

const OX_BOSS_TRUE: Record<ArcadeDifficulty, Omit<ArenaOxQuestion, 'id'>[]> = {
  easy: [
    {
      statement: { bm: 'SOALAN BOS: 12 − 5 bersamaan dengan 7.', en: 'BOSS: 12 − 5 equals 7.' },
      mathExpr: '12 − 5 = 7',
      isTrue: true,
      topic: { bm: 'Tolak Asas', en: 'Subtraction' },
      explanation: { bm: 'Betul! 7 + 5 = 12, jadi 12 − 5 = 7.', en: 'True! 7 + 5 = 12, so 12 − 5 = 7.' },
    },
    {
      statement: { bm: 'SOALAN BOS: Nilai digit 4 dalam 45 ialah 40.', en: 'BOSS: The value of digit 4 in 45 is 40.' },
      isTrue: true,
      topic: { bm: 'Nilai Tempat', en: 'Place Value' },
      explanation: { bm: 'Betul! Digit 4 di tempat puluh bernilai 40.', en: 'True! Digit 4 in the tens place is worth 40.' },
    },
  ],
  medium: [
    {
      statement: { bm: 'SOALAN BOS: 1/2 lebih besar daripada 1/3.', en: 'BOSS: 1/2 is greater than 1/3.' },
      mathExpr: '1/2 > 1/3',
      isTrue: true,
      topic: { bm: 'Pecahan', en: 'Fractions' },
      explanation: { bm: 'Betul! Potongan separuh lebih besar daripada potongan satu pertiga.', en: 'True! A half slice is bigger than a third slice.' },
    },
    {
      statement: { bm: 'SOALAN BOS: 1/4 + 1/4 bersamaan dengan 2/4.', en: 'BOSS: 1/4 + 1/4 equals 2/4.' },
      mathExpr: '1/4 + 1/4 = 2/4',
      isTrue: true,
      topic: { bm: 'Pecahan', en: 'Fractions' },
      explanation: { bm: 'Betul! Penyebut sama, tambah pengangka sahaja: 2/4.', en: 'True! Same denominator, add numerators only: 2/4.' },
    },
  ],
  hard: [
    {
      statement: { bm: 'SOALAN BOS: 2 + 3 × 4 bersamaan dengan 14.', en: 'BOSS: 2 + 3 × 4 equals 14.' },
      mathExpr: '2 + 3 × 4 = 14',
      isTrue: true,
      topic: { bm: 'KUDABATAK', en: 'BODMAS' },
      explanation: { bm: 'Betul! Darab dahulu (3 × 4 = 12), kemudian tambah 2 = 14.', en: 'True! Multiply first (3 × 4 = 12), then add 2 = 14.' },
    },
    {
      statement: { bm: 'SOALAN BOS: 0.5 bersamaan dengan 50%.', en: 'BOSS: 0.5 equals 50%.' },
      mathExpr: '0.5 = 50%',
      isTrue: true,
      topic: { bm: 'Peratus & Perpuluhan', en: 'Percent & Decimals' },
      explanation: { bm: 'Betul! 0.5 = 0.50 = 50%.', en: 'True! 0.5 = 0.50 = 50%.' },
    },
  ],
};

export function generateArenaOxBossQuestion(
  difficulty: ArcadeDifficulty,
  seed: number
): ArenaOxQuestion {
  const rng = createRng((seed ^ 0x424f5353) >>> 0);
  // Boss must not always be False, otherwise learners guess X every time.
  const traps = [...OX_BOSS_TRAPS[difficulty], ...OX_BOSS_TRUE[difficulty]];
  const chosen = traps[Math.floor(rng() * traps.length)] ?? traps[0]!;
  return {
    ...chosen,
    id: `ox-boss-${difficulty}-${seed}`,
  };
}
