import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_CHAPTERS,
  CHAPTERS_BY_YEAR,
  KSSR_AREAS as CURRICULUM_AREAS,
  KSSR_STRANDS as CURRICULUM_STRANDS,
} from '../src/data/curriculum';
import {
  CHAPTER_SUMMARIES,
  CHAPTER_SUMMARIES_BY_YEAR,
  getCachedChapterById,
  getChapterSummaryById,
  KSSR_AREAS,
  KSSR_STRANDS,
  loadChapterById,
  loadYearChapters,
  TOTAL_FLASHCARDS,
} from '../src/data/curriculumMeta';
import { LAB_LIST, LAB_META } from '../src/components/labs/labMeta';
import { BACKUP_SCHEMA, importProgressJson } from '../src/utils/storage';
import type { LabId, YearLevel } from '../src/types/math';

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const MAX_IMPORT_BYTES = 512_000;
const EXPECTED_LAB_IDS: LabId[] = [
  'place-value',
  'fractions',
  'ringgit',
  'clock',
  'measurement',
  'geometry',
  'coordinates-ratio',
  'data-probability',
];

describe('Bundle Metadata Extraction & Dynamic Curriculum Loading', () => {
  it('keeps CHAPTER_SUMMARIES, CHAPTER_SUMMARIES_BY_YEAR, and TOTAL_FLASHCARDS in 1:1 parity with curriculum.ts', () => {
    expect(CHAPTER_SUMMARIES).toHaveLength(48);
    expect(ALL_CHAPTERS).toHaveLength(48);

    let expectedFlashcards = 0;
    ALL_CHAPTERS.forEach((chapter, idx) => {
      const summary = CHAPTER_SUMMARIES[idx];
      expect(summary, `Missing summary at index ${idx}`).toBeDefined();
      expect(summary.id).toBe(chapter.id);
      expect(summary.year).toBe(chapter.year);
      expect(summary.strandId).toBe(chapter.strandId);
      expect(summary.kssrArea).toBe(chapter.kssrArea);
      expect(summary.labId).toBe(chapter.labId);
      expect(summary.title).toEqual(chapter.title);
      expect(summary.subtitle).toEqual(chapter.subtitle);
      expect(summary.dskpCode).toBe(chapter.dskpCode);
      expect(summary.estimatedMinutes).toBe(chapter.estimatedMinutes);
      expect(summary.flashcardCount).toBe(chapter.flashcards.length);
      expect(getChapterSummaryById(chapter.id)).toEqual(summary);
      expectedFlashcards += chapter.flashcards.length;
    });

    expect(TOTAL_FLASHCARDS).toBe(expectedFlashcards);

    const years: YearLevel[] = [1, 2, 3, 4, 5, 6];
    for (const year of years) {
      const summaries = CHAPTER_SUMMARIES_BY_YEAR[year];
      const fullChapters = CHAPTERS_BY_YEAR[year];
      expect(summaries).toHaveLength(fullChapters.length);
      expect(summaries.map((s) => s.id)).toEqual(fullChapters.map((c) => c.id));
    }

    expect(KSSR_STRANDS).toEqual(CURRICULUM_STRANDS);
    expect(KSSR_AREAS).toEqual(CURRICULUM_AREAS);
  });

  it('loads and caches a chapter from every year (Years 1-6) via loadChapterById()', async () => {
    const years: YearLevel[] = [1, 2, 3, 4, 5, 6];
    for (const year of years) {
      const yearChapters = CHAPTERS_BY_YEAR[year];
      const target = yearChapters[0]!;
      const loaded = await loadChapterById(target.id);
      expect(loaded, `Expected chapter ${target.id} to load`).toBeDefined();
      expect(loaded).toEqual(target);

      const cached = getCachedChapterById(target.id);
      expect(cached).toBe(loaded);

      const loadedSecond = await loadChapterById(target.id);
      expect(loadedSecond).toBe(loaded);

      const allInYear = await loadYearChapters(year);
      expect(allInYear).toHaveLength(yearChapters.length);
      expect(allInYear.map((c) => c.id)).toEqual(yearChapters.map((c) => c.id));
    }
  });

  it('returns undefined for unknown and malformed chapter IDs', async () => {
    const invalidIds = [
      '',
      'unknown',
      'y9-c1',
      '__proto__',
      'constructor',
      'prototype',
      '../year1',
      'year1/../../etc/passwd',
    ];
    for (const id of invalidIds) {
      expect(getChapterSummaryById(id), `summary for ${id}`).toBeUndefined();
      expect(getCachedChapterById(id), `cached for ${id}`).toBeUndefined();
      expect(await loadChapterById(id), `load for ${id}`).toBeUndefined();
    }
  });

  it('exposes all 8 labs cleanly via LAB_META and LAB_LIST', () => {
    const metaKeys = Object.keys(LAB_META).sort();
    expect(metaKeys).toEqual([...EXPECTED_LAB_IDS].sort());
    expect(LAB_LIST).toHaveLength(8);
    expect(LAB_LIST.map((l) => l.id).sort()).toEqual([...EXPECTED_LAB_IDS].sort());

    const validStrands = new Set(KSSR_STRANDS.map((s) => s.id));
    for (const lab of LAB_LIST) {
      expect(LAB_META[lab.id]).toEqual(lab);
      expect(validStrands.has(lab.strandId), `${lab.id} strandId`).toBe(true);
      expect(lab.years.length).toBeGreaterThan(0);
      expect(lab.title.bm.trim().length).toBeGreaterThan(0);
      expect(lab.title.en.trim().length).toBeGreaterThan(0);
      expect(lab.subtitle.bm.trim().length).toBeGreaterThan(0);
      expect(lab.subtitle.en.trim().length).toBeGreaterThan(0);
      expect(lab.badge.bm.trim().length).toBeGreaterThan(0);
      expect(lab.badge.en.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('HTML Critical Path, Theme Init & CSP Headers', () => {
  it('removes inline scripts from index.html, loads ./theme-init.js, and preloads hero image', () => {
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');

    const scriptMatches = Array.from(indexHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi));
    expect(scriptMatches.length).toBeGreaterThan(0);
    for (const match of scriptMatches) {
      const attrs = match[1] ?? '';
      const body = (match[2] ?? '').trim();
      if (/type=["']application\/ld\+json["']/i.test(attrs)) {
        expect(() => JSON.parse(body)).not.toThrow();
        continue;
      }
      expect(body, `Inline <script> body found in index.html (${attrs})`).toBe('');
      expect(attrs, `External <script> tag must declare src`).toMatch(/\bsrc\s*=/i);
    }

    expect(indexHtml).toMatch(/<script\b[^>]*src=["']\.\/theme-init\.js["'][^>]*><\/script>/i);
    expect(indexHtml).toMatch(
      /<link\b(?=[^>]*\brel=["']preload["'])(?=[^>]*\bas=["']image["'])(?=[^>]*\bhref=["']\.\/media\/images\/hero\.jpg["'])[^>]*>/i
    );

    const themeInitPath = path.join(PUBLIC_DIR, 'theme-init.js');
    expect(fs.existsSync(themeInitPath), 'public/theme-init.js must exist').toBe(true);
    expect(fs.readFileSync(themeInitPath, 'utf8').trim().length).toBeGreaterThan(0);
  });

  it('enforces strict script-src \'self\' without unsafe-inline in public/_headers', () => {
    const headersPath = path.join(PUBLIC_DIR, '_headers');
    expect(fs.existsSync(headersPath), 'public/_headers must exist').toBe(true);
    const headersContent = fs.readFileSync(headersPath, 'utf8');

    const scriptSrcMatch = headersContent.match(/script-src\s+([^;\r\n]+)/i);
    expect(scriptSrcMatch, 'Content-Security-Policy must define script-src').not.toBeNull();
    const scriptSrcDirective = scriptSrcMatch![1]!.trim();
    expect(scriptSrcDirective).toContain("'self'");
    expect(scriptSrcDirective).not.toMatch(/'unsafe-inline'/i);
    expect(scriptSrcDirective).not.toMatch(/'unsafe-eval'/i);
    expect(scriptSrcDirective).not.toMatch(/'sha256-/i);
  });
});

describe('Storage Import UTF-8 Guard & ID List Caps', () => {
  it('rejects multi-byte UTF-8 payloads exceeding 512 KB even when UTF-16 length is below 512k', () => {
    // '中' is 1 UTF-16 code unit and 3 UTF-8 bytes.
    const filler = '中'.repeat(180_000);
    const payload = JSON.stringify({
      schema: BACKUP_SCHEMA,
      data: { profileName: filler },
    });

    const utf16Length = payload.length;
    const utf8ByteLength = new TextEncoder().encode(payload).length;
    expect(utf16Length).toBeLessThan(MAX_IMPORT_BYTES);
    expect(utf8ByteLength).toBeGreaterThan(MAX_IMPORT_BYTES);

    const res = importProgressJson(payload);
    expect(res.ok).toBe(false);
  });

  it('caps completedNotes <= 500 and masteredFlashcards <= 2000 with max 120 chars per item', () => {
    const validLongId = `n-${'a'.repeat(118)}`; // 120 chars exact
    const tooLongId = `n-${'b'.repeat(119)}`; // 121 chars exact

    const completedNotes = [
      '',
      validLongId,
      validLongId, // duplicate
      tooLongId,
      ...Array.from({ length: 650 }, (_, i) => `y1-c1-note-${i}`),
    ];

    const masteredFlashcards = [
      '',
      validLongId,
      validLongId, // duplicate
      tooLongId,
      ...Array.from({ length: 2250 }, (_, i) => `y1-c1-fc-${i}`),
    ];

    const payload = JSON.stringify({
      schema: BACKUP_SCHEMA,
      data: {
        completedNotes,
        masteredFlashcards,
      },
    });

    const res = importProgressJson(payload);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.progress.completedNotes.length).toBeLessThanOrEqual(500);
    expect(res.progress.completedNotes.length).toBe(500);
    expect(res.progress.completedNotes).toContain(validLongId);
    expect(res.progress.completedNotes).not.toContain(tooLongId);
    expect(res.progress.completedNotes).not.toContain('');
    expect(new Set(res.progress.completedNotes).size).toBe(res.progress.completedNotes.length);
    for (const id of res.progress.completedNotes) {
      expect(id.length).toBeGreaterThan(0);
      expect(id.length).toBeLessThanOrEqual(120);
    }

    expect(res.progress.masteredFlashcards.length).toBeLessThanOrEqual(2000);
    expect(res.progress.masteredFlashcards.length).toBe(2000);
    expect(res.progress.masteredFlashcards).toContain(validLongId);
    expect(res.progress.masteredFlashcards).not.toContain(tooLongId);
    expect(res.progress.masteredFlashcards).not.toContain('');
    expect(new Set(res.progress.masteredFlashcards).size).toBe(
      res.progress.masteredFlashcards.length
    );
    for (const id of res.progress.masteredFlashcards) {
      expect(id.length).toBeGreaterThan(0);
      expect(id.length).toBeLessThanOrEqual(120);
    }
  });
});
