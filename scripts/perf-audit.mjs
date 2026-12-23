/**
 * Automated Bundle, Cold-Load CWV, Route Transition & Game Smoothness Audit for MathKSSR.
 *
 * Usage: node scripts/perf-audit.mjs
 * Requires: dist/ already built (`npm run build`).
 * Runs 1 sequential Playwright context at a time against `vite preview --port 4185`.
 * Outputs JSON report to D:\AntigravityStorage\scratch\mathkssr-perf\report.json
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_ASSETS_DIR = path.join(ROOT_DIR, 'dist', 'assets');

const ARTIFACT_DIR =
  process.env.PERF_ARTIFACT_DIR || 'D:\\AntigravityStorage\\scratch\\mathkssr-perf';
const REPORT_PATH = path.join(ARTIFACT_DIR, 'report.json');

const PREVIEW_PORT = 4185;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}/`;

const MAX_ENTRY_RAW_BYTES = 450_000; // 450 kB raw (matches Vite decimal kB reporting)
const MAX_ENTRY_GZIP_BYTES = 140_000; // 140 kB gzip

const FORBIDDEN_INITIAL_CHUNK_PATTERNS = [
  { name: 'phaser-vendor', re: /phaser-vendor/i },
  { name: 'three-vendor', re: /three-vendor/i },
  { name: 'year-data', re: /(?:^|[\\/_-])year[1-6](?:[-._]|$)/i },
];

const ROUTE_SEQUENCE = [
  '#/',
  '#/curriculum',
  '#/chapter/y5-c1',
  '#/labs/fractions',
  '#/quest',
  '#/uasa',
  '#/vault',
  '#/mastery',
];

const GAMES_TO_BENCH = [
  { id: 'kira-epal', kind: 'arcade', route: '#/quest/arcade/kira-epal', isCanvas: false },
  { id: 'congkak', kind: 'arcade', route: '#/quest/arcade/congkak', isCanvas: false },
  {
    id: 'kira-cerdas-phaser',
    kind: 'arcade',
    route: '#/quest/arcade/kira-cerdas-phaser',
    isCanvas: true,
  },
  {
    id: 'super-kira-bros',
    kind: 'arcade',
    route: '#/quest/arcade/super-kira-bros',
    isCanvas: true,
  },
  {
    id: 'initial-k-genting',
    kind: 'arcade',
    route: '#/quest/arcade/initial-k-genting',
    isCanvas: true,
  },
  {
    id: 'kafe-kucing-kira',
    kind: 'arcade',
    route: '#/quest/arcade/kafe-kucing-kira',
    isCanvas: true,
  },
  {
    id: 'lompat-katak-tambah',
    kind: 'mastery',
    route: '#/quest/play/lompat-katak-tambah',
    isCanvas: false,
  },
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
    if (p && fs.existsSync(p)) {
      return p;
    }
  }
  throw new Error('Could not find Chromium, Edge, or Chrome executable on host.');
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
  throw new Error(`Preview server did not respond at ${url} within ${timeoutMs}ms`);
}

function isWebglWarning(text) {
  return /webgl|context\s*lost|too many active|gpu stall|three\.webgl|phaser.*context/i.test(text);
}

function formatKb(bytes) {
  return `${(bytes / 1000).toFixed(2)} kB`;
}

function percentile(sorted, p) {
  if (sorted.length === 0) return null;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return Number(sorted[idx].toFixed(2));
}

function runBundleAudit() {
  if (!fs.existsSync(DIST_ASSETS_DIR)) {
    throw new Error(`dist/assets directory not found at ${DIST_ASSETS_DIR}. Run npm run build first.`);
  }

  const files = fs
    .readdirSync(DIST_ASSETS_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.css'));

  const chunks = files.map((file) => {
    const fullPath = path.join(DIST_ASSETS_DIR, file);
    const buf = fs.readFileSync(fullPath);
    const gzipBytes = zlib.gzipSync(buf, { level: 9 }).length;
    return {
      file,
      type: file.endsWith('.css') ? 'css' : 'js',
      rawBytes: buf.length,
      gzipBytes,
      rawKb: Number((buf.length / 1000).toFixed(2)),
      gzipKb: Number((gzipBytes / 1000).toFixed(2)),
    };
  });

  chunks.sort((a, b) => b.rawBytes - a.rawBytes);

  const entryChunk = chunks.find((c) => c.type === 'js' && /^index-.*\.js$/.test(c.file)) || null;
  const totalJsRaw = chunks.filter((c) => c.type === 'js').reduce((s, c) => s + c.rawBytes, 0);
  const totalJsGzip = chunks.filter((c) => c.type === 'js').reduce((s, c) => s + c.gzipBytes, 0);
  const totalCssRaw = chunks.filter((c) => c.type === 'css').reduce((s, c) => s + c.rawBytes, 0);
  const totalCssGzip = chunks.filter((c) => c.type === 'css').reduce((s, c) => s + c.gzipBytes, 0);

  const assertions = [];
  let passed = true;
  if (!entryChunk) {
    passed = false;
    assertions.push({ check: 'entry-chunk-exists', pass: false, detail: 'No index-*.js found in dist/assets/' });
  } else {
    const rawOk = entryChunk.rawBytes < MAX_ENTRY_RAW_BYTES;
    const gzipOk = entryChunk.gzipBytes < MAX_ENTRY_GZIP_BYTES;
    if (!rawOk || !gzipOk) passed = false;
    assertions.push({
      check: 'entry-raw-under-450kb',
      pass: rawOk,
      actualBytes: entryChunk.rawBytes,
      limitBytes: MAX_ENTRY_RAW_BYTES,
      detail: `${entryChunk.file}: ${formatKb(entryChunk.rawBytes)} raw (limit ${formatKb(MAX_ENTRY_RAW_BYTES)})`,
    });
    assertions.push({
      check: 'entry-gzip-under-140kb',
      pass: gzipOk,
      actualBytes: entryChunk.gzipBytes,
      limitBytes: MAX_ENTRY_GZIP_BYTES,
      detail: `${entryChunk.file}: ${formatKb(entryChunk.gzipBytes)} gzip (limit ${formatKb(MAX_ENTRY_GZIP_BYTES)})`,
    });
  }

  console.log('\n[Part A] Bundle Audit (top 15 chunks by raw size):');
  for (const c of chunks.slice(0, 15)) {
    console.log(`  ${c.file.padEnd(42)} raw=${formatKb(c.rawBytes).padStart(10)}  gzip=${formatKb(c.gzipBytes).padStart(10)}`);
  }
  console.log(`  TOTAL JS:  raw=${formatKb(totalJsRaw)}  gzip=${formatKb(totalJsGzip)}`);
  console.log(`  TOTAL CSS: raw=${formatKb(totalCssRaw)}  gzip=${formatKb(totalCssGzip)}`);
  if (entryChunk) {
    console.log(`  ENTRY:     ${entryChunk.file} raw=${formatKb(entryChunk.rawBytes)} gzip=${formatKb(entryChunk.gzipBytes)}`);
  }

  return {
    passed,
    assertions,
    entryChunk,
    totals: {
      chunkCount: chunks.length,
      jsRawBytes: totalJsRaw,
      jsGzipBytes: totalJsGzip,
      cssRawBytes: totalCssRaw,
      cssGzipBytes: totalCssGzip,
    },
    chunks,
  };
}

function attachPageListeners(page, bucket) {
  page.on('console', (msg) => {
    const text = msg.text();
    if (msg.type() === 'error') {
      bucket.consoleErrors.push(text.slice(0, 300));
    } else if (msg.type() === 'warning' && isWebglWarning(text)) {
      bucket.webglWarnings.push(text.slice(0, 260));
    }
  });
  page.on('pageerror', (err) => {
    bucket.pageErrors.push(String(err).slice(0, 300));
  });
  page.on('response', (res) => {
    const status = res.status();
    const url = res.url();
    if (status >= 400) {
      bucket.failedRequests.push({ url, status });
    }
    if (bucket.jsResponses && /\.js(?:$|\?)/i.test(url)) {
      const lenHeader = res.headers()['content-length'];
      bucket.jsResponses.push({
        url,
        status,
        contentLength: lenHeader ? Number(lenHeader) : null,
      });
    }
  });
}

async function installCwvObservers(page) {
  await page.addInitScript(() => {
    window.__WEBGL_LOST__ = 0;
    document.addEventListener(
      'webglcontextlost',
      () => {
        window.__WEBGL_LOST__ += 1;
      },
      true
    );

    const perfData = {
      fcp: null,
      lcp: null,
      cls: 0,
      lcpElement: null,
    };
    window.__PERF_CWV__ = perfData;

    if (typeof PerformanceObserver !== 'function') return;

    try {
      const paintObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === 'first-contentful-paint') {
            perfData.fcp = Number(entry.startTime.toFixed(2));
          }
        }
      });
      paintObs.observe({ type: 'paint', buffered: true });
    } catch {
      // unsupported
    }

    try {
      const lcpObs = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length > 0) {
          const last = entries[entries.length - 1];
          perfData.lcp = Number(last.startTime.toFixed(2));
          perfData.lcpElement = last.element ? last.element.tagName.toLowerCase() : null;
        }
      });
      lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {
      // unsupported
    }

    try {
      const clsObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            perfData.cls = Number((perfData.cls + entry.value).toFixed(5));
          }
        }
      });
      clsObs.observe({ type: 'layout-shift', buffered: true });
    } catch {
      // unsupported
    }
  });
}

async function waitFrames(page, count = 4) {
  await page.evaluate(
    (n) =>
      new Promise((resolve) => {
        let i = 0;
        const step = () => {
          i += 1;
          if (i >= n) resolve();
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
    count
  );
}

async function runColdLoadProfile(browser, label, viewport, isMobile = false) {
  const ctx = await browser.newContext({
    viewport,
    isMobile,
    hasTouch: isMobile,
  });
  const page = await ctx.newPage();
  const bucket = {
    consoleErrors: [],
    pageErrors: [],
    webglWarnings: [],
    failedRequests: [],
    jsResponses: [],
  };

  try {
    await installCwvObservers(page);
    attachPageListeners(page, bucket);

    await page.goto(`${BASE_URL}#/`, { waitUntil: 'load', timeout: 30000 });
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(800);
    await waitFrames(page, 4);

    const metrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const resources = performance
        .getEntriesByType('resource')
        .filter((r) => r.initiatorType === 'script' || /\.js(?:$|\?)/i.test(r.name))
        .map((r) => ({
          name: r.name,
          transferSize: r.transferSize || 0,
          encodedBodySize: r.encodedBodySize || 0,
          decodedBodySize: r.decodedBodySize || 0,
          duration: Number(r.duration.toFixed(2)),
        }));

      const cwv = window.__PERF_CWV__ || { fcp: null, lcp: null, cls: null, lcpElement: null };
      const fcpFallback = performance.getEntriesByName('first-contentful-paint')[0];

      return {
        fcp: cwv.fcp ?? (fcpFallback ? Number(fcpFallback.startTime.toFixed(2)) : null),
        lcp: cwv.lcp,
        lcpElement: cwv.lcpElement,
        cls: cwv.cls,
        domContentLoaded: nav ? Number(nav.domContentLoadedEventEnd.toFixed(2)) : null,
        loadEventEnd: nav ? Number(nav.loadEventEnd.toFixed(2)) : null,
        jsResources: resources,
      };
    });

    const jsUrlSet = new Set([
      ...metrics.jsResources.map((r) => r.name),
      ...bucket.jsResponses.map((r) => r.url),
    ]);
    const jsFiles = Array.from(jsUrlSet).map((u) => {
      try {
        return new URL(u).pathname.split('/').pop() || u;
      } catch {
        return u;
      }
    });

    const forbiddenLoaded = [];
    for (const file of jsFiles) {
      for (const pat of FORBIDDEN_INITIAL_CHUNK_PATTERNS) {
        if (pat.re.test(file)) {
          forbiddenLoaded.push({ file, rule: pat.name });
        }
      }
    }

    const totalTransferBytes = metrics.jsResources.reduce((s, r) => s + r.transferSize, 0);
    const totalDecodedBytes = metrics.jsResources.reduce((s, r) => s + r.decodedBodySize, 0);

    const passed =
      forbiddenLoaded.length === 0 &&
      bucket.consoleErrors.length === 0 &&
      bucket.pageErrors.length === 0 &&
      bucket.failedRequests.length === 0;

    console.log(
      `\n[Part B] Cold Load (${label} ${viewport.width}x${viewport.height}): ` +
        `FCP=${metrics.fcp}ms LCP=${metrics.lcp}ms CLS=${metrics.cls} ` +
        `DCL=${metrics.domContentLoaded}ms Load=${metrics.loadEventEnd}ms ` +
        `JS=${jsFiles.length} files (${formatKb(totalTransferBytes)} transfer / ${formatKb(totalDecodedBytes)} decoded)`
    );
    if (forbiddenLoaded.length > 0) {
      console.log(`  FAIL forbidden initial chunks: ${forbiddenLoaded.map((f) => f.file).join(', ')}`);
    }

    return {
      label,
      viewport,
      passed,
      cwv: {
        fcpMs: metrics.fcp,
        lcpMs: metrics.lcp,
        lcpElement: metrics.lcpElement,
        cls: metrics.cls,
        domContentLoadedMs: metrics.domContentLoaded,
        loadEventEndMs: metrics.loadEventEnd,
      },
      initialJs: {
        count: jsFiles.length,
        files: jsFiles,
        totalTransferBytes,
        totalDecodedBytes,
        resources: metrics.jsResources,
        responses: bucket.jsResponses,
      },
      forbiddenLoaded,
      consoleErrors: bucket.consoleErrors,
      pageErrors: bucket.pageErrors,
      failedRequests: bucket.failedRequests,
      webglWarnings: bucket.webglWarnings,
    };
  } finally {
    await ctx.close().catch(() => {});
  }
}

async function waitForRouteSettled(page, timeoutMs = 15000) {
  await page.waitForSelector('main#main-content', { timeout: timeoutMs });
  // Give React a frame to mount any Suspense fallback spinner
  await page.waitForTimeout(50);
  const spinner = page.locator('main [role="status"] svg.animate-spin');
  if ((await spinner.count()) > 0) {
    await spinner.first().waitFor({ state: 'detached', timeout: timeoutMs });
  }
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
  await waitFrames(page, 2);
}

async function unlockViaPin(page) {
  await page.goto(`${BASE_URL}#/hadiah`, { waitUntil: 'domcontentloaded', timeout: 25000 });
  const lockedGate = page.getByTestId('initial-k-locked-gate');
  await lockedGate.waitFor({ state: 'visible', timeout: 20000 });
  await page.getByTestId('initial-k-pin-unlock-trigger').click();
  await page.getByTestId('initial-k-parent-check').fill('84');
  await page.getByTestId('initial-k-pin-input').fill('2468');
  await page.getByTestId('initial-k-pin-confirm').fill('2468');
  await page.getByTestId('initial-k-pin-submit').click();
  await lockedGate.waitFor({ state: 'detached', timeout: 12000 });
  await page.waitForTimeout(400);
}

async function waitForGameSettled(page, id, isCanvasGame) {
  await page.waitForSelector('main#main-content', { timeout: 15000 });
  await page.waitForTimeout(100);
  const spinner = page.locator('main [role="status"] svg.animate-spin');
  if ((await spinner.count()) > 0) {
    await spinner.first().waitFor({ state: 'detached', timeout: 20000 }).catch(() => {});
  }
  if (isCanvasGame) {
    const start = Date.now();
    while (Date.now() - start < 20000) {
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
      await page.waitForTimeout(150);
    }
    if (id === 'initial-k-genting') {
      await page
        .waitForFunction(() => Boolean(window.__INITIAL_K__), { timeout: 10000 })
        .catch(() => {});
    }
    await page.waitForTimeout(400);
    await waitFrames(page, 4);
  } else {
    await page
      .waitForFunction(
        () => {
          const main = document.querySelector('main#main-content');
          return Boolean(main && main.innerText.trim().length > 20);
        },
        { timeout: 10000 }
      )
      .catch(() => {});
    await waitFrames(page, 3);
  }
}

async function sampleRafDeltas(page, sampleCount = 60) {
  const deltas = await page.evaluate(
    (count) =>
      new Promise((resolve) => {
        const samples = [];
        let last = performance.now();
        const step = (now) => {
          const dt = now - last;
          last = now;
          samples.push(Number(dt.toFixed(2)));
          if (samples.length >= count) {
            resolve(samples);
          } else {
            requestAnimationFrame(step);
          }
        };
        requestAnimationFrame((t) => {
          last = t;
          requestAnimationFrame(step);
        });
      }),
    sampleCount
  );

  const sorted = [...deltas].sort((a, b) => a - b);
  const sum = deltas.reduce((s, d) => s + d, 0);
  return {
    samples: deltas.length,
    medianMs: percentile(sorted, 50),
    p95Ms: percentile(sorted, 95),
    maxMs: sorted.length > 0 ? Number(sorted[sorted.length - 1].toFixed(2)) : null,
    meanMs: deltas.length > 0 ? Number((sum / deltas.length).toFixed(2)) : null,
    droppedOver50ms: deltas.filter((d) => d > 50).length,
  };
}

async function readWebglLostCount(page) {
  return page.evaluate(() => Number(window.__WEBGL_LOST__ || 0)).catch(() => 0);
}

async function runRoutesAndGames(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const bucket = {
    consoleErrors: [],
    pageErrors: [],
    webglWarnings: [],
    failedRequests: [],
  };

  try {
    await installCwvObservers(page);
    attachPageListeners(page, bucket);

    // Part C: Sequential route transitions
    await page.goto(`${BASE_URL}#/`, { waitUntil: 'load', timeout: 30000 });
    await waitForRouteSettled(page);

    const routes = [];
    console.log('\n[Part C] Route Transitions (Desktop 1280x800):');
    for (const hash of ROUTE_SEQUENCE) {
      const ceStart = bucket.consoleErrors.length;
      const peStart = bucket.pageErrors.length;
      const frStart = bucket.failedRequests.length;

      const t0 = Date.now();
      await page.evaluate((h) => {
        window.location.hash = h;
      }, hash);
      await waitForRouteSettled(page);
      const transitionMs = Date.now() - t0;

      const consoleErrors = bucket.consoleErrors.slice(ceStart);
      const pageErrors = bucket.pageErrors.slice(peStart);
      const failedRequests = bucket.failedRequests.slice(frStart);
      const passed =
        consoleErrors.length === 0 && pageErrors.length === 0 && failedRequests.length === 0;

      console.log(
        `  ${hash.padEnd(20)} ${String(transitionMs).padStart(5)}ms  ` +
          `${passed ? 'OK' : `FAIL (c=${consoleErrors.length} p=${pageErrors.length} http=${failedRequests.length})`}`
      );
      routes.push({
        route: hash,
        transitionMs,
        passed,
        consoleErrors,
        pageErrors,
        failedRequests,
      });
    }

    // Part D: Unlock games via PIN and benchmark mount + 60 rAF frames
    console.log('\n[Part D] Game Mount & Frame Smoothness (Desktop 1280x800):');
    await unlockViaPin(page);

    const games = [];
    for (const game of GAMES_TO_BENCH) {
      const ceStart = bucket.consoleErrors.length;
      const peStart = bucket.pageErrors.length;
      const wwStart = bucket.webglWarnings.length;
      const frStart = bucket.failedRequests.length;
      const lostBefore = await readWebglLostCount(page);

      const mountStart = Date.now();
      await page.evaluate((h) => {
        window.location.hash = h;
      }, game.route);
      await waitForGameSettled(page, game.id, game.isCanvas);
      const mountMs = Date.now() - mountStart;

      const raf = await sampleRafDeltas(page, 60);
      const lostAfter = await readWebglLostCount(page);
      const webglContextLost = lostAfter - lostBefore;

      const consoleErrors = bucket.consoleErrors.slice(ceStart);
      const pageErrors = bucket.pageErrors.slice(peStart);
      const webglWarnings = bucket.webglWarnings.slice(wwStart);
      const failedRequests = bucket.failedRequests.slice(frStart);

      const passed =
        consoleErrors.length === 0 &&
        pageErrors.length === 0 &&
        failedRequests.length === 0 &&
        webglContextLost === 0;

      console.log(
        `  ${game.id.padEnd(22)} mount=${String(mountMs).padStart(5)}ms  ` +
          `median=${String(raf.medianMs).padStart(5)}ms  p95=${String(raf.p95Ms).padStart(6)}ms  max=${String(raf.maxMs).padStart(6)}ms  ` +
          `webglLost=${webglContextLost}  ${passed ? 'OK' : 'FAIL'}`
      );
      if (webglWarnings.length > 0) {
        console.log(`    webglWarnings(${webglWarnings.length}): ${webglWarnings[0]}`);
      }

      games.push({
        id: game.id,
        kind: game.kind,
        route: game.route,
        isCanvas: game.isCanvas,
        mountMs,
        raf,
        webglContextLost,
        webglWarnings,
        consoleErrors,
        pageErrors,
        failedRequests,
        passed,
      });
    }

    return {
      routes: {
        passed: routes.every((r) => r.passed),
        results: routes,
      },
      games: {
        passed: games.every((g) => g.passed),
        results: games,
      },
    };
  } finally {
    await ctx.close().catch(() => {});
  }
}

async function main() {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  const report = {
    timestamp: new Date().toISOString(),
    port: PREVIEW_PORT,
    bundle: null,
    coldLoad: {
      desktop: null,
      mobile: null,
    },
    routes: null,
    games: null,
    passed: false,
  };

  let previewProc = null;
  let browser = null;

  const handleSignal = () => {
    killProcessTree(previewProc);
    process.exit(130);
  };
  process.once('SIGINT', handleSignal);
  process.once('SIGTERM', handleSignal);

  try {
    // Part A: Static bundle audit
    report.bundle = runBundleAudit();

    // Start Vite preview server with bounded Node heap
    const viteBin = path.join(ROOT_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
    if (!fs.existsSync(viteBin)) {
      throw new Error(`vite bin not found at ${viteBin}`);
    }
    const existingNodeOpts = process.env.NODE_OPTIONS || '';
    const nodeOptions = existingNodeOpts.includes('--max-old-space-size')
      ? existingNodeOpts
      : `${existingNodeOpts} --max-old-space-size=2048`.trim();

    previewProc = spawn(
      process.execPath,
      [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PREVIEW_PORT), '--strictPort'],
      {
        cwd: ROOT_DIR,
        env: { ...process.env, NODE_OPTIONS: nodeOptions },
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      }
    );

    await waitForServer(BASE_URL, 25000);

    const executablePath = findBrowserExecutable();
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

    // Part B: Sequential cold-load CWV (Desktop then Mobile — never concurrent)
    report.coldLoad.desktop = await runColdLoadProfile(
      browser,
      'desktop',
      { width: 1280, height: 800 },
      false
    );
    report.coldLoad.mobile = await runColdLoadProfile(
      browser,
      'mobile',
      { width: 390, height: 844 },
      true
    );

    // Part C & Part D: Sequential route transitions + game mount/smoothness
    const { routes, games } = await runRoutesAndGames(browser);
    report.routes = routes;
    report.games = games;

    report.passed = Boolean(
      report.bundle.passed &&
        report.coldLoad.desktop.passed &&
        report.coldLoad.mobile.passed &&
        report.routes.passed &&
        report.games.passed
    );
  } finally {
    process.removeListener('SIGINT', handleSignal);
    process.removeListener('SIGTERM', handleSignal);
    if (browser) {
      await browser.close().catch(() => {});
    }
    killProcessTree(previewProc);
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2), 'utf8');
    console.log(`\nReport written to ${REPORT_PATH}`);
  }

  if (!report.passed) {
    console.error('PERF_AUDIT_FAILED: One or more assertions failed. Inspect report.json.');
    process.exit(1);
  }
  console.log('PERF_AUDIT_PASSED');
}

main().catch((err) => {
  console.error('PERF_AUDIT_ERROR:', err);
  process.exit(1);
});
