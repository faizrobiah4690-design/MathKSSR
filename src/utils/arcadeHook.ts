import { ARCADE_GAMES } from '../data/arcadeCatalog';
import type {
  ArcadeDifficulty,
  ArcadeGameId,
  ArcadeGameRecord,
  BilingualText,
} from '../types/math';

export interface ArcadeRankTier {
  tierIndex: 0 | 1 | 2 | 3 | 4;
  minStars: number;
  maxStars: number;
  title: BilingualText;
}

export const ARCADE_RANK_TIERS: readonly ArcadeRankTier[] = [
  {
    tierIndex: 0,
    minStars: 0,
    maxStars: 5,
    title: { bm: 'Perantis Kira', en: 'Math Apprentice' },
  },
  {
    tierIndex: 1,
    minStars: 6,
    maxStars: 14,
    title: { bm: 'Pemburu Bintang', en: 'Star Hunter' },
  },
  {
    tierIndex: 2,
    minStars: 15,
    maxStars: 24,
    title: { bm: 'Jaguh Arena', en: 'Arena Champion' },
  },
  {
    tierIndex: 3,
    minStars: 25,
    maxStars: 33,
    title: { bm: 'Pendekar Nombor', en: 'Number Master' },
  },
  {
    tierIndex: 4,
    minStars: 34,
    maxStars: 39,
    title: { bm: 'Legenda KSSR', en: 'KSSR Legend' },
  },
];

const EXCLUDED_DAILY_IDS: ReadonlySet<ArcadeGameId> = new Set<ArcadeGameId>([
  'kira-cerdas-phaser',
  'super-kira-bros',
  'initial-k-genting',
  'kafe-kucing-kira',
]);

export interface ArcadeRankSummary {
  tierIndex: 0 | 1 | 2 | 3 | 4;
  title: BilingualText;
  totalStars: number;
  maxStars: number;
  nextTierStars: number | null;
  starsToNext: number;
  progressPct: number;
}

export function computeArcadeRank(
  arcadeRecords: Record<string, ArcadeGameRecord>
): ArcadeRankSummary {
  const maxStars = ARCADE_GAMES.length * 3;
  let totalStars = 0;

  for (const game of ARCADE_GAMES) {
    const rec = arcadeRecords[game.id];
    if (rec && Number.isFinite(rec.bestStars)) {
      const clamped = Math.max(0, Math.min(3, Math.floor(rec.bestStars)));
      totalStars += clamped;
    }
  }

  let currentTier = ARCADE_RANK_TIERS[0];
  for (const tier of ARCADE_RANK_TIERS) {
    if (totalStars >= tier.minStars) {
      currentTier = tier;
    }
  }

  const nextTier = ARCADE_RANK_TIERS[currentTier.tierIndex + 1] ?? null;
  const nextTierStars = nextTier ? nextTier.minStars : null;
  const starsToNext = nextTierStars === null ? 0 : Math.max(0, nextTierStars - totalStars);

  let progressPct = 100;
  if (nextTierStars !== null) {
    const span = Math.max(1, nextTierStars - currentTier.minStars);
    progressPct = Math.max(
      0,
      Math.min(100, Math.round(((totalStars - currentTier.minStars) / span) * 100))
    );
  }

  return {
    tierIndex: currentTier.tierIndex,
    title: currentTier.title,
    totalStars,
    maxStars,
    nextTierStars,
    starsToNext,
    progressPct,
  };
}

export interface DailyArcadeChallenge {
  gameId: ArcadeGameId;
  title: BilingualText;
  goalText: BilingualText;
  targetStars: 2 | 3;
  bonusXp: number;
  completed: boolean;
}

function hashStringFNV1a(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getDailyArcadeChallenge(
  dateKey: string,
  arcadeRecords: Record<string, ArcadeGameRecord>
): DailyArcadeChallenge {
  const coreGames = ARCADE_GAMES.filter((g) => !EXCLUDED_DAILY_IDS.has(g.id));
  const safePool = coreGames.length > 0 ? coreGames : ARCADE_GAMES;
  const hash = hashStringFNV1a(dateKey || 'default-day');
  const game = safePool[hash % safePool.length];
  const targetStars: 2 | 3 = ((hash >>> 4) % 2) === 0 ? 2 : 3;
  const bonusXp = targetStars === 3 ? 65 : 40;
  const rec = arcadeRecords[game.id];
  const bestStars = rec && Number.isFinite(rec.bestStars) ? rec.bestStars : 0;

  return {
    gameId: game.id,
    title: game.title,
    goalText: {
      bm: `Raih sekurang-kurangnya ${targetStars} bintang dalam ${game.title.bm}.`,
      en: `Earn at least ${targetStars} stars in ${game.title.en}.`,
    },
    targetStars,
    bonusXp,
    completed: bestStars >= targetStars,
  };
}

export function computeMedalRank(
  stars: 1 | 2 | 3,
  score: number,
  difficulty: ArcadeDifficulty
): 'S' | 'A' | 'B' {
  if (stars === 3 && (difficulty === 'hard' || score >= 140)) {
    return 'S';
  }
  if (stars >= 2) {
    return 'A';
  }
  return 'B';
}

export function getNextDifficulty(d: ArcadeDifficulty): ArcadeDifficulty | null {
  if (d === 'easy') return 'medium';
  if (d === 'medium') return 'hard';
  return null;
}
