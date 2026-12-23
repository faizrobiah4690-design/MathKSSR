import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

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

describe('WhatsApp / Social OG Preview & Security Headers', () => {
  it('places core OG and Twitter tags within the first 2500 bytes on kiracerdas.pages.dev', () => {
    const html = readFileSync(resolve(REPO_ROOT, 'index.html'), 'utf8');
    const headChunk = Buffer.from(html, 'utf8').subarray(0, 2500).toString('utf8');

    expect(html).not.toContain('workers.dev');
    expect(headChunk).toContain('property="og:title"');
    expect(headChunk).toContain('property="og:description"');
    expect(headChunk).toContain('property="og:image"');
    expect(headChunk).toContain('property="og:url"');
    expect(headChunk).toContain('name="twitter:card"');

    expect(html).toContain('rel="canonical" href="https://kiracerdas.pages.dev/"');
    expect(html).toContain('property="og:url" content="https://kiracerdas.pages.dev/"');
    expect(html).toContain(
      'property="og:image" content="https://kiracerdas.pages.dev/og-preview-v3.jpg"'
    );
    expect(html).toContain(
      'property="og:image:url" content="https://kiracerdas.pages.dev/og-preview-v3.jpg"'
    );
    expect(html).toContain(
      'property="og:image:secure_url" content="https://kiracerdas.pages.dev/og-preview-v3.jpg"'
    );
    expect(html).toContain(
      'name="twitter:image" content="https://kiracerdas.pages.dev/og-preview-v3.jpg"'
    );
    expect(html).toContain('13+ Game Arked');
    expect(html).toContain('Super Kira Bros');
    expect(html).toContain('href="./favicon.png"');
    expect(html).toContain('href="./apple-touch-icon.png"');
  });

  it('provides valid 1200x630 JFIF JPEG previews (<300 KB) and valid PNG app icons', () => {
    const v3 = readFileSync(resolve(REPO_ROOT, 'public/og-preview-v3.jpg'));
    const v2 = readFileSync(resolve(REPO_ROOT, 'public/og-preview-v2.jpg'));
    const v1 = readFileSync(resolve(REPO_ROOT, 'public/og-preview.jpg'));

    for (const [label, buf] of [
      ['og-preview-v3.jpg', v3],
      ['og-preview-v2.jpg', v2],
      ['og-preview.jpg', v1],
    ] as const) {
      expect(buf[0], `${label} SOI byte 0`).toBe(0xff);
      expect(buf[1], `${label} SOI byte 1`).toBe(0xd8);
      expect(buf[2], `${label} marker byte 2`).toBe(0xff);
      expect(buf[3], `${label} JFIF APP0 byte 3`).toBe(0xe0);
      expect(buf.length, `${label} size must be < 300KB`).toBeLessThan(300_000);
      expect(parseJpegDimensions(buf), `${label} dimensions`).toEqual({
        width: 1200,
        height: 630,
      });
    }
    expect(v3.equals(v2)).toBe(true);
    expect(v2.equals(v1)).toBe(true);

    const fav = readFileSync(resolve(REPO_ROOT, 'public/favicon.png'));
    const apple = readFileSync(resolve(REPO_ROOT, 'public/apple-touch-icon.png'));
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

    expect(fav.subarray(0, 4).equals(pngSig)).toBe(true);
    expect(parsePngDimensions(fav)).toEqual({ width: 192, height: 192 });

    expect(apple.subarray(0, 4).equals(pngSig)).toBe(true);
    expect(parsePngDimensions(apple)).toEqual({ width: 180, height: 180 });
  });

  it('keeps strict CORP on /* and uses exact ! detach rule only on public OG/icon assets', () => {
    const raw = readFileSync(resolve(REPO_ROOT, 'public/_headers'), 'utf8');
    const blocks = parseHeaderBlocks(raw);
    const orderedKeys = [...blocks.keys()];

    expect(orderedKeys[0]).toBe('/*');
    expect(blocks.get('/*')).toContain('Cross-Origin-Resource-Policy: same-origin');

    for (const protectedPath of ['/*', '/', '/index.html']) {
      const lines = blocks.get(protectedPath) ?? [];
      expect(lines.some((l) => /Access-Control-Allow-Origin/i.test(l))).toBe(false);
    }

    for (const assetPath of [
      '/og-preview-v3.jpg',
      '/og-preview-v2.jpg',
      '/og-preview.jpg',
      '/favicon.png',
      '/apple-touch-icon.png',
    ]) {
      expect(orderedKeys.indexOf(assetPath)).toBeGreaterThan(0);
      const lines = blocks.get(assetPath) ?? [];
      expect(lines).toContain('! Cross-Origin-Resource-Policy');
      expect(lines).toContain('Cross-Origin-Resource-Policy: cross-origin');
    }
  });

  it('contains zero banned terms in index.html and scripts/generate-og.mjs', () => {
    const banned = /\b(CPA|scaffold\w*|blueprint\w*|mock\w*|denominator)\b/i;
    const html = readFileSync(resolve(REPO_ROOT, 'index.html'), 'utf8');
    const script = readFileSync(resolve(REPO_ROOT, 'scripts/generate-og.mjs'), 'utf8');
    expect(html).not.toMatch(banned);
    expect(script).not.toMatch(banned);
  });
});
