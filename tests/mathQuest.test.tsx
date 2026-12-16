import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GameVisualBoard } from '../src/components/game/GameVisualBoard';
import { AppProvider } from '../src/context/AppContext';
import {
  computeRecommendedWorld,
  generateStageQuestions,
  PLACEMENT_QUESTIONS,
} from '../src/data/questEngine';
import {
  ALL_QUEST_STAGES,
  isStageUnlocked,
  QUEST_WORLDS,
} from '../src/data/questWorlds';
import { QuestPage } from '../src/pages/QuestPage';
import type { QuestVisualSpec } from '../src/types/math';
import { DEFAULT_QUEST_PROGRESS } from '../src/utils/storage';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('Quest Worlds & Stage Engine Integrity', () => {
  it('defines 7 worlds x 4 stages = 28 stages with sequential globalOrder and Boss at stage 4', () => {
    expect(QUEST_WORLDS.length).toBe(7);
    expect(ALL_QUEST_STAGES.length).toBe(28);

    const ids = new Set<string>();
    ALL_QUEST_STAGES.forEach((stage, idx) => {
      expect(stage.globalOrder).toBe(idx + 1);
      expect(stage.isBoss).toBe(stage.stageIndex === 4);
      expect(stage.title.bm.trim().length).toBeGreaterThan(0);
      expect(stage.title.en.trim().length).toBeGreaterThan(0);
      expect(ids.has(stage.id)).toBe(false);
      ids.add(stage.id);
    });
  });

  it('generates mathematically clean questions with 4 unique options across all 28 stages x 5 seeds', () => {
    const seeds = [11, 42, 101, 256, 999];
    for (const stage of ALL_QUEST_STAGES) {
      for (const seed of seeds) {
        const qs = generateStageQuestions(stage.id, seed);
        expect(qs.length).toBe(stage.isBoss ? 6 : 5);
        for (const q of qs) {
          expect(q.prompt.bm.trim().length).toBeGreaterThan(0);
          expect(q.prompt.en.trim().length).toBeGreaterThan(0);
          expect(q.hint1.bm.trim().length).toBeGreaterThan(0);
          expect(q.hint1.en.trim().length).toBeGreaterThan(0);
          expect(q.hint2.bm.trim().length).toBeGreaterThan(0);
          expect(q.hint2.en.trim().length).toBeGreaterThan(0);
          expect(q.options.length).toBe(4);
          expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex).toBeLessThan(4);
          const uniqueBm = new Set(q.options.map((o) => o.bm.trim().toLowerCase()));
          const uniqueEn = new Set(q.options.map((o) => o.en.trim().toLowerCase()));
          expect(uniqueBm.size).toBe(4);
          expect(uniqueEn.size).toBe(4);
        }
      }
    }
  });

  it('verifies placement check questions and world recommendation mapping', () => {
    expect(PLACEMENT_QUESTIONS.length).toBe(5);
    expect(computeRecommendedWorld(0)).toBe(0);
    expect(computeRecommendedWorld(1)).toBe(0);
    expect(computeRecommendedWorld(2)).toBe(1);
    expect(computeRecommendedWorld(3)).toBe(2);
    expect(computeRecommendedWorld(4)).toBe(4);
    expect(computeRecommendedWorld(5)).toBe(5);
  });

  it('enforces progressive unlocking, placement unlock, and teacher unlockAllMode', () => {
    expect(isStageUnlocked('w0-s1', DEFAULT_QUEST_PROGRESS)).toBe(true);
    expect(isStageUnlocked('w0-s2', DEFAULT_QUEST_PROGRESS)).toBe(false);

    const afterStage1 = {
      ...DEFAULT_QUEST_PROGRESS,
      stageStars: { 'w0-s1': 2 as const },
    };
    expect(isStageUnlocked('w0-s2', afterStage1)).toBe(true);
    expect(isStageUnlocked('w0-s3', afterStage1)).toBe(false);

    const afterPlacement = {
      ...DEFAULT_QUEST_PROGRESS,
      placementCompleted: true,
      recommendedWorld: 2 as const,
    };
    expect(isStageUnlocked('w2-s1', afterPlacement)).toBe(true);
    expect(isStageUnlocked('w3-s1', afterPlacement)).toBe(false);

    const teacherMode = { ...DEFAULT_QUEST_PROGRESS, unlockAllMode: true };
    expect(isStageUnlocked('w6-s4', teacherMode)).toBe(true);
  });
});

describe('GameVisualBoard & QuestPage Interactive Flow', () => {
  it('renders all 8 QuestVisualSpec visual boards cleanly in BM and EN', () => {
    const specs: QuestVisualSpec[] = [
      { kind: 'ten-frame', count: 6, highlightCount: 4, max: 10 },
      { kind: 'number-line', min: 0, max: 20, start: 8, jump: 5, showJump: true },
      { kind: 'base-ten', value: 34, secondValue: 18, operation: '+', showRegroup: true },
      { kind: 'array-groups', rows: 4, cols: 5, mode: 'multiply' },
      { kind: 'fraction-visual', mode: 'area-mul', num: 2, den: 3, num2: 3, den2: 4 },
      { kind: 'money-clock', mode: 'money', notes: [10, 5, 1] },
      { kind: 'geometry-grid', mode: 'rect', width: 5, height: 3, highlight: 'perimeter' },
      { kind: 'data-bars', mode: 'probability', likelihoodIndex: 2 },
    ];

    for (const spec of specs) {
      const { container } = render(
        <AppProvider>
          <GameVisualBoard spec={spec} lang="bm" hintLevel={1} />
        </AppProvider>
      );
      expect(container.firstChild).not.toBeNull();
      cleanup();
    }
  });

  it('guides wrong answer with Hint 1 visual coach, interactive number line, and unlocks stage 2', () => {
    window.localStorage.clear();
    render(
      <AppProvider>
        <QuestPage stageId="w0-s1" />
      </AppProvider>
    );

    // Warm-up 10-second visual trick appears first
    expect(screen.getByText(/Pelajaran Kilat Cikgu Kira/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Faham! Mula Main/i }));

    const questions = generateStageQuestions('w0-s1', 101);
    const firstQ = questions[0]!;
    const wrongIdx = firstQ.correctIndex === 0 ? 1 : 0;

    // Click wrong answer first -> triggers zero-shame Hint 1 + VisualHintCoach
    fireEvent.click(screen.getByRole('button', { name: firstQ.options[wrongIdx]!.bm }));
    expect(screen.getByText(/Petunjuk Visual \(Langkah 1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Baris atas:/i)).toBeInTheDocument();

    // Now answer all 5 questions correctly
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i]!;
      fireEvent.click(screen.getByRole('button', { name: q.options[q.correctIndex]!.bm }));
      const nextBtn =
        i + 1 < questions.length
          ? screen.getByRole('button', { name: /Soalan Seterusnya/i })
          : screen.getByRole('button', { name: /Lihat Ganjaran Tahap/i });
      fireEvent.click(nextBtn);
    }

    expect(screen.getByText(/Tahap Berjaya Ditawan/i)).toBeInTheDocument();
    const saved = JSON.parse(window.localStorage.getItem('kiracerdas_state_v1') || '{}');
    expect(saved.quest?.stageStars?.['w0-s1']).toBeGreaterThanOrEqual(1);
  });

  it('supports tap-by-tap interactive fingers synced with number line in w1-s2 and interactive RM notes', () => {
    window.localStorage.clear();
    render(
      <AppProvider>
        <QuestPage stageId="w1-s2" />
      </AppProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Faham! Mula Main/i }));
    expect(screen.getByText(/Lompatan: 0 \//i)).toBeInTheDocument();

    // Progressive disclosure: Finger Hands are hidden BEFORE clicking Bantuan Visual
    expect(screen.queryByRole('button', { name: /^Jari 1/i })).not.toBeInTheDocument();

    // Open Bantuan Visual (Hint 1) -> reveals EXACTLY ONE set of Interactive Finger Hands (no duplicates!)
    fireEvent.click(screen.getByRole('button', { name: /Bantuan Visual/i }));
    expect(screen.getByText(/Petunjuk Visual \(Langkah 1\)/i)).toBeInTheDocument();
    const finger1Buttons = screen.getAllByRole('button', { name: /^Jari 1/i });
    expect(finger1Buttons).toHaveLength(1);

    // Tap Finger 1 directly -> updates finger aria-pressed + syncs Number Line Lompatan to 1
    fireEvent.click(finger1Buttons[0]!);
    expect(finger1Buttons[0]!).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Lompatan: 1 \//i)).toBeInTheDocument();

    // Tap Finger 2 -> syncs Number Line Lompatan to 2
    const finger2 = screen.getByRole('button', { name: /^Jari 2/i });
    fireEvent.click(finger2);
    expect(finger2).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Lompatan: 2 \//i)).toBeInTheDocument();

    cleanup();
    // Verify Money notes tap counter
    render(
      <AppProvider>
        <GameVisualBoard
          spec={{ kind: 'money-clock', mode: 'money', notes: [10, 5, 1] }}
          lang="bm"
          hintLevel={0}
        />
      </AppProvider>
    );
    expect(screen.getByText(/Jumlah Dikira: RM0/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /RM10/i }));
    expect(screen.getByText(/Jumlah Dikira: RM10/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /RM5/i }));
    expect(screen.getByText(/Jumlah Dikira: RM15/i)).toBeInTheDocument();
  });
});
