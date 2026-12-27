/**
 * Stage 1 Live Browser All-Games Playtest & A11y Probe for MathKSSR
 * Runs 1 sequential Playwright context at a time against vite preview on port 4181.
 * Outputs report.json + contact sheets into D:\AntigravityStorage\scratch\all-games-audit\
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import AxeBuilder from '@axe-core/playwright';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4181;
const BASE_URL = `http://127.0.0.1:${PORT}/`;
const OUT_DIR = 'D:\\AntigravityStorage\\scratch\\all-games-audit';
const SHOTS_DIR = path.join(OUT_DIR, 'shots');
const ROOT_DIR = path.resolve(
  path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
  '..'
);

fs.mkdirSync(SHOTS_DIR, { recursive: true });

const ARCADE_GAMES = [
  'kira-epal',
  'bayangan-corak',
  'memori-math',
  'labirin-nombor',
  'congkak',
  'batu-seremban',
  'sudoku-mini',
  'kilat-sifir',
  'arena-ox',
  'kira-cerdas-phaser',
  'super-kira-bros',
  'initial-k-genting',
  'kafe-kucing-kira',
];

const CANVAS_GAMES = new Set([
  'initial-k-genting',
  'kafe-kucing-kira',
  'kira-cerdas-phaser',
  'super-kira-bros',
]);

// Covers ALL 10 Blueprint Engines (E1-E10) on Desktop
const DESKTOP_MASTERY_GAMES = [
  { slug: 'kira-bintang', engine: 'E1' },
  { slug: 'lompat-katak-tambah', engine: 'E2' },
  { slug: 'rumah-nombor', engine: 'E3' },
  { slug: 'sifir-ladang', engine: 'E4' },
  { slug: 'bentuk-di-taman', engine: 'E5' },
  { slug: 'harta-karun-koordinat', engine: 'E6' },
  { slug: 'kedai-sen-kecil', engine: 'E7' },
  { slug: 'jam-sarapan', engine: 'E8' },
  { slug: 'pizza-pecahan', engine: 'E9' },
  { slug: 'tangga-bahagi-panjang', engine: 'E10' },
];

const MOBILE_MASTERY_GAMES = [
  { slug: 'lompat-katak-tambah', engine: 'E2' },
  { slug: 'jam-sarapan', engine: 'E8' },
  { slug: 'pizza-pecahan', engine: 'E9' },
];

const DARK_MODE_TARGETS = [
  { kind: 'arcade', id: 'initial-k-genting', route: '#/quest/arcade/initial-k-genting' },
  { kind: 'arcade', id: 'kafe-kucing-kira', route: '#/quest/arcade/kafe-kucing-kira' },
  { kind: 'arcade', id: 'kira-cerdas-phaser', route: '#/quest/arcade/kira-cerdas-phaser' },
  { kind: 'arcade', id: 'super-kira-bros', route: '#/quest/arcade/super-kira-bros' },
  { kind: 'arcade', id: 'congkak', route: '#/quest/arcade/congkak' },
  { kind: 'arcade', id: 'sudoku-mini', route: '#/quest/arcade/sudoku-mini' },
  { kind: 'mastery', id: 'lompat-katak-tambah', route: '#/quest/play/lompat-katak-tambah' },
  { kind: 'mastery', id: 'pizza-pecahan', route: '#/quest/play/pizza-pecahan' },
];

const STRESS_SEQUENCE = [
  'initial-k-genting',
  'kafe-kucing-kira',
  'super-kira-bros',
  'kira-cerdas-phaser',
  'congkak',
  'initial-k-genting',
];

function findBrowserExecutable() {
  const localAppData = process.env.LOCALAPPDATA || '';
  const candidates = [
    path.join(localAppData, 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe'),
    path.join(localAppData, 'ms-playwright', 'chromium-1255', 'chrome-win', 'chrome.exe'),
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];

  const msPlaywrightDir = path.join(localAppData, 'ms-playwright');
  if (fs.existsSync(msPlaywrightDir)) {
    for (const entry of fs.readdirSync(msPlaywrightDir)) {
      if (entry.startsWith('chromium-')) {
        candidates.unshift(
          path.join(msPlaywrightDir, entry, 'chrome-win64', 'chrome.exe'),
          path.join(msPlaywrightDir, entry, 'chrome-win', 'chrome.exe')
        );
      }
    }
  }

  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  return undefined;
}

function killProcessTree(proc) {
  if (!proc || !proc.pid) return;
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], {
        stdio: 'ignore',
      });
    } else {
      proc.kill('SIGKILL');
    }
  } catch {
    // ignore already exited
  }
}

async function waitForServer(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview server did not start at ${url} in ${timeoutMs}ms`);
}

async function waitFrames(page, count = 5) {
  await page.evaluate(
    (n) =>
      new Promise((resolve) => {
        let last = performance.now();
        let i = 0;
        const step = (now) => {
          const rawDt = (now - last) / 1000;
          const dt = Math.min(rawDt, 0.05);
          last = now;
          void dt;
          i += 1;
          if (i >= n) resolve();
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
    count
  );
}

function isWebglWarning(text) {
  return /webgl|context\s*lost|too many active|gpu stall|three\.webgl|phaser.*context/i.test(text);
}

async function unlockViaPin(page) {
  await page.goto(`${BASE_URL}#/hadiah`, { waitUntil: 'domcontentloaded' });
  const lockedGate = page.getByTestId('initial-k-locked-gate');
  await lockedGate.waitFor({ state: 'visible', timeout: 20000 });
  await page.getByTestId('initial-k-pin-unlock-trigger').click();
  await page.getByTestId('initial-k-parent-check').fill('84');
  await page.getByTestId('initial-k-pin-input').fill('2468');
  await page.getByTestId('initial-k-pin-confirm').fill('2468');
  await page.getByTestId('initial-k-pin-submit').click();
  await lockedGate.waitFor({ state: 'detached', timeout: 12000 });
  // Ensure unlockAllMode is persisted
  await page.waitForTimeout(400);
}

async function waitForGameSettled(page, id, isCanvasGame) {
  await page.waitForSelector('main#main-content', { timeout: 12000 });
  // Wait for any suspense / loading indicator to clear
  await page.waitForTimeout(600);
  if (isCanvasGame) {
    const start = Date.now();
    const maxWait = 20000;
    while (Date.now() - start < maxWait) {
      const hasBigCanvas = await page
        .evaluate(() => {
          const canvases = Array.from(document.querySelectorAll('main canvas'));
          return canvases.some((c) => {
            const r = c.getBoundingClientRect();
            return r.width >= 200 && r.height >= 140;
          });
        })
        .catch(() => false);
      if (hasBigCanvas) break;
      await page.waitForTimeout(250);
    }
    if (id === 'initial-k-genting') {
      await page
        .waitForFunction(() => Boolean(window.__INITIAL_K__), { timeout: 10000 })
        .catch(() => {});
    }
    await page.waitForTimeout(1200);
    await waitFrames(page, 6);
  } else {
    // Wait for non-empty content inside main
    await page
      .waitForFunction(() => {
        const main = document.querySelector('main#main-content');
        return main && main.innerText.trim().length > 20;
      }, { timeout: 10000 })
      .catch(() => {});
    await page.waitForTimeout(500);
    await waitFrames(page, 3);
  }
}

async function checkCanvasNonBlack(page, minWidth = 200, minHeight = 140, minRatio = 0.15) {
  const info = await page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('main canvas'));
    const ranked = canvases
      .map((c, idx) => {
        const r = c.getBoundingClientRect();
        return { idx, w: Math.round(r.width), h: Math.round(r.height), area: r.width * r.height };
      })
      .sort((a, b) => b.area - a.area);
    return { count: canvases.length, top: ranked[0] || null };
  });
  if (!info.top || info.top.w < minWidth || info.top.h < minHeight) {
    return {
      ok: false,
      reason: `Canvas missing/small: ${JSON.stringify(info)}`,
      width: info.top?.w || 0,
      height: info.top?.h || 0,
      ratio: 0,
    };
  }
  const loc = page.locator('main canvas').nth(info.top.idx);
  const pngBuf = await loc.screenshot({ timeout: 15000 }).catch((e) => {
    return { __err: String(e) };
  });
  if (pngBuf && pngBuf.__err) {
    return {
      ok: false,
      reason: `Canvas screenshot failed: ${pngBuf.__err}`,
      width: info.top.w,
      height: info.top.h,
      ratio: 0,
    };
  }
  const dataUrl = `data:image/png;base64,${pngBuf.toString('base64')}`;
  const stats = await page.evaluate(
    (src) =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = img.width;
          c.height = img.height;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const data = ctx.getImageData(0, 0, c.width, c.height).data;
          let nonBlack = 0;
          let sampled = 0;
          let minSum = 999;
          let maxSum = 0;
          for (let i = 0; i < data.length; i += 64) {
            sampled += 1;
            const s = data[i] + data[i + 1] + data[i + 2];
            if (s > 24) nonBlack += 1;
            if (s < minSum) minSum = s;
            if (s > maxSum) maxSum = s;
          }
          resolve({
            sampled,
            nonBlack,
            ratio: sampled > 0 ? Number((nonBlack / sampled).toFixed(3)) : 0,
            variance: maxSum - minSum,
          });
        };
        img.onerror = () => resolve({ sampled: 0, nonBlack: 0, ratio: 0, variance: 0 });
        img.src = src;
      }),
    dataUrl
  );
  const ok = stats.ratio > minRatio && stats.variance > 10;
  return {
    ok,
    width: info.top.w,
    height: info.top.h,
    ratio: stats.ratio,
    variance: stats.variance,
    reason: ok ? null : `ratio=${stats.ratio} variance=${stats.variance}`,
  };
}

async function runAxeCriticalSerious(page) {
  const results = await new AxeBuilder({ page }).analyze();
  const cs = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  const mm = results.violations.filter((v) => v.impact !== 'critical' && v.impact !== 'serious');
  return {
    criticalSeriousCount: cs.length,
    criticalSerious: cs.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      count: v.nodes.length,
      sample: v.nodes.slice(0, 2).map((n) => n.target.join(' ')),
    })),
    moderateMinorCount: mm.length,
  };
}

async function checkOverflow(page) {
  return page.evaluate(() => ({
    scrollWidth: Math.round(document.documentElement.scrollWidth),
    innerWidth: Math.round(window.innerWidth),
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    bodyScrollWidth: Math.round(document.body.scrollWidth),
  }));
}

async function performSmokeClick(page, isCanvasGame) {
  const hashBefore = await page.evaluate(() => window.location.hash);
  try {
    if (isCanvasGame) {
      const box = await page
        .evaluate(() => {
          const canvases = Array.from(document.querySelectorAll('main canvas'));
          const top = canvases
            .map((c) => c.getBoundingClientRect())
            .sort((a, b) => b.width * b.height - a.width * a.height)[0];
          return top ? { x: top.x, y: top.y, w: top.width, h: top.height } : null;
        })
        .catch(() => null);
      if (!box || box.w < 100 || box.h < 100) {
        return { ok: false, action: 'canvas-click', reason: 'no canvas box' };
      }
      await page.mouse.click(box.x + box.w * 0.5, box.y + box.h * 0.5);
      await page.waitForTimeout(250);
      return { ok: true, action: 'canvas-center-click' };
    }
    const target = await page.evaluate(() => {
      const main = document.querySelector('main#main-content');
      if (!main) return null;
      const unsafe = /kembali|back|exit|keluar|reset|tetap semula|mula semula|batal|cancel|utama|home|tutup|close|arkib|semua permainan|all games|arkad|masteri|peta|diagnostik|misi/i;
      const btns = Array.from(main.querySelectorAll('button:not([disabled])'));
      for (const b of btns) {
        const r = b.getBoundingClientRect();
        if (r.width < 20 || r.height < 20) continue;
        if (r.bottom < 0 || r.top > window.innerHeight) continue;
        const style = window.getComputedStyle(b);
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
        if (b.getAttribute('role') === 'tab') continue;
        const text = (b.innerText || b.getAttribute('aria-label') || '').trim();
        if (!text || unsafe.test(text)) continue;
        // Skip header-like QuestPage tab buttons
        if (b.closest('[role="tablist"]')) continue;
        b.setAttribute('data-audit-smoke', '1');
        return { text: text.slice(0, 40), x: r.x + r.width / 2, y: r.y + r.height / 2 };
      }
      return null;
    });
    if (!target) {
      return { ok: true, action: 'none-found', note: 'no safe visible button found' };
    }
    await page.locator('button[data-audit-smoke="1"]').first().click({ timeout: 4000 });
    await page.waitForTimeout(250);
    await page.evaluate(() => {
      document.querySelectorAll('[data-audit-smoke]').forEach((el) => el.removeAttribute('data-audit-smoke'));
    });
    const hashAfter = await page.evaluate(() => window.location.hash);
    if (hashAfter !== hashBefore) {
      await page.evaluate((h) => {
        window.location.hash = h;
      }, hashBefore);
      await page.waitForTimeout(300);
      return { ok: true, action: `clicked:${target.text}`, navigated: `${hashBefore} -> ${hashAfter}` };
    }
    return { ok: true, action: `clicked:${target.text}` };
  } catch (err) {
    return { ok: false, action: 'smoke-error', reason: String(err.message || err).slice(0, 140) };
  }
}

async function auditMobileTouchAndClip(page) {
  return page.evaluate(() => {
    const main = document.querySelector('main#main-content');
    if (!main) return { smallButtons: [], clippedElements: [], totalButtonsChecked: 0 };

    function isInsideHorizScroller(el) {
      let cur = el.parentElement;
      while (cur && cur !== document.body) {
        const s = window.getComputedStyle(cur);
        if (
          (s.overflowX === 'auto' || s.overflowX === 'scroll') &&
          cur.scrollWidth > cur.clientWidth + 1
        ) {
          return true;
        }
        cur = cur.parentElement;
      }
      return false;
    }

    const smallButtons = [];
    const clippedElements = [];
    let totalButtonsChecked = 0;

    const btns = Array.from(main.querySelectorAll('button, [role="button"]'));
    for (const b of btns) {
      const r = b.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const s = window.getComputedStyle(b);
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) continue;
      // Ignore off-screen sr-only elements
      if (r.width <= 2 && r.height <= 2) continue;
      totalButtonsChecked += 1;
      const label = (
        b.innerText ||
        b.getAttribute('aria-label') ||
        b.getAttribute('title') ||
        b.getAttribute('data-testid') ||
        b.tagName
      )
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 36);
      const isHiddenScroller = isInsideHorizScroller(b);
      if (r.width < 43.5 || r.height < 43.5) {
        const inTablist = Boolean(b.closest('[role="tablist"]'));
        const isTiny = r.height < 36 || r.width < 36;
        smallButtons.push({
          label,
          w: Math.round(r.width),
          h: Math.round(r.height),
          isTiny,
          inTablist,
          disabled: b.hasAttribute('disabled'),
        });
      }
      if (r.right > 390.5 && !isHiddenScroller) {
        clippedElements.push({
          tag: b.tagName.toLowerCase(),
          label,
          left: Math.round(r.left),
          right: Math.round(r.right),
          w: Math.round(r.width),
        });
      }
    }

    // Also check wide non-button visible elements clipping past 390.5
    const blocks = Array.from(main.querySelectorAll('section, div, canvas, svg, table, input, select'));
    for (const el of blocks) {
      if (clippedElements.length >= 12) break;
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 16) continue;
      const s = window.getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) continue;
      if (r.right > 391 && !isInsideHorizScroller(el)) {
        // Avoid duplicating parent + child for exact same width
        const already = clippedElements.some((c) => Math.abs(c.right - Math.round(r.right)) <= 2 && c.tag === el.tagName.toLowerCase());
        if (!already) {
          clippedElements.push({
            tag: el.tagName.toLowerCase(),
            label: (el.getAttribute('data-testid') || el.getAttribute('aria-label') || el.className?.toString().slice(0, 32) || '').trim(),
            left: Math.round(r.left),
            right: Math.round(r.right),
            w: Math.round(r.width),
          });
        }
      }
    }

    return {
      totalButtonsChecked,
      smallButtonCount: smallButtons.length,
      tinyButtonCount: smallButtons.filter((b) => b.isTiny && !b.disabled).length,
      smallButtons: smallButtons.slice(0, 12),
      clippedCount: clippedElements.length,
      clippedElements: clippedElements.slice(0, 8),
    };
  });
}

async function stitchContactSheet(browser, shots, outPath, cols = 3, cellW = 460, cellH = 300) {
  if (shots.length === 0) return;
  const rows = Math.ceil(shots.length / cols);
  const ctx = await browser.newContext({ viewport: { width: Math.min(1600, cols * cellW), height: 900 } });
  const page = await ctx.newPage();
  const entries = shots.map((s) => ({
    label: s.label,
    ok: s.ok,
    dataUrl: `data:image/png;base64,${fs.readFileSync(s.path).toString('base64')}`,
  }));

  const dataUrl = await page.evaluate(
    async ({ entries, cols, rows, cellW, cellH }) => {
      const canvas = document.createElement('canvas');
      canvas.width = cols * cellW;
      canvas.height = rows * cellH;
      const c = canvas.getContext('2d');
      c.fillStyle = '#0b1020';
      c.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < entries.length; i += 1) {
        const { label, ok, dataUrl } = entries[i];
        const img = await new Promise((res, rej) => {
          const im = new Image();
          im.onload = () => res(im);
          im.onerror = rej;
          im.src = dataUrl;
        });
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = col * cellW;
        const y = row * cellH;
        const pad = 6;
        const headerH = 24;
        c.fillStyle = ok === false ? '#2c1117' : '#111827';
        c.fillRect(x + pad, y + pad, cellW - pad * 2, cellH - pad * 2);
        c.fillStyle = ok === false ? '#fda4af' : '#facc15';
        c.font = 'bold 12px system-ui, -apple-system, sans-serif';
        c.fillText(label.slice(0, 56), x + pad + 8, y + pad + 16);

        const availW = cellW - pad * 2 - 4;
        const availH = cellH - pad * 2 - headerH - 4;
        const scale = Math.min(availW / img.width, availH / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const drawX = x + pad + 2 + (availW - drawW) / 2;
        const drawY = y + pad + headerH + (availH - drawH) / 2;
        c.drawImage(img, drawX, drawY, drawW, drawH);
        c.strokeStyle = ok === false ? '#f43f5e' : '#334155';
        c.lineWidth = ok === false ? 2 : 1;
        c.strokeRect(x + pad, y + pad, cellW - pad * 2, cellH - pad * 2);
      }
      return canvas.toDataURL('image/png');
    },
    { entries, cols, rows, cellW, cellH }
  );

  fs.writeFileSync(outPath, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
  await ctx.close();
}

async function attachErrorListeners(page, bucket) {
  page.on('console', (msg) => {
    const type = msg.type();
    const text = msg.text();
    if (type === 'error') {
      bucket.consoleErrors.push(text.slice(0, 220));
    } else if (type === 'warning' && isWebglWarning(text)) {
      bucket.webglWarnings.push(text.slice(0, 220));
    }
  });
  page.on('pageerror', (err) => bucket.pageErrors.push(String(err).slice(0, 220)));
  await page.addInitScript(() => {
    window.__WEBGL_LOST__ = 0;
    document.addEventListener(
      'webglcontextlost',
      () => {
        window.__WEBGL_LOST__ += 1;
      },
      true
    );
  });
}

async function readWebglLostCount(page) {
  return page.evaluate(() => Number(window.__WEBGL_LOST__ || 0)).catch(() => 0);
}

async function main() {
  const executablePath = findBrowserExecutable();
  const viteBin = path.join(ROOT_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!fs.existsSync(viteBin)) throw new Error(`vite bin not found at ${viteBin}`);

  const previewProc = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    { cwd: ROOT_DIR, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }
  );

  let browser = null;
  const report = {
    timestamp: new Date().toISOString(),
    port: PORT,
    desktopLight: { arcade: [], mastery: [] },
    desktopDark: [],
    rapidSwitch: null,
    mobile: { arcade: [], mastery: [] },
    sheets: {},
  };

  const desktopSheetShots = [];
  const darkSheetShots = [];
  const mobileSheetShots = [];

  try {
    await waitForServer(BASE_URL, 25000);
    console.log(`[audit] Preview server ready on ${BASE_URL}`);

    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
      ],
    });

    // =========================================================================
    // PHASE 1: DESKTOP 1280x720 (Light + Dark + Rapid Switch Stress Test)
    // =========================================================================
    const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await desktopCtx.newPage();
    const bucket = { consoleErrors: [], pageErrors: [], webglWarnings: [] };
    await attachErrorListeners(page, bucket);

    await unlockViaPin(page);
    console.log('[audit] Desktop PIN unlocked');

    const runDesktopGame = async (kind, id, route, extra = {}) => {
      const errStart = bucket.consoleErrors.length;
      const pageErrStart = bucket.pageErrors.length;
      const warnStart = bucket.webglWarnings.length;
      const lostBefore = await readWebglLostCount(page);

      await page.evaluate((h) => {
        window.location.hash = h;
      }, route);
      await waitForGameSettled(page, id, CANVAS_GAMES.has(id));

      const overflow = await checkOverflow(page);
      const canvas = CANVAS_GAMES.has(id) ? await checkCanvasNonBlack(page) : null;
      const axe = await runAxeCriticalSerious(page);
      const smoke = await performSmokeClick(page, CANVAS_GAMES.has(id));
      const lostAfter = await readWebglLostCount(page);

      const errs = bucket.consoleErrors.slice(errStart);
      const pErrs = bucket.pageErrors.slice(pageErrStart);
      const warns = bucket.webglWarnings.slice(warnStart);
      const webglLost = lostAfter - lostBefore;

      const ok =
        errs.length === 0 &&
        pErrs.length === 0 &&
        webglLost === 0 &&
        !overflow.overflow &&
        axe.criticalSeriousCount === 0 &&
        (!canvas || canvas.ok);

      const shotPath = path.join(SHOTS_DIR, `desk-light-${kind}-${id}.png`);
      await page.screenshot({ path: shotPath });

      const entry = {
        kind,
        id,
        ...extra,
        route,
        ok,
        consoleErrors: errs,
        pageErrors: pErrs,
        webglWarnings: warns,
        webglLost,
        overflow,
        canvas,
        axe,
        smoke,
        shotPath,
      };

      const flag = ok ? 'PASS' : 'FAIL';
      console.log(
        `[desk-light] ${flag} ${kind}/${id} err=${errs.length}/${pErrs.length} lost=${webglLost} ovf=${overflow.overflow} axeCS=${axe.criticalSeriousCount} canvas=${canvas ? `${canvas.ok ? 'OK' : 'BAD'}(${canvas.ratio})` : '-'} smoke=${smoke.action}`
      );
      return entry;
    };

    for (const id of ARCADE_GAMES) {
      const entry = await runDesktopGame('arcade', id, `#/quest/arcade/${id}`);
      report.desktopLight.arcade.push(entry);
      desktopSheetShots.push({
        label: `${entry.ok ? 'OK' : 'FAIL'} ${id}${entry.axe.criticalSeriousCount ? ` axe:${entry.axe.criticalSeriousCount}` : ''}${entry.canvas && !entry.canvas.ok ? ' CANVAS!' : ''}`,
        ok: entry.ok,
        path: entry.shotPath,
      });
    }

    for (const m of DESKTOP_MASTERY_GAMES) {
      const entry = await runDesktopGame('mastery', m.slug, `#/quest/play/${m.slug}`, { engine: m.engine });
      report.desktopLight.mastery.push(entry);
      // Include key mastery games + any defect in desktop contact sheet
      if (!entry.ok || ['E1', 'E2', 'E6', 'E8', 'E9', 'E10'].includes(m.engine)) {
        desktopSheetShots.push({
          label: `${entry.ok ? 'OK' : 'FAIL'} [${m.engine}] ${m.slug}${entry.axe.criticalSeriousCount ? ` axe:${entry.axe.criticalSeriousCount}` : ''}`,
          ok: entry.ok,
          path: entry.shotPath,
        });
      }
    }

    // Dark Mode Sweep
    const toggleBtn = page
      .locator('button[aria-label="Tukar tema paparan"], button[aria-label="Toggle color theme"]')
      .first();
    await toggleBtn.click();
    await page.waitForTimeout(300);
    const activeTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    if (activeTheme !== 'dark') {
      console.log(`[warn] Expected data-theme="dark", got "${activeTheme}" — forcing attribute`);
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
      await page.waitForTimeout(200);
    }
    console.log(`[audit] Dark mode enabled (data-theme=${await page.evaluate(() => document.documentElement.getAttribute('data-theme'))})`);

    for (const target of DARK_MODE_TARGETS) {
      const errStart = bucket.consoleErrors.length;
      const pageErrStart = bucket.pageErrors.length;
      const lostBefore = await readWebglLostCount(page);

      await page.evaluate((h) => {
        window.location.hash = h;
      }, target.route);
      await waitForGameSettled(page, target.id, CANVAS_GAMES.has(target.id));

      const overflow = await checkOverflow(page);
      const canvas = CANVAS_GAMES.has(target.id) ? await checkCanvasNonBlack(page) : null;
      const axe = await runAxeCriticalSerious(page);
      const lostAfter = await readWebglLostCount(page);
      const errs = bucket.consoleErrors.slice(errStart);
      const pErrs = bucket.pageErrors.slice(pageErrStart);
      const webglLost = lostAfter - lostBefore;
      const ok =
        errs.length === 0 &&
        pErrs.length === 0 &&
        webglLost === 0 &&
        !overflow.overflow &&
        axe.criticalSeriousCount === 0 &&
        (!canvas || canvas.ok);

      const shotPath = path.join(SHOTS_DIR, `desk-dark-${target.kind}-${target.id}.png`);
      await page.screenshot({ path: shotPath });

      const entry = {
        ...target,
        ok,
        consoleErrors: errs,
        pageErrors: pErrs,
        webglLost,
        overflow,
        canvas,
        axe,
        shotPath,
      };
      report.desktopDark.push(entry);
      darkSheetShots.push({
        label: `DARK ${entry.ok ? 'OK' : 'FAIL'} ${target.id}${entry.axe.criticalSeriousCount ? ` axe:${entry.axe.criticalSeriousCount}` : ''}`,
        ok: entry.ok,
        path: shotPath,
      });
      console.log(
        `[desk-dark] ${ok ? 'PASS' : 'FAIL'} ${target.kind}/${target.id} err=${errs.length}/${pErrs.length} lost=${webglLost} ovf=${overflow.overflow} axeCS=${axe.criticalSeriousCount} canvas=${canvas ? `${canvas.ok ? 'OK' : 'BAD'}(${canvas.ratio})` : '-'}`
      );
    }

    // Restore light mode before rapid switch test
    await toggleBtn.click().catch(() => {});
    await page.waitForTimeout(200);

    // Rapid Game-Switch Stress Test (~800ms waits)
    console.log('[audit] Starting rapid game-switch stress test');
    const rsErrStart = bucket.consoleErrors.length;
    const rsPageErrStart = bucket.pageErrors.length;
    const rsWarnStart = bucket.webglWarnings.length;
    const rsLostBefore = await readWebglLostCount(page);

    const switchSteps = [];
    for (const id of STRESS_SEQUENCE) {
      const t0 = Date.now();
      await page.evaluate((h) => {
        window.location.hash = h;
      }, `#/quest/arcade/${id}`);
      await page.waitForTimeout(800);
      await waitFrames(page, 2);
      const alive = await page.evaluate(() => {
        const canvases = Array.from(document.querySelectorAll('main canvas'));
        const mainText = (document.querySelector('main#main-content')?.innerText || '').trim().length;
        return { canvasCount: canvases.length, mainText };
      });
      switchSteps.push({ id, elapsedMs: Date.now() - t0, ...alive });
    }
    // Wait briefly for final initial-k-genting canvas to render and check non-black
    await waitForGameSettled(page, 'initial-k-genting', true);
    const finalCanvas = await checkCanvasNonBlack(page);
    const rsLostAfter = await readWebglLostCount(page);
    const rsErrs = bucket.consoleErrors.slice(rsErrStart);
    const rsPageErrs = bucket.pageErrors.slice(rsPageErrStart);
    const rsWarns = bucket.webglWarnings.slice(rsWarnStart);

    report.rapidSwitch = {
      sequence: STRESS_SEQUENCE,
      steps: switchSteps,
      consoleErrors: rsErrs,
      pageErrors: rsPageErrs,
      webglWarnings: rsWarns,
      webglLost: rsLostAfter - rsLostBefore,
      finalCanvas,
      ok:
        rsErrs.length === 0 &&
        rsPageErrs.length === 0 &&
        rsWarns.length === 0 &&
        rsLostAfter - rsLostBefore === 0 &&
        finalCanvas.ok,
    };
    console.log(
      `[rapid-switch] ${report.rapidSwitch.ok ? 'PASS' : 'FAIL'} err=${rsErrs.length}/${rsPageErrs.length} warn=${rsWarns.length} lost=${rsLostAfter - rsLostBefore} finalCanvas=${finalCanvas.ok ? 'OK' : 'BAD'}(${finalCanvas.ratio})`
    );

    await desktopCtx.close();

    // =========================================================================
    // PHASE 2: MOBILE 390x844 (hasTouch: true, isMobile: true)
    // =========================================================================
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const mPage = await mobileCtx.newPage();
    const mBucket = { consoleErrors: [], pageErrors: [], webglWarnings: [] };
    await attachErrorListeners(mPage, mBucket);

    await unlockViaPin(mPage);
    console.log('[audit] Mobile PIN unlocked');

    const MOBILE_KEY_SHOTS = new Set([
      'initial-k-genting',
      'kafe-kucing-kira',
      'kira-cerdas-phaser',
      'super-kira-bros',
      'congkak',
      'sudoku-mini',
    ]);

    const runMobileGame = async (kind, id, route, extra = {}) => {
      const errStart = mBucket.consoleErrors.length;
      const pageErrStart = mBucket.pageErrors.length;
      const lostBefore = await readWebglLostCount(mPage);

      await mPage.evaluate((h) => {
        window.location.hash = h;
      }, route);
      await waitForGameSettled(mPage, id, CANVAS_GAMES.has(id));

      const overflow = await checkOverflow(mPage);
      const mobileChecks = await auditMobileTouchAndClip(mPage);
      const canvas = CANVAS_GAMES.has(id) ? await checkCanvasNonBlack(mPage, 160, 120, 0.15) : null;
      const lostAfter = await readWebglLostCount(mPage);

      const errs = mBucket.consoleErrors.slice(errStart);
      const pErrs = mBucket.pageErrors.slice(pageErrStart);
      const webglLost = lostAfter - lostBefore;

      const ok =
        errs.length === 0 &&
        pErrs.length === 0 &&
        webglLost === 0 &&
        overflow.scrollWidth <= 391 &&
        mobileChecks.clippedCount === 0 &&
        (!canvas || canvas.ok);

      let shotPath = null;
      if (MOBILE_KEY_SHOTS.has(id) || !ok || mobileChecks.tinyButtonCount > 0) {
        shotPath = path.join(SHOTS_DIR, `mob-${kind}-${id}.png`);
        await mPage.screenshot({ path: shotPath });
        mobileSheetShots.push({
          label: `M ${ok ? 'OK' : 'FAIL'} ${id}${overflow.scrollWidth > 391 ? ` ovf:${overflow.scrollWidth}` : ''}${mobileChecks.tinyButtonCount ? ` tiny:${mobileChecks.tinyButtonCount}` : ''}${mobileChecks.clippedCount ? ` clip:${mobileChecks.clippedCount}` : ''}`,
          ok: ok && mobileChecks.tinyButtonCount === 0,
          path: shotPath,
        });
      }

      const entry = {
        kind,
        id,
        ...extra,
        route,
        ok,
        consoleErrors: errs,
        pageErrors: pErrs,
        webglLost,
        overflow,
        mobileChecks,
        canvas,
        shotPath,
      };
      console.log(
        `[mobile] ${ok ? 'PASS' : 'FAIL'} ${kind}/${id} err=${errs.length}/${pErrs.length} lost=${webglLost} sw=${overflow.scrollWidth} small=${mobileChecks.smallButtonCount}(tiny=${mobileChecks.tinyButtonCount}) clip=${mobileChecks.clippedCount} canvas=${canvas ? `${canvas.ok ? 'OK' : 'BAD'}(${canvas.ratio})` : '-'}`
      );
      return entry;
    };

    for (const id of ARCADE_GAMES) {
      const entry = await runMobileGame('arcade', id, `#/quest/arcade/${id}`);
      report.mobile.arcade.push(entry);
    }

    for (const m of MOBILE_MASTERY_GAMES) {
      const entry = await runMobileGame('mastery', m.slug, `#/quest/play/${m.slug}`, { engine: m.engine });
      report.mobile.mastery.push(entry);
    }

    await mobileCtx.close();

    // =========================================================================
    // PHASE 3: STITCH CONTACT SHEETS
    // =========================================================================
    const deskSheetPath = path.join(OUT_DIR, 'desktop-contact-sheet.png');
    await stitchContactSheet(browser, desktopSheetShots, deskSheetPath, 4, 380, 245);
    report.sheets.desktop = deskSheetPath;

    const darkSheetPath = path.join(OUT_DIR, 'desktop-dark-contact-sheet.png');
    await stitchContactSheet(browser, darkSheetShots, darkSheetPath, 4, 380, 245);
    report.sheets.desktopDark = darkSheetPath;

    const mobSheetPath = path.join(OUT_DIR, 'mobile-contact-sheet.png');
    await stitchContactSheet(browser, mobileSheetShots, mobSheetPath, 4, 240, 480);
    report.sheets.mobile = mobSheetPath;

    const reportPath = path.join(OUT_DIR, 'report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`[audit] Wrote report -> ${reportPath}`);
    console.log(`[audit] Sheets: ${deskSheetPath} | ${darkSheetPath} | ${mobSheetPath}`);
  } finally {
    if (browser) await browser.close().catch(() => {});
    killProcessTree(previewProc);
  }
}

main().catch((err) => {
  console.error('[audit] FATAL:', err);
  process.exit(1);
});
