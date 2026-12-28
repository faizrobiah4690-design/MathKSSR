import { describe, expect, it } from 'vitest';
import { getSessionNextStep, pickAdaptiveGameLevel } from '../src/utils/adaptiveLearning';
import type { SkillMasteryRecord } from '../src/types/math';

function record(patch: Partial<SkillMasteryRecord>): SkillMasteryRecord {
  return {
    skillId: 'add_sub_20',
    status: 'unassessed',
    attempts: 0,
    correct: 0,
    freshQuestionIds: [],
    sessionDates: [],
    recentAccuracyHistory: [],
    noFullHintCorrect: 0,
    wordProblemCorrect: 0,
    bossPassed: false,
    errorCounts: {},
    reviewStage: 0,
    nextReviewAt: null,
    lastPracticedAt: null,
    ...patch,
  };
}

describe('adaptive game level', () => {
  it('starts unassessed and struggling learners gently', () => {
    expect(pickAdaptiveGameLevel(undefined)).toBe(1);
    expect(pickAdaptiveGameLevel(record({ attempts: 4, correct: 1, status: 'red' }))).toBe(1);
  });

  it('requires independent evidence before transfer level', () => {
    expect(
      pickAdaptiveGameLevel(record({ attempts: 10, correct: 9, status: 'green', noFullHintCorrect: 2 }))
    ).toBe(3);
    expect(
      pickAdaptiveGameLevel(record({ attempts: 10, correct: 9, status: 'green', noFullHintCorrect: 6 }))
    ).toBe(4);
  });
});

describe('session next step', () => {
  const skillTitle = { bm: 'Tambah dan Tolak', en: 'Addition and Subtraction' };
  const prerequisiteTitle = { bm: 'Membilang hingga 100', en: 'Counting to 100' };

  it('sends a struggling learner back to prerequisite basics', () => {
    expect(
      getSessionNextStep({ correct: 1, total: 6, hintsUsed: 4, skillTitle, prerequisiteTitle }).action
    ).toBe('review-prerequisite');
  });

  it('keeps practising when hints carried the session', () => {
    expect(
      getSessionNextStep({ correct: 5, total: 6, hintsUsed: 6, skillTitle, prerequisiteTitle }).action
    ).toBe('practise-same-skill');
  });

  it('moves on only after confident independent work', () => {
    expect(
      getSessionNextStep({ correct: 6, total: 6, hintsUsed: 1, skillTitle, prerequisiteTitle }).action
    ).toBe('continue-next-skill');
  });
});
