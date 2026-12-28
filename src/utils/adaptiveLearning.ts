import type { BilingualText, GameLevelId, MasteryStatus, SkillMasteryRecord } from '../types/math';
import { getAccuracyPercent } from './masteryEngine';

/**
 * Pick a starting difficulty from evidence, not from viewing content.
 * Weak or unassessed learners start gently; transfer/boss levels require
 * repeated correct answers with little or no full-hint support.
 */
export function pickAdaptiveGameLevel(
  record: SkillMasteryRecord | undefined,
  fallbackStatus: MasteryStatus = 'unassessed'
): GameLevelId {
  if (!record || record.attempts === 0) return 1;

  const accuracy = getAccuracyPercent(record);
  const independentCorrect = record.noFullHintCorrect ?? 0;

  if (record.status === 'red' || accuracy < 50) return 1;
  if (record.status === 'green' && accuracy >= 85 && independentCorrect >= 5) return 4;
  if ((record.status === 'yellow' || record.status === 'green') && accuracy >= 70) return 3;
  if (fallbackStatus === 'green' && accuracy >= 70) return 3;
  return 2;
}

export interface SessionNextStep {
  title: BilingualText;
  reason: BilingualText;
  action: 'review-prerequisite' | 'practise-same-skill' | 'continue-next-skill';
}

/** Turn a finished game session into one clear, kind next step. */
export function getSessionNextStep(input: {
  correct: number;
  total: number;
  hintsUsed: number;
  skillTitle: BilingualText;
  prerequisiteTitle?: BilingualText;
}): SessionNextStep {
  const total = Math.max(1, input.total);
  const accuracy = input.correct / total;
  const heavyHintUse = input.hintsUsed >= total;

  if (accuracy < 0.5 && input.prerequisiteTitle) {
    return {
      action: 'review-prerequisite',
      title: {
        bm: `Langkah seterusnya: ulang asas ${input.prerequisiteTitle.bm}`,
        en: `Next step: review the basics of ${input.prerequisiteTitle.en}`,
      },
      reason: {
        bm: 'Asas yang kukuh buat soalan ini jadi lebih mudah. Tak perlu kejar tahap tinggi lagi.',
        en: 'Strong basics make this question easier. There is no need to chase a higher level yet.',
      },
    };
  }

  if (accuracy < 0.8 || heavyHintUse) {
    return {
      action: 'practise-same-skill',
      title: {
        bm: `Langkah seterusnya: latih lagi ${input.skillTitle.bm}`,
        en: `Next step: practise ${input.skillTitle.en} again`,
      },
      reason: {
        bm: 'Main sekali lagi dengan nombor baharu. Sasaran kita faham langkahnya, bukan sekadar kumpul XP.',
        en: 'Play again with new numbers. The goal is understanding the steps, not just collecting XP.',
      },
    };
  }

  return {
    action: 'continue-next-skill',
    title: {
      bm: 'Langkah seterusnya: teruskan kemahiran berikutnya',
      en: 'Next step: continue to the next skill',
    },
    reason: {
      bm: 'Kamu jawab dengan yakin. Semak peta penguasaan untuk pilih cabaran seterusnya yang sesuai.',
      en: 'You answered confidently. Check the mastery map to choose the right next challenge.',
    },
  };
}
