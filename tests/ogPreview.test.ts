import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARCADE_GAMES } from '../src/data/arcadeCatalog';
import { BLUEPRINT_GAMES } from '../src/data/blueprintGamesCatalog';
import { ALL_CHAPTERS } from '../src/data/curriculum';
import { FORMULAS } from '../src/data/formulas';
import { UASA_PAPERS } from '../src/data/uasaExams';
import { LAB_META } from '../src/components/labs/LabRegistry';

const REPO_ROOT = resolve(__dirname, '..');

function parseJpegDimensions(buf: Buffer): { width: number; height: number } | null {
  let offset = 2;
  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff) break;
    const marker = buf[offset + 1]!;
    if (marker === 0xc0 || marker === 0xc2) {
      if (offset + 9 > buf.length) return null;
      return {
        height: buf.readUInt16BE(offset + 5),
        width: buf.readUInt16BE(offset + 7),
      };
    }
    if (marker === 0xd8 || marker === 0xd9) {
      offset += 2;
      continue;
    }
    const len = buf.readUInt16BE(offset + 2);
    if (len < 2) return null;
    offset += 2 + len;
  }
  return null;
}

function parsePngDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 24) return null;
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function parseHeaderBlocks(raw: string): Map<string, string[]> {
  const blocks = new Map<string, string[]>();
  let currentPath: string | null = null;
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) {
      currentPath = null;
      continue;
    }
    if (!/^\s/.test(line)) {
      currentPath = line.trim();
      blocks.set(currentPath, []);
    } else if (currentPath) {
      blocks.get(currentPath)!.push(line.trim());
    }
  }
  return blocks;
}

describe('Single Canonical OG Preview, Honest Counts & Security Headers', () => {
  it('keeps exactly one og-preview*.jpg file in public/ with Baseline JFIF 1200x630 and crisp PNG icons', () => {
    const ogFiles = readdirSync(resolve(REPO_ROOT, 'public')).filter((name) =>
      /^og-preview.*\.jpg$/i.test(name)
    );
    expect(ogFiles).toEqual(['og-preview.jpg']);

    const jpg = readFileSync(resolve(REPO_ROOT, 'public/og-preview.jpg'));
    expect(jpg[0]).toBe(0xff);
    expect(jpg[1]).toBe(0xd8);
    expect(jpg[2]).toBe(0xff);
    expect(jpg[3]).toBe(0xe0); // Baseline JFIF marker
    expect(jpg.length).toBeLessThan(300_000);
    expect(parseJpegDimensions(jpg)).toEqual({ width: 1200, height: 630 });

    const fav = readFileSync(resolve(REPO_ROOT, 'public/favicon.png'));
    const apple = readFileSync(resolve(REPO_ROOT, 'public/apple-touch-icon.png'));
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

    expect(fav.subarray(0, 4).equals(pngSig)).toBe(true);
    expect(parsePngDimensions(fav)).toEqual({ width: 192, height: 192 });

    expect(apple.subarray(0, 4).equals(pngSig)).toBe(true);
    expect(parsePngDimensions(apple)).toEqual({ width: 180, height: 180 });
  });

  it('has exactly one og:image tag on kiracerdas.pages.dev?v=4, zero em-dash, and ends under 2500 bytes', () => {
    const html = readFileSync(resolve(REPO_ROOT, 'index.html'), 'utf8');
    expect(html).not.toContain('workers.dev');
    expect(html).not.toContain('og:image:url');
    expect(html).not.toContain('og:image:secure_url');

    const ogImageMatches = html.match(/property=["']og:image["']/g) ?? [];
    expect(ogImageMatches).toHaveLength(1);
    expect(html).toContain('rel="canonical" href="https://kiracerdas.pages.dev/"');
    expect(html).toContain('property="og:url" content="https://kiracerdas.pages.dev/"');
    expect(html).toContain(
      'property="og:image" content="https://kiracerdas.pages.dev/og-preview.jpg?v=4"'
    );
    expect(html).toContain(
      'name="twitter:image" content="https://kiracerdas.pages.dev/og-preview.jpg?v=4"'
    );

    const metaBlockEnd = html.indexOf('>', html.indexOf('name="twitter:image"')) + 1;
    expect(metaBlockEnd).toBeGreaterThan(0);
    expect(Buffer.byteLength(html.slice(0, metaBlockEnd), 'utf8')).toBeLessThan(2500);

    const ogTagSlice = html.slice(html.indexOf('<title>'), metaBlockEnd);
    expect(ogTagSlice).not.toContain('—');
  });

  it('keeps strict CORP on /* and exactly one /og-preview.jpg detach rule strictly before cross-origin', () => {
    const raw = readFileSync(resolve(REPO_ROOT, 'public/_headers'), 'utf8');
    const blocks = parseHeaderBlocks(raw);
    const orderedKeys = [...blocks.keys()];

    expect(orderedKeys[0]).toBe('/*');
    expect(blocks.get('/*')).toContain('Cross-Origin-Resource-Policy: same-origin');

    const ogBlocks = orderedKeys.filter((k) => /^\/og-preview.*\.jpg$/i.test(k));
    expect(ogBlocks).toEqual(['/og-preview.jpg']);

    for (const protectedPath of ['/*', '/', '/index.html', '/theme-init.js', '/assets/*', '/media/*']) {
      const lines = blocks.get(protectedPath) ?? [];
      expect(
        lines.some((l) => /Access-Control-Allow-Origin/i.test(l)),
        `Unexpected ACAO on ${protectedPath}`
      ).toBe(false);
    }

    for (const assetPath of ['/og-preview.jpg', '/favicon.png', '/apple-touch-icon.png']) {
      expect(orderedKeys.indexOf(assetPath)).toBeGreaterThan(0);
      const lines = blocks.get(assetPath) ?? [];
      const detachIdx = lines.indexOf('! Cross-Origin-Resource-Policy');
      const allowIdx = lines.indexOf('Cross-Origin-Resource-Policy: cross-origin');
      expect(detachIdx, `${assetPath} missing detach rule`).toBeGreaterThanOrEqual(0);
      expect(allowIdx, `${assetPath} missing cross-origin override`).toBeGreaterThan(detachIdx);
    }
  });

  it('matches live verified src/data/ counts and contains zero banned words', () => {
    const arcadeCount = ARCADE_GAMES.length;
    const masteryCount = BLUEPRINT_GAMES.length;
    const totalGames = arcadeCount + masteryCount;
    const totalNotes = ALL_CHAPTERS.reduce((sum, ch) => sum + ch.notes.length, 0);
    const totalFlashcards = ALL_CHAPTERS.reduce((sum, ch) => sum + ch.flashcards.length, 0);
    const totalQuiz = ALL_CHAPTERS.reduce((sum, ch) => sum + ch.quiz.length, 0);
    const labsCount = Object.keys(LAB_META).length;
    const uasaCount = UASA_PAPERS.length;
    const formulasCount = FORMULAS.length;

    expect(arcadeCount).toBe(13);
    expect(masteryCount).toBe(42);
    expect(totalGames).toBe(55);
    expect(totalNotes).toBe(145);
    expect(labsCount).toBe(8);
    expect(uasaCount).toBe(6);

    const html = readFileSync(resolve(REPO_ROOT, 'index.html'), 'utf8');
    const script = readFileSync(resolve(REPO_ROOT, 'scripts/generate-og.mjs'), 'utf8');

    expect(html).toContain(`${totalGames} Game Matematik`);
    expect(html).toContain(`${totalNotes} Nota Infografik`);
    expect(html).toContain(`${labsCount} Makmal`);
    expect(html).toContain(`${uasaCount} Set UASA`);

    expect(script).toContain(`${totalGames} Game Matematik`);
    expect(script).toContain(`${arcadeCount} Arked`);
    expect(script).toContain(`${masteryCount} Latih Kemahiran`);
    expect(script).toContain(`${totalNotes} Nota Infografik`);
    expect(script).toContain(`${labsCount} Makmal`);
    expect(script).toContain(`${totalFlashcards} kad imbas`);
    expect(script).toContain(`${formulasCount} rumus`);
    expect(script).toContain(`${totalQuiz} kuiz`);
    expect(script).toContain(`${uasaCount} Set UASA`);

    const banned = /\b(CPA|scaffold\w*|blueprint\w*|mock\w*|denominator)\b/i;
    expect(html).not.toMatch(banned);
    expect(script).not.toMatch(banned);
    expect(script).not.toContain('—');
  });
});
