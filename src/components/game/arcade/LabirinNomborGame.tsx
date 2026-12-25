import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Flag,
  Flame,
  Gem,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  generateNumberMaze,
  type NumberMazeData,
} from '../../../data/earlyGamesEngine';
import type { ArcadeStageFxHandle } from '../../../games/shared/arcadeCanvasEngine';
import { pickText } from '../../../i18n/ui';
import type { BilingualText } from '../../../types/math';
import {
  playAvatarStep,
  playBossTelegraph,
  playCaptureBoom,
  playComboChime,
  playCorrectChime,
  playGentleNudge,
  playStageVictory,
} from '../../../utils/sound';
import { PlayerAvatar } from '../PlayerAvatar';
import type { ArcadeGameProps } from './KiraEpalGame';
import { LivingStageCanvas } from './LivingStageCanvas';

const TOTAL_MAZES = 3;
const TORCH_PEEK_SECONDS = 4;
const TORCH_COOLDOWN_SECONDS = 10;

type BiomeId = NonNullable<NumberMazeData['biome']>;

const BIOME_ORDER: BiomeId[] = ['moss', 'crystal', 'gold'];

const BIOME_THEMES: Record<
  BiomeId,
  {
    name: BilingualText;
    boardBg: string;
    borderTint: string;
    badgeBg: string;
    badgeText: string;
    gemColor: string;
    breadcrumbRing: string;
  }
> = {
  moss: {
    name: { bm: 'Taman Lumut', en: 'Moss Garden' },
    boardBg: [
      'radial-gradient(circle at 18% 22%, rgba(74,222,128,0.28) 0%, transparent 45%)',
      'radial-gradient(circle at 84% 78%, rgba(251,191,36,0.2) 0%, transparent 44%)',
      'linear-gradient(155deg, #1b4332 0%, #164e3b 52%, #0f3d2e 100%)',
    ].join(','),
    borderTint: 'rgba(52, 211, 153, 0.55)',
    badgeBg: 'rgba(16, 185, 129, 0.2)',
    badgeText: '#047857',
    gemColor: '#10b981',
    breadcrumbRing: 'rgba(16, 185, 129, 0.55)',
  },
  crystal: {
    name: { bm: 'Gua Kristal', en: 'Crystal Cavern' },
    boardBg: [
      'radial-gradient(circle at 22% 18%, rgba(56,189,248,0.28) 0%, transparent 45%)',
      'radial-gradient(circle at 82% 80%, rgba(129,140,248,0.24) 0%, transparent 45%)',
      'linear-gradient(155deg, #0f172a 0%, #1e3a5f 52%, #172554 100%)',
    ].join(','),
    borderTint: 'rgba(56, 189, 248, 0.6)',
    badgeBg: 'rgba(14, 165, 233, 0.2)',
    badgeText: '#0369a1',
    gemColor: '#0ea5e9',
    breadcrumbRing: 'rgba(56, 189, 248, 0.65)',
  },
  gold: {
    name: { bm: 'Kuil Emas', en: 'Golden Temple' },
    boardBg: [
      'radial-gradient(circle at 20% 20%, rgba(251,191,36,0.3) 0%, transparent 46%)',
      'radial-gradient(circle at 80% 80%, rgba(245,158,11,0.24) 0%, transparent 45%)',
      'linear-gradient(155deg, #451a03 0%, #78350f 52%, #422006 100%)',
    ].join(','),
    borderTint: 'rgba(251, 191, 36, 0.65)',
    badgeBg: 'rgba(245, 158, 11, 0.22)',
    badgeText: '#b45309',
    gemColor: '#f59e0b',
    breadcrumbRing: 'rgba(251, 191, 36, 0.7)',
  },
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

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
  const [collectedGems, setCollectedGems] = useState<string[]>([]);
  const [gemCount, setGemCount] = useState(0);
  const [wrongKey, setWrongKey] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [totalNudges, setTotalNudges] = useState(0);
  const [torchActive, setTorchActive] = useState(false);
  const [torchCooldownLeft, setTorchCooldownLeft] = useState(0);
  const [status, setStatus] = useState<{
    kind: 'info' | 'nudge' | 'success' | 'gem';
    text: BilingualText;
  } | null>(null);
  const [locked, setLocked] = useState(false);

  const fxRef = useRef<ArcadeStageFxHandle | null>(null);
  const nudgeTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const torchPeekTimerRef = useRef<number | null>(null);
  const torchEndsAtRef = useRef<number>(0);
  const torchReadyAtRef = useRef<number>(0);
  const lockedRef = useRef(false);

  const maze = useMemo(
    () => generateNumberMaze(difficulty, seed + mazeIdx * 997),
    [difficulty, seed, mazeIdx]
  );

  // Escalate across all 3 biomes starting from maze.biome
  const startBiomeIdx = Math.max(0, BIOME_ORDER.indexOf(maze.biome ?? 'moss'));
  const activeBiome: BiomeId = BIOME_ORDER[(startBiomeIdx + mazeIdx) % 3] ?? 'moss';
  const biomeTheme = BIOME_THEMES[activeBiome];

  const bonusGemSet = useMemo(
    () => new Set(maze.bonusGemCells ?? []),
    [maze.bonusGemCells]
  );
  const hazardSet = useMemo(
    () => new Set(maze.hazardCells ?? []),
    [maze.hazardCells]
  );

  const useFog = maze.size === 6 || difficulty === 'hard';

  const clearTimers = useCallback(() => {
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = null;
    }
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (torchPeekTimerRef.current !== null) {
      window.clearTimeout(torchPeekTimerRef.current);
      torchPeekTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Full reset on difficulty or seed change
  useEffect(() => {
    clearTimers();
    lockedRef.current = false;
    torchEndsAtRef.current = 0;
    torchReadyAtRef.current = 0;
    setMazeIdx(0);
    setPos([0, 0]);
    setVisitedKeys(['0,0']);
    setCollectedGems([]);
    setGemCount(0);
    setWrongKey(null);
    setScore(0);
    setTotalNudges(0);
    setTorchActive(false);
    setTorchCooldownLeft(0);
    setStatus(null);
    setLocked(false);
  }, [difficulty, seed, clearTimers]);

  // Reset position when moving to a new maze
  useEffect(() => {
    if (torchPeekTimerRef.current !== null) {
      window.clearTimeout(torchPeekTimerRef.current);
      torchPeekTimerRef.current = null;
    }
    lockedRef.current = false;
    torchEndsAtRef.current = 0;
    torchReadyAtRef.current = 0;
    setPos([0, 0]);
    setVisitedKeys(['0,0']);
    setCollectedGems([]);
    setWrongKey(null);
    setTorchActive(false);
    setTorchCooldownLeft(0);
    setStatus(null);
    setLocked(false);
  }, [mazeIdx]);

  // Torchlight peek cooldown ticker (deadline-based)
  useEffect(() => {
    if (torchCooldownLeft <= 0 && !torchActive) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      if (torchActive && now >= torchEndsAtRef.current) {
        setTorchActive(false);
      }
      const rem = Math.max(0, Math.ceil((torchReadyAtRef.current - now) / 1000));
      setTorchCooldownLeft(rem);
      if (rem <= 0 && now >= torchEndsAtRef.current) {
        window.clearInterval(id);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [torchActive, torchCooldownLeft]);

  useEffect(() => {
    onScoreChange(score, `${mazeIdx + 1}/${TOTAL_MAZES}`);
  }, [score, mazeIdx, onScoreChange]);

  const handleTorchPeek = useCallback(() => {
    if (!useFog || locked || torchActive || torchCooldownLeft > 0) return;
    const now = Date.now();
    torchEndsAtRef.current = now + TORCH_PEEK_SECONDS * 1000;
    torchReadyAtRef.current = now + TORCH_COOLDOWN_SECONDS * 1000;
    setTorchActive(true);
    setTorchCooldownLeft(TORCH_COOLDOWN_SECONDS);
    playComboChime(2, soundEnabled);
    if (!prefersReducedMotion()) {
      fxRef.current?.shockwave(0.5, 0.5, '#fbbf24');
      fxRef.current?.floatText(
        0.5,
        0.2,
        lang === 'bm' ? 'Obor Terang!' : 'Torch Lit!',
        '#d97706'
      );
    }
    if (torchPeekTimerRef.current !== null) {
      window.clearTimeout(torchPeekTimerRef.current);
    }
    torchPeekTimerRef.current = window.setTimeout(() => {
      torchPeekTimerRef.current = null;
      setTorchActive(false);
    }, TORCH_PEEK_SECONDS * 1000);
  }, [useFog, locked, torchActive, torchCooldownLeft, soundEnabled, lang]);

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
      const isHazard = hazardSet.has(key);
      const normX = (nc + 0.5) / maze.size;
      const normY = 0.25 + ((nr + 0.5) / maze.size) * 0.55;

      // For ascending maze: enforce next step value (or stepping back)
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
          if (isHazard) {
            playBossTelegraph(soundEnabled);
            if (!prefersReducedMotion()) {
              fxRef.current?.shake(0.32);
              fxRef.current?.shockwave(normX, normY, '#ef4444');
            }
          } else {
            playGentleNudge(soundEnabled);
          }
          setStatus({
            kind: 'nudge',
            text: isHazard
              ? {
                  bm: `Awas perangkap! Cari nombor ${expectedValue} yang bersebelahan.`,
                  en: `Watch the trap! Look for neighboring number ${expectedValue}.`,
                }
              : {
                  bm: `Cari nombor ${expectedValue} yang bersebelahan!`,
                  en: `Look for the neighboring number ${expectedValue}!`,
                },
          });
          if (nudgeTimerRef.current !== null) {
            window.clearTimeout(nudgeTimerRef.current);
          }
          nudgeTimerRef.current = window.setTimeout(() => setWrongKey(null), 480);
          return;
        }
      } else {
        if (!cell.isValid) {
          setWrongKey(key);
          setTotalNudges((prev) => prev + 1);
          if (isHazard) {
            playBossTelegraph(soundEnabled);
            if (!prefersReducedMotion()) {
              fxRef.current?.shake(0.32);
              fxRef.current?.shockwave(normX, normY, '#ef4444');
            }
          } else {
            playGentleNudge(soundEnabled);
          }
          setStatus({
            kind: 'nudge',
            text: isHazard
              ? {
                  bm: `Awas batu perangkap! ${maze.ruleHint.bm}`,
                  en: `Trap rune! ${maze.ruleHint.en}`,
                }
              : maze.ruleHint,
          });
          if (nudgeTimerRef.current !== null) {
            window.clearTimeout(nudgeTimerRef.current);
          }
          nudgeTimerRef.current = window.setTimeout(() => setWrongKey(null), 480);
          return;
        }
      }

      // Valid move
      playAvatarStep(soundEnabled);
      setPos([nr, nc]);
      setWrongKey(null);
      if (!prefersReducedMotion()) {
        fxRef.current?.burst(normX, normY, biomeTheme.gemColor, 7, 'spark');
      }

      let nextScore = score;
      const isNewGem = bonusGemSet.has(key) && !collectedGems.includes(key);
      if (isNewGem) {
        const nextGemCount = gemCount + 1;
        nextScore += 25;
        setScore(nextScore);
        setGemCount(nextGemCount);
        setCollectedGems((prev) => [...prev, key]);
        playComboChime(nextGemCount + 1, soundEnabled);
        if (!prefersReducedMotion()) {
          fxRef.current?.burst(normX, normY, '#fbbf24', 16, 'star');
          fxRef.current?.floatText(normX, normY - 0.06, '+25', '#d97706');
        }
        setStatus({
          kind: 'gem',
          text: {
            bm: 'Permata Bonus ditemui! (+25 mata)',
            en: 'Bonus Gem collected! (+25 pts)',
          },
        });
      } else {
        setStatus(null);
      }

      if (!alreadyVisited) {
        setVisitedKeys((prev) => [...prev, key]);
      }

      // Check win condition at bottom-right goal
      if (nr === maze.size - 1 && nc === maze.size - 1) {
        const earned = 30;
        const finalMazeScore = nextScore + earned;
        setScore(finalMazeScore);
        lockedRef.current = true;
        setLocked(true);
        setStatus({
          kind: 'success',
          text: {
            bm: `Hebat! Anda sampai ke bendera penamat (+${earned} mata).`,
            en: `Awesome! You reached the finish flag (+${earned} pts).`,
          },
        });
        playCaptureBoom(soundEnabled);
        if (!prefersReducedMotion()) {
          fxRef.current?.shockwave(normX, normY, '#fbbf24');
          fxRef.current?.burst(normX, normY, '#fbbf24', 24, 'confetti');
        }

        if (advanceTimerRef.current !== null) {
          window.clearTimeout(advanceTimerRef.current);
        }
        advanceTimerRef.current = window.setTimeout(() => {
          advanceTimerRef.current = null;
          if (mazeIdx + 1 >= TOTAL_MAZES) {
            const stars: 1 | 2 | 3 =
              totalNudges <= 1 ? 3 : totalNudges <= 4 ? 2 : 1;
            playStageVictory(soundEnabled);
            onComplete({
              score: finalMazeScore,
              stars,
              subtitle: {
                bm: 'Ketiga-tiga bioma Kuil Purba berjaya ditempuhi!',
                en: 'All three Ancient Temple biomes cleared!',
              },
              stats: [
                {
                  label: { bm: 'Labirin Tamat', en: 'Mazes Cleared' },
                  value: `${TOTAL_MAZES}/${TOTAL_MAZES}`,
                },
                {
                  label: { bm: 'Permata', en: 'Gems' },
                  value: String(gemCount + (isNewGem ? 1 : 0)),
                },
                {
                  label: { bm: 'Panduan Halus', en: 'Gentle Nudges' },
                  value: String(totalNudges),
                },
              ],
            });
          } else {
            playCorrectChime(soundEnabled);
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
      hazardSet,
      bonusGemSet,
      collectedGems,
      gemCount,
      score,
      mazeIdx,
      totalNudges,
      soundEnabled,
      biomeTheme.gemColor,
      onComplete,
    ]
  );

  // Keyboard Arrow & WASD controls (modifier & focus guarded)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
      <div className="relative overflow-hidden rounded-[26px] shadow-[var(--shadow-md)]">
        <LivingStageCanvas
          theme="labyrinth"
          fever={gemCount >= 2}
          fxRef={fxRef}
        />

        <div className="relative z-10 space-y-3 p-3.5 sm:p-5">
          {/* Biome & Rule Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--bg-surface)]/92 p-3 backdrop-blur-sm shadow-[var(--shadow-sm)] sm:p-3.5">
            <div className="min-w-0">
              <div className="mb-0.5 flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold"
                  style={{
                    backgroundColor: biomeTheme.badgeBg,
                    color: biomeTheme.badgeText,
                  }}
                >
                  <Sparkles aria-hidden="true" className="h-3 w-3" />
                  <span>{pickText(biomeTheme.name, lang)}</span>
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  {lang === 'bm'
                    ? `Labirin ${mazeIdx + 1}/${TOTAL_MAZES}`
                    : `Maze ${mazeIdx + 1}/${TOTAL_MAZES}`}
                </span>
              </div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                {pickText(maze.ruleTitle, lang)}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {pickText(maze.ruleHint, lang)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums">
                <Gem aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{gemCount}</span>
              </span>

              {nextAscending !== null && !locked && (
                <span className="inline-flex min-h-[36px] items-center rounded-xl bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--brand-strong)] tabular-nums">
                  {lang === 'bm' ? 'Cari:' : 'Next:'} {nextAscending}
                </span>
              )}

              {useFog && (
                <button
                  type="button"
                  disabled={locked || torchActive || torchCooldownLeft > 0}
                  onClick={handleTorchPeek}
                  className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl px-3 py-2 text-xs font-extrabold shadow-[var(--shadow-sm)] transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)] disabled:opacity-55 ${
                    torchActive
                      ? 'bg-[var(--accent-amber)] text-[var(--bg-surface)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  <Flame
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 ${
                      torchActive
                        ? 'text-[var(--bg-surface)]'
                        : 'text-[var(--accent-amber)]'
                    }`}
                  />
                  <span>
                    {torchActive
                      ? lang === 'bm'
                        ? 'Terang!'
                        : 'Lit!'
                      : torchCooldownLeft > 0
                        ? `${torchCooldownLeft}s`
                        : lang === 'bm'
                          ? 'Obor Terang'
                          : 'Torch Peek'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Maze Board — Escalating Biome Backing & Tactile Stepping Stones */}
          <div
            style={{
              backgroundImage: biomeTheme.boardBg,
              boxShadow:
                'inset 0 2px 8px rgba(0,0,0,0.34), 0 10px 24px rgba(6,24,18,0.28)',
              borderColor: biomeTheme.borderTint,
            }}
            className="mx-auto w-full max-w-[440px] rounded-[24px] border-2 p-2.5 sm:p-4"
          >
            <div
              role="grid"
              aria-label={
                lang === 'bm' ? 'Grid labirin nombor' : 'Number maze grid'
              }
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
                      Math.abs(cell.r - pos[0]) + Math.abs(cell.c - pos[1]) ===
                      1;
                    const hasBonusGem =
                      bonusGemSet.has(key) && !collectedGems.includes(key);
                    const isHazard = hazardSet.has(key);
                    const distFromPlayer =
                      Math.abs(cell.r - pos[0]) + Math.abs(cell.c - pos[1]);
                    const isFogged =
                      useFog &&
                      !torchActive &&
                      distFromPlayer > 2 &&
                      !isVisited &&
                      !isGoal;

                    return (
                      <button
                        key={key}
                        type="button"
                        role="gridcell"
                        onClick={() => tryMoveTo(cell.r, cell.c)}
                        disabled={locked || (!isAdjacent && !isCurrent)}
                        aria-label={
                          lang === 'bm'
                            ? `Petak baris ${cell.r + 1} lajur ${cell.c + 1}, nombor ${cell.value}${hasBonusGem ? ', permata bonus' : ''}${isGoal ? ', penamat' : ''}`
                            : `Row ${cell.r + 1} column ${cell.c + 1}, number ${cell.value}${hasBonusGem ? ', bonus gem' : ''}${isGoal ? ', finish' : ''}`
                        }
                        style={{
                          boxShadow: isCurrent
                            ? '0 0 0 2.5px rgba(251,191,36,0.85), inset 0 2px 3px rgba(255,255,255,0.5), 0 4px 10px rgba(0,0,0,0.32)'
                            : isGoal
                              ? '0 0 14px rgba(251,191,36,0.65), inset 0 2px 3px rgba(255,255,255,0.55)'
                              : isVisited
                                ? `0 0 8px ${biomeTheme.breadcrumbRing}, inset 0 2px 2px rgba(255,255,255,0.35), 0 2px 0 rgba(6,78,59,0.55)`
                                : 'inset 0 2px 2px rgba(255,255,255,0.32), 0 3px 0 rgba(15,23,42,0.35)',
                          opacity: isFogged ? 0.34 : undefined,
                          filter: isFogged ? 'brightness(0.62)' : undefined,
                        }}
                        className={`relative flex aspect-square min-w-0 items-center justify-center rounded-[14px] border-2 font-display font-extrabold tabular-nums transition-[transform,opacity,border-color,background-color] duration-200 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#fbbf24] sm:rounded-[18px] ${
                          isCurrent
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                            : isWrong
                              ? 'scale-95 border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                              : isVisited
                                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                                : isGoal
                                  ? 'border-[#f59e0b] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                                  : isHazard && !isFogged
                                    ? 'border-[#f87171]/80 bg-[var(--bg-surface)] text-[var(--text-primary)] motion-safe:animate-pulse'
                                    : isAdjacent
                                      ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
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
                            {isVisited && !isGoal && (
                              <span
                                aria-hidden="true"
                                className="absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[var(--brand-primary)]"
                              />
                            )}
                            {hasBonusGem && !isFogged && (
                              <Gem
                                aria-hidden="true"
                                className="absolute top-0.5 right-0.5 h-3 w-3 text-[#d97706] sm:h-3.5 sm:w-3.5"
                              />
                            )}
                            {isHazard && !isFogged && !isGoal && (
                              <AlertTriangle
                                aria-hidden="true"
                                className="absolute bottom-0.5 right-0.5 h-2.5 w-2.5 text-[#ef4444] sm:h-3 sm:w-3"
                              />
                            )}
                            {isGoal && (
                              <Flag
                                aria-hidden="true"
                                className="absolute top-0.5 right-0.5 h-3 w-3 text-[var(--accent-amber)] sm:h-3.5 sm:w-3.5"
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
          </div>

          {/* Feedback Banner */}
          {status && (
            <div
              role="status"
              aria-live="polite"
              className={`quest-pop flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold shadow-[var(--shadow-sm)] backdrop-blur-sm ${
                status.kind === 'success'
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                  : status.kind === 'gem'
                    ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    : 'bg-[var(--danger-soft)] text-[var(--danger)]'
              }`}
            >
              {status.kind === 'success' ? (
                <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0" />
              ) : status.kind === 'gem' ? (
                <Gem aria-hidden="true" className="h-5 w-5 shrink-0" />
              ) : (
                <Sparkles aria-hidden="true" className="h-5 w-5 shrink-0" />
              )}
              <span>{pickText(status.text, lang)}</span>
            </div>
          )}

          {/* Compact On-Screen D-Pad (>=44px touch targets) */}
          <div className="flex flex-col items-center gap-1.5 rounded-2xl bg-[var(--bg-surface)]/90 px-3 py-2.5 backdrop-blur-sm">
            <p className="text-center text-xs font-semibold text-[var(--text-secondary)]">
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
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:opacity-40"
              >
                <ArrowUp aria-hidden="true" className="h-5 w-5" />
              </button>
              <div />
              <button
                type="button"
                onClick={() => tryMoveTo(pos[0], pos[1] - 1)}
                disabled={locked || pos[1] === 0}
                aria-label={lang === 'bm' ? 'Gerak kiri' : 'Move left'}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:opacity-40"
              >
                <ArrowLeft aria-hidden="true" className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => tryMoveTo(pos[0] + 1, pos[1])}
                disabled={locked || pos[0] >= maze.size - 1}
                aria-label={lang === 'bm' ? 'Gerak bawah' : 'Move down'}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:opacity-40"
              >
                <ArrowDown aria-hidden="true" className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => tryMoveTo(pos[0], pos[1] + 1)}
                disabled={locked || pos[1] >= maze.size - 1}
                aria-label={lang === 'bm' ? 'Gerak kanan' : 'Move right'}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:opacity-40"
              >
                <ArrowRight aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
