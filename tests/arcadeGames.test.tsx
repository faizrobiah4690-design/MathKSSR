import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ArenaOxGame } from '../src/components/game/arcade/ArenaOxGame';
import { CongkakGame } from '../src/components/game/arcade/CongkakGame';
import { KiraEpalGame } from '../src/components/game/arcade/KiraEpalGame';
import { SudokuMiniGame } from '../src/components/game/arcade/SudokuMiniGame';
import { AppProvider } from '../src/context/AppContext';
import {
  ARCADE_GAMES,
  AVATAR_LIST,
  getArcadeGameById,
} from '../src/data/arcadeCatalog';
import {
  generateBayanganRounds,
  generateKiraEpalRounds,
  generateMemoryDeck,
  generateNumberMaze,
} from '../src/data/earlyGamesEngine';
import {
  BATU_SEREMBAN_STAGES,
  chooseAiMove,
  createCongkakBoard,
  getTotalSeeds,
  getValidMoves,
  sowFromHole,
  type CongkakBoardState,
} from '../src/data/heritageGamesEngine';
import {
  findSudokuConflicts,
  generateArenaOxQuestions,
  generateKilatQuestion,
  generateSudokuPuzzle,
  isSudokuSolved,
} from '../src/data/logicGamesEngine';
import { QuestPage } from '../src/pages/QuestPage';
import type { ArcadeAgeBand, ArcadeDifficulty } from '../src/types/math';
import { readProgress, STORAGE_KEY } from '../src/utils/storage';

const DIFFICULTIES: ArcadeDifficulty[] = ['easy', 'medium', 'hard'];
const SEEDS = [17, 42, 101, 256, 777];

afterEach(() => {
  vi.useRealTimers();
  cleanup();
  window.localStorage.clear();
});

describe('Arcade Catalog Integrity', () => {
  it('defines 11 unique games with bilingual BM/EN fields and all 4 age bands represented', () => {
    expect(ARCADE_GAMES.length).toBe(11);

    const ids = new Set<string>();
    const bands = new Set<ArcadeAgeBand>();

    for (const game of ARCADE_GAMES) {
      expect(ids.has(game.id)).toBe(false);
      ids.add(game.id);
      bands.add(game.ageBand);

      expect(game.title.bm.trim().length).toBeGreaterThan(0);
      expect(game.title.en.trim().length).toBeGreaterThan(0);
      expect(game.subtitle.bm.trim().length).toBeGreaterThan(0);
      expect(game.subtitle.en.trim().length).toBeGreaterThan(0);
      expect(game.ageRange.bm.trim().length).toBeGreaterThan(0);
      expect(game.ageRange.en.trim().length).toBeGreaterThan(0);
      expect(game.skillFocus.bm.trim().length).toBeGreaterThan(0);
      expect(game.skillFocus.en.trim().length).toBeGreaterThan(0);
      expect(game.inspirationNote.bm.trim().length).toBeGreaterThan(0);
      expect(game.inspirationNote.en.trim().length).toBeGreaterThan(0);
      expect(game.xpBase).toBeGreaterThan(0);

      expect(getArcadeGameById(game.id)?.id).toBe(game.id);
    }

    expect(bands).toEqual(new Set(['preschool', 'tahap1', 'tahap2', 'heritage']));
    expect(getArcadeGameById('non-existent-game')).toBeUndefined();

    expect(AVATAR_LIST.length).toBe(6);
    const avatarIds = new Set(AVATAR_LIST.map((a) => a.id));
    expect(avatarIds.size).toBe(6);
    for (const avatar of AVATAR_LIST) {
      expect(avatar.name.bm.trim().length).toBeGreaterThan(0);
      expect(avatar.name.en.trim().length).toBeGreaterThan(0);
      expect(avatar.flavor.bm.trim().length).toBeGreaterThan(0);
      expect(avatar.flavor.en.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('Early Games Engine', () => {
  it('generateKiraEpalRounds produces 5 valid, solvable rounds across all 3 difficulties', () => {
    for (const diff of DIFFICULTIES) {
      for (const seed of SEEDS) {
        const rounds = generateKiraEpalRounds(diff, seed);
        expect(rounds.length).toBe(5);
        for (const r of rounds) {
          expect(r.prompt.bm.trim().length).toBeGreaterThan(0);
          expect(r.prompt.en.trim().length).toBeGreaterThan(0);
          expect(r.hint.bm.trim().length).toBeGreaterThan(0);
          expect(r.hint.en.trim().length).toBeGreaterThan(0);
          expect(r.targetTotal).toBeGreaterThan(0);
          expect(r.startingInBasket).toBeGreaterThanOrEqual(0);
          expect(r.treeApples).toBeGreaterThan(0);

          if (r.mode === 'word-sub') {
            expect(r.startingInBasket).toBeGreaterThan(r.targetTotal);
          } else {
            expect(r.startingInBasket + r.treeApples).toBeGreaterThanOrEqual(r.targetTotal);
          }
        }
      }
    }
  });

  it('generateBayanganRounds produces 6 rounds with 4 unique options and valid correctIndex', () => {
    for (const diff of DIFFICULTIES) {
      for (const seed of SEEDS) {
        const rounds = generateBayanganRounds(diff, seed);
        expect(rounds.length).toBe(6);
        for (const r of rounds) {
          expect(r.prompt.bm.trim().length).toBeGreaterThan(0);
          expect(r.prompt.en.trim().length).toBeGreaterThan(0);
          expect(r.hint.bm.trim().length).toBeGreaterThan(0);
          expect(r.hint.en.trim().length).toBeGreaterThan(0);
          expect(r.options.length).toBe(4);
          expect(r.correctIndex).toBeGreaterThanOrEqual(0);
          expect(r.correctIndex).toBeLessThan(4);

          const optionIds = new Set(r.options.map((o) => o.id));
          expect(optionIds.size).toBe(4);

          const signatures = r.options.map(
            (o) =>
              `${o.kind}:${o.shape ?? ''}:${o.tone ?? ''}:${o.scale ?? ''}:${o.numberValue ?? ''}:${o.label.en}`
          );
          if (r.category === 'odd-one-out') {
            // Exactly 1 unique odd option at correctIndex
            const oddSig = signatures[r.correctIndex];
            expect(signatures.filter((s) => s === oddSig).length).toBe(1);
          } else {
            // Shadow and pattern rounds must have 4 completely distinct options
            expect(new Set(signatures).size).toBe(4);
          }

          for (const opt of r.options) {
            expect(opt.label.bm.trim().length).toBeGreaterThan(0);
            expect(opt.label.en.trim().length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('generateMemoryDeck creates 12 cards (easy) and 16 cards (medium/hard) with exact pairs', () => {
    for (const diff of DIFFICULTIES) {
      const expectedCards = diff === 'easy' ? 12 : 16;
      const expectedPairs = expectedCards / 2;

      for (const seed of SEEDS) {
        const deck = generateMemoryDeck(diff, seed);
        expect(deck.length).toBe(expectedCards);

        const cardIds = new Set<string>();
        const pairCounts = new Map<string, number>();
        for (const card of deck) {
          expect(cardIds.has(card.id)).toBe(false);
          cardIds.add(card.id);
          expect(card.label.trim().length).toBeGreaterThan(0);
          pairCounts.set(card.pairId, (pairCounts.get(card.pairId) ?? 0) + 1);
        }

        expect(pairCounts.size).toBe(expectedPairs);
        for (const count of pairCounts.values()) {
          expect(count).toBe(2);
        }
      }
    }
  });

  it('generateNumberMaze guarantees a solvable orthogonally adjacent valid path from (0,0) to (size-1, size-1)', () => {
    for (const diff of DIFFICULTIES) {
      for (const seed of SEEDS) {
        const maze = generateNumberMaze(diff, seed);
        const { size, path, cells } = maze;

        expect(size).toBe(diff === 'hard' ? 6 : 5);
        expect(cells.length).toBe(size);
        expect(maze.ruleTitle.bm.trim().length).toBeGreaterThan(0);
        expect(maze.ruleTitle.en.trim().length).toBeGreaterThan(0);
        expect(maze.ruleHint.bm.trim().length).toBeGreaterThan(0);
        expect(maze.ruleHint.en.trim().length).toBeGreaterThan(0);

        // Path starts at (0,0) and ends at (size-1, size-1)
        expect(path[0]).toEqual([0, 0]);
        expect(path[path.length - 1]).toEqual([size - 1, size - 1]);

        const visitedInPath = new Set<string>();
        for (let i = 0; i < path.length; i += 1) {
          const [r, c] = path[i];
          expect(r).toBeGreaterThanOrEqual(0);
          expect(r).toBeLessThan(size);
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThan(size);
          expect(cells[r][c].isValid).toBe(true);
          expect(visitedInPath.has(`${r},${c}`)).toBe(false);
          visitedInPath.add(`${r},${c}`);

          if (i > 0) {
            const [pr, pc] = path[i - 1];
            const manhattan = Math.abs(r - pr) + Math.abs(c - pc);
            expect(manhattan).toBe(1);
          }
        }

        // Independent BFS check over valid cells confirms solvability
        const queue: [number, number][] = [[0, 0]];
        const seen = new Set<string>(['0,0']);
        let reachedGoal = false;
        while (queue.length > 0) {
          const [r, c] = queue.shift()!;
          if (r === size - 1 && c === size - 1) {
            reachedGoal = true;
            break;
          }
          for (const [dr, dc] of [
            [0, 1],
            [1, 0],
            [0, -1],
            [-1, 0],
          ]) {
            const nr = r + dr;
            const nc = c + dc;
            const key = `${nr},${nc}`;
            if (
              nr >= 0 &&
              nc >= 0 &&
              nr < size &&
              nc < size &&
              !seen.has(key) &&
              cells[nr][nc].isValid
            ) {
              seen.add(key);
              queue.push([nr, nc]);
            }
          }
        }
        expect(reachedGoal).toBe(true);
      }
    }
  });
});

describe('Heritage Games Engine (Congkak & Batu Seremban)', () => {
  it('conserves total seeds across Congkak moves, relays, captures, and free turns', () => {
    for (const diff of DIFFICULTIES) {
      let board = createCongkakBoard(diff);
      const initialTotal = getTotalSeeds(board);
      expect(initialTotal).toBe(board.holesPerSide * board.seedsPerHole * 2);

      // Play up to 20 AI/player turns verifying seed conservation at every move & frame
      for (let step = 0; step < 20 && !board.gameOver; step += 1) {
        const moves = getValidMoves(board, board.currentPlayer);
        expect(moves.length).toBeGreaterThan(0);

        const chosen = chooseAiMove(board, diff, 100 + step);
        expect(moves).toContain(chosen);

        const result = sowFromHole(board, board.currentPlayer, chosen);
        expect(getTotalSeeds(result.nextBoard)).toBe(initialTotal);

        // Verify frames also conserve seeds (board seeds + seedsInHand === initialTotal)
        for (const frame of result.frames) {
          expect(getTotalSeeds(frame.board) + frame.seedsInHand).toBe(initialTotal);
        }

        board = result.nextBoard;
      }
    }
  });

  it('awards free turn on landing in own store and executes capture + relay with exact seed conservation', () => {
    // 1. Free turn: 5-hole board, hole 0 has 5 seeds -> drops in holes 1,2,3,4, then p1Store
    const freeTurnBoard = createCongkakBoard('easy');
    const freeTurnRes = sowFromHole(freeTurnBoard, 1, 0);
    expect(freeTurnRes.extraTurn).toBe(true);
    expect(freeTurnRes.nextBoard.currentPlayer).toBe(1);
    expect(freeTurnRes.nextBoard.p1Store).toBe(1);
    expect(getTotalSeeds(freeTurnRes.nextBoard)).toBe(getTotalSeeds(freeTurnBoard));

    // 2. Relay: hole 1 has 5 seeds -> lands in non-empty p2Hole -> triggers relay
    const relayRes = sowFromHole(freeTurnBoard, 1, 1);
    expect(relayRes.relayCount).toBeGreaterThan(0);
    expect(getTotalSeeds(relayRes.nextBoard)).toBe(getTotalSeeds(freeTurnBoard));

    // 3. Capture: custom board where p1 drops last seed into empty p1Holes[2] with opp p2Holes[2] = 6
    const captureBoard: CongkakBoardState = {
      p1Holes: [0, 1, 0, 2, 0],
      p2Holes: [2, 2, 6, 2, 2],
      p1Store: 10,
      p2Store: 10,
      currentPlayer: 1,
      holesPerSide: 5,
      seedsPerHole: 5,
      gameOver: false,
      winner: null,
    };
    const totalBefore = getTotalSeeds(captureBoard);
    const captureRes = sowFromHole(captureBoard, 1, 1);
    expect(captureRes.capturedSeeds).toBe(7); // 1 landing seed + 6 opposite seeds
    expect(captureRes.nextBoard.p1Store).toBe(17);
    expect(captureRes.nextBoard.p1Holes[2]).toBe(0);
    expect(captureRes.nextBoard.p2Holes[2]).toBe(0);
    expect(getTotalSeeds(captureRes.nextBoard)).toBe(totalBefore);
  });

  it('returns valid AI moves across easy, medium, and hard difficulties', () => {
    for (const diff of DIFFICULTIES) {
      const board = createCongkakBoard(diff);
      const valid = getValidMoves(board, board.currentPlayer);
      for (const seed of SEEDS) {
        const aiMove = chooseAiMove(board, diff, seed);
        expect(valid).toContain(aiMove);
      }
    }
  });

  it('defines 5 Batu Seremban stages whose groups sum to 4', () => {
    expect(BATU_SEREMBAN_STAGES.length).toBe(5);
    BATU_SEREMBAN_STAGES.forEach((stage, idx) => {
      expect(stage.stageNumber).toBe(idx + 1);
      const sum = stage.groups.reduce((acc, n) => acc + n, 0);
      expect(sum).toBe(4);
      expect(stage.title.bm.trim().length).toBeGreaterThan(0);
      expect(stage.title.en.trim().length).toBeGreaterThan(0);
      expect(stage.instruction.bm.trim().length).toBeGreaterThan(0);
      expect(stage.instruction.en.trim().length).toBeGreaterThan(0);
    });
  });
});

describe('Logic Games Engine (Sudoku, Kilat Sifir, Arena OX)', () => {
  it('generateSudokuPuzzle produces valid 4x4 (easy/medium) and 6x6 (hard) solutions and detects conflicts accurately', () => {
    for (const diff of DIFFICULTIES) {
      const expectedSize = diff === 'hard' ? 6 : 4;
      for (const seed of [19, 88, 303]) {
        const puzzle = generateSudokuPuzzle(diff, seed);
        expect(puzzle.size).toBe(expectedSize);
        expect(isSudokuSolved(puzzle.solution, puzzle.size)).toBe(true);
        expect(isSudokuSolved(puzzle.grid, puzzle.size)).toBe(false);
        expect(findSudokuConflicts(puzzle.solution, puzzle.size).size).toBe(0);

        const { size, boxRows, boxCols, solution } = puzzle;

        // Every row has 1..size
        for (let r = 0; r < size; r += 1) {
          const rowSet = new Set(solution[r]);
          expect(rowSet.size).toBe(size);
          for (let v = 1; v <= size; v += 1) expect(rowSet.has(v)).toBe(true);
        }

        // Every column has 1..size
        for (let c = 0; c < size; c += 1) {
          const colSet = new Set(solution.map((row) => row[c]));
          expect(colSet.size).toBe(size);
          for (let v = 1; v <= size; v += 1) expect(colSet.has(v)).toBe(true);
        }

        // Every sub-box has 1..size
        for (let br = 0; br < size; br += boxRows) {
          for (let bc = 0; bc < size; bc += boxCols) {
            const boxSet = new Set<number>();
            for (let dr = 0; dr < boxRows; dr += 1) {
              for (let dc = 0; dc < boxCols; dc += 1) {
                boxSet.add(solution[br + dr][bc + dc]);
              }
            }
            expect(boxSet.size).toBe(size);
          }
        }

        // Inject duplicate in row 0 -> findSudokuConflicts flags both positions
        const broken = solution.map((r) => [...r]);
        broken[0][1] = broken[0][0];
        const conflicts = findSudokuConflicts(broken, size);
        expect(conflicts.has('0-0')).toBe(true);
        expect(conflicts.has('0-1')).toBe(true);
        expect(isSudokuSolved(broken, size)).toBe(false);
      }
    }
  });

  it('generateKilatQuestion produces 4 unique options with valid bilingual fields and zero NaN/undefined', () => {
    for (const diff of DIFFICULTIES) {
      for (let idx = 0; idx < 12; idx += 1) {
        const q = generateKilatQuestion(diff, 42, idx);
        expect(q.options.length).toBe(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);

        const fields = [
          q.expression,
          q.prompt.bm,
          q.prompt.en,
          q.explanation.bm,
          q.explanation.en,
          ...q.options,
        ];
        for (const field of fields) {
          expect(field.trim().length).toBeGreaterThan(0);
          expect(field).not.toMatch(/\bNaN\b|\bundefined\b/i);
        }
      }
    }
  });

  it('generateArenaOxQuestions produces 8 balanced statements (4 true, 4 false) with valid bilingual fields and zero NaN/undefined', () => {
    for (const diff of DIFFICULTIES) {
      for (const seed of SEEDS) {
        const questions = generateArenaOxQuestions(diff, seed);
        expect(questions.length).toBe(8);

        const trueCount = questions.filter((q) => q.isTrue).length;
        const falseCount = questions.filter((q) => !q.isTrue).length;
        expect(trueCount).toBe(4);
        expect(falseCount).toBe(4);

        for (const q of questions) {
          const fields = [
            q.statement.bm,
            q.statement.en,
            q.topic.bm,
            q.topic.en,
            q.explanation.bm,
            q.explanation.en,
            ...(q.mathExpr ? [q.mathExpr] : []),
          ];
          for (const field of fields) {
            expect(field.trim().length).toBeGreaterThan(0);
            expect(field).not.toMatch(/\bNaN\b|\bundefined\b/i);
          }
        }
      }
    }
  });
});

describe('Storage Guards & Interactive Arcade UI Flows', () => {
  it('switches Avatar on <QuestPage /> and persists avatarId to localStorage across readProgress()', () => {
    render(
      <AppProvider>
        <QuestPage />
      </AppProvider>
    );

    const harimauRadio = screen.getByRole('radio', { name: /Harimau/i });
    expect(harimauRadio).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(harimauRadio);
    expect(harimauRadio).toHaveAttribute('aria-checked', 'true');

    const persisted = readProgress();
    expect(persisted.quest.avatarId).toBe('harimau');
  });

  it('strips prototype-pollution keys from arcadeRecords while preserving and clamping valid records', () => {
    const rawPayload = JSON.stringify({
      quest: {
        avatarId: 'kancil',
        arcadeRecords: JSON.parse(
          '{"__proto__":{"bestScore":999,"bestStars":3,"plays":99},"constructor":{"bestScore":500,"bestStars":3,"plays":10},"prototype":{"bestScore":400,"bestStars":2,"plays":5},"congkak":{"bestScore":120,"bestStars":3,"plays":4,"lastPlayedAt":"2026-01-01"},"kira-epal":{"bestScore":-50,"bestStars":99,"plays":-3,"lastPlayedAt":12345}}'
        ),
      },
    });
    window.localStorage.setItem(STORAGE_KEY, rawPayload);

    const progress = readProgress();
    const records = progress.quest.arcadeRecords;

    expect(Object.prototype.hasOwnProperty.call(records, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(records, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(records, 'prototype')).toBe(false);

    expect(records['congkak']).toEqual({
      bestScore: 120,
      bestStars: 3,
      plays: 4,
      lastPlayedAt: '2026-01-01',
    });

    expect(records['kira-epal']).toEqual({
      bestScore: 0,
      bestStars: 1,
      plays: 0,
      lastPlayedAt: '',
    });
  });

  it('KiraEpalGame increments basket count when tapping an apple on the tree', () => {
    const onScoreChange = vi.fn();
    const onComplete = vi.fn();

    render(
      <KiraEpalGame
        difficulty="easy"
        seed={42}
        soundEnabled={false}
        avatarId="kira-bot"
        lang="bm"
        onScoreChange={onScoreChange}
        onComplete={onComplete}
      />
    );

    const initialTreeApples = screen.getAllByRole('button', { name: /Petik epal/i });
    const startCount = initialTreeApples.length;
    expect(startCount).toBeGreaterThan(0);

    fireEvent.click(initialTreeApples[0]);

    const afterTreeApples = screen.getAllByRole('button', { name: /Petik epal/i });
    expect(afterTreeApples.length).toBe(startCount - 1);

    const basketApples = screen.getAllByRole('button', { name: /Keluarkan epal/i });
    expect(basketApples.length).toBe(1);
  });

  it('CongkakGame updates seed count when clicking a playable hole', () => {
    vi.useFakeTimers();
    const onScoreChange = vi.fn();
    const onComplete = vi.fn();

    render(
      <CongkakGame
        difficulty="easy"
        seed={42}
        soundEnabled={false}
        avatarId="kancil"
        lang="bm"
        onScoreChange={onScoreChange}
        onComplete={onComplete}
      />
    );

    const hole1 = screen.getByRole('button', { name: /Pemain 1 Lubang 1, 5 biji/i });
    expect(hole1).toBeEnabled();

    fireEvent.click(hole1);
    act(() => {
      vi.advanceTimersByTime(100);
    });

    // After pickup frame fires at 40ms, hole 1 has 0 seeds
    expect(
      screen.getByRole('button', { name: /Pemain 1 Lubang 1, 0 biji/i })
    ).toBeInTheDocument();
  });

  it('SudokuMiniGame updates an empty grid cell when selected and digit clicked', () => {
    const onScoreChange = vi.fn();
    const onComplete = vi.fn();

    render(
      <SudokuMiniGame
        difficulty="easy"
        seed={42}
        soundEnabled={false}
        avatarId="enggang"
        lang="bm"
        onScoreChange={onScoreChange}
        onComplete={onComplete}
      />
    );

    const emptyCells = screen.getAllByRole('gridcell', { name: /kosong/i });
    expect(emptyCells.length).toBeGreaterThan(0);

    const targetCell = emptyCells[0];
    fireEvent.click(targetCell);
    expect(targetCell).toHaveAttribute('aria-selected', 'true');

    const digitBtn = screen.getByRole('button', { name: /^3$/ });
    fireEvent.click(digitBtn);

    expect(targetCell).toHaveTextContent('3');
  });

  it('ArenaOxGame displays feedback banner after clicking O or X pad', () => {
    const onScoreChange = vi.fn();
    const onComplete = vi.fn();

    render(
      <ArenaOxGame
        difficulty="easy"
        seed={42}
        soundEnabled={false}
        avatarId="harimau"
        lang="bm"
        onScoreChange={onScoreChange}
        onComplete={onComplete}
      />
    );

    const padO = screen.getByRole('button', { name: /Pilih O Betul/i });
    fireEvent.click(padO);

    expect(
      screen.getByText(/Tepat sekali!|Kurang tepat!|Kombo Mahkota Emas/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Pusingan Seterusnya|Lihat Keputusan/i })
    ).toBeInTheDocument();
  });
});
