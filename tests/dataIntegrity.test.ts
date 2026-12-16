import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_CHAPTERS,
  CHAPTERS_BY_YEAR,
  KSSR_AREAS,
  KSSR_STRANDS,
} from '../src/data/curriculum';
import { FORMULAS } from '../src/data/formulas';
import { GLOSSARY_TERMS } from '../src/data/glossary';
import {
  ALL_MEDIA_CREDITS,
  EXTRA_MEDIA,
  HERO_MEDIA,
  STRAND_MEDIA,
  UASA_MEDIA,
} from '../src/data/mediaAssets';
import { UASA_PAPERS } from '../src/data/uasaExams';
import { LAB_META } from '../src/components/labs/LabRegistry';
import { tokenizeMathExpr } from '../src/components/MathExpr';
import type { BilingualText, YearLevel } from '../src/types/math';

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function assertBilingualText(val: BilingualText | undefined, context: string) {
  expect(val, `${context} missing`).toBeDefined();
  expect(typeof val?.bm, `${context}.bm must be string`).toBe('string');
  expect(typeof val?.en, `${context}.en must be string`).toBe('string');
  expect(val!.bm.trim().length, `${context}.bm must be non-empty`).toBeGreaterThan(0);
  expect(val!.en.trim().length, `${context}.en must be non-empty`).toBeGreaterThan(0);
}

function assertCleanMathTokens(raw: string | undefined, context: string) {
  if (!raw) return;
  const tokens = tokenizeMathExpr(raw);
  for (const token of tokens) {
    if (token.type === 'text') {
      expect(
        token.value,
        `Malformed/unparsed frac( token in ${context}: "${raw}"`
      ).not.toMatch(/frac\(/i);
      expect(
        token.value,
        `Malformed/unparsed mixed( token in ${context}: "${raw}"`
      ).not.toMatch(/mixed\(/i);
      expect(
        token.value,
        `Malformed/unparsed lazim( token in ${context}: "${raw}"`
      ).not.toMatch(/lazim\(/i);
    } else if (token.type === 'frac') {
      expect(token.numerator.length, `Empty frac numerator in ${context}`).toBeGreaterThan(0);
      expect(token.denominator.length, `Empty frac denominator in ${context}`).toBeGreaterThan(0);
    } else if (token.type === 'mixed') {
      expect(token.whole.length, `Empty mixed whole in ${context}`).toBeGreaterThan(0);
      expect(token.numerator.length, `Empty mixed numerator in ${context}`).toBeGreaterThan(0);
      expect(token.denominator.length, `Empty mixed denominator in ${context}`).toBeGreaterThan(0);
    }
  }
}

function walkStrings(obj: unknown, pathLabel: string, visitor: (str: string, ctx: string) => void) {
  if (typeof obj === 'string') {
    visitor(obj, pathLabel);
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => walkStrings(item, `${pathLabel}[${idx}]`, visitor));
    return;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      walkStrings(v, `${pathLabel}.${k}`, visitor);
    }
  }
}

describe('KSSR Curriculum & Data Integrity', () => {
  it('has 48 chapters total with 8 unique chapters per year (Years 1-6)', () => {
    expect(ALL_CHAPTERS).toHaveLength(48);

    const seenIds = new Set<string>();
    const years: YearLevel[] = [1, 2, 3, 4, 5, 6];

    for (const y of years) {
      const yearList = CHAPTERS_BY_YEAR[y];
      expect(yearList, `Year ${y} should have 8 chapters`).toHaveLength(8);
      const yearIds = new Set<string>();
      for (const ch of yearList) {
        expect(ch.year).toBe(y);
        expect(seenIds.has(ch.id), `Duplicate chapter id across curriculum: ${ch.id}`).toBe(false);
        expect(yearIds.has(ch.id), `Duplicate chapter id within year ${y}: ${ch.id}`).toBe(false);
        seenIds.add(ch.id);
        yearIds.add(ch.id);
      }
    }
    expect(seenIds.size).toBe(48);
  });

  it('resolves every chapter strandId, labId, and kssrArea cleanly', () => {
    const validStrands = new Set(KSSR_STRANDS.map((s) => s.id));
    const validAreas = new Set(KSSR_AREAS.map((a) => a.id));
    const validLabs = new Set(Object.keys(LAB_META));

    for (const ch of ALL_CHAPTERS) {
      expect(validStrands.has(ch.strandId), `${ch.id} invalid strandId ${ch.strandId}`).toBe(true);
      expect(validAreas.has(ch.kssrArea), `${ch.id} invalid kssrArea ${ch.kssrArea}`).toBe(true);
      expect(validLabs.has(ch.labId), `${ch.id} invalid labId ${ch.labId}`).toBe(true);
    }
  });

  it('validates all BilingualText, quiz options, and math tokens across all 48 chapters', () => {
    for (const ch of ALL_CHAPTERS) {
      assertBilingualText(ch.title, `${ch.id}.title`);
      assertBilingualText(ch.subtitle, `${ch.id}.subtitle`);
      expect(ch.learningObjectives.length, `${ch.id} objectives`).toBeGreaterThan(0);
      ch.learningObjectives.forEach((obj, i) =>
        assertBilingualText(obj, `${ch.id}.learningObjectives[${i}]`)
      );

      expect(ch.notes.length, `${ch.id} notes`).toBeGreaterThan(0);
      ch.notes.forEach((n, i) => {
        assertBilingualText(n.heading, `${ch.id}.notes[${i}].heading`);
        assertBilingualText(n.body, `${ch.id}.notes[${i}].body`);
        n.keyPoints?.forEach((kp, j) =>
          assertBilingualText(kp, `${ch.id}.notes[${i}].keyPoints[${j}]`)
        );
        n.table?.headers.forEach((h, j) =>
          assertBilingualText(h, `${ch.id}.notes[${i}].table.headers[${j}]`)
        );
      });

      expect(ch.workedExamples.length, `${ch.id} workedExamples`).toBeGreaterThan(0);
      ch.workedExamples.forEach((ex, i) => {
        assertBilingualText(ex.title, `${ch.id}.workedExamples[${i}].title`);
        assertBilingualText(ex.problem, `${ch.id}.workedExamples[${i}].problem`);
        assertBilingualText(ex.finalAnswer, `${ch.id}.workedExamples[${i}].finalAnswer`);
        expect(ex.steps.length, `${ch.id}.workedExamples[${i}].steps`).toBeGreaterThan(0);
        ex.steps.forEach((st, j) => {
          assertBilingualText(st.title, `${ch.id}.workedExamples[${i}].steps[${j}].title`);
          assertBilingualText(
            st.explanation,
            `${ch.id}.workedExamples[${i}].steps[${j}].explanation`
          );
          if (st.markHint) {
            assertBilingualText(st.markHint, `${ch.id}.workedExamples[${i}].steps[${j}].markHint`);
          }
        });
      });

      expect(ch.tips.length, `${ch.id} tips`).toBeGreaterThan(0);
      ch.tips.forEach((tip, i) => {
        assertBilingualText(tip.title, `${ch.id}.tips[${i}].title`);
        assertBilingualText(tip.content, `${ch.id}.tips[${i}].content`);
      });

      expect(ch.flashcards.length, `${ch.id} flashcards`).toBeGreaterThan(0);
      ch.flashcards.forEach((fc, i) => {
        assertBilingualText(fc.front, `${ch.id}.flashcards[${i}].front`);
        assertBilingualText(fc.back, `${ch.id}.flashcards[${i}].back`);
        if (fc.hint) assertBilingualText(fc.hint, `${ch.id}.flashcards[${i}].hint`);
      });

      expect(ch.quiz.length, `${ch.id} quiz`).toBeGreaterThan(0);
      const qIds = new Set<string>();
      ch.quiz.forEach((q, i) => {
        expect(qIds.has(q.id), `Duplicate quiz id ${q.id} in ${ch.id}`).toBe(false);
        qIds.add(q.id);
        assertBilingualText(q.prompt, `${ch.id}.quiz[${i}].prompt`);
        assertBilingualText(q.explanation, `${ch.id}.quiz[${i}].explanation`);
        expect(q.options).toHaveLength(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThanOrEqual(3);

        const bmOpts = new Set<string>();
        const enOpts = new Set<string>();
        q.options.forEach((opt, j) => {
          assertBilingualText(opt, `${ch.id}.quiz[${i}].options[${j}]`);
          const optMath = q.optionMaths?.[j] ?? '';
          bmOpts.add(`${opt.bm}|${optMath}`);
          enOpts.add(`${opt.en}|${optMath}`);
        });
        expect(bmOpts.size, `${ch.id}.quiz[${i}] BM options must be unique`).toBe(4);
        expect(enOpts.size, `${ch.id}.quiz[${i}] EN options must be unique`).toBe(4);
      });

      walkStrings(ch, ch.id, (str, ctx) => assertCleanMathTokens(str, ctx));
    }
  });

  it('validates GLOSSARY_TERMS (>= 50) and FORMULAS (>= 24)', () => {
    expect(GLOSSARY_TERMS.length).toBeGreaterThanOrEqual(50);
    const glIds = new Set<string>();
    for (const term of GLOSSARY_TERMS) {
      expect(glIds.has(term.id), `Duplicate glossary id ${term.id}`).toBe(false);
      glIds.add(term.id);
      assertBilingualText(term.term, `glossary.${term.id}.term`);
      assertBilingualText(term.definition, `glossary.${term.id}.definition`);
      walkStrings(term, `glossary.${term.id}`, (str, ctx) => assertCleanMathTokens(str, ctx));
    }

    expect(FORMULAS.length).toBeGreaterThanOrEqual(24);
    const fmIds = new Set<string>();
    for (const fm of FORMULAS) {
      expect(fmIds.has(fm.id), `Duplicate formula id ${fm.id}`).toBe(false);
      fmIds.add(fm.id);
      assertBilingualText(fm.title, `formula.${fm.id}.title`);
      assertBilingualText(fm.explanation, `formula.${fm.id}.explanation`);
      expect(fm.formula.trim().length).toBeGreaterThan(0);
      walkStrings(fm, `formula.${fm.id}`, (str, ctx) => assertCleanMathTokens(str, ctx));
    }
  });

  it('validates UASA_PAPERS (length === 6) marks, options, and math tokens', () => {
    expect(UASA_PAPERS).toHaveLength(6);
    const paperIds = new Set<string>();

    for (const paper of UASA_PAPERS) {
      expect(paperIds.has(paper.id), `Duplicate paper id ${paper.id}`).toBe(false);
      paperIds.add(paper.id);
      assertBilingualText(paper.title, `uasa.${paper.id}.title`);
      assertBilingualText(paper.subtitle, `uasa.${paper.id}.subtitle`);
      expect(paper.questions.length).toBeGreaterThan(0);

      let paperSum = 0;
      const qIds = new Set<string>();
      for (const q of paper.questions) {
        expect(qIds.has(q.id), `Duplicate question id ${q.id}`).toBe(false);
        qIds.add(q.id);
        assertBilingualText(q.prompt, `uasa.${q.id}.prompt`);
        assertBilingualText(q.explanation, `uasa.${q.id}.explanation`);
        expect(q.options).toHaveLength(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThanOrEqual(3);

        const bmOpts = new Set<string>();
        const enOpts = new Set<string>();
        q.options.forEach((opt, idx) => {
          assertBilingualText(opt, `uasa.${q.id}.options[${idx}]`);
          const optMath = q.optionMaths?.[idx] ?? '';
          bmOpts.add(`${opt.bm}|${optMath}`);
          enOpts.add(`${opt.en}|${optMath}`);
        });
        expect(bmOpts.size, `uasa.${q.id} BM options must be unique`).toBe(4);
        expect(enOpts.size, `uasa.${q.id} EN options must be unique`).toBe(4);

        const schemeSum = q.markingScheme.reduce((acc, s) => {
          assertBilingualText(s.step, `uasa.${q.id}.markingScheme.step`);
          return acc + s.marks;
        }, 0);
        expect(schemeSum, `uasa.${q.id} markingScheme sum must equal marks`).toBe(q.marks);
        paperSum += q.marks;
      }
      expect(paperSum, `uasa.${paper.id} totalMarks must equal sum of question marks`).toBe(
        paper.totalMarks
      );
      walkStrings(paper, `uasa.${paper.id}`, (str, ctx) => assertCleanMathTokens(str, ctx));
    }
  });

  it('verifies all media asset paths in mediaAssets.ts exist on disk under public/ and are non-empty', () => {
    const pathsToCheck = new Set<string>();

    for (const credit of ALL_MEDIA_CREDITS) {
      pathsToCheck.add(credit.localPath);
    }
    pathsToCheck.add(HERO_MEDIA.imagePath);
    pathsToCheck.add(UASA_MEDIA.imagePath);
    for (const item of EXTRA_MEDIA) {
      pathsToCheck.add(item.imagePath);
    }
    for (const bundle of Object.values(STRAND_MEDIA)) {
      pathsToCheck.add(bundle.imagePath);
      pathsToCheck.add(bundle.videoPath);
      pathsToCheck.add(bundle.posterPath);
    }

    expect(pathsToCheck.size).toBeGreaterThanOrEqual(20);

    for (const relWebPath of pathsToCheck) {
      const normalized = relWebPath.replace(/^\/+/, '');
      const absPath = path.join(PUBLIC_DIR, normalized);
      expect(fs.existsSync(absPath), `Missing media file: ${absPath}`).toBe(true);
      const stat = fs.statSync(absPath);
      expect(stat.size, `Empty media file: ${absPath}`).toBeGreaterThan(0);
    }
  });
});
