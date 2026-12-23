import '@testing-library/jest-dom/vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MathExpr, tokenizeMathExpr } from '../src/components/MathExpr';
import { ALL_MEDIA_CREDITS } from '../src/data/mediaAssets';
import { sanitizePhaserSave } from '../src/games/kiraCerdasPhaser/storage';
import { loadMarioSave, MARIO_STORAGE_KEY } from '../src/games/superKiraBros/storage';
import { BACKUP_SCHEMA, importProgressJson } from '../src/utils/storage';

const REPO_ROOT = resolve(__dirname, '..');

function assertNoObjectPollution() {
  expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  expect(({} as Record<string, unknown>).isAdmin).toBeUndefined();
  expect(Object.prototype.hasOwnProperty.call(Object.prototype, 'polluted')).toBe(false);
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  assertNoObjectPollution();
});

describe('Security Audit — Storage JSON Deserialization & Prototype Pollution', () => {
  it('importProgressJson rejects empty, invalid, oversized (>512KB), wrong-schema, and malformed payloads', () => {
    expect(importProgressJson('').ok).toBe(false);
    expect(importProgressJson('{not-json').ok).toBe(false);
    expect(importProgressJson('[]').ok).toBe(false);
    expect(importProgressJson(JSON.stringify({ schema: 'wrong-v0', data: {} })).ok).toBe(false);
    expect(importProgressJson(JSON.stringify({ schema: BACKUP_SCHEMA, data: [] })).ok).toBe(false);

    const oversized = JSON.stringify({
      schema: BACKUP_SCHEMA,
      data: { profileName: 'a'.repeat(512_500) },
    });
    expect(oversized.length).toBeGreaterThan(512_000);
    const overRes = importProgressJson(oversized);
    expect(overRes.ok).toBe(false);
    if (!overRes.ok) {
      expect(overRes.error).toContain('512KB');
    }
  });

  it('importProgressJson strips __proto__/constructor/prototype across nested records and clamps bounds', () => {
    const payload =
      '{"schema":"kiracerdas-backup-v1","data":{' +
      '"__proto__":{"polluted":true},' +
      '"constructor":{"prototype":{"polluted":true}},' +
      '"prototype":{"polluted":true},' +
      '"selectedYear":99,' +
      '"xp":999999999,' +
      '"streakDays":-5,' +
      '"totalPracticeMinutes":9999999,' +
      '"profileName":"  ' + 'X'.repeat(80) + '  ",' +
      '"quizScores":{"__proto__":{"polluted":true},"constructor":{"bestScore":9},"ch-1":{"chapterId":"ch-1","bestScore":99,"totalQuestions":5,"lastScore":-2,"highestTp":99,"attempts":-1,"updatedAt":"2026-12-22"}},' +
      '"quest":{"stageStars":{"__proto__":3,"constructor":3,"prototype":3,"w0-s1":3},"stageBestAccuracy":{"__proto__":100,"w0-s1":999},"arcadeRecords":{"__proto__":{"bestScore":99},"constructor":{"bestScore":99}}},' +
      '"skillMastery":{"__proto__":{"attempts":5},"counting_100":{"attempts":2,"correct":10,"errorCounts":{"__proto__":9,"place_value":2}}},' +
      '"activeSessions":{"__proto__":{"kind":"quest"},"s1":{"id":"s1","kind":"quest","itemId":"w0-s1","qIndex":0,"totalQuestions":5,"score":10,"correctCount":2,"hintsUsed":0,"seed":1,"updatedAt":"2026-12-22","extra":{"__proto__":{"polluted":true},"constructor":{"bad":1},"ok":"yes"}}},' +
      '"uasaResults":[null,{"paperId":123},{"paperId":"y4","year":4,"score":20,"totalMarks":30,"percentage":150,"grade":"A","completedAt":"2026-12-22"}]' +
      '}}';

    const res = importProgressJson(payload);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const p = res.progress;
    expect(p.selectedYear).toBe(4);
    expect(p.xp).toBe(1_000_000);
    expect(p.streakDays).toBe(0);
    expect(p.totalPracticeMinutes).toBe(100_000);
    expect(p.profileName?.length).toBe(40);
    expect(Object.prototype.hasOwnProperty.call(p.quizScores, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(p.quizScores, 'constructor')).toBe(false);
    expect(p.quizScores['ch-1']?.bestScore).toBe(5);
    expect(p.quizScores['ch-1']?.lastScore).toBe(0);
    expect(p.quizScores['ch-1']?.highestTp).toBe(1);
    expect(Object.prototype.hasOwnProperty.call(p.quest.stageStars, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(p.quest.stageStars, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(p.quest.stageStars, 'prototype')).toBe(false);
    expect(p.quest.stageBestAccuracy['w0-s1']).toBe(100);
    expect(Object.prototype.hasOwnProperty.call(p.quest.arcadeRecords ?? {}, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(p.skillMastery ?? {}, '__proto__')).toBe(false);
    expect(p.skillMastery?.counting_100?.correct).toBe(2);
    expect(Object.prototype.hasOwnProperty.call(p.skillMastery?.counting_100?.errorCounts ?? {}, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(p.activeSessions ?? {}, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(p.activeSessions?.s1?.extra ?? {}, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(p.activeSessions?.s1?.extra ?? {}, 'constructor')).toBe(false);
    expect(p.activeSessions?.s1?.extra?.ok).toBe('yes');
    expect(p.uasaResults).toHaveLength(1);
    expect(p.uasaResults[0]?.percentage).toBe(100);
    assertNoObjectPollution();
  });

  it('sanitizePhaserSave strips prototype keys and clamps values from untrusted JSON', () => {
    const raw = JSON.parse(
      '{"__proto__":{"polluted":true},"constructor":{"polluted":true},"prototype":{"polluted":true},' +
      '"bestScores":{"__proto__":9999,"add":-5,"mul":999999999},' +
      '"bestStars":{"__proto__":3,"add":99},' +
      '"totalStars":-10,"gamesPlayed":9999999,"inputStyle":"javascript:alert(1)",' +
      '"sifirMastery":{"__proto__":{"correct":9,"attempts":9},"2":{"correct":99,"attempts":4}},' +
      '"weakQueue":[{"id":"' + 'q'.repeat(100) + '","op":"mul","a":6,"b":0,"tier":99,"misses":-3,"correctStreak":10,"cooldown":99},{"id":"bad","op":"__proto__","a":1,"b":1}],' +
      '"adventure":{"unlockedCount":99,"worlds":{"__proto__":{"stars":3,"cleared":true},"w1":{"stars":9,"bestScore":-5,"cleared":1}}}}'
    );

    const saved = sanitizePhaserSave(raw);
    expect(saved.bestScores.add).toBe(0);
    expect(saved.bestScores.mul).toBe(999999);
    expect(saved.bestStars.add).toBe(3);
    expect(saved.totalStars).toBe(0);
    expect(saved.gamesPlayed).toBe(99999);
    expect(saved.inputStyle).toBe('choices');
    expect(Object.prototype.hasOwnProperty.call(saved.sifirMastery, '__proto__')).toBe(false);
    expect(saved.sifirMastery['2']).toEqual({ correct: 4, attempts: 4 });
    expect(saved.weakQueue).toHaveLength(1);
    expect(saved.weakQueue[0]?.id.length).toBe(32);
    expect(saved.weakQueue[0]?.b).toBe(1);
    expect(saved.weakQueue[0]?.tier).toBe(5);
    expect(saved.adventure.unlockedCount).toBeLessThanOrEqual(7);
    expect(Object.prototype.hasOwnProperty.call(saved.adventure.worlds, '__proto__')).toBe(false);

    expect(sanitizePhaserSave(null).gamesPlayed).toBe(0);
    expect(sanitizePhaserSave([]).gamesPlayed).toBe(0);
    assertNoObjectPollution();
  });

  it('superKiraBros loadMarioSave sanitizes prototype keys, invalid math, and corrupted JSON', () => {
    window.localStorage.setItem(
      MARIO_STORAGE_KEY,
      '{"__proto__":{"polluted":true},"constructor":{"polluted":true},"unlockedWorlds":99,"totalCoins":-100,' +
      '"weakQuestions":[' +
      '{"op":"div","a":10,"b":0,"misses":2},' +
      '{"op":"div","a":10,"b":3,"misses":2},' +
      '{"op":"sub","a":2,"b":9,"misses":2},' +
      '{"op":"__proto__","a":1,"b":1,"misses":1},' +
      '{"op":"mul","a":6,"b":4,"misses":999}' +
      '],' +
      '"worlds":{"__proto__":{"bestScore":999},"constructor":{"bestScore":999},"world-1-1":{"bestScore":99999999,"bestStars":9,"bestCoins":-4,"cleared":1}}}'
    );

    const saved = loadMarioSave();
    expect(saved.unlockedWorlds).toBe(4);
    expect(saved.totalCoins).toBe(0);
    expect(Object.prototype.hasOwnProperty.call(saved.worlds, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(saved.worlds, 'constructor')).toBe(false);
    expect(saved.worlds['world-1-1']).toEqual({
      bestScore: 999999,
      bestStars: 3,
      bestCoins: 0,
      cleared: true,
    });
    expect(saved.weakQuestions).toEqual([{ op: 'mul', a: 6, b: 4, answer: 24, misses: 99 }]);

    window.localStorage.setItem(MARIO_STORAGE_KEY, '{corrupted');
    expect(loadMarioSave().unlockedWorlds).toBe(1);
    assertNoObjectPollution();
  });
});

describe('Security Audit — MathExpr XSS & Adversarial Input Handling', () => {
  it('renders HTML/script injection payloads strictly as inert text nodes', () => {
    const payloads = [
      '<script>alert(1)</script>',
      'frac(<script>alert(1)</script>,<img src=x onerror=alert(1)>)',
      'mixed(<svg onload=alert(1)>,1,2)',
      'lazim(+,<b>1</b>,<iframe src="javascript:alert(1)"></iframe>,2)',
      'x^{<script>window.__xss=1</script>}',
    ];

    for (const expr of payloads) {
      const { container } = render(createElement(MathExpr, { expr }));
      expect(container.querySelector('script')).toBeNull();
      expect(container.querySelector('img')).toBeNull();
      expect(container.querySelector('svg')).toBeNull();
      expect(container.querySelector('iframe')).toBeNull();
      expect(container.querySelector('b')).toBeNull();
      expect((window as unknown as Record<string, unknown>).__xss).toBeUndefined();
      cleanup();
    }
  });

  it('handles nested and malformed math token strings without throwing', () => {
    const inputs = [
      'frac('.repeat(100) + '1,2' + ')'.repeat(100),
      'mixed(1,2,3',
      'lazim(+,1,2,3,4,5,6,7)',
      'a^'.repeat(50),
      'a'.repeat(500),
    ];

    for (const input of inputs) {
      const start = performance.now();
      const tokens = tokenizeMathExpr(input);
      const elapsed = performance.now() - start;
      expect(tokens.length).toBeGreaterThan(0);
      expect(elapsed).toBeLessThan(250);
    }
  });
});

describe('Security Audit — External Links, Media Credits & Security Headers', () => {
  it('verifies every ALL_MEDIA_CREDITS sourceUrl uses https:// and localPath is safe relative', () => {
    expect(ALL_MEDIA_CREDITS.length).toBeGreaterThan(0);
    for (const credit of ALL_MEDIA_CREDITS) {
      const parsed = new URL(credit.sourceUrl);
      expect(parsed.protocol).toBe('https:');
      expect(parsed.hostname.length).toBeGreaterThan(0);
      expect(credit.localPath).not.toMatch(/^\//);
      expect(credit.localPath).not.toContain('..');
      expect(credit.localPath).not.toMatch(/^[a-z]+:/i);
    }
  });

  it('verifies every target="_blank" anchor in src/ sets rel="noopener noreferrer"', () => {
    const files = [
      'src/components/BrollPlayer.tsx',
      'src/components/YouTubeLessonPlayer.tsx',
      'src/components/layout/Footer.tsx',
    ];
    for (const relPath of files) {
      const content = readFileSync(resolve(REPO_ROOT, relPath), 'utf8');
      const matches = content.match(/target=["']_blank["']/g) ?? [];
      expect(matches.length).toBeGreaterThan(0);
      const relMatches = content.match(/rel=["']noopener noreferrer["']/g) ?? [];
      expect(relMatches.length).toBe(matches.length);
    }
  });

  it('verifies public/_headers enforces hardened CSP, HSTS, COOP, CORP, and inline script hash match', () => {
    const headers = readFileSync(resolve(REPO_ROOT, 'public/_headers'), 'utf8');
    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('X-Frame-Options: DENY');
    expect(headers).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(headers).toContain('Permissions-Policy:');
    expect(headers).toContain('Cross-Origin-Opener-Policy: same-origin');
    expect(headers).toContain('Cross-Origin-Resource-Policy: same-origin');
    expect(headers).toContain('Strict-Transport-Security: max-age=31536000; includeSubDomains');

    const cspMatch = headers.match(/Content-Security-Policy:\s*(.+)/);
    expect(cspMatch).not.toBeNull();
    const csp = cspMatch![1]!;
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("connect-src 'self'");
    expect(csp).toContain("img-src 'self' data: blob:");
    expect(csp).toContain("media-src 'self' data: blob:");

    const scriptSrcMatch = csp.match(/script-src\s+([^;]+)/);
    expect(scriptSrcMatch).not.toBeNull();
    const scriptSrc = scriptSrcMatch![1]!;
    expect(scriptSrc).not.toContain("'unsafe-inline'");
    expect(scriptSrc).not.toContain("'unsafe-eval'");

    const indexHtml = readFileSync(resolve(REPO_ROOT, 'index.html'), 'utf8');
    const inlineScriptMatch = indexHtml.match(/<script>([\s\S]*?)<\/script>/);
    if (inlineScriptMatch) {
      const normalized = inlineScriptMatch[1]!.replace(/\r\n/g, '\n');
      const expectedHash = `sha256-${createHash('sha256').update(normalized, 'utf8').digest('base64')}`;
      expect(scriptSrc).toContain(`'${expectedHash}'`);
    }
  });
});
