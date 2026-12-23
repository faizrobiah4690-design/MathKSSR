import { Loader2, RotateCcw } from 'lucide-react';
import {
  Component,
  type ComponentType,
  type ErrorInfo,
  lazy,
  type LazyExoticComponent,
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useApp } from '../../../context/AppContext';
import { ARCADE_GAMES, getArcadeGameById } from '../../../data/arcadeCatalog';
import { getSkillForArcadeId } from '../../../data/skillGraph';
import type {
  ArcadeDifficulty,
  ArcadeGameId,
  AvatarId,
  BilingualText,
  Lang,
} from '../../../types/math';
import { getNextDifficulty } from '../../../utils/arcadeHook';
import { playStageVictory } from '../../../utils/sound';
import { ArcadeGameShell, type ArcadeSummary } from '../ArcadeGameShell';

export interface ArcadeGameComponentProps {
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

type ArcadeGameModule = { default: ComponentType<ArcadeGameComponentProps> };

const ARCADE_GAME_LOADERS: Record<ArcadeGameId, () => Promise<ArcadeGameModule>> = {
  'kira-epal': () =>
    import('./KiraEpalGame').then((m) => ({ default: m.KiraEpalGame })),
  'bayangan-corak': () =>
    import('./BayanganCorakGame').then((m) => ({ default: m.BayanganCorakGame })),
  'memori-math': () =>
    import('./MemoriMathGame').then((m) => ({ default: m.MemoriMathGame })),
  'labirin-nombor': () =>
    import('./LabirinNomborGame').then((m) => ({ default: m.LabirinNomborGame })),
  congkak: () =>
    import('./CongkakGame').then((m) => ({ default: m.CongkakGame })),
  'batu-seremban': () =>
    import('./BatuSerembanGame').then((m) => ({ default: m.BatuSerembanGame })),
  'sudoku-mini': () =>
    import('./SudokuMiniGame').then((m) => ({ default: m.SudokuMiniGame })),
  'kilat-sifir': () =>
    import('./KilatSifirGame').then((m) => ({ default: m.KilatSifirGame })),
  'arena-ox': () =>
    import('./ArenaOxGame').then((m) => ({ default: m.ArenaOxGame })),
  'kira-cerdas-phaser': () =>
    import('./KiraCerdasPhaserGame').then((m) => ({ default: m.KiraCerdasPhaserGame })),
  'super-kira-bros': () =>
    import('./SuperKiraBrosGame').then((m) => ({ default: m.SuperKiraBrosGame })),
  'initial-k-genting': () =>
    import('./InitialKGentingGame').then((m) => ({ default: m.InitialKGentingGame })),
  'kafe-kucing-kira': () =>
    import('./KafeKucingKiraGame').then((m) => ({ default: m.KafeKucingKiraGame })),
};

const arcadePromiseCache = new Map<ArcadeGameId, Promise<ArcadeGameModule>>();

function loadArcadeGame(gameId: ArcadeGameId): Promise<ArcadeGameModule> {
  const cached = arcadePromiseCache.get(gameId);
  if (cached) return cached;
  const promise = ARCADE_GAME_LOADERS[gameId]().catch((err) => {
    arcadePromiseCache.delete(gameId);
    throw err;
  });
  arcadePromiseCache.set(gameId, promise);
  return promise;
}

const LAZY_ARCADE_GAMES: Record<
  ArcadeGameId,
  LazyExoticComponent<ComponentType<ArcadeGameComponentProps>>
> = {
  'kira-epal': lazy(() => loadArcadeGame('kira-epal')),
  'bayangan-corak': lazy(() => loadArcadeGame('bayangan-corak')),
  'memori-math': lazy(() => loadArcadeGame('memori-math')),
  'labirin-nombor': lazy(() => loadArcadeGame('labirin-nombor')),
  congkak: lazy(() => loadArcadeGame('congkak')),
  'batu-seremban': lazy(() => loadArcadeGame('batu-seremban')),
  'sudoku-mini': lazy(() => loadArcadeGame('sudoku-mini')),
  'kilat-sifir': lazy(() => loadArcadeGame('kilat-sifir')),
  'arena-ox': lazy(() => loadArcadeGame('arena-ox')),
  'kira-cerdas-phaser': lazy(() => loadArcadeGame('kira-cerdas-phaser')),
  'super-kira-bros': lazy(() => loadArcadeGame('super-kira-bros')),
  'initial-k-genting': lazy(() => loadArcadeGame('initial-k-genting')),
  'kafe-kucing-kira': lazy(() => loadArcadeGame('kafe-kucing-kira')),
};

function shouldSkipPrefetch(): boolean {
  if (typeof navigator === 'undefined') return true;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

export function prefetchArcadeGame(gameId: ArcadeGameId): void {
  if (shouldSkipPrefetch()) return;
  if (!Object.prototype.hasOwnProperty.call(ARCADE_GAME_LOADERS, gameId)) return;
  void loadArcadeGame(gameId).catch(() => {});
}

class ArcadeChunkErrorBoundary extends Component<
  { children: ReactNode; lang: Lang },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error UI handled in render.
  }

  render() {
    if (this.state.hasError) {
      const isBm = this.props.lang === 'bm';
      return (
        <div
          role="alert"
          className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 text-center"
        >
          <p className="text-sm font-bold text-[var(--text-primary)]">
            {isBm ? 'Gagal memuatkan permainan.' : 'Failed to load game.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
            <span>{isBm ? 'Muat semula / Reload' : 'Reload / Muat semula'}</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function ArcadeGameRunner({ gameId }: { gameId: ArcadeGameId }) {
  const { lang, t, progress, recordArcadeResult, recordSkillAttempt, clearActiveSession } = useApp();
  const game = getArcadeGameById(gameId) ?? ARCADE_GAMES[0]!;
  const LazyGame = LAZY_ARCADE_GAMES[game.id];

  const [difficulty, setDifficulty] = useState<ArcadeDifficulty>('easy');
  const [seed, setSeed] = useState<number>(101);
  const [score, setScore] = useState<number>(0);
  const [roundLabel, setRoundLabel] = useState<string | undefined>(undefined);
  const [summary, setSummary] = useState<ArcadeSummary | null>(null);

  const runKey = `${game.id}-${difficulty}-${seed}`;
  const completedRunRef = useRef<string | null>(null);

  useEffect(() => {
    setScore(0);
    setRoundLabel(undefined);
    setSummary(null);
    completedRunRef.current = null;
  }, [game.id, difficulty, seed]);

  const handleDifficultyChange = useCallback((nextDiff: ArcadeDifficulty) => {
    setDifficulty(nextDiff);
    setSeed((s) => s + 13);
  }, []);

  const handleReplay = useCallback(() => {
    setSeed((s) => s + 17);
  }, []);

  const handleEscalateDifficulty = useCallback(() => {
    const nextDiff = getNextDifficulty(difficulty);
    if (!nextDiff) return;
    setDifficulty(nextDiff);
    setSeed((s) => s + 23);
  }, [difficulty]);

  const handleScoreChange = useCallback(
    (nextScore: number, nextRoundLabel?: string) => {
      setScore(nextScore);
      if (nextRoundLabel !== undefined) {
        setRoundLabel(nextRoundLabel);
      }
    },
    []
  );

  const handleComplete = useCallback(
    (result: {
      score: number;
      stars: 1 | 2 | 3;
      subtitle?: BilingualText;
      stats?: { label: BilingualText; value: string }[];
    }) => {
      if (completedRunRef.current === runKey) return;
      completedRunRef.current = runKey;

      const { xpEarned, isNewBest } = recordArcadeResult({
        gameId: game.id,
        score: result.score,
        stars: result.stars,
        xpReward: game.xpBase,
      });

      const mappedSkill = getSkillForArcadeId(game.id);
      if (mappedSkill) {
        recordSkillAttempt({
          skillId: mappedSkill.id,
          questionId: `arcade:${game.id}:${runKey}`,
          correct: result.stars >= 2,
          hintLevel: 0,
        });
      }
      clearActiveSession(`arcade:${game.id}`);

      playStageVictory(progress.quest.soundEnabled);
      setScore(result.score);
      setSummary({
        score: result.score,
        stars: result.stars,
        xpEarned,
        isNewBest,
        subtitle: result.subtitle,
        stats: result.stats,
      });
    },
    [
      clearActiveSession,
      game.id,
      game.xpBase,
      progress.quest.soundEnabled,
      recordArcadeResult,
      recordSkillAttempt,
      runKey,
    ]
  );

  return (
    <ArcadeGameShell
      game={game}
      difficulty={difficulty}
      onDifficultyChange={handleDifficultyChange}
      score={score}
      roundLabel={roundLabel}
      summary={summary}
      onReplay={handleReplay}
      onEscalateDifficulty={getNextDifficulty(difficulty) ? handleEscalateDifficulty : undefined}
      immersive={game.id === 'initial-k-genting' || game.id === 'kafe-kucing-kira'}
    >
      <ArcadeChunkErrorBoundary key={game.id} lang={lang}>
        <Suspense
          fallback={
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 text-center"
            >
              <Loader2
                aria-hidden="true"
                className="h-7 w-7 animate-spin text-[var(--brand-primary)]"
              />
              <span className="text-sm font-bold text-[var(--text-secondary)]">
                {t.arcade.loadingGame}
              </span>
            </div>
          }
        >
          <LazyGame
            key={runKey}
            difficulty={difficulty}
            seed={seed}
            soundEnabled={progress.quest.soundEnabled}
            avatarId={progress.quest.avatarId}
            lang={lang}
            onScoreChange={handleScoreChange}
            onComplete={handleComplete}
          />
        </Suspense>
      </ArcadeChunkErrorBoundary>
    </ArcadeGameShell>
  );
}
