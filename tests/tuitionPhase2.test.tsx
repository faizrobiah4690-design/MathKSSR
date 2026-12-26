import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  buildWhatsAppTuitionSummary,
  ParentTuitionReportCard,
} from '../src/components/mastery/ParentTuitionReportCard';
import {
  KbatPromptHighlighter,
  tokenizeKbatClues,
} from '../src/components/uasa/KbatPromptHighlighter';
import { MistakeClinicPanel } from '../src/components/uasa/MistakeClinicPanel';
import { AppProvider } from '../src/context/AppContext';
import { generateAuthenticUasaPaper } from '../src/data/uasaGenerator';
import { UasaPage } from '../src/pages/UasaPage';
import { DEFAULT_PROGRESS, DEFAULT_TUITION_PROGRESS, STORAGE_KEY } from '../src/utils/storage';
import {
  doesAnswerMatch,
  gradeStructuredQuestion,
  normalizeAnswerInput,
  parseNumericOrFraction,
} from '../src/utils/uasaAnswerMatcher';

const wrapApp = (child: ReturnType<typeof createElement>) =>
  createElement(AppProvider, null, child);

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('uasaAnswerMatcher — RM, units, fractions & method marks', () => {
  it('normalizes RM, commas, spaces, units and parses fractions/mixed numbers', () => {
    expect(normalizeAnswerInput('RM 1,250.50')).toBe('1250.50');
    expect(normalizeAnswerInput('3000 g')).toBe('3000');
    expect(normalizeAnswerInput('40 cm²')).toBe('40');
    expect(parseNumericOrFraction('3/4')).toBeCloseTo(0.75);
    expect(parseNumericOrFraction('frac(1,2)')).toBeCloseTo(0.5);
    expect(parseNumericOrFraction('2 1/4')).toBeCloseTo(2.25);
    expect(parseNumericOrFraction('mixed(2,1,4)')).toBeCloseTo(2.25);
    expect(doesAnswerMatch('0.5', ['1/2'], 0.5)).toBe(true);
    expect(doesAnswerMatch('2/4', ['1/2'], 0.5)).toBe(true);
    expect(doesAnswerMatch('RM16.00', ['16', '16.00'], 16)).toBe(true);
    expect(doesAnswerMatch('1 250', ['1250'], 1250)).toBe(true);
  });

  it('awards partial method marks when intermediate step is right and final is wrong', () => {
    const paper = generateAuthenticUasaPaper(5, 101, 'A');
    const q = paper.questions.find((item) => item.section === 'B' && item.marks === 3)!;
    const step1Ans = q.steps[0]!.accepted[0]!;
    const partial = gradeStructuredQuestion(q, {
      [q.steps[0]!.id]: step1Ans,
      [q.steps[1]!.id]: '99999',
      [q.steps[2]!.id]: '99999',
    });
    expect(partial.finalCorrect).toBe(false);
    expect(partial.awardedMethodOnly).toBe(true);
    expect(partial.methodMarks).toBe(1);
    expect(partial.earned).toBe(1);

    const full = gradeStructuredQuestion(q, {
      [q.steps[0]!.id]: 'wrong',
      [q.steps[1]!.id]: 'wrong',
      [q.steps[2]!.id]: q.steps[2]!.accepted[0]!,
    });
    expect(full.finalCorrect).toBe(true);
    expect(full.earned).toBe(3);
  });
});

describe('uasaGenerator — Authentic 50-Mark Procedural UASA Papers', () => {
  it('generates exact 26 + 24 = 50 marks for Years 4–6 and 30 marks for Years 1–3 with zero BM denominator or jargon leaks', () => {
    const jargonRe = /\b(CPA|scaffold|blueprint|mock|MVP|Phaser|M-A|M-B|M-C|E1–E10|E1-E10)\b/i;

    for (const yr of [4, 5, 6] as const) {
      const setA = generateAuthenticUasaPaper(yr, 101, 'A');
      const setB = generateAuthenticUasaPaper(yr, 202, 'B');
      expect(setA.sectionAMarks).toBe(26);
      expect(setA.sectionBMarks).toBe(24);
      expect(setA.totalMarks).toBe(50);
      expect(setB.totalMarks).toBe(50);
      expect(setA.questions[0]!.prompt.bm).not.toBe(setB.questions[0]!.prompt.bm);

      const bmDump = JSON.stringify(
        setA.questions.map((q) => ({ p: q.prompt.bm, h: q.hint.bm, e: q.explanation.bm }))
      );
      expect(bmDump.toLowerCase()).not.toContain('denominator');
      expect(bmDump).not.toMatch(jargonRe);
    }

    for (const yr of [1, 2, 3] as const) {
      const p = generateAuthenticUasaPaper(yr, 101, 'A');
      expect(p.totalMarks).toBe(30);
    }
  });
});

describe('KBAT Highlighter, Mistake Clinic & Authentic UASA Runner', () => {
  it('highlights BM & EN KBAT clue words while keeping frac() intact', () => {
    const toks = tokenizeKbatClues(
      'Ali ada frac(1,2) kg tepung. Berapakah baki selepas diskaun?',
      'bm'
    );
    expect(toks.some((t) => t.kind === 'math' && t.text === 'frac(1,2)')).toBe(true);
    expect(toks.some((t) => t.kind === 'sub' && /baki/i.test(t.text))).toBe(true);
    expect(toks.some((t) => t.kind === 'trap' && /selepas diskaun/i.test(t.text))).toBe(true);

    const { container } = render(
      createElement(KbatPromptHighlighter, {
        text: 'Find the total remaining after discount.',
        lang: 'en',
        active: true,
      })
    );
    expect(container.querySelectorAll('mark').length).toBeGreaterThanOrEqual(2);
  });

  it('launches procedural 50-mark UASA paper with Math Keypad toggle without touching curated Start Assessment buttons', () => {
    window.scrollTo = (() => {}) as typeof window.scrollTo;
    render(wrapApp(createElement(UasaPage)));
    expect(screen.getAllByRole('button', { name: /Mula Pentaksiran|Start Assessment/i })).toHaveLength(6);

    fireEvent.click(screen.getByRole('button', { name: /Mula Kertas UASA 50 Markah|Start 50-Mark Paper/i }));
    expect(screen.getByText(/Bahagian A \(26 markah\)|Section A \(26 marks\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Bahagian B · KBAT \(24 markah\)|Section B · HOTS \(24 marks\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Pad Matematik|Math Keypad/i }));
    expect(screen.getByRole('group', { name: /Papan Kekunci Matematik|Math Keypad/i })).toBeInTheDocument();
  });

  it('lets a student fix a queued Mistake Clinic item inline via Re-Test', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...DEFAULT_PROGRESS,
        tuition: {
          ...DEFAULT_TUITION_PROGRESS,
          mistakeQueue: [
            {
              id: 'm-test-1',
              skillId: 'add_regrouping',
              year: 5,
              prompt: { bm: 'Hitung 39 + 46.', en: 'Calculate 39 + 46.' },
              correctAnswer: '85',
              studentAnswer: '75',
              errorType: 'forgot_regroup',
              explanation: { bm: '39 + 46 = 85.', en: '39 + 46 = 85.' },
              source: 'uasa',
              recordedAt: '2026-12-26T00:00:00.000Z',
              fixedAt: null,
            },
          ],
          mistakesFixedCount: 0,
        },
      })
    );

    render(wrapApp(createElement(MistakeClinicPanel)));
    const input = screen.getByLabelText(/Jawapan uji semula|Re-test answer/i);
    fireEvent.change(input, { target: { value: '85' } });
    fireEvent.click(screen.getByRole('button', { name: /Uji Semula|Re-Test/i }));
    expect(screen.queryByText(/Hitung 39 \+ 46/i)).not.toBeInTheDocument();
  });
});

describe('ParentTuitionReportCard — WhatsApp Summary & Pre-Year Guard', () => {
  it('omits Year 4 before yearChosen and builds a valid wa.me share link', () => {
    const summaryFresh = buildWhatsAppTuitionSummary(DEFAULT_PROGRESS, 4, 'bm', false);
    expect(summaryFresh).toContain('Tahun belum dipilih');
    expect(summaryFresh).not.toContain('Tahun 4');

    const summaryChosen = buildWhatsAppTuitionSummary(
      { ...DEFAULT_PROGRESS, profileName: 'Aina' },
      5,
      'en',
      true
    );
    expect(summaryChosen).toContain('Aina');
    expect(summaryChosen).toContain('Year 5');

    render(wrapApp(createElement(ParentTuitionReportCard)));
    const waLink = screen.getByRole('link', { name: /Kongsi ke WhatsApp|Share via WhatsApp/i });
    expect(waLink.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/\?text=/);
  });
});
