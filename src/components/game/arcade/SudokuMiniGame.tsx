import {
  CheckCircle2,
  Eraser,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  findSudokuConflicts,
  generateSudokuPuzzle,
  getSudokuHint,
  isSudokuSolved,
  type SudokuHint,
} from '../../../data/logicGamesEngine';
import { pickText } from '../../../i18n/ui';
import type { ArcadeDifficulty, AvatarId, BilingualText, Lang } from '../../../types/math';
import {
  playCorrectChime,
  playGentleNudge,
  playPopSound,
  playStageVictory,
} from '../../../utils/sound';
import { PlayerAvatar } from '../PlayerAvatar';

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
  const [selected, setSelected] = useState<{ r: number; c: number }>(() =>
    firstEditableCell(puzzle.givens)
  );
  const [hintsUsed, setHintsUsed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [activeHint, setActiveHint] = useState<SudokuHint | null>(null);
  const [solved, setSolved] = useState(false);

  const completeTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);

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
    setGrid(cloneGrid(puzzle.grid));
    setSelected(firstEditableCell(puzzle.givens));
    setHintsUsed(0);
    setMistakes(0);
    setActiveHint(null);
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
    const base = editableFilled * (puzzle.size === 6 ? 12 : 18);
    const penalty = hintsUsed * 12 + mistakes * 6;
    return Math.max(0, base - penalty);
  }, [editableFilled, puzzle.size, hintsUsed, mistakes]);

  useEffect(() => {
    onScoreChange(
      currentScore,
      `${filledCount}/${totalCells}`
    );
  }, [currentScore, filledCount, totalCells, onScoreChange]);

  const triggerSolved = useCallback(
    (finalHints: number, finalMistakes: number) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setSolved(true);
      playStageVictory(soundEnabled);

      const bonus = puzzle.size === 6 ? 120 : 80;
      const rawScore = editableTotal * (puzzle.size === 6 ? 12 : 18) + bonus - finalHints * 12 - finalMistakes * 6;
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
                  bm: 'Logik tajam! Grid diselesaikan tanpa petunjuk.',
                  en: 'Razor-sharp logic! Solved cleanly with zero hints.',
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
              label: { bm: 'Petunjuk', en: 'Hints' },
              value: String(finalHints),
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

  const applyValue = useCallback(
    (val: number) => {
      if (solved || completedRef.current) return;
      const { r, c } = selected;
      if (puzzle.givens[r]?.[c]) {
        playGentleNudge(soundEnabled);
        return;
      }

      const next = cloneGrid(grid);
      next[r][c] = val;
      setGrid(next);

      if (activeHint && activeHint.r === r && activeHint.c === c) {
        setActiveHint(null);
      }

      if (val === 0) {
        playPopSound(soundEnabled);
        return;
      }

      const nextConflicts = findSudokuConflicts(next, puzzle.size);
      const cellHasConflict = nextConflicts.has(`${r}-${c}`);
      const nextMistakes = cellHasConflict ? mistakes + 1 : mistakes;
      if (cellHasConflict) {
        setMistakes(nextMistakes);
        playGentleNudge(soundEnabled);
      } else {
        playPopSound(soundEnabled);
      }

      if (isSudokuSolved(next, puzzle.size)) {
        triggerSolved(hintsUsed, nextMistakes);
      }
    },
    [
      solved,
      selected,
      puzzle.givens,
      puzzle.size,
      grid,
      activeHint,
      mistakes,
      hintsUsed,
      soundEnabled,
      triggerSolved,
    ]
  );

  const handleHint = useCallback(() => {
    if (solved || completedRef.current) return;
    const hint = getSudokuHint(grid, puzzle.solution, puzzle.size);
    if (!hint) return;

    const next = cloneGrid(grid);
    next[hint.r][hint.c] = hint.value;
    const nextHints = hintsUsed + 1;

    setSelected({ r: hint.r, c: hint.c });
    setGrid(next);
    setActiveHint(hint);
    setHintsUsed(nextHints);
    playCorrectChime(soundEnabled);

    if (isSudokuSolved(next, puzzle.size)) {
      triggerSolved(nextHints, mistakes);
    }
  }, [solved, grid, puzzle.solution, puzzle.size, hintsUsed, mistakes, soundEnabled, triggerSolved]);

  const handleResetBoard = useCallback(() => {
    clearTimers();
    completedRef.current = false;
    setGrid(cloneGrid(puzzle.grid));
    setSelected(firstEditableCell(puzzle.givens));
    setHintsUsed(0);
    setMistakes(0);
    setActiveHint(null);
    setSolved(false);
    playPopSound(soundEnabled);
  }, [clearTimers, puzzle.grid, puzzle.givens, soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (solved) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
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
  const digits = Array.from({ length: puzzle.size }, (_, i) => i + 1);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-sm)] sm:p-5">
        {/* Top helper strip */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <PlayerAvatar
              avatarId={avatarId}
              size={38}
              mood={solved ? 'cheer' : conflicts.size > 0 ? 'coach' : 'think'}
              crowned={solved}
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                {solved
                  ? lang === 'bm'
                    ? 'Tahniah! Sudoku Selesai!'
                    : 'Awesome! Sudoku Solved!'
                  : lang === 'bm'
                    ? `Sudoku ${puzzle.size}×${puzzle.size}: Isi 1 hingga ${puzzle.size}`
                    : `${puzzle.size}×${puzzle.size} Sudoku: Fill 1 to ${puzzle.size}`}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {lang === 'bm'
                  ? `Tiada ulangan di baris, lajur & kotak ${puzzle.boxRows}×${puzzle.boxCols}.`
                  : `No repeats in any row, column, or ${puzzle.boxRows}×${puzzle.boxCols} box.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
            <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[var(--text-secondary)]">
              {lang === 'bm' ? 'Petunjuk' : 'Hints'}: {hintsUsed}
            </span>
            <span
              className={`rounded-lg border px-2.5 py-1 ${
                conflicts.size > 0
                  ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {lang === 'bm' ? 'Silap' : 'Conflicts'}: {mistakes}
            </span>
          </div>
        </div>

        {/* Sudoku Grid (guaranteed to fit comfortably within 358px on mobile) */}
        <div
          style={{
            backgroundImage:
              'linear-gradient(145deg, var(--bg-subtle) 0%, var(--bg-canvas) 100%)',
            boxShadow: 'inset 0 2px 6px rgba(15,23,42,0.08)',
          }}
          className="quest-playmat rounded-2xl border-2 border-[var(--border-subtle)] p-3 sm:p-5"
        >
          <div
            role="grid"
            aria-label={lang === 'bm' ? `Grid Sudoku ${puzzle.size} kali ${puzzle.size}` : `${puzzle.size} by ${puzzle.size} Sudoku grid`}
            style={{
              boxShadow:
                '0 10px 24px rgba(15,23,42,0.16), 0 0 0 3px var(--bg-surface), 0 0 0 5px var(--border-subtle)',
            }}
            className={`mx-auto grid w-full overflow-hidden rounded-xl border-[3px] border-[var(--text-primary)] bg-[var(--bg-surface)] ${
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
                const isHintCell = activeHint?.r === r && activeHint?.c === c;
                const inConflict = conflicts.has(`${r}-${c}`);
                const inSameRow = selected.r === r;
                const inSameCol = selected.c === c;
                const inSameBox =
                  Math.floor(r / puzzle.boxRows) === selectedBoxR &&
                  Math.floor(c / puzzle.boxCols) === selectedBoxC;
                const isPeer = !isSelected && (inSameRow || inSameCol || inSameBox);

                const thickTop = r > 0 && r % puzzle.boxRows === 0;
                const thickLeft = c > 0 && c % puzzle.boxCols === 0;

                let bgColor = 'var(--bg-surface)';
                let textColor = 'var(--brand-strong)';
                if (inConflict) {
                  bgColor = 'var(--danger-soft)';
                  textColor = 'var(--danger)';
                } else if (isSelected) {
                  bgColor = 'var(--brand-soft)';
                  textColor = isGiven ? 'var(--text-primary)' : 'var(--brand-strong)';
                } else if (isHintCell) {
                  bgColor = 'var(--accent-amber-soft)';
                  textColor = 'var(--accent-amber)';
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
                    className={`relative flex aspect-square min-w-0 items-center justify-center border-solid font-display tabular-nums transition-transform active:scale-95 ${
                      puzzle.size === 4 ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-2xl'
                    } ${isGiven ? 'font-extrabold' : 'font-bold'} ${
                      isSelected ? 'z-10 ring-2 ring-inset ring-[var(--brand-primary)]' : ''
                    } ${inConflict ? 'quest-nudge' : ''}`}
                  >
                    {val > 0 ? val : ''}
                  </button>
                );
              })}
              </div>
            ))}
          </div>
        </div>

        {/* Live Hint / Status Banner */}
        {activeHint && (
          <div className="quest-pop mt-3 flex items-start gap-2.5 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-3 text-xs font-medium text-[var(--text-primary)] sm:text-sm">
            <Lightbulb aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
            <p className="min-w-0">{pickText(activeHint.reason, lang)}</p>
          </div>
        )}

        {conflicts.size > 0 && !activeHint && (
          <div className="quest-pop mt-3 flex items-center gap-2 rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-2 text-xs font-semibold text-[var(--danger)] sm:text-sm">
            <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>
              {lang === 'bm'
                ? 'Ada nombor berulang dalam baris, lajur, atau kotak yang sama. Semak petak merah!'
                : 'Duplicate number in the same row, column, or box. Check the highlighted squares!'}
            </span>
          </div>
        )}

        {solved && (
          <div className="quest-pop mt-3 flex items-center justify-center gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-3 py-2.5 text-sm font-bold text-[var(--brand-strong)]">
            <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span>
              {lang === 'bm' ? 'Hebat! Grid lengkap dan tepat!' : 'Brilliant! Grid complete and exact!'}
            </span>
          </div>
        )}

        {/* Chunky Number Pad */}
        <div className="mt-4 space-y-3">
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
                className="quest-btn-3d flex h-12 min-w-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] border-b-[var(--brand-primary)] bg-[var(--bg-subtle)] font-display text-lg font-extrabold text-[var(--text-primary)] hover:bg-[var(--brand-soft)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              disabled={solved || puzzle.givens[selected.r]?.[selected.c]}
              onClick={() => applyValue(0)}
              aria-label={lang === 'bm' ? 'Padam nombor' : 'Clear cell'}
              className="quest-btn-3d flex h-12 min-w-0 items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] border-b-[var(--text-secondary)] bg-[var(--bg-canvas)] px-2 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Eraser aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">{lang === 'bm' ? 'Padam' : 'Clear'}</span>
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={solved}
              onClick={handleHint}
              className="quest-btn-3d inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--accent-amber)] border-b-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-4 py-2 text-xs font-extrabold text-[var(--accent-amber)] disabled:opacity-45 sm:text-sm"
            >
              <Lightbulb aria-hidden="true" className="h-4 w-4" />
              <span>{lang === 'bm' ? 'Petunjuk Pintar' : 'Smart Hint'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetBoard}
              className="quest-btn-3d inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] border-b-[var(--text-secondary)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] sm:text-sm"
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
