import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Flag,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateNumberMaze } from '../../../data/earlyGamesEngine';
import { pickText } from '../../../i18n/ui';
import type { BilingualText } from '../../../types/math';
import {
  playAvatarStep,
  playCorrectChime,
  playGentleNudge,
  playStageVictory,
} from '../../../utils/sound';
import { PlayerAvatar } from '../PlayerAvatar';
import type { ArcadeGameProps } from './KiraEpalGame';

const TOTAL_MAZES = 3;

export function LabirinNomborGame({
  difficulty,
  seed,
  soundEnabled,
  avatarId,
  lang,
  onScoreChange,
  onComplete,
}: ArcadeGameProps) {
  const [mazeIdx, setMazeIdx] = useState(0);
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [visitedKeys, setVisitedKeys] = useState<string[]>(['0,0']);
  const [wrongKey, setWrongKey] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [totalNudges, setTotalNudges] = useState(0);
  const [status, setStatus] = useState<{
    kind: 'info' | 'nudge' | 'success';
    text: BilingualText;
  } | null>(null);
  const [locked, setLocked] = useState(false);

  const nudgeTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const lockedRef = useRef(false);

  const maze = useMemo(
    () => generateNumberMaze(difficulty, seed + mazeIdx * 997),
    [difficulty, seed, mazeIdx]
  );

  const clearTimers = useCallback(() => {
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = null;
    }
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Full reset on difficulty or seed change
  useEffect(() => {
    clearTimers();
    lockedRef.current = false;
    setMazeIdx(0);
    setPos([0, 0]);
    setVisitedKeys(['0,0']);
    setWrongKey(null);
    setScore(0);
    setTotalNudges(0);
    setStatus(null);
    setLocked(false);
  }, [difficulty, seed, clearTimers]);

  // Reset position when moving to a new maze
  useEffect(() => {
    lockedRef.current = false;
    setPos([0, 0]);
    setVisitedKeys(['0,0']);
    setWrongKey(null);
    setStatus(null);
    setLocked(false);
  }, [mazeIdx]);

  useEffect(() => {
    onScoreChange(score, `${mazeIdx + 1}/${TOTAL_MAZES}`);
  }, [score, mazeIdx, onScoreChange]);

  const tryMoveTo = useCallback(
    (nr: number, nc: number) => {
      if (locked || lockedRef.current) return;
      if (nr < 0 || nc < 0 || nr >= maze.size || nc >= maze.size) return;

      const [cr, cc] = pos;
      const dist = Math.abs(nr - cr) + Math.abs(nc - cc);
      if (dist !== 1) return;

      const cell = maze.cells[nr]?.[nc];
      if (!cell) return;

      const key = `${nr},${nc}`;
      const alreadyVisited = visitedKeys.includes(key);

      // For ascending maze: enforce next step value (or stepping back to previous cell)
      if (maze.ruleKind === 'ascending') {
        const expectedValue = visitedKeys.length + 1;
        const prevKey =
          visitedKeys.length >= 2 ? visitedKeys[visitedKeys.length - 2] : null;
        if (key === prevKey) {
          setPos([nr, nc]);
          setVisitedKeys((prev) => prev.slice(0, -1));
          setStatus(null);
          playAvatarStep(soundEnabled);
          return;
        }
        if (!cell.isValid || cell.value !== expectedValue) {
          setWrongKey(key);
          setTotalNudges((prev) => prev + 1);
          playGentleNudge(soundEnabled);
          setStatus({
            kind: 'nudge',
            text: {
              bm: `Cari nombor ${expectedValue} yang bersebelahan!`,
              en: `Look for the neighboring number ${expectedValue}!`,
            },
          });
          if (nudgeTimerRef.current !== null) {
            window.clearTimeout(nudgeTimerRef.current);
          }
          nudgeTimerRef.current = window.setTimeout(() => setWrongKey(null), 450);
          return;
        }
      } else {
        // even / multiple / prime
        if (!cell.isValid) {
          setWrongKey(key);
          setTotalNudges((prev) => prev + 1);
          playGentleNudge(soundEnabled);
          setStatus({
            kind: 'nudge',
            text: maze.ruleHint,
          });
          if (nudgeTimerRef.current !== null) {
            window.clearTimeout(nudgeTimerRef.current);
          }
          nudgeTimerRef.current = window.setTimeout(() => setWrongKey(null), 450);
          return;
        }
      }

      // Valid move
      playAvatarStep(soundEnabled);
      setPos([nr, nc]);
      setWrongKey(null);
      setStatus(null);
      if (!alreadyVisited) {
        setVisitedKeys((prev) => [...prev, key]);
      }

      // Check win condition at bottom-right goal
      if (nr === maze.size - 1 && nc === maze.size - 1) {
        const earned = 30;
        const nextScore = score + earned;
        setScore(nextScore);
        lockedRef.current = true;
        setLocked(true);
        setStatus({
          kind: 'success',
          text: {
            bm: `Hebat! Anda sampai ke bendera penamat (+${earned} mata).`,
            en: `Awesome! You reached the finish flag (+${earned} pts).`,
          },
        });
        playCorrectChime(soundEnabled);

        if (advanceTimerRef.current !== null) {
          window.clearTimeout(advanceTimerRef.current);
        }
        advanceTimerRef.current = window.setTimeout(() => {
          if (mazeIdx + 1 >= TOTAL_MAZES) {
            const stars: 1 | 2 | 3 =
              totalNudges <= 1 ? 3 : totalNudges <= 4 ? 2 : 1;
            playStageVictory(soundEnabled);
            onComplete({
              score: nextScore,
              stars,
              subtitle: {
                bm: 'Ketiga-tiga labirin nombor berjaya ditempuhi!',
                en: 'All three number mazes cleared!',
              },
              stats: [
                {
                  label: { bm: 'Labirin Tamat', en: 'Mazes Cleared' },
                  value: `${TOTAL_MAZES}/${TOTAL_MAZES}`,
                },
                {
                  label: { bm: 'Panduan Halus', en: 'Gentle Nudges' },
                  value: String(totalNudges),
                },
              ],
            });
          } else {
            setMazeIdx((prev) => prev + 1);
          }
        }, 900);
      }
    },
    [
      locked,
      maze,
      pos,
      visitedKeys,
      soundEnabled,
      score,
      mazeIdx,
      totalNudges,
      onComplete,
    ]
  );

  // Keyboard Arrow & WASD controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
      const key = e.key;
      const [r, c] = pos;
      if (key === 'ArrowUp' || key === 'w' || key === 'W') {
        e.preventDefault();
        tryMoveTo(r - 1, c);
      } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
        e.preventDefault();
        tryMoveTo(r + 1, c);
      } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        e.preventDefault();
        tryMoveTo(r, c - 1);
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        e.preventDefault();
        tryMoveTo(r, c + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pos, tryMoveTo]);

  const avatarSize = maze.size === 6 ? 24 : 30;
  const gridColsClass = maze.size === 6 ? 'grid-cols-6' : 'grid-cols-5';
  const nextAscending =
    maze.ruleKind === 'ascending' ? visitedKeys.length + 1 : null;

  return (
    <div className="space-y-4">
      {/* Rule Header */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-sm)] sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
              {lang === 'bm'
                ? `Labirin ${mazeIdx + 1} / ${TOTAL_MAZES}`
                : `Maze ${mazeIdx + 1} / ${TOTAL_MAZES}`}
            </p>
            <h2 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
              {pickText(maze.ruleTitle, lang)}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {pickText(maze.ruleHint, lang)}
            </p>
          </div>
          {nextAscending !== null && !locked && (
            <span className="rounded-xl bg-[var(--accent-amber-soft)] px-3 py-1.5 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums">
              {lang === 'bm' ? 'Cari:' : 'Next:'} {nextAscending}
            </span>
          )}
        </div>
      </section>

      {/* Maze Board — Lush Mossy Garden Backing & Beveled River-Stone Pads */}
      <section
        style={{
          backgroundImage: [
            'radial-gradient(circle at 18% 22%, rgba(74,222,128,0.22) 0%, transparent 45%)',
            'radial-gradient(circle at 84% 78%, rgba(251,191,36,0.18) 0%, transparent 44%)',
            'linear-gradient(155deg, #1b4332 0%, #164e3b 52%, #0f3d2e 100%)',
          ].join(','),
          boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.28), 0 8px 20px rgba(6,40,28,0.25)',
        }}
        className="mx-auto w-full max-w-[440px] rounded-2xl border-2 border-[#34d399]/50 p-2.5 sm:p-4"
      >
        <div
          role="grid"
          aria-label={lang === 'bm' ? 'Grid labirin nombor' : 'Number maze grid'}
          className={`grid gap-1.5 sm:gap-2 ${gridColsClass}`}
        >
          {maze.cells.map((row, rowIdx) => (
            <div key={rowIdx} role="row" className="contents">
              {row.map((cell) => {
              const key = `${cell.r},${cell.c}`;
              const isCurrent = pos[0] === cell.r && pos[1] === cell.c;
              const isGoal =
                cell.r === maze.size - 1 && cell.c === maze.size - 1;
              const isVisited = visitedKeys.includes(key);
              const isWrong = wrongKey === key;
              const isAdjacent =
                Math.abs(cell.r - pos[0]) + Math.abs(cell.c - pos[1]) === 1;

              return (
                <button
                  key={key}
                  type="button"
                  role="gridcell"
                  onClick={() => tryMoveTo(cell.r, cell.c)}
                  disabled={locked || (!isAdjacent && !isCurrent)}
                  aria-label={
                    lang === 'bm'
                      ? `Petak baris ${cell.r + 1} lajur ${cell.c + 1}, nombor ${cell.value}${isGoal ? ', penamat' : ''}`
                      : `Row ${cell.r + 1} column ${cell.c + 1}, number ${cell.value}${isGoal ? ', finish' : ''}`
                  }
                  style={{
                    boxShadow: isCurrent
                      ? '0 0 0 2px rgba(251,191,36,0.65), inset 0 2px 2px rgba(255,255,255,0.45), 0 4px 10px rgba(0,0,0,0.3)'
                      : isGoal
                        ? '0 0 12px rgba(251,191,36,0.55), inset 0 2px 3px rgba(255,255,255,0.55)'
                        : isVisited
                          ? 'inset 0 2px 2px rgba(255,255,255,0.35), 0 2px 0 rgba(6,78,59,0.55)'
                          : 'inset 0 2px 2px rgba(255,255,255,0.32), 0 3px 0 rgba(15,23,42,0.35)',
                  }}
                  className={`relative flex aspect-square min-w-0 items-center justify-center rounded-xl border-2 font-display font-extrabold tabular-nums transition-transform active:scale-95 sm:rounded-2xl ${
                    isCurrent
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                      : isWrong
                        ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] scale-95'
                        : isVisited
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                          : isGoal
                            ? 'border-[#f59e0b] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                            : isAdjacent
                              ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] opacity-90'
                  } ${maze.size === 6 ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'}`}
                >
                  {isCurrent ? (
                    <div className="flex flex-col items-center justify-center">
                      <PlayerAvatar
                        avatarId={avatarId}
                        size={avatarSize}
                        mood={status?.kind === 'nudge' ? 'coach' : 'cheer'}
                      />
                    </div>
                  ) : (
                    <>
                      <span>{cell.value}</span>
                      {isGoal && (
                        <Flag
                          aria-hidden="true"
                          className="absolute right-0.5 top-0.5 h-3 w-3 text-[var(--accent-amber)] sm:h-3.5 sm:w-3.5"
                        />
                      )}
                    </>
                  )}
                </button>
              );
            })}
            </div>
          ))}
        </div>
      </section>

      {/* Feedback Banner */}
      {status && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold ${
            status.kind === 'success'
              ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
              : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
          }`}
        >
          {status.kind === 'success' ? (
            <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0" />
          ) : (
            <Sparkles aria-hidden="true" className="h-5 w-5 shrink-0" />
          )}
          <span>{pickText(status.text, lang)}</span>
        </div>
      )}

      {/* Compact On-Screen D-Pad */}
      <div className="flex flex-col items-center gap-1.5">
        <p className="text-xs font-semibold text-[var(--text-secondary)]">
          {lang === 'bm'
            ? 'Ketuk petak sebelah, kekunci arah/WASD, atau pad arah:'
            : 'Tap an adjacent tile, use Arrow/WASD keys, or D-pad:'}
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          <div />
          <button
            type="button"
            onClick={() => tryMoveTo(pos[0] - 1, pos[1])}
            disabled={locked || pos[0] === 0}
            aria-label={lang === 'bm' ? 'Gerak atas' : 'Move up'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 disabled:opacity-40"
          >
            <ArrowUp aria-hidden="true" className="h-5 w-5" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => tryMoveTo(pos[0], pos[1] - 1)}
            disabled={locked || pos[1] === 0}
            aria-label={lang === 'bm' ? 'Gerak kiri' : 'Move left'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 disabled:opacity-40"
          >
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => tryMoveTo(pos[0] + 1, pos[1])}
            disabled={locked || pos[0] >= maze.size - 1}
            aria-label={lang === 'bm' ? 'Gerak bawah' : 'Move down'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 disabled:opacity-40"
          >
            <ArrowDown aria-hidden="true" className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => tryMoveTo(pos[0], pos[1] + 1)}
            disabled={locked || pos[1] >= maze.size - 1}
            aria-label={lang === 'bm' ? 'Gerak kanan' : 'Move right'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 disabled:opacity-40"
          >
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
