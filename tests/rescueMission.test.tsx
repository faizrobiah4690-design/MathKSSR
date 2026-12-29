import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { FoundationCoach } from '../src/components/game/FoundationCoach';
import { RescueMissionCard } from '../src/components/game/RescueMissionCard';
import { AppProvider } from '../src/context/AppContext';
import { DIAGNOSTIC_BANK, matchBuiltDiagnosticAnswer } from '../src/data/diagnosticEngine';
import { buildRescueMission, computeRescueReward } from '../src/utils/rescueMission';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('weak-student rescue mission', () => {
  it('builds six foundation build-answer challenges, weakest skill first', () => {
    const mission = buildRescueMission(
      {
        clock_elapsed: {
          skillId: 'clock_elapsed',
          attempts: 3,
          correct: 0,
          freshQuestionIds: [],
          sessionDates: [],
          noFullHintCorrect: 0,
          wordProblemCorrect: 0,
          bossPassed: false,
          errorCounts: {},
          recentAccuracyHistory: [0, 0, 0],
          status: 'red',
          reviewStage: 0,
          nextReviewAt: null,
          lastPracticedAt: null,
        },
      },
      '2026-12-29',
      3,
    );
    expect(mission).toHaveLength(6);
    expect(mission[0]!.skillId).toBe('clock_elapsed');
    expect(new Set(mission.map((c) => c.skillId)).size).toBe(6);
    for (const challenge of mission) {
      expect(challenge.answer).toBeGreaterThan(0);
      expect(challenge.touchLabels.length).toBeGreaterThan(0);
      expect(challenge.hint.bm.length).toBeGreaterThan(0);
    }
    // Clock labels stay clock numerals; minutes are built, never relabelled.
    const clock = mission.find((c) => c.skillId === 'clock_elapsed')!;
    expect(clock.touchLabels).not.toContain(String(clock.answer));
  });

  it('rewards mastery and correction effort, never streaks', () => {
    const reward = computeRescueReward({ firstTryCorrect: 4, corrected: 2, total: 6 });
    expect(reward.masteryStars).toBe(4);
    expect(reward.effortStars).toBe(2);
    expect(reward.xp).toBe(36);
    expect(reward.label.bm).not.toMatch(/streak/i);
  });

  it('matches built diagnostic answers and records non-option values as wrong', () => {
    const item = DIAGNOSTIC_BANK.find((entry) => entry.id === 'diag-add-sub-20')!;
    expect(matchBuiltDiagnosticAnswer(item, '14')).toBe(item.correctIndex);
    expect(matchBuiltDiagnosticAnswer(item, '99')).toBe(-1);
    expect(matchBuiltDiagnosticAnswer(item, '')).toBe(-1);
  });

  it('child hook entry starts a touch-and-build mission with hint then correction', () => {
    window.localStorage.setItem('kiracerdas_state_v1', JSON.stringify({ lang: 'bm' }));
    render(
      <AppProvider>
        <RescueMissionCard />
      </AppProvider>,
    );
    expect(screen.getByText(/Main & Belajar: Misi Penyelamat 3 Minit/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Main Sekarang/ }));
    expect(screen.getByText(/Cabaran 1 daripada 6/)).toBeTruthy();
    expect(screen.getByLabelText(/Bina jawapan kamu/)).toBeTruthy();
    // Wrong first attempt reveals a hint, not the answer, and allows retry.
    fireEvent.change(screen.getByLabelText(/Bina jawapan kamu/), { target: { value: '99' } });
    fireEvent.click(screen.getByRole('button', { name: /Semak Jawapan/ }));
    expect(screen.getByRole('status').textContent).toContain('Cuba sekali lagi');
  });

  it('FoundationCoach is touch manipulation plus build-answer, not two-choice guessing', () => {
    render(<FoundationCoach lang="bm" skillId="clock_elapsed" />);
    expect(screen.getByText(/Sentuh nombor jam 1, 2, 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Sentuh objek 3' }));
    fireEvent.change(screen.getByLabelText(/Bina jawapan kamu/), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Semak' }));
    expect(screen.getByRole('status').textContent).toContain('Cuba sekali lagi');
    fireEvent.change(screen.getByLabelText(/Bina jawapan kamu/), { target: { value: '15' } });
    fireEvent.click(screen.getByRole('button', { name: 'Semak' }));
    expect(screen.getByRole('status').textContent).toContain('Betul!');
    expect(screen.queryByRole('button', { name: '3 minit' })).toBeNull();
  });
});
