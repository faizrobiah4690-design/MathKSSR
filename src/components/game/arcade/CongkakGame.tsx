import {
  Bot,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Gauge,
  RotateCcw,
  Sparkles,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  chooseAiMove,
  createCongkakBoard,
  generateBonusSumQuestion,
  getTotalSeeds,
  getValidMoves,
  sowFromHole,
  type BonusSumQuestion,
  type CongkakBoardState,
  type CongkakSowTarget,
} from '../../../data/heritageGamesEngine';
import { pickText } from '../../../i18n/ui';
import type { ArcadeDifficulty, AvatarId, BilingualText, Lang } from '../../../types/math';
import {
  playCorrectChime,
  playGentleNudge,
  playPopSound,
  playSeedDrop,
  playStageVictory,
} from '../../../utils/sound';
import { CikguKiraMascot } from '../CikguKiraMascot';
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

type GameMode = 'ai' | 'pvp';
type SpeedMode = 'normal' | 'fast';

const SEED_OFFSETS: readonly { cx: number; cy: number; fill: string }[] = [
  { cx: 20, cy: 20, fill: 'var(--brand-primary)' },
  { cx: 12, cy: 14, fill: 'var(--accent-amber)' },
  { cx: 28, cy: 14, fill: 'var(--brand-strong)' },
  { cx: 12, cy: 26, fill: 'var(--brand-strong)' },
  { cx: 28, cy: 26, fill: 'var(--accent-amber)' },
  { cx: 20, cy: 10, fill: 'var(--brand-primary)' },
  { cx: 20, cy: 30, fill: 'var(--accent-amber)' },
  { cx: 9, cy: 20, fill: 'var(--brand-primary)' },
  { cx: 31, cy: 20, fill: 'var(--brand-strong)' },
];

function SeedCluster({ count, compact }: { count: number; compact?: boolean }) {
  const visible = Math.min(Math.max(0, count), 9);
  const size = compact ? 24 : 38;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="shrink-0"
    >
      {visible === 0 ? (
        <circle
          cx="20"
          cy="20"
          r="5"
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="1.5"
          strokeDasharray="2 3"
        />
      ) : (
        SEED_OFFSETS.slice(0, visible).map((dot, idx) => (
          <circle
            key={idx}
            cx={dot.cx}
            cy={dot.cy}
            r={visible === 1 ? 5.2 : visible <= 4 ? 4.4 : 3.6}
            fill={dot.fill}
            opacity="0.95"
          />
        ))
      )}
    </svg>
  );
}

function isTargetEqual(a: CongkakSowTarget | null, b: CongkakSowTarget): boolean {
  if (!a || a.kind !== b.kind) return false;
  if (a.kind === 'p1Hole' && b.kind === 'p1Hole') return a.index === b.index;
  if (a.kind === 'p2Hole' && b.kind === 'p2Hole') return a.index === b.index;
  return true;
}

export function CongkakGame({
  difficulty,
  seed,
  soundEnabled,
  avatarId,
  lang,
  onScoreChange,
  onComplete,
}: ArcadeGameProps) {
  const [mode, setMode] = useState<GameMode>('ai');
  const [speed, setSpeed] = useState<SpeedMode>('normal');
  const [bonusEnabled, setBonusEnabled] = useState(true);

  const [board, setBoard] = useState<CongkakBoardState>(() => createCongkakBoard(difficulty));
  const [isAnimating, setIsAnimating] = useState(false);
  const [activeTarget, setActiveTarget] = useState<CongkakSowTarget | null>(null);
  const [captureOppositeTarget, setCaptureOppositeTarget] = useState<CongkakSowTarget | null>(null);
  const [seedsInHand, setSeedsInHand] = useState(0);
  const [statusMessage, setStatusMessage] = useState<BilingualText>({
    bm: 'Giliran anda! Pilih mana-mana kampung berisi guli di baris bawah.',
    en: 'Your turn! Pick any seeded hole on the bottom row.',
  });
  const [lastHighlight, setLastHighlight] = useState<'none' | 'extra' | 'capture' | 'relay'>('none');

  const [capturesP1, setCapturesP1] = useState(0);
  const [capturesP2, setCapturesP2] = useState(0);
  const [relaysTotal, setRelaysTotal] = useState(0);
  const [movesCount, setMovesCount] = useState(0);
  const [bonusScore, setBonusScore] = useState(0);
  const [bonusAnswered, setBonusAnswered] = useState(0);
  const [bonusCorrect, setBonusCorrect] = useState(0);
  const [bonusQuestion, setBonusQuestion] = useState<BonusSumQuestion | null>(null);
  const [bonusFeedback, setBonusFeedback] = useState<{ correct: boolean; picked: number } | null>(null);
  const [pendingNextBoard, setPendingNextBoard] = useState<CongkakBoardState | null>(null);

  const timersRef = useRef<number[]>([]);
  const completedRef = useRef(false);
  const animatingRef = useRef(false);
  const bonusDialogRef = useRef<HTMLDivElement | null>(null);
  const bonusSeedRef = useRef(seed + 101);
  const aiSeedRef = useRef(seed + 211);
  const mountedRef = useRef(true);
  const modeRef = useRef<GameMode>(mode);
  const onScoreChangeRef = useRef(onScoreChange);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    onScoreChangeRef.current = onScoreChange;
  }, [onScoreChange]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((item) => item !== id);
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const computeHudScore = useCallback(
    (b: CongkakBoardState, p1Cap: number, bScore: number) => {
      return b.p1Store * 3 + p1Cap * 5 + bScore;
    },
    []
  );

  const resetMatch = useCallback(
    (nextMode?: GameMode) => {
      clearAllTimers();
      completedRef.current = false;
      animatingRef.current = false;
      bonusSeedRef.current = seed + 101;
      aiSeedRef.current = seed + 211;
      const fresh = createCongkakBoard(difficulty);
      setBoard(fresh);
      setIsAnimating(false);
      setActiveTarget(null);
      setCaptureOppositeTarget(null);
      setSeedsInHand(0);
      setLastHighlight('none');
      setCapturesP1(0);
      setCapturesP2(0);
      setRelaysTotal(0);
      setMovesCount(0);
      setBonusScore(0);
      setBonusAnswered(0);
      setBonusCorrect(0);
      setBonusQuestion(null);
      setBonusFeedback(null);
      setPendingNextBoard(null);
      const activeMode = nextMode ?? modeRef.current;
      setStatusMessage({
        bm:
          activeMode === 'ai'
            ? 'Giliran anda! Pilih kampung di baris bawah untuk menabur lawan arah jam.'
            : 'Giliran Pemain 1! Pilih kampung di baris bawah.',
        en:
          activeMode === 'ai'
            ? 'Your turn! Pick a hole on the bottom row to sow counter-clockwise.'
            : 'Player 1 turn! Pick a hole on the bottom row.',
      });
      onScoreChangeRef.current(0, `${fresh.holesPerSide}x${fresh.seedsPerHole}`);
    },
    [clearAllTimers, difficulty, seed]
  );

  const prevInitRef = useRef<{ difficulty: ArcadeDifficulty; seed: number }>({ difficulty, seed });
  useEffect(() => {
    if (
      prevInitRef.current.difficulty !== difficulty ||
      prevInitRef.current.seed !== seed
    ) {
      prevInitRef.current = { difficulty, seed };
      resetMatch();
    }
  }, [difficulty, seed, resetMatch]);

  const totalSeeds = useMemo(() => getTotalSeeds(board), [board]);
  const expectedTotalSeeds = board.holesPerSide * 2 * board.seedsPerHole;

  const finalizeGame = useCallback(
    (endBoard: CongkakBoardState, p1Cap: number, p2Cap: number, bScore: number, bCorrect: number, bAnswered: number, relays: number) => {
      if (completedRef.current) return;
      completedRef.current = true;
      playStageVictory(soundEnabled);

      const winnerBonus =
        endBoard.winner === 1 ? 40 : endBoard.winner === 'draw' ? 20 : 10;
      const finalScore = computeHudScore(endBoard, p1Cap, bScore) + winnerBonus;
      const margin = endBoard.p1Store - endBoard.p2Store;
      const stars: 1 | 2 | 3 =
        endBoard.winner === 1 && (margin >= 10 || bScore >= 15)
          ? 3
          : endBoard.winner === 1 || endBoard.winner === 'draw'
            ? 2
            : 1;

      const subtitle: BilingualText =
        endBoard.winner === 1
          ? mode === 'ai'
            ? { bm: 'Tahniah! Anda menewaskan Cikgu Kira.', en: 'Awesome! You outsmarted Cikgu Kira.' }
            : { bm: 'Pemain 1 menang papan congkak ini!', en: 'Player 1 wins this congkak match!' }
          : endBoard.winner === 2
            ? mode === 'ai'
              ? { bm: 'Cikgu Kira menang tipis. Cuba strategi tembak lagi!', en: 'Cikgu Kira won this round. Try another capture strategy!' }
              : { bm: 'Pemain 2 menang papan congkak ini!', en: 'Player 2 wins this congkak match!' }
            : { bm: 'Seri! Kedua-dua pihak amat handal.', en: 'A draw! Well played by both sides.' };

      const stats: { label: BilingualText; value: string }[] = [
        {
          label: { bm: 'Skor Rumah', en: 'Store Score' },
          value: `${endBoard.p1Store} : ${endBoard.p2Store}`,
        },
        {
          label: { bm: 'Guli Tembak', en: 'Captured Seeds' },
          value: `${p1Cap} / ${p2Cap}`,
        },
        {
          label: { bm: 'Jalan Terus', en: 'Relays' },
          value: String(relays),
        },
      ];
      if (bAnswered > 0) {
        stats.push({
          label: { bm: 'Bonus Kira', en: 'Bonus Sums' },
          value: `${bCorrect}/${bAnswered}`,
        });
      }

      onScoreChange(finalScore, lang === 'bm' ? 'Tamat' : 'Finished');
      onComplete({ score: finalScore, stars, subtitle, stats });
    },
    [computeHudScore, lang, mode, onComplete, onScoreChange, soundEnabled]
  );

  const executeMove = useCallback(
    (holeIndex: number, actor: 1 | 2) => {
      if (isAnimating || animatingRef.current || board.gameOver || bonusQuestion) return;
      if (actor !== board.currentPlayer) return;
      const valid = getValidMoves(board, actor);
      if (!valid.includes(holeIndex)) return;

      const result = sowFromHole(board, actor, holeIndex);
      if (result.frames.length === 0) return;

      animatingRef.current = true;
      setIsAnimating(true);
      setLastHighlight('none');
      setCaptureOppositeTarget(null);
      setMovesCount((m) => m + 1);

      const stepMs = speed === 'fast' ? 75 : 240;
      const eventPauseMs = speed === 'fast' ? 160 : 540;
      let elapsed = 0;

      result.frames.forEach((frame, i) => {
        const isBig =
          frame.event === 'capture' ||
          frame.event === 'extraTurn' ||
          frame.event === 'relay';
        const delay = i === 0 ? 40 : elapsed;
        elapsed = delay + (isBig ? eventPauseMs : stepMs);

        schedule(() => {
          setBoard(frame.board);
          setActiveTarget(frame.target);
          setSeedsInHand(frame.seedsInHand);

          if (frame.event === 'pickup') {
            playPopSound(soundEnabled);
            setCaptureOppositeTarget(null);
            setStatusMessage({
              bm:
                actor === 1
                  ? `Mengambil ${frame.seedsInHand} guli dari Lubang ${holeIndex + 1}...`
                  : `${mode === 'ai' ? 'Cikgu Kira' : 'Pemain 2'} mengambil ${frame.seedsInHand} guli...`,
              en:
                actor === 1
                  ? `Picked ${frame.seedsInHand} seeds from Hole ${holeIndex + 1}...`
                  : `${mode === 'ai' ? 'Cikgu Kira' : 'Player 2'} picked ${frame.seedsInHand} seeds...`,
            });
          } else if (frame.event === 'drop') {
            playSeedDrop(frame.step, soundEnabled);
            setCaptureOppositeTarget(null);
          } else if (frame.event === 'relay') {
            playPopSound(soundEnabled);
            setLastHighlight('relay');
            setStatusMessage({
              bm: `Jalan terus! Ambil ${frame.seedsInHand} guli dan sambung menabur.`,
              en: `Relay! Picked ${frame.seedsInHand} seeds and kept sowing.`,
            });
          } else if (frame.event === 'capture') {
            playCorrectChime(soundEnabled);
            setLastHighlight('capture');
            const oppTarget: CongkakSowTarget | null =
              frame.oppositeIndex !== undefined
                ? actor === 1
                  ? { kind: 'p2Hole', index: frame.oppositeIndex }
                  : { kind: 'p1Hole', index: frame.oppositeIndex }
                : null;
            setCaptureOppositeTarget(oppTarget);
            const cap = frame.capturedCount ?? 0;
            setStatusMessage({
              bm: `Tembak! 1 + ${Math.max(0, cap - 1)} = ${cap} guli masuk ke Rumah!`,
              en: `Capture! 1 + ${Math.max(0, cap - 1)} = ${cap} seeds into the store!`,
            });
          } else if (frame.event === 'extraTurn') {
            playCorrectChime(soundEnabled);
            setLastHighlight('extra');
            setStatusMessage({
              bm: 'Biji terakhir di Rumah sendiri! Dapat giliran percuma!',
              en: 'Last seed landed in own store! Extra turn earned!',
            });
          } else if (frame.event === 'sweep') {
            setStatusMessage({
              bm: 'Permainan tamat! Semua guli baki disapu masuk ke Rumah.',
              en: 'Game over! Remaining seeds swept into each store.',
            });
          }
        }, delay);
      });

      schedule(() => {
        setBoard(result.nextBoard);
        animatingRef.current = false;
        setIsAnimating(false);
        setActiveTarget(null);
        setSeedsInHand(0);

        const nextP1Cap = capturesP1 + (actor === 1 ? result.capturedSeeds : 0);
        const nextP2Cap = capturesP2 + (actor === 2 ? result.capturedSeeds : 0);
        const nextRelays = relaysTotal + result.relayCount;
        setCapturesP1(nextP1Cap);
        setCapturesP2(nextP2Cap);
        setRelaysTotal(nextRelays);

        const liveScore = computeHudScore(result.nextBoard, nextP1Cap, bonusScore);
        onScoreChange(
          liveScore,
          result.nextBoard.gameOver
            ? lang === 'bm'
              ? 'Tamat'
              : 'Done'
            : `${result.nextBoard.p1Store} - ${result.nextBoard.p2Store}`
        );

        if (result.nextBoard.gameOver) {
          finalizeGame(
            result.nextBoard,
            nextP1Cap,
            nextP2Cap,
            bonusScore,
            bonusCorrect,
            bonusAnswered,
            nextRelays
          );
          return;
        }

        const shouldOfferBonus =
          bonusEnabled &&
          (actor === 1 || mode === 'pvp') &&
          (result.capturedSeeds > 0 || result.extraTurn);

        if (shouldOfferBonus) {
          bonusSeedRef.current += 37;
          setBonusFeedback(null);
          setPendingNextBoard(result.nextBoard);
          setBonusQuestion(generateBonusSumQuestion(bonusSeedRef.current));
          return;
        }

        const nextP = result.nextBoard.currentPlayer;
        if (result.extraTurn) {
          setStatusMessage({
            bm:
              nextP === 1
                ? 'Giliran percuma anda! Pilih kampung lagi.'
                : `${mode === 'ai' ? 'Cikgu Kira' : 'Pemain 2'} dapat giliran percuma.`,
            en:
              nextP === 1
                ? 'Free turn! Pick another hole.'
                : `${mode === 'ai' ? 'Cikgu Kira' : 'Player 2'} earned a free turn.`,
          });
        } else {
          setCaptureOppositeTarget(null);
          setStatusMessage({
            bm:
              nextP === 1
                ? 'Giliran Pemain 1! Pilih kampung di baris bawah.'
                : mode === 'ai'
                  ? 'Giliran Cikgu Kira berfikir...'
                  : 'Giliran Pemain 2! Pilih kampung di baris atas.',
            en:
              nextP === 1
                ? 'Player 1 turn! Pick a hole on the bottom row.'
                : mode === 'ai'
                  ? 'Cikgu Kira is thinking...'
                  : 'Player 2 turn! Pick a hole on the top row.',
          });
        }
      }, elapsed + (speed === 'fast' ? 80 : 180));
    },
    [
      board,
      bonusAnswered,
      bonusCorrect,
      bonusEnabled,
      bonusQuestion,
      bonusScore,
      capturesP1,
      capturesP2,
      computeHudScore,
      finalizeGame,
      isAnimating,
      lang,
      mode,
      onScoreChange,
      relaysTotal,
      schedule,
      soundEnabled,
      speed,
    ]
  );

  // Cikgu Kira AI turn driver
  useEffect(() => {
    if (
      mode !== 'ai' ||
      board.gameOver ||
      isAnimating ||
      bonusQuestion ||
      board.currentPlayer !== 2
    ) {
      return;
    }

    const aiDelay = speed === 'fast' ? 240 : 620;
    const id = schedule(() => {
      aiSeedRef.current += 53;
      const move = chooseAiMove(board, difficulty, aiSeedRef.current);
      if (move >= 0) {
        executeMove(move, 2);
      }
    }, aiDelay);

    return () => {
      window.clearTimeout(id);
      timersRef.current = timersRef.current.filter((item) => item !== id);
    };
  }, [board, bonusQuestion, difficulty, executeMove, isAnimating, mode, schedule, speed]);

  const handleBonusAnswer = (option: number) => {
    if (!bonusQuestion || bonusFeedback) return;
    const isCorrect = option === bonusQuestion.answer;
    setBonusFeedback({ correct: isCorrect, picked: option });
    setBonusAnswered((n) => n + 1);
    if (isCorrect) {
      playCorrectChime(soundEnabled);
      setBonusCorrect((n) => n + 1);
      const nextBonus = bonusScore + 15;
      setBonusScore(nextBonus);
      onScoreChange(
        computeHudScore(pendingNextBoard ?? board, capturesP1, nextBonus),
        `${(pendingNextBoard ?? board).p1Store} - ${(pendingNextBoard ?? board).p2Store}`
      );
    } else {
      playGentleNudge(soundEnabled);
    }

    schedule(() => {
      const nextB = pendingNextBoard ?? board;
      setBonusQuestion(null);
      setBonusFeedback(null);
      setPendingNextBoard(null);
      setCaptureOppositeTarget(null);
      setStatusMessage({
        bm:
          nextB.currentPlayer === 1
            ? 'Bagus! Giliran Pemain 1 diteruskan.'
            : mode === 'ai'
              ? 'Giliran Cikgu Kira seterusnya.'
              : 'Giliran Pemain 2 diteruskan.',
        en:
          nextB.currentPlayer === 1
            ? 'Nice! Player 1 continues.'
            : mode === 'ai'
              ? 'Cikgu Kira moves next.'
              : 'Player 2 continues.',
      });
    }, 850);
  };

  useEffect(() => {
    if (!bonusQuestion) return;
    const firstBtn = bonusDialogRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])');
    firstBtn?.focus();
  }, [bonusQuestion]);

  const handleBonusKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!bonusFeedback) {
        const nextB = pendingNextBoard ?? board;
        setBonusQuestion(null);
        setBonusFeedback(null);
        setPendingNextBoard(null);
        setCaptureOppositeTarget(null);
        setStatusMessage({
          bm:
            nextB.currentPlayer === 1
              ? 'Giliran Pemain 1 diteruskan.'
              : `${mode === 'ai' ? 'Cikgu Kira' : 'Pemain 2'} sedang bersedia.`,
          en:
            nextB.currentPlayer === 1
              ? 'Player 1 turn continues.'
              : `${mode === 'ai' ? 'Cikgu Kira' : 'Player 2'} is getting ready.`,
        });
      }
      return;
    }
    if (e.key !== 'Tab' || !bonusDialogRef.current) return;
    const focusables = Array.from(
      bonusDialogRef.current.querySelectorAll<HTMLButtonElement>('button:not([disabled])')
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const renderHole = (player: 1 | 2, idx: number, count: number) => {
    const target: CongkakSowTarget =
      player === 1 ? { kind: 'p1Hole', index: idx } : { kind: 'p2Hole', index: idx };
    const isHighlighted = isTargetEqual(activeTarget, target);
    const isCaptureTarget = isTargetEqual(captureOppositeTarget, target);
    const isPlayable =
      !board.gameOver &&
      !isAnimating &&
      !bonusQuestion &&
      count > 0 &&
      board.currentPlayer === player &&
      (player === 1 || mode === 'pvp');

    const ariaLabel =
      lang === 'bm'
        ? `${player === 1 ? 'Pemain 1' : mode === 'ai' ? 'Cikgu Kira' : 'Pemain 2'} Lubang ${idx + 1}, ${count} biji`
        : `${player === 1 ? 'Player 1' : mode === 'ai' ? 'Cikgu Kira' : 'Player 2'} Hole ${idx + 1}, ${count} seeds`;

    const isSeven = board.holesPerSide === 7;

    return (
      <div key={`${player}-${idx}`} className="relative min-w-0">
        <button
          type="button"
          disabled={!isPlayable}
          onClick={() => executeMove(idx, player)}
          aria-label={ariaLabel}
          className={`group relative flex w-full min-w-0 flex-col items-center justify-center rounded-2xl border-2 transition-transform sm:rounded-full sm:p-2 ${
            isSeven ? 'min-h-[54px] p-0.5 sm:min-h-[78px]' : 'min-h-[68px] p-1 sm:min-h-[88px]'
          } ${
            isHighlighted
              ? 'scale-105 border-[var(--brand-primary)] bg-[var(--brand-soft)] shadow-[var(--shadow-md)]'
              : isCaptureTarget
                ? 'scale-105 border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] shadow-[var(--shadow-md)]'
                : isPlayable
                  ? 'cursor-pointer border-[var(--accent-amber)] bg-[var(--bg-surface)] hover:-translate-y-0.5 hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] active:scale-95'
                  : 'cursor-default border-[var(--border-subtle)] bg-[var(--bg-surface)] opacity-85'
          }`}
        >
          <SeedCluster count={count} compact={isSeven} />
          <span
            className={`mt-0.5 font-display text-xs font-extrabold tabular-nums sm:text-sm ${
              count > 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] opacity-60'
            }`}
          >
            {count}
          </span>
        </button>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1 text-[9px] font-bold tabular-nums text-[var(--text-secondary)]"
        >
          {idx + 1}
        </span>
      </div>
    );
  };

  const p2Label =
    mode === 'ai'
      ? lang === 'bm'
        ? 'Cikgu Kira'
        : 'Cikgu Kira'
      : lang === 'bm'
        ? 'Pemain 2'
        : 'Player 2';

  const p1Label = lang === 'bm' ? 'Pemain 1' : 'Player 1';

  return (
    <div className="space-y-4">
      {/* Mode & Options Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-[var(--shadow-sm)] sm:p-3">
        <div
          role="group"
          aria-label={lang === 'bm' ? 'Mod permainan' : 'Game mode'}
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => {
              setMode('ai');
              resetMatch('ai');
            }}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition-transform active:scale-95 ${
              mode === 'ai'
                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Bot aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{lang === 'bm' ? '1P vs Cikgu Kira' : '1P vs Cikgu Kira'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('pvp');
              resetMatch('pvp');
            }}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition-transform active:scale-95 ${
              mode === 'pvp'
                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Users aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{lang === 'bm' ? '2 Pemain' : '2 Players'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={bonusEnabled}
            onClick={() => setBonusEnabled((v) => !v)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition-transform active:scale-95 ${
              bonusEnabled
                ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Calculator aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{lang === 'bm' ? 'Bonus Kira' : 'Quick Sum'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 'normal' ? 'fast' : 'normal'))}
            aria-label={
              lang === 'bm'
                ? `Kelajuan tabur: ${speed === 'fast' ? 'Laju' : 'Biasa'}`
                : `Sowing speed: ${speed === 'fast' ? 'Fast' : 'Normal'}`
            }
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-2 text-xs font-bold text-[var(--text-primary)] transition-transform active:scale-95 hover:border-[var(--brand-primary)]"
          >
            {speed === 'fast' ? (
              <Zap aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
            ) : (
              <Gauge aria-hidden="true" className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
            )}
            <span>
              {speed === 'fast'
                ? lang === 'bm'
                  ? 'Laju'
                  : 'Fast'
                : lang === 'bm'
                  ? 'Biasa'
                  : 'Normal'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => resetMatch()}
            aria-label={lang === 'bm' ? 'Ulang papan' : 'Reset board'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-2 text-xs font-bold text-[var(--text-primary)] transition-transform active:scale-95 hover:border-[var(--brand-primary)]"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{lang === 'bm' ? 'Ulang' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Live Turn Banner */}
      <div
        role="status"
        aria-live="polite"
        className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 text-xs font-semibold sm:px-4 sm:text-sm ${
          lastHighlight === 'capture'
            ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
            : lastHighlight === 'extra'
              ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          {lastHighlight === 'capture' ? (
            <Target aria-hidden="true" className="h-4 w-4 shrink-0" />
          ) : (
            <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
          )}
          <span className="min-w-0 break-words">{pickText(statusMessage, lang)}</span>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-xs tabular-nums">
          {seedsInHand > 0 && (
            <span className="rounded-full bg-[var(--brand-primary)] px-2.5 py-0.5 font-bold text-[var(--bg-surface)]">
              {lang === 'bm' ? `Tangan: ${seedsInHand}` : `Hand: ${seedsInHand}`}
            </span>
          )}
          <span
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 font-semibold text-[var(--text-secondary)]"
            title={
              lang === 'bm'
                ? 'Jumlah guli sentiasa terpelihara'
                : 'Total seeds always conserved'
            }
          >
            {totalSeeds}/{expectedTotalSeeds}
          </span>
        </div>
      </div>

      {/* Main Tactile Congkak Board */}
      <section
        aria-label={lang === 'bm' ? 'Papan Congkak Malaysia' : 'Malaysian Congkak Board'}
        className="relative overflow-hidden rounded-[28px] border-2 border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-2.5 shadow-[var(--shadow-md)] sm:p-5"
      >
        {/* Mobile Store Summary Strip */}
        <div className="mb-2.5 flex items-center justify-between gap-2 sm:hidden">
          <div
            className={`flex min-w-0 flex-1 items-center gap-2 rounded-2xl border-2 px-2.5 py-1.5 ${
              board.currentPlayer === 2 && !board.gameOver
                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
            }`}
          >
            {mode === 'ai' ? (
              <CikguKiraMascot size={26} mood={board.currentPlayer === 2 ? 'coach' : 'think'} />
            ) : (
              <PlayerAvatar avatarId="kancil" size={26} mood={board.currentPlayer === 2 ? 'cheer' : 'think'} />
            )}
            <div className="min-w-0">
              <div className="truncate text-[10px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                {p2Label}
              </div>
              <div className="font-display text-base font-extrabold leading-tight tabular-nums text-[var(--text-primary)]">
                {board.p2Store}
              </div>
            </div>
          </div>

          <div
            className={`flex min-w-0 flex-1 items-center justify-end gap-2 rounded-2xl border-2 px-2.5 py-1.5 text-right ${
              board.currentPlayer === 1 && !board.gameOver
                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
            }`}
          >
            <div className="min-w-0">
              <div className="truncate text-[10px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                {p1Label}
              </div>
              <div className="font-display text-base font-extrabold leading-tight tabular-nums text-[var(--text-primary)]">
                {board.p1Store}
              </div>
            </div>
            <PlayerAvatar avatarId={avatarId} size={26} mood={board.currentPlayer === 1 ? 'cheer' : 'think'} />
          </div>
        </div>

        {/* Classic Horizontal Layout on sm:+ */}
        <div className="flex items-stretch gap-2.5 sm:gap-4">
          {/* Left Store: Player 2 / Cikgu Kira */}
          <div
            aria-label={`${p2Label} ${lang === 'bm' ? 'Rumah' : 'Store'}: ${board.p2Store}`}
            className={`hidden w-24 shrink-0 flex-col items-center justify-between rounded-[2.5rem] border-2 px-2 py-4 transition-transform sm:flex md:w-28 ${
              isTargetEqual(activeTarget, { kind: 'p2Store' })
                ? 'scale-105 border-[var(--brand-primary)] bg-[var(--brand-soft)] shadow-[var(--shadow-md)]'
                : board.currentPlayer === 2 && !board.gameOver
                  ? 'border-[var(--brand-primary)] bg-[var(--bg-surface)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
            }`}
          >
            {mode === 'ai' ? (
              <CikguKiraMascot size={38} mood={board.currentPlayer === 2 ? 'coach' : 'think'} />
            ) : (
              <PlayerAvatar avatarId="kancil" size={38} mood={board.currentPlayer === 2 ? 'cheer' : 'think'} />
            )}
            <div className="flex flex-col items-center gap-1">
              <SeedCluster count={board.p2Store} />
              <span className="font-display text-3xl font-extrabold tabular-nums text-[var(--text-primary)]">
                {board.p2Store}
              </span>
            </div>
            <span className="text-center text-[11px] font-bold leading-tight text-[var(--text-secondary)]">
              {p2Label}
            </span>
          </div>

          {/* Center Kampung Rows */}
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1.5 sm:gap-3 sm:rounded-[28px] sm:p-4">
            {/* Top Row: Player 2 (moves right-to-left) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <ChevronLeft aria-hidden="true" className="h-3 w-3 text-[var(--accent-amber)]" />
                  {lang === 'bm' ? `Arah ${p2Label}` : `${p2Label} flow`}
                </span>
                {board.currentPlayer === 2 && !board.gameOver && (
                  <span className="rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[var(--brand-strong)]">
                    {lang === 'bm' ? 'Aktif' : 'Active'}
                  </span>
                )}
              </div>
              <div
                className="grid gap-0.5 sm:gap-2"
                style={{
                  gridTemplateColumns: `repeat(${board.holesPerSide}, minmax(0, 1fr))`,
                }}
              >
                {board.p2Holes.map((count, idx) => renderHole(2, idx, count))}
              </div>
            </div>

            {/* Subtle carved divider */}
            <div className="flex items-center gap-2 px-1" aria-hidden="true">
              <div className="h-px flex-1 bg-[var(--border-subtle)]" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                {lang === 'bm' ? 'Lawan Arah Jam' : 'Counter-Clockwise'}
              </span>
              <div className="h-px flex-1 bg-[var(--border-subtle)]" />
            </div>

            {/* Bottom Row: Player 1 (moves left-to-right) */}
            <div className="space-y-1.5">
              <div
                className="grid gap-0.5 sm:gap-2"
                style={{
                  gridTemplateColumns: `repeat(${board.holesPerSide}, minmax(0, 1fr))`,
                }}
              >
                {board.p1Holes.map((count, idx) => renderHole(1, idx, count))}
              </div>
              <div className="flex items-center justify-between px-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {board.currentPlayer === 1 && !board.gameOver ? (
                  <span className="rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[var(--brand-strong)]">
                    {lang === 'bm' ? 'Giliran Anda' : 'Your Turn'}
                  </span>
                ) : (
                  <span>{p1Label}</span>
                )}
                <span className="inline-flex items-center gap-1">
                  {lang === 'bm' ? `Arah ${p1Label}` : `${p1Label} flow`}
                  <ChevronRight aria-hidden="true" className="h-3 w-3 text-[var(--brand-primary)]" />
                </span>
              </div>
            </div>
          </div>

          {/* Right Store: Player 1 */}
          <div
            aria-label={`${p1Label} ${lang === 'bm' ? 'Rumah' : 'Store'}: ${board.p1Store}`}
            className={`hidden w-24 shrink-0 flex-col items-center justify-between rounded-[2.5rem] border-2 px-2 py-4 transition-transform sm:flex md:w-28 ${
              isTargetEqual(activeTarget, { kind: 'p1Store' })
                ? 'scale-105 border-[var(--brand-primary)] bg-[var(--brand-soft)] shadow-[var(--shadow-md)]'
                : board.currentPlayer === 1 && !board.gameOver
                  ? 'border-[var(--brand-primary)] bg-[var(--bg-surface)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
            }`}
          >
            <PlayerAvatar
              avatarId={avatarId}
              size={38}
              mood={board.currentPlayer === 1 ? 'cheer' : 'think'}
            />
            <div className="flex flex-col items-center gap-1">
              <SeedCluster count={board.p1Store} />
              <span className="font-display text-3xl font-extrabold tabular-nums text-[var(--text-primary)]">
                {board.p1Store}
              </span>
            </div>
            <span className="text-center text-[11px] font-bold leading-tight text-[var(--text-secondary)]">
              {p1Label}
            </span>
          </div>
        </div>

        {/* Bonus Kira Cepat Pop-up Overlay */}
        {bonusQuestion && (
          <div
            ref={bonusDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'bm' ? 'Soalan Bonus Kira Cepat' : 'Quick Sum Bonus Question'}
            onKeyDown={handleBonusKeyDown}
            className="absolute inset-0 z-10 flex items-center justify-center rounded-[26px] bg-[var(--bg-canvas)]/90 p-3 backdrop-blur-sm"
          >
            <div className="w-full max-w-sm space-y-3 rounded-2xl border-2 border-[var(--accent-amber)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-md)]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent-amber)]">
                  <Calculator aria-hidden="true" className="h-3.5 w-3.5" />
                  {lang === 'bm' ? 'Bonus Kira Cepat (+15)' : 'Quick Sum Bonus (+15)'}
                </span>
              </div>
              <p className="text-center font-display text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                {bonusQuestion.a} {bonusQuestion.op} {bonusQuestion.b} = ?
              </p>
              <div className="grid grid-cols-2 gap-2">
                {bonusQuestion.options.map((opt) => {
                  const picked = bonusFeedback?.picked === opt;
                  const isAnswer = opt === bonusQuestion.answer;
                  const stateCls = bonusFeedback
                    ? isAnswer
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                      : picked
                        ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] opacity-60'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] active:scale-95';

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(bonusFeedback)}
                      onClick={() => handleBonusAnswer(opt)}
                      className={`rounded-xl border-2 py-2.5 font-display text-lg font-extrabold tabular-nums transition-transform ${stateCls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {bonusFeedback && (
                <p
                  className={`text-center text-xs font-bold ${
                    bonusFeedback.correct
                      ? 'text-[var(--brand-strong)]'
                      : 'text-[var(--danger)]'
                  }`}
                >
                  {bonusFeedback.correct
                    ? lang === 'bm'
                      ? 'Tepat! +15 mata bonus.'
                      : 'Spot on! +15 bonus points.'
                    : lang === 'bm'
                      ? `Jawapan tepat ialah ${bonusQuestion.answer}.`
                      : `The right answer is ${bonusQuestion.answer}.`}
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Compact Rules & Stats Footer */}
      <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            {lang === 'bm' ? 'Tembak' : 'Captures'}
          </div>
          <div className="font-display text-base font-bold tabular-nums text-[var(--text-primary)]">
            {capturesP1} / {capturesP2}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            {lang === 'bm' ? 'Jalan Terus' : 'Relays'}
          </div>
          <div className="font-display text-base font-bold tabular-nums text-[var(--text-primary)]">
            {relaysTotal}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            {lang === 'bm' ? 'Langkah' : 'Moves'}
          </div>
          <div className="font-display text-base font-bold tabular-nums text-[var(--text-primary)]">
            {movesCount}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            {lang === 'bm' ? 'Bonus Kira' : 'Bonus Pts'}
          </div>
          <div className="font-display text-base font-bold tabular-nums text-[var(--accent-amber)]">
            +{bonusScore}
          </div>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
        {lang === 'bm'
          ? 'Tip: Biji terakhir di Rumah sendiri memberi giliran percuma. Biji terakhir di kampung kosong sendiri menembak kampung lawan yang bertentangan.'
          : 'Tip: Landing your last seed in your own store grants a free turn. Landing in an empty own hole captures seeds from the opposite hole.'}
      </p>
    </div>
  );
}
