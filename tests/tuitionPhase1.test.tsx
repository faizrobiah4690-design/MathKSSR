import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { Navbar } from '../src/components/layout/Navbar';
import { AppProvider } from '../src/context/AppContext';
import { SKILL_GRAPH } from '../src/data/skillGraph';
import { getTuitionLesson, TUITION_LESSON_SKILL_IDS } from '../src/data/tuitionCatalog';
import { evaluateRewardGate } from '../src/games/initialKGenting/rewardGate';
import { HomePage } from '../src/pages/HomePage';
import { TuitionClassPage } from '../src/pages/TuitionClassPage';
import { DEFAULT_PROGRESS, DEFAULT_TUITION_PROGRESS } from '../src/utils/storage';
import {
  ARCADE_PASS_DURATION_MS,
  buildRoadToAPlan,
  computeGradePredictor,
  computeTokenCredit,
  isArcadePassActive,
  TUITION_TOKEN_DAILY_CAP,
  TUITION_TOKEN_MAX_BALANCE,
} from '../src/utils/tuitionEngine';

const wrapApp = (child: ReturnType<typeof createElement>) =>
  createElement(AppProvider, null, child);

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('Tuition Engine — Road to A & Grade Predictor', () => {
  it('builds a stigma-free Foundation Power-Ups phase with zero Year 1–3 labels and never locks nodes', () => {
    const plan = buildRoadToAPlan(DEFAULT_PROGRESS, 5);
    expect(plan.phases.length).toBeGreaterThanOrEqual(2);
    const powerUpPhase = plan.phases.find((p) => p.id === 'foundation_powerups');
    expect(powerUpPhase).toBeDefined();
    expect(powerUpPhase!.title.bm).not.toMatch(/Tahun\s*[123]/i);
    expect(powerUpPhase!.title.en).not.toMatch(/Year\s*[123]/i);
    expect(plan.nextRecommendedNode).not.toBeNull();
    expect(plan.allNodes.every((n) => (n.status as string) !== 'locked')).toBe(true);
  });

  it('reports honest unassessed Grade Predictor before any attempts and requires UASA for Grade A', () => {
    const emptyPred = computeGradePredictor(DEFAULT_PROGRESS, 5);
    expect(emptyPred.assessed).toBe(false);
    expect(emptyPred.predictedGrade).toBeNull();

    // Even with strong mastery + completed classes, no UASA attempt caps at Grade B (<=79%)
    const plan = buildRoadToAPlan(DEFAULT_PROGRESS, 5);
    const skillMastery: typeof DEFAULT_PROGRESS.skillMastery = {};
    const completedClasses: NonNullable<typeof DEFAULT_PROGRESS.tuition>['completedClasses'] = {};
    for (const node of plan.allNodes) {
      skillMastery[node.skillId] = {
        skillId: node.skillId,
        attempts: 15,
        correct: 15,
        freshQuestionIds: Array.from({ length: 12 }, (_, i) => `q-${i}`),
        sessionDates: ['2026-12-20', '2026-12-21'],
        noFullHintCorrect: 10,
        wordProblemCorrect: 3,
        bossPassed: true,
        errorCounts: {},
        recentAccuracyHistory: [100, 100],
        status: 'green',
        reviewStage: 3,
        nextReviewAt: null,
        lastPracticedAt: '2026-12-21T00:00:00.000Z',
      };
      completedClasses[node.skillId] = {
        skillId: node.skillId,
        completedCount: 1,
        lastCompletedAt: '2026-12-21T00:00:00.000Z',
        bestExamScore: 3,
        examTotal: 3,
      };
    }

    const noUasaPred = computeGradePredictor(
      {
        ...DEFAULT_PROGRESS,
        skillMastery,
        tuition: { ...DEFAULT_TUITION_PROGRESS, completedClasses },
      },
      5
    );
    expect(noUasaPred.assessed).toBe(true);
    expect(noUasaPred.readinessPercent).toBeLessThanOrEqual(79);
    expect(noUasaPred.predictedGrade).toBe('B');

    const withUasaPred = computeGradePredictor(
      {
        ...DEFAULT_PROGRESS,
        skillMastery,
        tuition: { ...DEFAULT_TUITION_PROGRESS, completedClasses },
        uasaResults: [
          {
            paperId: 'uasa-y5',
            year: 5,
            score: 28,
            totalMarks: 30,
            percentage: 93,
            grade: 'A',
            completedAt: '2026-12-21T00:00:00.000Z',
          },
        ],
      },
      5
    );
    expect(withUasaPred.predictedGrade).toBe('A');
    expect(withUasaPred.readinessPercent).toBeGreaterThanOrEqual(80);
  });

  it('enforces daily token cap, wallet max balance, and 15-min arcade pass unlock', () => {
    const first = computeTokenCredit({
      tuition: { ...DEFAULT_TUITION_PROGRESS, tokens: 0, tokensEarnedToday: 5, tokensEarnedDateKey: '2026-12-26' },
      requested: 2,
      todayKey: '2026-12-26',
    });
    expect(first.earned).toBe(1);
    expect(first.nextEarnedToday).toBe(TUITION_TOKEN_DAILY_CAP);

    const cappedWallet = computeTokenCredit({
      tuition: { ...DEFAULT_TUITION_PROGRESS, tokens: TUITION_TOKEN_MAX_BALANCE - 1, tokensEarnedToday: 0, tokensEarnedDateKey: '2026-12-26' },
      requested: 2,
      todayKey: '2026-12-26',
    });
    expect(cappedWallet.earned).toBe(1);
    expect(cappedWallet.nextTokens).toBe(TUITION_TOKEN_MAX_BALANCE);

    const activeProgress = {
      ...DEFAULT_PROGRESS,
      tuition: {
        ...DEFAULT_TUITION_PROGRESS,
        activePassUntil: Date.now() + ARCADE_PASS_DURATION_MS,
      },
    };
    expect(isArcadePassActive(activeProgress.tuition)).toBe(true);
    const gate = evaluateRewardGate(activeProgress, 5);
    expect(gate.unlocked).toBe(true);
    expect(gate.unlockedByTuitionPass).toBe(true);
  });
});

describe('Tuition Catalog Data Integrity (All 23 Skills)', () => {
  it('covers every SKILL_GRAPH skill with valid bilingual I Do, We Do, and 3 Exam Check questions and zero jargon/BM denominator leaks', () => {
    expect(TUITION_LESSON_SKILL_IDS).toHaveLength(SKILL_GRAPH.length);
    const jargonRe = /\b(CPA|scaffold|blueprint|mock|MVP|Phaser|M-A|M-B|M-C|E1–E10|E1-E10)\b/i;

    for (const skill of SKILL_GRAPH) {
      const lesson = getTuitionLesson(skill.id);
      expect(lesson.iDo.steps.length).toBeGreaterThanOrEqual(2);
      expect(lesson.weDo.length).toBeGreaterThanOrEqual(2);
      expect(lesson.examCheck).toHaveLength(3);
      for (const q of lesson.examCheck) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.markingScheme.length).toBeGreaterThanOrEqual(1);
      }
      const bmText = JSON.stringify({
        goal: lesson.learningGoal.bm,
        iDo: {
          intro: lesson.iDo.intro.bm,
          problem: lesson.iDo.problem.bm,
          trap: lesson.iDo.examTrap.bm,
          cue: lesson.iDo.memoryCue.bm,
          steps: lesson.iDo.steps.map((s) => `${s.label.bm} ${s.detail.bm}`),
        },
        weDo: lesson.weDo.map((w) => `${w.prompt.bm} ${w.hint.bm} ${w.explanation.bm}`),
        exam: lesson.examCheck.map((q) => `${q.prompt.bm} ${q.explanation.bm}`),
      });
      expect(bmText.toLowerCase()).not.toContain('denominator');
      expect(bmText).not.toMatch(jargonRe);
    }
  });
});

describe('TuitionClassPage 4-Step Flow & 5-Pillar Navigation', () => {
  it('progresses from Cikgu Tunjuk → Buat Sama-Sama → Latihan Game cleanly', () => {
    render(wrapApp(createElement(TuitionClassPage, { skillId: 'add_regrouping' })));
    expect(screen.getByText(/Langkah 1: Cikgu Tunjuk Contoh Mudah/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Faham! Mari Buat Sama-Sama/i }));

    expect(screen.getByText(/Langkah 2: Buat Sama-Sama dengan Bimbingan/i)).toBeInTheDocument();
    // Answer step 1 of weDo (correctIndex=1 -> '4')
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    expect(screen.getByText(/Tepat sekali/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Langkah Bimbingan Seterusnya/i }));
    // Answer step 2 of weDo (correctIndex=1 -> '84')
    fireEvent.click(screen.getByRole('button', { name: '84' }));
    fireEvent.click(screen.getByRole('button', { name: /Terus ke Latihan Game/i }));
    expect(screen.getByText(/Langkah 3: Latihan Game/i)).toBeInTheDocument();
  });

  it('renders 5 primary desktop links in Navbar and Tuition Grade Predictor on HomePage', () => {
    render(wrapApp(createElement(Navbar, { currentHash: '#/' })));
    const primaryNav = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(primaryNav).getAllByRole('link')).toHaveLength(5);
    cleanup();

    render(wrapApp(createElement(HomePage)));
    expect(screen.getByText(/Ramalan Gred UASA/i)).toBeInTheDocument();
    expect(screen.getByText(/Laluan Tuisyen Menuju Gred A/i)).toBeInTheDocument();
  });
});
