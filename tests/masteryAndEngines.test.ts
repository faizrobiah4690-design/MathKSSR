import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { KilatSifirGame } from '../src/components/game/arcade/KilatSifirGame';
import { MasteryGameRunner } from '../src/components/game/engines/MasteryGameRunner';
import { PlaceValueLab } from '../src/components/labs/PlaceValueLab';
import { RinggitLab } from '../src/components/labs/RinggitLab';
import { AppProvider } from '../src/context/AppContext';
import { BLUEPRINT_GAMES, getBlueprintGameById, MVP_BLUEPRINT_GAMES } from '../src/data/blueprintGamesCatalog';
import { getChapterById } from '../src/data/curriculum';
import { loadYearChapters } from '../src/data/curriculumMeta';
import {
  DIAGNOSTIC_BANK,
  evaluateDiagnostic,
  getNextDiagnosticItem,
  type DiagnosticAnswerEntry,
} from '../src/data/diagnosticEngine';
import { generateKilatQuestion } from '../src/data/logicGamesEngine';
import { SKILL_GRAPH, getSkillById } from '../src/data/skillGraph';
import { UASA_PAPERS } from '../src/data/uasaExams';
import { ChapterPage } from '../src/pages/ChapterPage';
import { UasaPage } from '../src/pages/UasaPage';
import type { BlueprintEngineId, SkillId, SkillMasteryRecord } from '../src/types/math';
import {
  applySkillAttempt,
  buildWeeklyParentReport,
  createEmptySkillRecord,
  evaluateSkillStatus,
  getDueReviewSkills,
} from '../src/utils/masteryEngine';
import {
  DEFAULT_PROGRESS,
  exportProgressJson,
  importProgressJson,
} from '../src/utils/storage';

const wrapApp = (child: ReturnType<typeof createElement>) =>
  createElement(AppProvider, null, child);

beforeAll(async () => {
  await loadYearChapters(1);
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('Skill Graph & Blueprint Catalog Integrity', () => {
  it('defines 23 valid skills with existing prerequisites, zero cycles, and valid primaryGameId links', () => {
    expect(SKILL_GRAPH).toHaveLength(23);
    const skillIds = new Set<SkillId>(SKILL_GRAPH.map((s) => s.id));
    expect(skillIds.size).toBe(23);

    for (const node of SKILL_GRAPH) {
      expect(node.title.bm.trim().length).toBeGreaterThan(0);
      expect(node.title.en.trim().length).toBeGreaterThan(0);
      expect(getBlueprintGameById(node.primaryGameId)).toBeDefined();
      for (const prereq of node.prerequisiteSkills) {
        expect(skillIds.has(prereq)).toBe(true);
        expect(prereq).not.toBe(node.id);
      }
    }

    // Cycle check via DFS
    const state = new Map<SkillId, 'visiting' | 'visited'>();
    const visit = (id: SkillId) => {
      const s = state.get(id);
      if (s === 'visited') return;
      if (s === 'visiting') throw new Error(`Cycle detected at skill: ${id}`);
      state.set(id, 'visiting');
      const node = getSkillById(id);
      for (const prereq of node.prerequisiteSkills) {
        visit(prereq);
      }
      state.set(id, 'visited');
    };
    for (const node of SKILL_GRAPH) visit(node.id);
  });

  it('defines 42 unique blueprint games, 12 MVP games ordered 1..12, covering all 10 engines E1..E10', () => {
    expect(BLUEPRINT_GAMES).toHaveLength(42);
    const gameIds = new Set(BLUEPRINT_GAMES.map((g) => g.gameId));
    expect(gameIds.size).toBe(42);

    expect(MVP_BLUEPRINT_GAMES).toHaveLength(12);
    const mvpOrders = MVP_BLUEPRINT_GAMES.map((g) => g.mvpOrder).sort((a, b) => (a ?? 0) - (b ?? 0));
    expect(mvpOrders).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

    const engines = new Set<BlueprintEngineId>(BLUEPRINT_GAMES.map((g) => g.engine));
    const expectedEngines: BlueprintEngineId[] = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10'];
    for (const eng of expectedEngines) {
      expect(engines.has(eng)).toBe(true);
    }
  });
});

describe('Mastery Engine (M-A/M-B/M-C, Spaced Review & Weekly Report)', () => {
  it('enforces unassessed -> red -> yellow -> green gates with fresh Qs, multi-day, no-full-hint, word problems & boss', () => {
    const emptyMA = createEmptySkillRecord('counting_100');
    expect(evaluateSkillStatus(emptyMA, 'M-A')).toBe('unassessed');

    // Red below 60%
    let mastery: Record<string, SkillMasteryRecord> = {};
    const day1 = new Date('2026-12-01T08:00:00Z');
    const day2 = new Date('2026-12-02T08:00:00Z');

    for (let i = 0; i < 4; i += 1) {
      mastery = applySkillAttempt(mastery, {
        skillId: 'counting_100',
        questionId: `c-wrong-${i}`,
        correct: false,
        hintLevel: 0,
        dateKey: '2026-12-01',
        now: day1,
      }).nextMastery;
    }
    expect(mastery['counting_100']!.status).toBe('red');

    // M-C gating on word_problems_kbat
    let mcMastery: Record<string, SkillMasteryRecord> = {};
    for (let i = 0; i < 12; i += 1) {
      mcMastery = applySkillAttempt(mcMastery, {
        skillId: 'word_problems_kbat',
        questionId: `wp-${i}`,
        correct: true,
        hintLevel: 0,
        isWordProblem: i < 2,
        isBoss: false,
        dateKey: i < 6 ? '2026-12-01' : '2026-12-02',
        now: i < 6 ? day1 : day2,
      }).nextMastery;
    }
    // Missing bossPassed -> stays yellow even with 100% accuracy across 2 days
    expect(mcMastery['word_problems_kbat']!.status).toBe('yellow');

    // Pass a boss question -> promotes to green
    const bossRes = applySkillAttempt(mcMastery, {
      skillId: 'word_problems_kbat',
      questionId: 'wp-boss-1',
      correct: true,
      hintLevel: 0,
      isWordProblem: true,
      isBoss: true,
      dateKey: '2026-12-02',
      now: day2,
    });
    expect(bossRes.updatedRecord.bossPassed).toBe(true);
    expect(bossRes.updatedRecord.status).toBe('green');
    expect(bossRes.leveledUpToGreen).toBe(true);

    // Full-hint correct answers do NOT satisfy noFullHintCorrect gate on M-A
    let hintMastery: Record<string, SkillMasteryRecord> = {};
    for (let i = 0; i < 12; i += 1) {
      hintMastery = applySkillAttempt(hintMastery, {
        skillId: 'counting_100',
        questionId: `h-${i}`,
        correct: true,
        hintLevel: 2,
        dateKey: i < 6 ? '2026-12-01' : '2026-12-02',
        now: i < 6 ? day1 : day2,
      }).nextMastery;
    }
    expect(hintMastery['counting_100']!.status).toBe('yellow');
  });

  it('schedules 1/3/7 day spaced reviews and builds bilingual weekly parent report', () => {
    const t0 = new Date('2026-12-10T09:00:00Z');
    const m: Record<string, SkillMasteryRecord> = {};

    const s1 = applySkillAttempt(m, {
      skillId: 'add_sub_20',
      questionId: 'a1',
      correct: true,
      hintLevel: 0,
      dateKey: '2026-12-10',
      now: t0,
    });
    expect(s1.updatedRecord.reviewStage).toBe(1);
    const diff1 = Math.round((new Date(s1.updatedRecord.nextReviewAt!).getTime() - t0.getTime()) / 86400000);
    expect(diff1).toBe(1);

    const s2 = applySkillAttempt(s1.nextMastery, {
      skillId: 'add_sub_20',
      questionId: 'a2',
      correct: true,
      hintLevel: 0,
      dateKey: '2026-12-11',
      now: t0,
    });
    expect(s2.updatedRecord.reviewStage).toBe(2);
    const diff2 = Math.round((new Date(s2.updatedRecord.nextReviewAt!).getTime() - t0.getTime()) / 86400000);
    expect(diff2).toBe(3);

    const s3 = applySkillAttempt(s2.nextMastery, {
      skillId: 'add_sub_20',
      questionId: 'a3',
      correct: true,
      hintLevel: 0,
      dateKey: '2026-12-14',
      now: t0,
    });
    expect(s3.updatedRecord.reviewStage).toBe(3);
    const diff3 = Math.round((new Date(s3.updatedRecord.nextReviewAt!).getTime() - t0.getTime()) / 86400000);
    expect(diff3).toBe(7);

    // Wrong answer resets reviewStage to 1 (+1 day)
    const sReset = applySkillAttempt(s3.nextMastery, {
      skillId: 'add_sub_20',
      questionId: 'a4',
      correct: false,
      hintLevel: 0,
      errorType: 'careless_calc',
      dateKey: '2026-12-15',
      now: t0,
    });
    expect(sReset.updatedRecord.reviewStage).toBe(1);

    const future = new Date('2026-12-12T09:00:00Z');
    expect(getDueReviewSkills(sReset.nextMastery, future)).toHaveLength(1);

    const reportBm = buildWeeklyParentReport(
      {
        ...DEFAULT_PROGRESS,
        profileName: 'Aina',
        selectedYear: 2,
        totalPracticeMinutes: 45,
        activeDates: ['2026-12-09', '2026-12-10'],
        skillMastery: sReset.nextMastery,
      },
      'bm',
      t0
    );
    expect(reportBm.activeDaysCount).toBe(2);
    expect(reportBm.totalMinutes).toBe(45);
    expect(reportBm.plainTextReport).toContain('Laporan Mingguan KiraCerdas');
    expect(reportBm.plainTextReport).toContain('Aina');

    const reportEn = buildWeeklyParentReport(
      { ...DEFAULT_PROGRESS, profileName: 'Aina', selectedYear: 2, skillMastery: sReset.nextMastery },
      'en',
      t0
    );
    expect(reportEn.plainTextReport).toContain('KiraCerdas Weekly Report');
  });
});

describe('Adaptive Diagnostic Engine', () => {
  it('validates 24 diagnostic items, 4 unique BM/EN options, branch-down logic, and warm non-negative copy', () => {
    expect(DIAGNOSTIC_BANK).toHaveLength(24);
    const ids = new Set<string>();
    for (const item of DIAGNOSTIC_BANK) {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.options).toHaveLength(4);
      expect(item.optionErrorTypes[item.correctIndex]).toBeNull();
      expect(new Set(item.options.map((o) => o.bm.trim().toLowerCase())).size).toBe(4);
      expect(new Set(item.options.map((o) => o.en.trim().toLowerCase())).size).toBe(4);
      expect(item.visual.kind).toBeTruthy();
      expect(item.prompt.bm).not.toMatch(/frac\(|mixed\(|lazim\(/i);
      expect(item.prompt.en).not.toMatch(/frac\(|mixed\(|lazim\(/i);
    }

    // Wrong answer on an item with prerequisiteSkillId branches down immediately
    const targetItem = DIAGNOSTIC_BANK.find((it) => it.prerequisiteSkillId !== undefined)!;
    const wrongHistory: DiagnosticAnswerEntry[] = [
      {
        itemId: targetItem.id,
        skillId: targetItem.skillId,
        selectedIndex: (targetItem.correctIndex + 1) % 4,
        correct: false,
        errorType: 'careless_calc',
        durationMs: 4000,
      },
    ];
    const nextItem = getNextDiagnosticItem(4, wrongHistory);
    expect(nextItem).not.toBeNull();
    expect(nextItem!.skillId).toBe(targetItem.prerequisiteSkillId);

    // evaluateDiagnostic produces red/yellow/green and never uses "lemah" / "weak"
    const res = evaluateDiagnostic(3, [
      ...wrongHistory,
      {
        itemId: nextItem!.id,
        skillId: nextItem!.skillId,
        selectedIndex: nextItem!.correctIndex,
        correct: true,
        errorType: null,
        durationMs: 3000,
      },
    ]);
    expect(res.outcomes.some((o) => o.status === 'red')).toBe(true);
    expect(res.outcomes.some((o) => o.status === 'green')).toBe(true);
    expect(`${res.summaryBm} ${res.summaryEn}`).not.toMatch(/\blemah\b|\bweak\b/i);
  });
});

describe('MasteryGameRunner E1–E10 Smoke Tests', () => {
  const sampleGames = [
    'rumah-nombor',
    'lompat-katak-tambah',
    'tambah-kumpul-semula',
    'kumpulan-sama-banyak',
    'sifir-ladang',
    'bentuk-di-taman',
    'harta-karun-koordinat',
    'baki-kedai-runcit',
    'jam-sarapan',
    'pizza-pecahan',
    'detektif-ayat-matematik',
  ];

  it('renders all 11 sample E1–E10 games cleanly in BM and EN without raw math token leaks', () => {
    for (const lang of ['bm', 'en'] as const) {
      for (const gameId of sampleGames) {
        window.localStorage.setItem('kiracerdas_state_v1', JSON.stringify({ lang }));
        const { container } = render(wrapApp(createElement(MasteryGameRunner, { gameId })));
        const text = container.textContent ?? '';
        expect(text.trim().length).toBeGreaterThan(20);
        expect(text).not.toMatch(/frac\(|mixed\(|lazim\(/i);
        cleanup();
      }
    }
  });
});

describe('UASA Exam/Practice Modes, Submit Guard & Partial Method Marks', () => {
  it('hides word-problem formula scaffold in Exam mode, toggles in Practice mode, warns on unanswered submit, and awards partial method credit', () => {
    window.scrollTo = (() => {}) as typeof window.scrollTo;
    const y6Paper = UASA_PAPERS[5]!;
    const qWithFormula = y6Paper.questions.find(
      (q) => q.section === 'B' && q.marks >= 2 && Boolean(q.promptMath)
    )!;
    expect(qWithFormula).toBeDefined();

    // Practice mode is now the DEFAULT on UasaPage
    render(wrapApp(createElement(UasaPage)));
    const practiceBtn = screen.getByRole('button', { name: /Mod Latihan|Practice Mode/i });
    const examBtn = screen.getByRole('button', { name: /Mod Ujian Sebenar|Exam Mode/i });
    expect(practiceBtn).toHaveAttribute('aria-pressed', 'true');
    expect(examBtn).toHaveAttribute('aria-pressed', 'false');

    // Switch to Exam mode — pick Year 6 paper (index 5) and confirm hints are hidden
    fireEvent.click(examBtn);
    fireEvent.click(screen.getAllByRole('button', { name: /Mula Pentaksiran|Start Assessment/i })[5]!);
    expect(screen.queryByRole('button', { name: /Tunjuk Bantuan Formula|Show Formula Hint/i })).not.toBeInTheDocument();

    // Confirm dialog warns on unanswered submit
    fireEvent.click(screen.getByRole('button', { name: /Hantar Kertas Jawapan|Submit Paper/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getAllByText(/Belum dijawab|Unanswered/i).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /Kembali Semak|Go Back & Review/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Default Practice mode formula hint toggle + partial method mark on wrong/unanswered
    cleanup();
    window.localStorage.clear();
    render(wrapApp(createElement(UasaPage)));
    expect(screen.getByRole('button', { name: /Mod Latihan|Practice Mode/i })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getAllByRole('button', { name: /Mula Pentaksiran|Start Assessment/i })[5]!);
    const hintBtns = screen.getAllByRole('button', { name: /Tunjuk Bantuan Formula|Show Formula Hint/i });
    expect(hintBtns.length).toBeGreaterThan(0);
    fireEvent.click(hintBtns[0]!);

    const multiStepButtons = screen.getAllByRole('button', { name: /Operasi Bergabung|Multi-Step/i });
    expect(multiStepButtons.length).toBeGreaterThan(0);
    fireEvent.click(multiStepButtons[0]!);

    fireEvent.click(screen.getByRole('button', { name: /Hantar Kertas Jawapan|Submit Paper/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ya, Hantar Sekarang|Yes, Submit Now/i }));

    expect(screen.getByText(/Markah Kaedah \(M\)|Method Marks \(M\)/i)).toBeInTheDocument();
    expect(screen.getByText(/1 markah kaedah|1 method mark/i)).toBeInTheDocument();
  }, 15000);
});

describe('ChapterPage Anti-Gaming, PlaceValueLab Y6, RinggitLab Change & KilatSifir Calm', () => {
  it('requires Notes Quick Recall, Flashcard flip before mastery, and Quiz retry-with-hint', async () => {
    const ch = getChapterById('y1-c1')!;
    const q0 = ch.quiz[0]!;

    render(wrapApp(createElement(ChapterPage, { chapterId: 'y1-c1' })));
    await waitFor(() =>
      expect(screen.queryByText(/Memuatkan makmal interaktif|Loading interactive lab/i)).toBeNull()
    );

    // 1. Notes 2-3 Q Understanding Check opens instead of awarding +25 XP immediately
    fireEvent.click(screen.getByRole('button', { name: /Semak Faham & Selesai Nota/i }));
    expect(screen.getByText(/Semakan Faham Mini/i)).toBeInTheDocument();
    const expectedRecallCount = Math.min(3, Math.max(2, ch.quiz.length));
    for (let step = 0; step < expectedRecallCount; step += 1) {
      expect(screen.getByText(`${step + 1} / ${expectedRecallCount}`)).toBeInTheDocument();
      const confirmBtn = screen.getByRole('button', { name: /Sahkan Jawapan/i });
      expect(confirmBtn).toBeDisabled();
      const recallQ = ch.quiz[step]!;
      const correctText = recallQ.options[recallQ.correctIndex]!.bm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^[A-D] ${correctText}\\b`) }));
      fireEvent.click(confirmBtn);
      if (step + 1 < expectedRecallCount) {
        expect(screen.queryByText(/Kefahaman disahkan — Nota Selesai/i)).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: /Soalan Seterusnya/i }));
      }
    }
    expect(screen.getByText(/Kefahaman disahkan — Nota Selesai/i)).toBeInTheDocument();

    // 2. Flashcard mastery button disabled until flipped
    fireEvent.click(screen.getByRole('tab', { name: /Kad Imbas/i }));
    const masterBtn = screen.getByRole('button', { name: /Sudah Kuasai/i });
    expect(masterBtn).toBeDisabled();
    const flipCard = document.querySelector('[role="button"][aria-pressed]')!;
    expect(flipCard).not.toBeNull();
    fireEvent.click(flipCard);
    expect(masterBtn).toBeEnabled();

    // 3. Quiz wrong answer gives retry with hint instead of locking immediately
    fireEvent.click(screen.getByRole('tab', { name: /Latihan Topikal/i }));
    const wrongIdx = q0.correctIndex === 0 ? 1 : 0;
    const wrongText = q0.options[wrongIdx]!.bm;
    const quizSection = screen.getByRole('button', { name: /Semak Jawapan/i }).closest('section')!;
    const wrongOptBtn = Array.from(quizSection.querySelectorAll('button')).find((b) =>
      b.textContent?.includes(wrongText)
    )!;
    fireEvent.click(wrongOptBtn);
    fireEvent.click(screen.getByRole('button', { name: /Semak Jawapan/i }));
    expect(screen.queryByRole('button', { name: /Soalan Seterusnya/i })).not.toBeInTheDocument();
    expect(
      screen.getByText(/Belum tepat lagi — kamu ada 1 peluang cuba semula|Not quite yet — you have 1 retry left/i)
    ).toBeInTheDocument();
  });

  it('supports PlaceValueLab Year 6 up to 10 000 000 and RinggitLab challenge-first change mode', () => {
    render(createElement(PlaceValueLab, { lang: 'bm', initialPreset: 6 }));
    expect(screen.getAllByText(/1 250 480/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Juta/i).length).toBeGreaterThan(0);
    cleanup();

    render(createElement(RinggitLab, { lang: 'bm', initialPreset: 3 }));
    fireEvent.click(screen.getByRole('button', { name: /Kalkulator Baki|Change/i }));
    expect(screen.getByText(/Cuba Kira Baki/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Semak Baki Saya/i })).toBeInTheDocument();
  });

  it('gives Strategy Hint + retry in KilatSifir Calm mode on first wrong answer', () => {
    const q = generateKilatQuestion('year1-2', 42, 0);
    const wrongIdx = q.correctIndex === 0 ? 1 : 0;
    render(
      createElement(KilatSifirGame, {
        difficulty: 'year1-2',
        seed: 42,
        soundEnabled: false,
        avatarId: 'kancil',
        lang: 'bm',
        onScoreChange: () => {},
        onComplete: () => {},
      })
    );

    fireEvent.click(screen.getByRole('button', { name: new RegExp(`\\s${q.options[wrongIdx]}\\b`) }));
    expect(screen.getByText(/Cuba sekali lagi! Jawapan belum didedahkan/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Soalan Seterusnya/i })).not.toBeInTheDocument();
  });
});

describe('Backup Import Security Hardening', () => {
  it('rejects >512KB payload, invalid JSON, wrong schema, strips prototype keys, and clamps values', () => {
    expect(importProgressJson('x'.repeat(520_000)).ok).toBe(false);
    expect(importProgressJson('{not json').ok).toBe(false);
    expect(importProgressJson(JSON.stringify({ schema: 'wrong-v99', data: {} })).ok).toBe(false);

    const malicious =
      '{"schema":"kiracerdas-backup-v1","data":{"__proto__":{"polluted":true},"constructor":{"bad":1},"prototype":{"bad":2},"xp":-999,"totalPracticeMinutes":9999999,"selectedYear":99}}';
    const res = importProgressJson(malicious);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(({} as Record<string, unknown>).polluted).toBeUndefined();
      expect(res.progress.xp).toBe(0);
      expect(res.progress.selectedYear).toBeGreaterThanOrEqual(1);
      expect(res.progress.selectedYear).toBeLessThanOrEqual(6);
      expect(res.progress.totalPracticeMinutes).toBeLessThan(9999999);
    }

    const exported = exportProgressJson(DEFAULT_PROGRESS);
    const roundtrip = importProgressJson(exported);
    expect(roundtrip.ok).toBe(true);
  });
});
