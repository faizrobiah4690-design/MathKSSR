import {
  CheckCircle2,
  Eraser,
  Flame,
  Lightbulb,
  Pencil,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  findSudokuConflicts,
  generateSudokuPuzzle,
  getSudokuLogicCoach,
  isSudokuSolved,
  type SudokuLogicCoach,
} from '../../../data/logicGamesEngine';
import type { ArcadeStageFxHandle } from '../../../games/shared/arcadeCanvasEngine';
import { pickText } from '../../../i18n/ui';
import type { ArcadeDifficulty, AvatarId, BilingualText, Lang } from '../../../types/math';
import {
  playComboChime,
  playCorrectChime,
  playFeverIgnite,
  playGentleNudge,
  playPopSound,
  playStageVictory,
} from '../../../utils/sound';
import { PlayerAvatar } from '../PlayerAvatar';
import { LivingStageCanvas } from './LivingStageCanvas';

export interface ArcadeGameProps {
  difficulty: ArcadeDifficulty;
  seed: number;
  soundEnabled: boolean;
  avatarId: AvatarId;
  lang: Lang;
  onScoreChange: (score: number, roundLabel?: string) => void;
  onComplete: (result: {
    score: number;
    stars: 1 | 2 | 3;
    subtitle?: BilingualText;
    stats?: { label: BilingualText; value: string }[];
  }) => void;
}

function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

function countFilled(grid: number[][]): number {
  let filled = 0;
  for (const row of grid) {
    for (const val of row) {
      if (val > 0) filled += 1;
    }
  }
  return filled;
}

function firstEditableCell(givens: boolean[][]): { r: number; c: number } {
  for (let r = 0; r < givens.length; r += 1) {
    for (let c = 0; c < givens[r].length; c += 1) {
      if (!givens[r][c]) return { r, c };
    }
  }
  return { r: 0, c: 0 };
}

function getCompletedUnits(
  grid: number[][],
  size: 4 | 6,
  boxRows: number,
  boxCols: number
): Set<string> {
  const done = new Set<string>();

  for (let r = 0; r < size; r += 1) {
    const seen = new Set<number>();
    let ok = true;
    for (let c = 0; c < size; c += 1) {
      const v = grid[r]?.[c] ?? 0;
      if (v < 1 || v > size || seen.has(v)) {
        ok = false;
        break;
      }
      seen.add(v);
    }
    if (ok) done.add(`r-${r}`);
  }

  for (let c = 0; c < size; c += 1) {
    const seen = new Set<number>();
    let ok = true;
    for (let r = 0; r < size; r += 1) {
      const v = grid[r]?.[c] ?? 0;
      if (v < 1 || v > size || seen.has(v)) {
        ok = false;
        break;
      }
      seen.add(v);
    }
    if (ok) done.add(`c-${c}`);
  }

  const boxesPerRow = size / boxCols;
  for (let br = 0; br < size; br += boxRows) {
    for (let bc = 0; bc < size; bc += boxCols) {
      const seen = new Set<number>();
      let ok = true;
      for (let dr = 0; dr < boxRows; dr += 1) {
        for (let dc = 0; dc < boxCols; dc += 1) {
          const v = grid[br + dr]?.[bc + dc] ?? 0;
          if (v < 1 || v > size || seen.has(v)) {
            ok = false;
            break;
          }
          seen.add(v);
        }
        if (!ok) break;
      }
      if (ok) {
        const boxIdx = (br / boxRows) * boxesPerRow + bc / boxCols;
        done.add(`b-${boxIdx}`);
      }
    }
  }

  return done;
}

export function SudokuMiniGame({
  difficulty,
  seed,
  soundEnabled,
  avatarId,
  lang,
  onScoreChange,
  onComplete,
}: ArcadeGameProps) {
  const puzzle = useMemo(() => generateSudokuPuzzle(difficulty, seed), [difficulty, seed]);
  const [grid, setGrid] = useState<number[][]>(() => cloneGrid(puzzle.grid));
  const [notes, setNotes] = useState<Record<string, number[]>>({});
  const [pencilMode, setPencilMode] = useState(false);
  const [selected, setSelected] = useState<{ r: number; c: number }>(() =>
    firstEditableCell(puzzle.givens)
  );
  const [hintsUsed, setHintsUsed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [unitBonus, setUnitBonus] = useState(0);
  const [coachTip, setCoachTip] = useState<SudokuLogicCoach | null>(null);
  const [solved, setSolved] = useState(false);

  const fxRef = useRef<ArcadeStageFxHandle | null>(null);
  const completeTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const rewardedUnitsRef = useRef<Set<string>>(new Set());

  const clearTimers = useCallback(() => {
    if (completeTimerRef.current !== null) {
      window.clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return clearTimers;
  }, [clearTimers]);

  // Reset when puzzle changes (new difficulty or replay seed)
  useEffect(() => {
    clearTimers();
    completedRef.current = false;
    rewardedUnitsRef.current = getCompletedUnits(
      puzzle.grid,
      puzzle.size,
      puzzle.boxRows,
      puzzle.boxCols
    );
    setGrid(cloneGrid(puzzle.grid));
    setNotes({});
    setPencilMode(false);
    setSelected(firstEditableCell(puzzle.givens));
    setHintsUsed(0);
    setMistakes(0);
    setStreak(0);
    setUnitBonus(0);
    setCoachTip(null);
    setSolved(false);
  }, [puzzle, clearTimers]);

  const conflicts = useMemo(
    () => findSudokuConflicts(grid, puzzle.size),
    [grid, puzzle.size]
  );

  const totalCells = puzzle.size * puzzle.size;
  const filledCount = useMemo(() => countFilled(grid), [grid]);
  const givensCount = useMemo(
    () => puzzle.givens.reduce((sum, row) => sum + row.filter(Boolean).length, 0),
    [puzzle.givens]
  );
  const editableTotal = Math.max(1, totalCells - givensCount);
  const editableFilled = Math.max(0, filledCount - givensCount);

  const currentScore = useMemo(() => {
    const base = editableFilled * (puzzle.size === 6 ? 12 : 18) + unitBonus;
    const penalty = hintsUsed * 12 + mistakes * 6;
    return Math.max(0, base - penalty);
  }, [editableFilled, puzzle.size, unitBonus, hintsUsed, mistakes]);

  useEffect(() => {
    onScoreChange(currentScore, `${filledCount}/${totalCells}`);
  }, [currentScore, filledCount, totalCells, onScoreChange]);

  const triggerSolved = useCallback(
    (finalHints: number, finalMistakes: number, finalUnitBonus: number) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setSolved(true);
      playStageVictory(soundEnabled);
      fxRef.current?.shockwave(0.5, 0.45, '#f59e0b');
      fxRef.current?.burst(0.5, 0.42, '#34d399', 26, 'confetti');

      const bonus = puzzle.size === 6 ? 120 : 80;
      const rawScore =
        editableTotal * (puzzle.size === 6 ? 12 : 18) +
        bonus +
        finalUnitBonus -
        finalHints * 12 -
        finalMistakes * 6;
      const finalScore = Math.max(40, rawScore);
      const stars: 1 | 2 | 3 =
        finalHints === 0 && finalMistakes <= 1
          ? 3
          : finalHints <= 2 && finalMistakes <= 4
            ? 2
            : 1;

      completeTimerRef.current = window.setTimeout(() => {
        onComplete({
          score: finalScore,
          stars,
          subtitle:
            stars === 3
              ? {
                  bm: 'Menara Logik ditawan! Grid selesai tanpa petunjuk.',
                  en: 'Logic Tower conquered! Solved cleanly with zero hints.',
                }
              : {
                  bm: 'Syabas! Semua baris, lajur, dan kotak unik sepenuhnya.',
                  en: 'Well done! Every row, column, and box is unique.',
                },
          stats: [
            {
              label: { bm: 'Saiz Grid', en: 'Grid Size' },
              value: `${puzzle.size}×${puzzle.size}`,
            },
            {
              label: { bm: 'Bonus Unit', en: 'Unit Bonus' },
              value: `+${finalUnitBonus}`,
            },
            {
              label: { bm: 'Silap', en: 'Conflicts' },
              value: String(finalMistakes),
            },
          ],
        });
      }, 750);
    },
    [soundEnabled, puzzle.size, editableTotal, onComplete]
  );

  const checkUnitCompletions = useCallback(
    (nextGrid: number[][], r: number, c: number, nextStreak: number): number => {
      const doneNow = getCompletedUnits(
        nextGrid,
        puzzle.size,
        puzzle.boxRows,
        puzzle.boxCols
      );
      const newlyCompleted: string[] = [];
      for (const key of doneNow) {
        if (!rewardedUnitsRef.current.has(key)) {
          rewardedUnitsRef.current.add(key);
          newlyCompleted.push(key);
        }
      }
      if (newlyCompleted.length === 0) return 0;

      const addedBonus = newlyCompleted.length * 20;
      const normX = 0.25 + (c / Math.max(1, puzzle.size - 1)) * 0.5;
      const normY = 0.3 + (r / Math.max(1, puzzle.size - 1)) * 0.4;
      const firstKey = newlyCompleted[0]!;
      const label = firstKey.startsWith('r-')
        ? lang === 'bm'
          ? 'BARIS LENGKAP! +20'
          : 'ROW COMPLETE! +20'
        : firstKey.startsWith('c-')
          ? lang === 'bm'
            ? 'LAJUR LENGKAP! +20'
            : 'COLUMN COMPLETE! +20'
          : lang === 'bm'
            ? 'KOTAK LENGKAP! +20'
            : 'BOX COMPLETE! +20';

      fxRef.current?.shockwave(normX, normY, '#14b8a6');
      fxRef.current?.burst(normX, normY, '#fbbf24', 18, 'star');
      fxRef.current?.floatText(normX, Math.max(0.18, normY - 0.08), label, '#0d9488');
      playComboChime(Math.max(1, nextStreak), soundEnabled);

      return addedBonus;
    },
    [puzzle.size, puzzle.boxRows, puzzle.boxCols, lang, soundEnabled]
  );

  const prunePeerNotes = useCallback(
    (prev: Record<string, number[]>, r: number, c: number, val: number) => {
      const next: Record<string, number[]> = { ...prev };
      delete next[`${r}-${c}`];
      const startR = Math.floor(r / puzzle.boxRows) * puzzle.boxRows;
      const startC = Math.floor(c / puzzle.boxCols) * puzzle.boxCols;
      for (const key of Object.keys(next)) {
        const [kr, kc] = key.split('-').map(Number);
        const sameRow = kr === r;
        const sameCol = kc === c;
        const sameBox =
          kr >= startR &&
          kr < startR + puzzle.boxRows &&
          kc >= startC &&
          kc < startC + puzzle.boxCols;
        if (sameRow || sameCol || sameBox) {
          const filtered = next[key].filter((d) => d !== val);
          if (filtered.length > 0) {
            next[key] = filtered;
          } else {
            delete next[key];
          }
        }
      }
      return next;
    },
    [puzzle.boxRows, puzzle.boxCols]
  );

  const applyValue = useCallback(
    (val: number, forceReal = false) => {
      if (solved || completedRef.current) return;
      const { r, c } = selected;
      if (puzzle.givens[r]?.[c]) {
        playGentleNudge(soundEnabled);
        return;
      }

      // Pencil mark toggle when Nota Pensel mode is active
      if (pencilMode && !forceReal) {
        const key = `${r}-${c}`;
        if (grid[r]?.[c] !== 0 && val !== 0) {
          playGentleNudge(soundEnabled);
          return;
        }
        if (val === 0) {
          setNotes((prev) => {
            if (!prev[key]) return prev;
            const copy = { ...prev };
            delete copy[key];
            return copy;
          });
          playPopSound(soundEnabled);
          return;
        }
        setNotes((prev) => {
          const current = prev[key] ?? [];
          const has = current.includes(val);
          const updated = has
            ? current.filter((d) => d !== val)
            : [...current, val].sort((a, b) => a - b);
          const copy = { ...prev };
          if (updated.length > 0) {
            copy[key] = updated;
          } else {
            delete copy[key];
          }
          return copy;
        });
        playPopSound(soundEnabled);
        return;
      }

      const next = cloneGrid(grid);
      next[r][c] = val;
      setGrid(next);

      if (coachTip && coachTip.r === r && coachTip.c === c) {
        setCoachTip(null);
      }

      if (val === 0) {
        playPopSound(soundEnabled);
        return;
      }

      setNotes((prev) => prunePeerNotes(prev, r, c, val));

      const nextConflicts = findSudokuConflicts(next, puzzle.size);
      const cellHasConflict = nextConflicts.has(`${r}-${c}`);
      const nextMistakes = cellHasConflict ? mistakes + 1 : mistakes;
      let nextUnitBonus = unitBonus;

      if (cellHasConflict) {
        setMistakes(nextMistakes);
        setStreak(0);
        playGentleNudge(soundEnabled);
        fxRef.current?.shake(0.18);
      } else {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        if (nextStreak === 3) {
          playFeverIgnite(soundEnabled);
        }
        const addedBonus = checkUnitCompletions(next, r, c, nextStreak);
        if (addedBonus > 0) {
          nextUnitBonus += addedBonus;
          setUnitBonus(nextUnitBonus);
        } else {
          playPopSound(soundEnabled);
        }
      }

      if (isSudokuSolved(next, puzzle.size)) {
        triggerSolved(hintsUsed, nextMistakes, nextUnitBonus);
      }
    },
    [
      solved,
      selected,
      puzzle.givens,
      puzzle.size,
      pencilMode,
      grid,
      coachTip,
      mistakes,
      unitBonus,
      streak,
      hintsUsed,
      soundEnabled,
      prunePeerNotes,
      checkUnitCompletions,
      triggerSolved,
    ]
  );

  const handleLogicCoach = useCallback(() => {
    if (solved || completedRef.current) return;
    const tip = getSudokuLogicCoach(grid, puzzle);
    if (!tip) return;
    setSelected({ r: tip.r, c: tip.c });
    setCoachTip(tip);
    playCorrectChime(soundEnabled);
    const normX = 0.25 + (tip.c / Math.max(1, puzzle.size - 1)) * 0.5;
    const normY = 0.3 + (tip.r / Math.max(1, puzzle.size - 1)) * 0.4;
    fxRef.current?.shockwave(normX, normY, '#f59e0b');
  }, [solved, grid, puzzle, soundEnabled]);

  const handleApplyCoachDigit = useCallback(() => {
    if (!coachTip || solved || completedRef.current) return;
    const { r, c, value } = coachTip;
    const next = cloneGrid(grid);
    next[r][c] = value;
    const nextHints = hintsUsed + 1;
    setGrid(next);
    setNotes((prev) => prunePeerNotes(prev, r, c, value));
    setHintsUsed(nextHints);
    setCoachTip(null);
    const addedBonus = checkUnitCompletions(next, r, c, streak);
    const nextUnitBonus = unitBonus + addedBonus;
    if (addedBonus > 0) setUnitBonus(nextUnitBonus);
    playCorrectChime(soundEnabled);
    if (isSudokuSolved(next, puzzle.size)) {
      triggerSolved(nextHints, mistakes, nextUnitBonus);
    }
  }, [
    coachTip,
    solved,
    grid,
    hintsUsed,
    prunePeerNotes,
    checkUnitCompletions,
    streak,
    unitBonus,
    soundEnabled,
    puzzle.size,
    triggerSolved,
    mistakes,
  ]);

  const handleResetBoard = useCallback(() => {
    clearTimers();
    completedRef.current = false;
    rewardedUnitsRef.current = getCompletedUnits(
      puzzle.grid,
      puzzle.size,
      puzzle.boxRows,
      puzzle.boxCols
    );
    setGrid(cloneGrid(puzzle.grid));
    setNotes({});
    setPencilMode(false);
    setSelected(firstEditableCell(puzzle.givens));
    setHintsUsed(0);
    setMistakes(0);
    setStreak(0);
    setUnitBonus(0);
    setCoachTip(null);
    setSolved(false);
    playPopSound(soundEnabled);
  }, [clearTimers, puzzle, soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (solved) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setPencilMode((prev) => !prev);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected((prev) => ({ r: (prev.r - 1 + puzzle.size) % puzzle.size, c: prev.c }));
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected((prev) => ({ r: (prev.r + 1) % puzzle.size, c: prev.c }));
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelected((prev) => ({ r: prev.r, c: (prev.c - 1 + puzzle.size) % puzzle.size }));
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelected((prev) => ({ r: prev.r, c: (prev.c + 1) % puzzle.size }));
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        applyValue(0);
        return;
      }
      const num = Number(e.key);
      if (Number.isInteger(num) && num >= 1 && num <= puzzle.size) {
        e.preventDefault();
        applyValue(num);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [solved, puzzle.size, applyValue]);

  const selectedBoxR = Math.floor(selected.r / puzzle.boxRows);
  const selectedBoxC = Math.floor(selected.c / puzzle.boxCols);
  const coachBoxR = coachTip ? Math.floor(coachTip.r / puzzle.boxRows) : -1;
  const coachBoxC = coachTip ? Math.floor(coachTip.c / puzzle.boxCols) : -1;
  const digits = Array.from({ length: puzzle.size }, (_, i) => i + 1);

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-md)] sm:p-5">
      <LivingStageCanvas
        theme="logic-tower"
        fever={streak >= 3}
        fxRef={fxRef}
      />

      <div className="relative z-10 space-y-4">
        {/* Top helper strip */}
        <div className="rounded-3xl bg-[var(--bg-surface)]/85 p-3.5 backdrop-blur-sm sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <PlayerAvatar
                avatarId={avatarId}
                size={40}
                mood={solved ? 'cheer' : conflicts.size > 0 ? 'coach' : 'think'}
                crowned={solved}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {solved
                      ? lang === 'bm'
                        ? 'Tahniah! Sudoku Selesai!'
                        : 'Awesome! Sudoku Solved!'
                      : lang === 'bm'
                        ? `Sudoku ${puzzle.size}×${puzzle.size}: Isi 1 hingga ${puzzle.size}`
                        : `${puzzle.size}×${puzzle.size} Sudoku: Fill 1 to ${puzzle.size}`}
                  </p>
                  {streak >= 3 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--accent-amber)] tabular-nums arcade-fever-pulse">
                      <Flame aria-hidden="true" className="h-3 w-3" />
                      <span>x{streak}</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  {lang === 'bm'
                    ? `Tiada ulangan di baris, lajur & kotak ${puzzle.boxRows}×${puzzle.boxCols}.`
                    : `No repeats in any row, column, or ${puzzle.boxRows}×${puzzle.boxCols} box.`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold tabular-nums">
              {unitBonus > 0 && (
                <span className="rounded-xl bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand-strong)]">
                  +{unitBonus}
                </span>
              )}
              <span className="rounded-xl bg-[var(--bg-subtle)] px-2.5 py-1 text-[var(--text-secondary)]">
                {lang === 'bm' ? 'Petunjuk' : 'Hints'}: {hintsUsed}
              </span>
              <span
                className={`rounded-xl px-2.5 py-1 ${
                  conflicts.size > 0
                    ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {lang === 'bm' ? 'Silap' : 'Conflicts'}: {mistakes}
              </span>
            </div>
          </div>
        </div>

        {/* Sudoku Grid (guaranteed to fit within 358px on mobile) */}
        <div
          style={{
            boxShadow: 'inset 0 2px 8px rgba(15,23,42,0.08)',
          }}
          className="rounded-3xl bg-[var(--bg-surface)]/75 p-3 backdrop-blur-sm sm:p-5"
        >
          <div
            role="grid"
            aria-label={
              lang === 'bm'
                ? `Grid Sudoku ${puzzle.size} kali ${puzzle.size}`
                : `${puzzle.size} by ${puzzle.size} Sudoku grid`
            }
            style={{
              boxShadow:
                '0 12px 26px rgba(15,23,42,0.16), 0 0 0 3px var(--bg-surface), 0 0 0 5px var(--border-subtle)',
            }}
            className={`mx-auto grid w-full overflow-hidden rounded-2xl border-[3px] border-[var(--text-primary)] bg-[var(--bg-surface)] ${
              puzzle.size === 4
                ? 'max-w-[308px] grid-cols-4 sm:max-w-[344px]'
                : 'max-w-[324px] grid-cols-6 sm:max-w-[396px]'
            }`}
          >
            {grid.map((row, r) => (
              <div key={r} role="row" className="contents">
                {row.map((val, c) => {
                  const isGiven = puzzle.givens[r][c];
                  const isSelected = selected.r === r && selected.c === c;
                  const isCoachTarget = coachTip?.r === r && coachTip?.c === c;
                  const inCoachScope = Boolean(
                    coachTip &&
                      !isCoachTarget &&
                      ((coachTip.scope === 'row' && coachTip.r === r) ||
                        (coachTip.scope === 'col' && coachTip.c === c) ||
                        (coachTip.scope === 'box' &&
                          Math.floor(r / puzzle.boxRows) === coachBoxR &&
                          Math.floor(c / puzzle.boxCols) === coachBoxC) ||
                        (coachTip.scope === 'naked-single' &&
                          (coachTip.r === r ||
                            coachTip.c === c ||
                            (Math.floor(r / puzzle.boxRows) === coachBoxR &&
                              Math.floor(c / puzzle.boxCols) === coachBoxC))))
                  );
                  const inConflict = conflicts.has(`${r}-${c}`);
                  const inSameRow = selected.r === r;
                  const inSameCol = selected.c === c;
                  const inSameBox =
                    Math.floor(r / puzzle.boxRows) === selectedBoxR &&
                    Math.floor(c / puzzle.boxCols) === selectedBoxC;
                  const isPeer = !isSelected && (inSameRow || inSameCol || inSameBox);
                  const cellNotes = val === 0 ? notes[`${r}-${c}`] ?? [] : [];

                  const thickTop = r > 0 && r % puzzle.boxRows === 0;
                  const thickLeft = c > 0 && c % puzzle.boxCols === 0;

                  let bgColor = 'var(--bg-surface)';
                  let textColor = 'var(--brand-strong)';
                  if (inConflict) {
                    bgColor = 'var(--danger-soft)';
                    textColor = 'var(--danger)';
                  } else if (isCoachTarget) {
                    bgColor = 'var(--accent-amber-soft)';
                    textColor = 'var(--accent-amber)';
                  } else if (isSelected) {
                    bgColor = 'var(--brand-soft)';
                    textColor = isGiven ? 'var(--text-primary)' : 'var(--brand-strong)';
                  } else if (inCoachScope) {
                    bgColor = 'var(--accent-amber-soft)';
                    textColor = isGiven ? 'var(--text-primary)' : 'var(--accent-amber)';
                  } else if (isGiven) {
                    bgColor = isPeer ? 'var(--bg-subtle)' : 'var(--bg-canvas)';
                    textColor = 'var(--text-primary)';
                  } else if (isPeer) {
                    bgColor = 'var(--bg-subtle)';
                  }

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      role="gridcell"
                      aria-label={
                        lang === 'bm'
                          ? `Baris ${r + 1} Lajur ${c + 1}, ${val === 0 ? 'kosong' : val}${isGiven ? ', tetap' : ''}`
                          : `Row ${r + 1} Column ${c + 1}, ${val === 0 ? 'empty' : val}${isGiven ? ', given' : ''}`
                      }
                      aria-selected={isSelected}
                      onClick={() => {
                        setSelected({ r, c });
                        playPopSound(soundEnabled);
                      }}
                      style={{
                        backgroundColor: bgColor,
                        color: textColor,
                        borderTopWidth: thickTop ? '3px' : r === 0 ? '0px' : '1px',
                        borderLeftWidth: thickLeft ? '3px' : c === 0 ? '0px' : '1px',
                        borderTopColor: thickTop ? 'var(--text-primary)' : 'var(--border-subtle)',
                        borderLeftColor: thickLeft ? 'var(--text-primary)' : 'var(--border-subtle)',
                        borderRightWidth: '0px',
                        borderBottomWidth: '0px',
                        boxShadow: isSelected
                          ? 'inset 0 0 0 2px var(--brand-primary), inset 0 2px 10px rgba(13,148,136,0.22)'
                          : isGiven && !inConflict
                            ? 'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -2px 3px rgba(15,23,42,0.08)'
                            : undefined,
                      }}
                      className={`relative flex aspect-square min-w-0 items-center justify-center border-solid font-display tabular-nums transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-primary)] ${
                        puzzle.size === 4 ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-2xl'
                      } ${isGiven ? 'font-extrabold' : 'font-bold'} ${
                        isSelected ? 'z-10 ring-2 ring-inset ring-[var(--brand-primary)]' : ''
                      } ${inConflict ? 'quest-nudge' : ''}`}
                    >
                      {val > 0 ? (
                        val
                      ) : cellNotes.length > 0 ? (
                        <span
                          aria-hidden="true"
                          className={`grid h-full w-full p-0.5 leading-none ${
                            puzzle.size === 4 ? 'grid-cols-2 grid-rows-2' : 'grid-cols-3 grid-rows-2'
                          }`}
                        >
                          {digits.map((d) => (
                            <span
                              key={d}
                              className="flex items-center justify-center text-[9px] font-bold text-[var(--text-secondary)] sm:text-[10px]"
                            >
                              {cellNotes.includes(d) ? d : ''}
                            </span>
                          ))}
                        </span>
                      ) : (
                        ''
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Smart Logic Coach Card */}
          {coachTip && (
            <div
              role="status"
              aria-live="polite"
              className="quest-pop mt-3 rounded-2xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-3 text-xs font-medium text-[var(--text-primary)] sm:p-3.5 sm:text-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-start gap-2">
                  <Lightbulb aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
                  <div className="min-w-0">
                    <p className="font-extrabold text-[var(--accent-amber)]">
                      {pickText(coachTip.title, lang)}
                    </p>
                    <p className="mt-0.5">{pickText(coachTip.explanation, lang)}</p>
                    {coachTip.eliminated.length > 0 && (
                      <p className="mt-1 text-[11px] font-bold text-[var(--text-secondary)]">
                        {lang === 'bm' ? 'Digit dihapuskan:' : 'Eliminated:'}{' '}
                        {coachTip.eliminated.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoachDigit}
                  className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl bg-[var(--brand-primary)] px-3.5 py-2 text-xs font-extrabold text-[var(--bg-surface)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-amber)]"
                >
                  {lang === 'bm' ? 'Isi Digit Ini' : 'Apply Digit'}
                </button>
              </div>
            </div>
          )}

          {conflicts.size > 0 && !coachTip && (
            <div className="quest-pop mt-3 flex items-center gap-2 rounded-2xl border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-2 text-xs font-semibold text-[var(--danger)] sm:text-sm">
              <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>
                {lang === 'bm'
                  ? 'Ada nombor berulang dalam baris, lajur, atau kotak yang sama. Semak petak merah!'
                  : 'Duplicate number in the same row, column, or box. Check the highlighted squares!'}
              </span>
            </div>
          )}

          {solved && (
            <div className="quest-pop mt-3 flex items-center justify-center gap-2 rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-3 py-2.5 text-sm font-bold text-[var(--brand-strong)]">
              <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span>
                {lang === 'bm' ? 'Hebat! Grid lengkap dan tepat!' : 'Brilliant! Grid complete and exact!'}
              </span>
            </div>
          )}
        </div>

        {/* Chunky Number Pad + Pencil Marks & Logic Coach */}
        <div className="space-y-3 rounded-3xl bg-[var(--bg-surface)]/85 p-3 backdrop-blur-sm sm:p-4">
          <div
            className={`mx-auto grid max-w-md gap-2 ${
              puzzle.size === 4 ? 'grid-cols-5' : 'grid-cols-4 sm:grid-cols-7'
            }`}
          >
            {digits.map((num) => (
              <button
                key={num}
                type="button"
                disabled={solved || puzzle.givens[selected.r]?.[selected.c]}
                onClick={() => applyValue(num)}
                className={`quest-btn-3d flex h-12 min-h-[44px] min-w-0 items-center justify-center rounded-xl border font-display text-lg font-extrabold hover:bg-[var(--brand-soft)] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)] ${
                  pencilMode
                    ? 'border-[var(--accent-amber)] border-b-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    : 'border-[var(--border-subtle)] border-b-[var(--brand-primary)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              disabled={solved || puzzle.givens[selected.r]?.[selected.c]}
              onClick={() => applyValue(0)}
              aria-label={lang === 'bm' ? 'Padam nombor' : 'Clear cell'}
              className="quest-btn-3d flex h-12 min-h-[44px] min-w-0 items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] border-b-[var(--text-secondary)] bg-[var(--bg-canvas)] px-2 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
            >
              <Eraser aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">{lang === 'bm' ? 'Padam' : 'Clear'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={solved}
              aria-pressed={pencilMode}
              onClick={() => {
                setPencilMode((prev) => !prev);
                playPopSound(soundEnabled);
              }}
              className={`quest-btn-3d inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-extrabold disabled:opacity-45 sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)] ${
                pencilMode
                  ? 'border-[var(--accent-amber)] border-b-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                  : 'border-[var(--border-subtle)] border-b-[var(--text-secondary)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              <Pencil aria-hidden="true" className="h-4 w-4" />
              <span>{lang === 'bm' ? 'Nota Pensel' : 'Pencil Notes'}</span>
            </button>

            <button
              type="button"
              disabled={solved}
              onClick={handleLogicCoach}
              className="quest-btn-3d inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[var(--accent-amber)] border-b-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3.5 py-2 text-xs font-extrabold text-[var(--accent-amber)] disabled:opacity-45 sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
            >
              <Lightbulb aria-hidden="true" className="h-4 w-4" />
              <span>{lang === 'bm' ? 'Jurulatih Logik' : 'Logic Coach'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetBoard}
              className="quest-btn-3d inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] border-b-[var(--text-secondary)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              <span>{lang === 'bm' ? 'Kosongkan Grid' : 'Reset Grid'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
