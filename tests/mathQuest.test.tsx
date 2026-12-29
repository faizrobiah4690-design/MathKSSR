import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FoundationCoach } from '../src/components/game/FoundationCoach';
import { GameVisualBoard } from '../src/components/game/GameVisualBoard';
import { StageWarmupCard } from '../src/components/game/StageWarmupCard';
import { VisualHintCoach } from '../src/components/game/VisualHintCoach';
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
import { DEFAULT_QUEST_PROGRESS, readProgress } from '../src/utils/storage';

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
    // Pin the fresh per-run seed to 101 so generated questions are known.
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);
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
    randomSpy.mockRestore();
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

describe('Confusing visual guards', () => {
  it('does not pre-group division or label remainder before learner groups objects', () => {
    const { container } = render(
      <AppProvider>
        <GameVisualBoard spec={{ kind: 'array-groups', rows: 4, cols: 5, mode: 'divide', remainder: 3 }} lang="bm" hintLevel={0} />
      </AppProvider>
    );
    expect(container.textContent).toContain('Objek belum berkumpulan');
    expect(container.textContent).not.toContain('Baki: 3');
    expect(container.textContent).not.toContain('5 → 10');
    fireEvent.click(screen.getByRole('button', { name: /Buat 1 kumpulan \(5\)/i }));
    expect(container.textContent).toContain('5');
    expect(container.textContent).not.toContain('Baki: 3');
  });

  it('keeps clock numerals stable while minute count is shown separately', () => {
    const { container } = render(
      <AppProvider>
        <GameVisualBoard spec={{ kind: 'money-clock', mode: 'clock', hour: 3, minute: 15 }} lang="bm" hintLevel={0} />
      </AppProvider>
    );
    const button = screen.getByRole('button', { name: /Kira Minit \(\+5\)/i });
    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.click(button);
    expect(container.textContent).toContain('Kiraan minit: 5 → 10 → 15 minit');
    const svgText = Array.from(container.querySelectorAll('svg text')).map((node) => node.textContent);
    expect(svgText).toEqual(expect.arrayContaining(['1', '2', '3', '12']));
    expect(svgText).not.toContain('15');
  });

  it('teaches foundations with CRA steps and misconception checks for weak learners', () => {
    const cases = [
      ['add_sub_20', '8 + 5 = ?', 'Asas Tambah'],
      ['sub_borrow', '13 - 5 = ?', 'Asas Tolak'],
      ['mul_concept', '3 × 4 = ?', 'Asas Darab'],
      ['div_remainder', '23 ÷ 5 = ?', 'Asas Bahagi'],
      ['money_change', 'RM20 - RM7 = ?', 'Asas Wang'],
      ['clock_elapsed', undefined, 'Asas Masa'],
    ] as const;
    for (const [skillId, promptMath, title] of cases) {
      const { container } = render(<FoundationCoach lang="bm" skillId={skillId} promptMath={promptMath} />);
      expect(container.textContent).toContain(title);
      expect(container.textContent).toContain('1 Sentuh objek');
      expect(container.textContent).toContain('2 Lihat gambar');
      expect(container.textContent).toContain('3 Tulis simbol');
      cleanup();
    }
    render(<FoundationCoach lang="bm" skillId="clock_elapsed" />);
    fireEvent.change(screen.getByLabelText(/Bina jawapan kamu/), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Semak' }));
    fireEvent.change(screen.getByLabelText(/Bina jawapan kamu/), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Semak' }));
    expect(screen.getByRole('status').textContent).toContain('3 × 5 = 15');
  });

  it('stages division hint coach so hint 1 does not reveal groups and remainder', () => {
    const spec: QuestVisualSpec = { kind: 'array-groups', rows: 4, cols: 5, mode: 'divide', remainder: 3 };
    const { container, rerender } = render(
      <AppProvider><VisualHintCoach spec={spec} lang="bm" hintLevel={1} /></AppProvider>
    );
    expect(container.textContent).not.toContain('+3 baki');
    rerender(<AppProvider><VisualHintCoach spec={spec} lang="bm" hintLevel={2} /></AppProvider>);
    expect(container.textContent).toContain('+3 baki');
  });
});

describe('Quest Regression Guards (Warm-Up, VisualHintCoach, Engine & Storage)', () => {
  it('renders visual-kind-aware StageWarmupCard prompts across all 28 stages (w3-s2 uses grid skip-count, never fingers)', () => {
    for (const lang of ['bm', 'en'] as const) {
      for (const stage of ALL_QUEST_STAGES) {
        window.localStorage.setItem('kiracerdas_state_v1', JSON.stringify({ lang }));
        const sample = generateStageQuestions(stage.id, 101)[0]!;
        const { container } = render(
          <AppProvider>
            <StageWarmupCard stage={stage} sampleQuestion={sample} onStart={() => {}} />
          </AppProvider>
        );
        const text = (container.textContent ?? '').toLowerCase();
        const allowsFingers =
          sample.visual.kind === 'number-line' &&
          !(sample.visual.markers && sample.visual.markers.length > 0) &&
          Math.abs(sample.visual.jump) <= 10;

        if (!allowsFingers) {
          expect(text).not.toContain('tekan jari');
          expect(text).not.toContain('tap each finger');
        }

        if (stage.id === 'w3-s2') {
          if (lang === 'bm') {
            expect(container.textContent).toContain('Ketik baris demi baris pada grid untuk bilang lompat!');
          } else {
            expect(container.textContent).toContain('Tap row by row on the grid to skip-count!');
          }
        }
        cleanup();
      }
    }
  });

  it('renders non-null VisualHintCoach content for all 8 QuestVisualSpec kinds including data-bars bars & probability', () => {
    const specsAllLevels: QuestVisualSpec[] = [
      { kind: 'ten-frame', count: 7, highlightCount: 3, max: 10 },
      { kind: 'number-line', min: 0, max: 5000, start: 2000, jump: 500, showJump: true },
      { kind: 'number-line', min: 0, max: 30, start: 10, jump: 0, markers: [11, 12, 13], showJump: false },
      { kind: 'base-ten', value: 34, secondValue: 18, operation: '+', showRegroup: true },
      { kind: 'array-groups', rows: 4, cols: 5, mode: 'multiply' },
      { kind: 'array-groups', rows: 3, cols: 4, mode: 'divide', remainder: 2 },
      { kind: 'fraction-visual', mode: 'area-mul', num: 2, den: 3, num2: 3, den2: 4 },
      { kind: 'money-clock', mode: 'money', notes: [50, 20, 10] },
      { kind: 'geometry-grid', mode: 'rect', width: 5, height: 3, highlight: 'perimeter' },
      {
        kind: 'data-bars',
        mode: 'bars',
        highlightStat: 'mode',
        values: [
          { label: 'A', value: 4 },
          { label: 'B', value: 7 },
          { label: 'C', value: 7 },
          { label: 'D', value: 9 },
        ],
      },
      {
        kind: 'data-bars',
        mode: 'bars',
        highlightStat: 'mean',
        values: [
          { label: 'A', value: 4 },
          { label: 'B', value: 8 },
          { label: 'C', value: 6 },
        ],
      },
      {
        kind: 'data-bars',
        mode: 'bars',
        highlightStat: 'range',
        values: [
          { label: 'A', value: 3 },
          { label: 'B', value: 11 },
        ],
      },
      { kind: 'data-bars', mode: 'probability', likelihoodIndex: 0 },
      { kind: 'data-bars', mode: 'probability', likelihoodIndex: 2 },
    ];

    for (const lang of ['bm', 'en'] as const) {
      for (const spec of specsAllLevels) {
        for (const hintLevel of [1, 2] as const) {
          const { container } = render(
            <AppProvider>
              <VisualHintCoach spec={spec} lang={lang} hintLevel={hintLevel} />
            </AppProvider>
          );
          expect(container.firstChild).not.toBeNull();
          expect(container.textContent?.trim().length).toBeGreaterThan(0);
          cleanup();
        }
      }

      // Small-jump number-line intentionally returns null at hintLevel=1 (hands are in GameVisualBoard) and non-null at hintLevel=2
      const smallJumpSpec: QuestVisualSpec = {
        kind: 'number-line',
        min: 0,
        max: 20,
        start: 8,
        jump: 5,
        showJump: true,
      };
      const lvl1 = render(
        <AppProvider>
          <VisualHintCoach spec={smallJumpSpec} lang={lang} hintLevel={1} />
        </AppProvider>
      );
      expect(lvl1.container.firstChild).toBeNull();
      cleanup();

      const lvl2 = render(
        <AppProvider>
          <VisualHintCoach spec={smallJumpSpec} lang={lang} hintLevel={2} />
        </AppProvider>
      );
      expect(lvl2.container.firstChild).not.toBeNull();
      expect(lvl2.container.textContent?.trim().length).toBeGreaterThan(0);
      cleanup();
    }
  });

  it('verifies genW6S2 notes sum, genW3S4 kg-to-g number-line, genW4S1 BODMAS rows, and genW6S3 probability coverage', () => {
    const w6s2 = generateStageQuestions('w6-s2', 101);
    for (const q of w6s2) {
      const priceMatch = q.prompt.bm.match(/RM(\d+)/);
      expect(priceMatch).not.toBeNull();
      const expectedPrice = Number(priceMatch![1]);
      expect(q.visual.kind).toBe('money-clock');
      if (q.visual.kind === 'money-clock') {
        expect(q.visual.mode).toBe('money');
        const notesSum = (q.visual.notes ?? []).reduce((acc, n) => acc + n, 0);
        expect(notesSum).toBe(expectedPrice);
      }
    }

    const w3s4 = generateStageQuestions('w3-s4', 101);
    const massQuestions = w3s4.filter((q) => q.prompt.bm.includes('kg'));
    expect(massQuestions.length).toBeGreaterThan(0);
    for (const q of massQuestions) {
      expect(q.visual.kind).toBe('number-line');
      if (q.visual.kind === 'number-line') {
        expect(q.visual.max).toBe(5000);
        expect(q.visual.jump).toBeGreaterThan(0);
        expect(q.visual.start + q.visual.jump).toBeLessThanOrEqual(q.visual.max);
      }
    }

    const w4s1 = generateStageQuestions('w4-s1', 101);
    const bracketQuestions = w4s1.filter((q) => /\(\d+\s*\+\s*\d+\)\s*×\s*\d+/.test(q.prompt.bm));
    expect(bracketQuestions.length).toBeGreaterThan(0);
    for (const q of bracketQuestions) {
      const m = q.prompt.bm.match(/\((\d+)\s*\+\s*(\d+)\)\s*×\s*(\d+)/);
      expect(m).not.toBeNull();
      const a = Number(m![1]);
      const b = Number(m![2]);
      const c = Number(m![3]);
      expect(q.visual.kind).toBe('array-groups');
      if (q.visual.kind === 'array-groups') {
        expect(q.visual.rows).toBe(a + b);
        expect(q.visual.cols).toBe(c);
      }
    }

    const w6s3 = generateStageQuestions('w6-s3', 101);
    const probQuestions = w6s3.filter(
      (q) => q.visual.kind === 'data-bars' && q.visual.mode === 'probability'
    );
    const answersEn = probQuestions.map((q) => q.options[q.correctIndex]!.en);
    expect(answersEn).toContain('Impossible');
    expect(answersEn).toContain('Equally likely');
  });

  it('recovers gracefully from corrupted localStorage JSON (array quizScores, null uasaResults, __proto__ keys)', () => {
    const corrupted =
      '{"lang":"en","quizScores":["bad"],"uasaResults":[null,{"paperId":123},{"paperId":"uasa-y6","year":6,"score":40,"totalMarks":50,"percentage":80,"grade":"B","completedAt":"2026-01-01"}],"__proto__":{"polluted":true},"quest":{"stageStars":{"__proto__":3,"constructor":3,"w0-s1":2}}}';
    window.localStorage.setItem('kiracerdas_state_v1', corrupted);

    const recovered = readProgress();
    expect(recovered.lang).toBe('en');
    expect(Array.isArray(recovered.quizScores)).toBe(false);
    expect(Object.keys(recovered.quizScores)).toHaveLength(0);
    expect(recovered.uasaResults).toHaveLength(1);
    expect(recovered.uasaResults[0]!.paperId).toBe('uasa-y6');
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(recovered.quest.stageStars, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(recovered.quest.stageStars, 'constructor')).toBe(false);
    expect(recovered.quest.stageStars['w0-s1']).toBe(2);

    window.localStorage.setItem('kiracerdas_state_v1', '{not valid json');
    const fallback = readProgress();
    expect(fallback.quizScores).toEqual({});
    expect(fallback.uasaResults).toEqual([]);
  });
});
