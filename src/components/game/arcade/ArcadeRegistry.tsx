import { Loader2 } from 'lucide-react';
import {
  type ComponentType,
  lazy,
  type LazyExoticComponent,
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

const LAZY_ARCADE_GAMES: Record<
  ArcadeGameId,
  LazyExoticComponent<ComponentType<ArcadeGameComponentProps>>
> = {
  'kira-epal': lazy(() =>
    import('./KiraEpalGame').then((m) => ({ default: m.KiraEpalGame }))
  ),
  'bayangan-corak': lazy(() =>
    import('./BayanganCorakGame').then((m) => ({ default: m.BayanganCorakGame }))
  ),
  'memori-math': lazy(() =>
    import('./MemoriMathGame').then((m) => ({ default: m.MemoriMathGame }))
  ),
  'labirin-nombor': lazy(() =>
    import('./LabirinNomborGame').then((m) => ({ default: m.LabirinNomborGame }))
  ),
  congkak: lazy(() =>
    import('./CongkakGame').then((m) => ({ default: m.CongkakGame }))
  ),
  'batu-seremban': lazy(() =>
    import('./BatuSerembanGame').then((m) => ({ default: m.BatuSerembanGame }))
  ),
  'sudoku-mini': lazy(() =>
    import('./SudokuMiniGame').then((m) => ({ default: m.SudokuMiniGame }))
  ),
  'kilat-sifir': lazy(() =>
    import('./KilatSifirGame').then((m) => ({ default: m.KilatSifirGame }))
  ),
  'arena-ox': lazy(() =>
    import('./ArenaOxGame').then((m) => ({ default: m.ArenaOxGame }))
  ),
  'kira-cerdas-phaser': lazy(() =>
    import('./KiraCerdasPhaserGame').then((m) => ({ default: m.KiraCerdasPhaserGame }))
  ),
  'super-kira-bros': lazy(() =>
    import('./SuperKiraBrosGame').then((m) => ({ default: m.SuperKiraBrosGame }))
  ),
  'initial-k-genting': lazy(() =>
    import('./InitialKGentingGame').then((m) => ({ default: m.InitialKGentingGame }))
  ),
  'kafe-kucing-kira': lazy(() =>
    import('./KafeKucingKiraGame').then((m) => ({ default: m.KafeKucingKiraGame }))
  ),
};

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
      immersive={game.id === 'initial-k-genting' || game.id === 'kafe-kucing-kira'}
    >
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
    </ArcadeGameShell>
  );
}
