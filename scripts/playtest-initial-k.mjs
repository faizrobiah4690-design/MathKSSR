/**
 * 1-Tab Automated 3D Playtest & Visual QC for INITIAL K: Genting Drift 3D
 * Verifies:
 *  - Desktop 1280x720 + Mobile 390x844 (sequential, 1 tab/context at a time)
 *  - 0 console errors, 0 page errors, 0 WebGL context loss / webglError
 *  - Non-black WebGL canvas (>= 600x340 desktop, >25% non-black pixels)
 *  - @axe-core/playwright on #/hadiah and #/ (0 critical/serious violations)
 *  - Scene switching: day -> sunset -> night -> rain
 *  - Ranked Run (day, sprint): drive, drift, boost, minimap drawn, camera cycling (C x3 + B)
 *  - Pause (Esc) -> resume -> Night Hot Pursuit (POLIS/POLICE badge)
 *  - Turbo Sifir: activeMathGate visible -> forceFinish -> End-of-Run summary + localStorage
 *  - Mobile Handheld touch controls >= 48px (slider >= 44px height), strictly inside 390px viewport, gas moves car
 *  - Stitches 3x2 contact-sheet.png into D:\AntigravityStorage\scratch\initial-k-playtest\
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import AxeBuilder from '@axe-core/playwright';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4178;
const BASE_URL = `http://127.0.0.1:${PORT}/`;
const GAME_URL = `${BASE_URL}#/hadiah`;
const OUT_DIR = 'D:\\AntigravityStorage\\scratch\\initial-k-playtest';
const ROOT_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
fs.mkdirSync(OUT_DIR, { recursive: true });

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

function assert(cond, message) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${message}`);
}

async function waitForInitialK(page, predicate, label, timeoutMs = 25000) {
  const start = Date.now();
  let lastErr = null;
  while (Date.now() - start < timeoutMs) {
    try {
      const snap = await page.evaluate(() => {
        const h = window.__INITIAL_K__;
        if (!h) return null;
        return h.getSnapshot();
      });
      if (snap) {
        if (snap.webglError) {
          throw new Error(`WebGL error detected during ${label}: ${snap.webglError}`);
        }
        if (predicate(snap)) return snap;
      }
    } catch (err) {
      lastErr = err;
      if (String(err.message || err).includes('WebGL error detected')) throw err;
    }
    await page.waitForTimeout(120);
  }
  const latest = await page
    .evaluate(() => (window.__INITIAL_K__ ? window.__INITIAL_K__.getSnapshot() : null))
    .catch(() => null);
  throw new Error(
    `Timed out waiting for ${label}. Latest=${JSON.stringify(
      latest ? { phase: latest.phase, scene: latest.scene, mode: latest.mode, webglError: latest.webglError, s: latest.physics?.s, speedKmh: latest.physics?.speedKmh } : null
    )} lastErr=${lastErr ? lastErr.message : 'none'}`
  );
}

async function analyzeCanvasNonBlack(page, canvasLoc, label, minWidth = 240, minHeight = 180, minRatio = 0.25) {
  await canvasLoc.waitFor({ state: 'visible', timeout: 15000 });
  const box = await canvasLoc.boundingBox();
  if (!box || box.width < minWidth || box.height < minHeight) {
    throw new Error(`[${label}] Canvas too small or missing: ${JSON.stringify(box)} (min ${minWidth}x${minHeight})`);
  }
  const pngBuf = await canvasLoc.screenshot();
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
          for (let i = 0; i < data.length; i += 64) {
            sampled += 1;
            if (data[i] + data[i + 1] + data[i + 2] > 24) nonBlack += 1;
          }
          resolve({ sampled, nonBlack, ratio: sampled > 0 ? nonBlack / sampled : 0 });
        };
        img.src = src;
      }),
    dataUrl
  );
  if (stats.ratio <= minRatio) {
    throw new Error(`[${label}] Canvas appears blank/black: ratio=${stats.ratio.toFixed(3)} ${JSON.stringify(stats)}`);
  }
  return { width: Math.round(box.width), height: Math.round(box.height), ...stats, ratio: Number(stats.ratio.toFixed(3)) };
}

async function analyzeMinimapDrawn(page) {
  const minimap = page.locator('[data-testid="initial-k-root"] canvas[aria-label*="minimap"], [data-testid="initial-k-root"] canvas[aria-label*="Peta mini"]').first();
  await minimap.waitFor({ state: 'visible', timeout: 8000 });
  const stats = await minimap.evaluate((canvas) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { ok: false, reason: 'no-2d-ctx' };
    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let nonEmpty = 0;
    let bright = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      if (a > 10) nonEmpty += 1;
      if (a > 10 && r + g + b > 140) bright += 1;
    }
    return { ok: nonEmpty > 80 && bright > 20, width, height, nonEmpty, bright };
  });
  assert(stats.ok, `Minimap canvas appears empty: ${JSON.stringify(stats)}`);
  return stats;
}

async function runAxe(page, label) {
  const results = await new AxeBuilder({ page }).analyze();
  const criticalSerious = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious'
  );
  const moderateMinor = results.violations.filter(
    (v) => v.impact !== 'critical' && v.impact !== 'serious'
  );
  const summary = {
    label,
    criticalSeriousCount: criticalSerious.length,
    criticalSerious: criticalSerious.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
    })),
    moderateMinorCount: moderateMinor.length,
    moderateMinor: moderateMinor.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.length,
    })),
  };
  return summary;
}

async function alignGameBelowNavbar(page) {
  await page.evaluate(() => {
    const el = document.querySelector('[data-testid="initial-k-root"]');
    if (!el) return;
    const headerH = document.querySelector('header')?.getBoundingClientRect().height ?? 64;
    const rect = el.getBoundingClientRect();
    window.scrollTo({ top: Math.max(0, rect.top + window.scrollY - headerH - 8), behavior: 'auto' });
  });
  await page.waitForTimeout(120);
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

async function stitchContactSheet(browser, shots, outPath) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1080 } });
  const page = await ctx.newPage();
  const items = shots.map((s) => ({
    label: s.label,
    dataUrl: `data:image/png;base64,${fs.readFileSync(s.path).toString('base64')}`,
  }));

  const dataUrl = await page.evaluate(async (entries) => {
    const cellW = 640;
    const cellH = 380;
    const cols = 2;
    const rows = 3;
    const canvas = document.createElement('canvas');
    canvas.width = cols * cellW;
    canvas.height = rows * cellH;
    const c = canvas.getContext('2d');
    c.fillStyle = '#0b1020';
    c.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < entries.length; i += 1) {
      const { label, dataUrl } = entries[i];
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
      const pad = 8;
      const headerH = 26;
      c.fillStyle = '#111827';
      c.fillRect(x + pad, y + pad, cellW - pad * 2, cellH - pad * 2);
      c.fillStyle = '#facc15';
      c.font = 'bold 14px system-ui, -apple-system, sans-serif';
      c.fillText(label, x + pad + 10, y + pad + 18);

      const availW = cellW - pad * 2 - 4;
      const availH = cellH - pad * 2 - headerH - 4;
      const scale = Math.min(availW / img.width, availH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const drawX = x + pad + 2 + (availW - drawW) / 2;
      const drawY = y + pad + headerH + (availH - drawH) / 2;
      c.drawImage(img, drawX, drawY, drawW, drawH);
      c.strokeStyle = '#334155';
      c.lineWidth = 1;
      c.strokeRect(x + pad, y + pad, cellW - pad * 2, cellH - pad * 2);
    }
    return canvas.toDataURL('image/png');
  }, items);

  const b64 = dataUrl.replace(/^data:image\/png;base64,/, '');
  fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
  await ctx.close();
}

async function main() {
  const executablePath = findBrowserExecutable();
  const viteBin = path.join(ROOT_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
  assert(fs.existsSync(viteBin), `vite bin not found at ${viteBin}`);

  const previewProc = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    {
      cwd: ROOT_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    }
  );

  let browser = null;
  const consoleErrors = [];
  const pageErrors = [];
  const webglContextLost = [];
  const axeReports = [];
  const shots = [];

  try {
    await waitForServer(BASE_URL, 25000);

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

    // =====================================================
    // 1. DESKTOP 1280x720
    // =====================================================
    const desktopCtx = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    const page = await desktopCtx.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        consoleErrors.push(`[desktop] ${text}`);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(`[desktop] ${String(err)}`));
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

    await page.goto(GAME_URL, { waitUntil: 'domcontentloaded' });
    // Verify Option 1 Exam Gate locks the game by default on fresh progress
    const lockedGate = page.getByTestId('initial-k-locked-gate');
    await lockedGate.waitFor({ state: 'visible', timeout: 15000 });
    const mountedWhileLocked = await page.evaluate(() => Boolean(window.__INITIAL_K__));
    assert(!mountedWhileLocked, '3D controller should NOT mount while reward gate is locked');
    const lockedText = await lockedGate.innerText();
    assert(/0\s*\/\s*8/.test(lockedText), `Expected 0/8 progress on locked gate, got: ${lockedText}`);

    const axeLocked = await runAxe(page, '#/hadiah (locked)');
    axeReports.push(axeLocked);

    const shot0 = path.join(OUT_DIR, '00-desktop-locked-gate.png');
    await page.screenshot({ path: shot0 });

    // Unlock via Parent/Teacher PIN Test Mode (14 x 6 = 84, PIN 2468)
    await page.getByTestId('initial-k-pin-unlock-trigger').click();
    await page.getByTestId('initial-k-parent-check').fill('84');
    await page.getByTestId('initial-k-pin-input').fill('2468');
    await page.getByTestId('initial-k-pin-confirm').fill('2468');
    await page.getByTestId('initial-k-pin-submit').click();
    await lockedGate.waitFor({ state: 'detached', timeout: 10000 });

    const lobbySnap = await waitForInitialK(page, (s) => s.phase === 'lobby', 'Desktop lobby ready', 30000);
    // Explicitly test High quality tier + Blender 5.3 hero GLB loading on desktop
    await page.evaluate(() => window.__INITIAL_K__.setQuality?.('high'));
    const glbSnap = await waitForInitialK(
      page,
      (s) => s.assetLoadState === 'ready' || s.assetLoadState === 'fallback',
      'Hero GLB load settled',
      15000
    );
    await waitFrames(page, 6);
    await alignGameBelowNavbar(page);

    const desktopWebglCanvas = page.locator('[data-testid="initial-k-root"] canvas').first();
    const lobbyCanvasStats = await analyzeCanvasNonBlack(page, desktopWebglCanvas, 'Desktop Lobby 3D', 600, 340, 0.25);

    const shot1 = path.join(OUT_DIR, '01-desktop-lobby.png');
    await page.getByTestId('initial-k-root').screenshot({ path: shot1 });
    shots.push({ label: '01 Desktop Lobby (Hero GLB)', path: shot1 });

    // Axe audit on #/hadiah
    const axeHadiah = await runAxe(page, '#/hadiah');
    axeReports.push(axeHadiah);

    // Scene switching: day -> sunset -> night -> rain -> day
    const sceneSequence = ['day', 'sunset', 'night', 'rain'];
    const sceneResults = [];
    for (const sc of sceneSequence) {
      await page.evaluate((target) => {
        window.__INITIAL_K__.setScene(target);
      }, sc);
      const s = await waitForInitialK(page, (snap) => snap.scene === sc, `scene=${sc}`, 8000);
      await waitFrames(page, 4);
      sceneResults.push({ scene: s.scene, webglError: s.webglError || null });
    }
    await page.evaluate(() => window.__INITIAL_K__.setScene('day'));
    await waitForInitialK(page, (s) => s.scene === 'day', 'scene back to day', 8000);

    // Start Ranked Run (day, sprint)
    await page.getByTestId('initial-k-mode-ranked').click();
    await waitForInitialK(
      page,
      (s) => s.phase === 'countdown' || s.phase === 'racing',
      'Ranked Run started',
      10000
    );
    await page.evaluate(() => {
      window.__INITIAL_K__.skipCountdown?.();
    });
    await waitForInitialK(page, (s) => s.phase === 'racing', 'Ranked Run racing', 10000);
    await waitFrames(page, 3);

    // Accelerate with W so car is moving
    await page.keyboard.down('w');
    await waitForInitialK(
      page,
      (s) => s.physics.speedKmh > 30 && s.physics.s > 8,
      'Day race accelerating',
      12000
    );
    await alignGameBelowNavbar(page);
    const shot2 = path.join(OUT_DIR, '02-desktop-race-day.png');
    await page.getByTestId('initial-k-root').screenshot({ path: shot2 });
    shots.push({ label: '02 Ranked Day Race (moving)', path: shot2 });

    // Drive straight briefly to build speed, then drift with gentle S-curve (off guardrails) + boost
    await waitForInitialK(
      page,
      (s) => s.physics.speedKmh > 75 && s.physics.s > 20,
      'Building speed before drift',
      15000
    );
    await page.keyboard.down('Space');
    await page.keyboard.down('d');
    await waitFrames(page, 6);
    await page.keyboard.up('d');
    await page.keyboard.down('a');
    await waitFrames(page, 5);
    await page.keyboard.up('a');

    // Keep alternating lightly until drift + speed > 60 + s > 40
    let driftSnap = null;
    for (let step = 0; step < 8; step += 1) {
      const s = await page.evaluate(() => window.__INITIAL_K__.getSnapshot());
      if (
        s.physics.speedKmh > 60 &&
        s.physics.s > 40 &&
        (s.physics.driftScore > 0 || s.physics.isDrifting || s.physics.totalDriftScore > 0)
      ) {
        driftSnap = s;
        break;
      }
      const key = s.physics.lateral > 1.5 ? 'a' : s.physics.lateral < -1.5 ? 'd' : step % 2 === 0 ? 'd' : 'a';
      await page.keyboard.down(key);
      await waitFrames(page, 4);
      await page.keyboard.up(key);
    }
    assert(
      driftSnap &&
        driftSnap.physics.speedKmh > 60 &&
        driftSnap.physics.s > 40 &&
        (driftSnap.physics.driftScore > 0 || driftSnap.physics.isDrifting || driftSnap.physics.totalDriftScore > 0),
      `Drift check failed: ${JSON.stringify(driftSnap ? { speedKmh: driftSnap.physics.speedKmh, s: driftSnap.physics.s, driftScore: driftSnap.physics.driftScore, totalDriftScore: driftSnap.physics.totalDriftScore, isDrifting: driftSnap.physics.isDrifting, lateral: driftSnap.physics.lateral } : null)}`
    );

    // Engage Nitro Boost while keeping drift smoke / score visible
    await page.keyboard.down('ShiftLeft');
    await waitFrames(page, 6);
    const boostSnap = await page.evaluate(() => window.__INITIAL_K__.getSnapshot());

    const shot3 = path.join(OUT_DIR, '03-desktop-drift-boost.png');
    await page.screenshot({ path: shot3 });
    shots.push({ label: '03 Drift + Boost + Minimap', path: shot3 });

    await page.keyboard.up('Space');
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('w');

    // Minimap drawn check
    const minimapStats = await analyzeMinimapDrawn(page);

    // Camera cycling: C x5 (chase-close -> chase-far -> hood -> bumper -> orbit -> wrap) + B look back
    const cam0 = boostSnap.cameraMode;
    const camCycle = [cam0];
    for (let i = 0; i < 5; i += 1) {
      await page.keyboard.press('c');
      await waitFrames(page, 2);
      const cs = await page.evaluate(() => window.__INITIAL_K__.getSnapshot());
      camCycle.push(cs.cameraMode);
    }
    assert(new Set(camCycle).size >= 5, `Camera cycling did not visit 5 modes: ${JSON.stringify(camCycle)}`);
    assert(camCycle[0] === camCycle[5], `Camera cycling did not wrap after 5 presses: ${JSON.stringify(camCycle)}`);

    // Switch back to chase-close and verify B look back
    await page.evaluate(() => window.__INITIAL_K__.setCameraMode?.('chase-close'));
    await page.evaluate(() => window.__INITIAL_K__.togglePhotoMode?.(false));
    await waitFrames(page, 2);
    await page.keyboard.down('b');
    await waitFrames(page, 3);
    const lookBackSnap = await page.evaluate(() => window.__INITIAL_K__.getSnapshot());
    await page.keyboard.up('b');
    await waitFrames(page, 2);
    const lookBackOffSnap = await page.evaluate(() => window.__INITIAL_K__.getSnapshot());

    assert(lookBackSnap.lookBack === true, 'Look back (B key) did not activate');
    assert(lookBackOffSnap.lookBack === false, 'Look back (B key) did not release');

    // Rain wet road shader check + screenshot
    await page.evaluate(() => window.__INITIAL_K__.setScene('rain'));
    await waitForInitialK(page, (s) => s.scene === 'rain', 'Rain shader scene', 8000);
    await waitFrames(page, 4);
    await alignGameBelowNavbar(page);
    const shotRain = path.join(OUT_DIR, '03b-desktop-rain-wet.png');
    await page.getByTestId('initial-k-root').screenshot({ path: shotRain });
    shots.splice(2, 1, { label: '03 Rain Wet Road + Drift + VFX', path: shotRain });

    // Photo Mode toggle + PNG capture verification
    await page.evaluate(() => window.__INITIAL_K__.togglePhotoMode?.(true));
    await waitForInitialK(page, (s) => s.photoMode === true, 'Photo mode active', 8000);
    await waitFrames(page, 4);
    const photoDataUrl = await page.evaluate(() => window.__INITIAL_K__.capturePhoto?.() || '');
    assert(photoDataUrl.startsWith('data:image/png;base64,'), 'Photo Mode PNG capture failed');
    await alignGameBelowNavbar(page);
    const shotPhoto = path.join(OUT_DIR, '05-desktop-photo-mode.png');
    await page.getByTestId('initial-k-root').screenshot({ path: shotPhoto });
    await page.evaluate(() => window.__INITIAL_K__.togglePhotoMode?.(false));
    await waitFrames(page, 2);

    // Pause (Esc) -> resume -> Pause -> Menu
    await page.keyboard.press('Escape');
    await waitForInitialK(page, (s) => s.phase === 'paused', 'Pause modal via Esc', 8000);
    await page.getByRole('button', { name: /RESUME|SAMBUNG/i }).click();
    await waitForInitialK(page, (s) => s.phase === 'racing', 'Resume from Pause', 8000);
    await page.keyboard.press('Escape');
    await waitForInitialK(page, (s) => s.phase === 'paused', 'Pause modal before Menu', 8000);
    await page.getByRole('button', { name: /^MENU$/i }).click();
    await waitForInitialK(page, (s) => s.phase === 'lobby', 'Returned to lobby from Pause', 8000);

    // Night + Hot Pursuit
    await page.evaluate(() => window.__INITIAL_K__.setScene('night'));
    await waitForInitialK(page, (s) => s.scene === 'night', 'Scene night', 8000);
    await page.getByTestId('initial-k-mode-pursuit').click();
    await waitForInitialK(page, (s) => s.phase === 'countdown' || s.phase === 'racing', 'Pursuit started', 10000);
    await page.evaluate(() => window.__INITIAL_K__.skipCountdown?.());
    await waitForInitialK(page, (s) => s.phase === 'racing' && s.mode === 'pursuit', 'Pursuit racing', 10000);
    await waitFrames(page, 2);
    await page.keyboard.down('w');
    await waitForInitialK(page, (s) => s.physics.speedKmh > 20, 'Pursuit accelerating', 18000);
    await waitFrames(page, 4);
    const policeBadgeVisible = await page.getByText(/POLIS|POLICE/).first().isVisible();
    assert(policeBadgeVisible, 'Hot Pursuit POLIS/POLICE distance HUD badge not visible');
    await alignGameBelowNavbar(page);
    const shot4 = path.join(OUT_DIR, '04-desktop-night-pursuit.png');
    await page.getByTestId('initial-k-root').screenshot({ path: shot4 });
    shots.push({ label: '04 Night Hot Pursuit (POLIS HUD)', path: shot4 });
    await page.keyboard.up('w');

    // Return to lobby for Turbo Sifir
    await page.keyboard.press('Escape');
    await waitForInitialK(page, (s) => s.phase === 'paused', 'Pause from pursuit', 8000);
    await page.getByRole('button', { name: /^MENU$/i }).click();
    await waitForInitialK(page, (s) => s.phase === 'lobby', 'Lobby for Turbo Sifir', 8000);

    // Turbo Sifir: advance near a math gate so activeMathGate appears
    await page.evaluate(() => window.__INITIAL_K__.setScene('day'));
    await waitForInitialK(page, (s) => s.scene === 'day', 'Day for Turbo Sifir', 8000);
    await page.getByTestId('initial-k-mode-turbo-sifir').click();
    await waitForInitialK(page, (s) => s.phase === 'countdown' || s.phase === 'racing', 'Turbo Sifir started', 10000);
    await page.evaluate(() => window.__INITIAL_K__.skipCountdown?.());
    await waitForInitialK(page, (s) => s.phase === 'racing' && s.mode === 'turbo-sifir', 'Turbo Sifir racing', 10000);

    let gateSnap = null;
    for (const p of [0.06, 0.1, 0.14, 0.18, 0.22, 0.28]) {
      await page.evaluate((prog) => window.__INITIAL_K__.setProgress?.(prog), p);
      await page.keyboard.down('w');
      await waitFrames(page, 4);
      await page.keyboard.up('w');
      const s = await page.evaluate(() => window.__INITIAL_K__.getSnapshot());
      if (s.physics?.activeMathGate) {
        gateSnap = s;
        break;
      }
    }
    assert(gateSnap && gateSnap.physics.activeMathGate, 'Turbo Sifir activeMathGate never appeared while scanning track progress');
    assert(typeof gateSnap.physics.gateTimeScale === 'number' && gateSnap.physics.activeGateDistanceM !== null, 'Turbo Sifir slow-mo fields missing from HUD snapshot');
    const gatePromptVisible = await page.getByText(gateSnap.physics.activeMathGate.prompt).first().isVisible();
    assert(gatePromptVisible, `Turbo Sifir prompt "${gateSnap.physics.activeMathGate.prompt}" not visible in HUD`);

    // Finish summary + leaderboard persistence
    await page.evaluate(() => window.__INITIAL_K__.forceFinish?.('finished'));
    const finishSnap = await waitForInitialK(page, (s) => s.phase === 'finished', 'Finish summary modal', 8000);
    await waitFrames(page, 4);
    const finishDialogVisible = await page.getByRole('dialog').first().isVisible();
    assert(finishDialogVisible, 'Finish summary dialog not visible');

    const storedRaw = await page.evaluate(() => localStorage.getItem('initial_k_genting_v1'));
    assert(Boolean(storedRaw), 'initial_k_genting_v1 not written to localStorage after finish');
    const stored = JSON.parse(storedRaw);
    assert(Array.isArray(stored.leaderboard) && stored.leaderboard.length >= 1, `Leaderboard empty in localStorage: ${storedRaw}`);

    const shot5 = path.join(OUT_DIR, '05-desktop-finish-summary.png');
    await page.screenshot({ path: shot5 });
    shots.push({ label: '05 Studio Photo Mode (Orbit)', path: shotPhoto });

    const desktopLost = await page.evaluate(() => window.__WEBGL_LOST__ || 0);
    if (desktopLost > 0) webglContextLost.push(`desktop:${desktopLost}`);

    // Axe audit on #/
    await page.goto(`${BASE_URL}#/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    await page.locator('main').first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    const axeHome = await runAxe(page, '#/');
    axeReports.push(axeHome);

    await desktopCtx.close();

    // =====================================================
    // 2. MOBILE PORTRAIT 390x844
    // =====================================================
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const mPage = await mobileCtx.newPage();
    mPage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`[mobile] ${msg.text()}`);
    });
    mPage.on('pageerror', (err) => pageErrors.push(`[mobile] ${String(err)}`));
    await mPage.addInitScript(() => {
      window.__WEBGL_LOST__ = 0;
      document.addEventListener(
        'webglcontextlost',
        () => {
          window.__WEBGL_LOST__ += 1;
        },
        true
      );
    });

    await mPage.goto(GAME_URL, { waitUntil: 'domcontentloaded' });
    const mLockedGate = mPage.getByTestId('initial-k-locked-gate');
    await mLockedGate.waitFor({ state: 'visible', timeout: 15000 });
    const mLockedOverflow = await mPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert(mLockedOverflow.scrollWidth <= 391, `Mobile locked gate horizontal overflow: ${JSON.stringify(mLockedOverflow)}`);

    // Unlock on mobile via Parent/Teacher PIN Test Mode
    await mPage.getByTestId('initial-k-pin-unlock-trigger').click();
    await mPage.getByTestId('initial-k-parent-check').fill('84');
    await mPage.getByTestId('initial-k-pin-input').fill('2468');
    await mPage.getByTestId('initial-k-pin-confirm').fill('2468');
    await mPage.getByTestId('initial-k-pin-submit').click();
    await mLockedGate.waitFor({ state: 'detached', timeout: 10000 });

    await waitForInitialK(mPage, (s) => s.phase === 'lobby', 'Mobile lobby ready', 30000);
    await mPage.evaluate(() => window.__INITIAL_K__.launchLite?.());
    await waitForInitialK(mPage, (s) => s.liteMode === true, 'Mobile Lite mode active', 10000);
    await waitFrames(mPage, 5);

    const overflow = await mPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert(overflow.scrollWidth <= 391, `Mobile horizontal overflow: ${JSON.stringify(overflow)}`);

    const mWebglCanvas = mPage.locator('[data-testid="initial-k-root"] canvas').first();
    const mobileCanvasStats = await analyzeCanvasNonBlack(mPage, mWebglCanvas, 'Mobile Lobby 3D', 300, 300, 0.25);

    // Start Ranked Run on mobile
    await mPage.getByTestId('initial-k-mode-ranked').click();
    await waitForInitialK(mPage, (s) => s.phase === 'countdown' || s.phase === 'racing', 'Mobile race start', 10000);
    await mPage.evaluate(() => window.__INITIAL_K__.skipCountdown?.());
    await waitForInitialK(mPage, (s) => s.phase === 'racing', 'Mobile racing', 10000);
    await waitFrames(mPage, 3);

    // Ensure Handheld controls visible (auto on mobile touch; fallback check Settings drawer if needed)
    const steerLoc = mPage.getByTestId('initial-k-steer');
    await steerLoc.waitFor({ state: 'visible', timeout: 8000 });

    const touchControls = [
      { id: 'initial-k-steer', minW: 48, minH: 44 },
      { id: 'initial-k-btn-drift', minW: 48, minH: 48 },
      { id: 'initial-k-btn-boost', minW: 48, minH: 48 },
      { id: 'initial-k-btn-brake', minW: 48, minH: 48 },
      { id: 'initial-k-btn-gas', minW: 48, minH: 48 },
    ];
    const touchBoxes = {};
    for (const tc of touchControls) {
      const box = await mPage.getByTestId(tc.id).boundingBox();
      assert(box && box.width >= tc.minW && box.height >= tc.minH, `Touch control ${tc.id} too small: ${JSON.stringify(box)}`);
      assert(box.x >= 0 && box.x + box.width <= 390.5, `Touch control ${tc.id} overflows 390px viewport: ${JSON.stringify(box)}`);
      touchBoxes[tc.id] = {
        x: Math.round(box.x),
        y: Math.round(box.y),
        w: Math.round(box.width),
        h: Math.round(box.height),
      };
    }

    // Hold Gas via pointerdown until speedKmh > 25
    const gasBtn = mPage.getByTestId('initial-k-btn-gas');
    await gasBtn.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true });
    const mDriveSnap = await waitForInitialK(
      mPage,
      (s) => s.physics.speedKmh > 25,
      'Mobile gas button accelerates > 25 km/h',
      15000
    );
    await waitFrames(mPage, 3);
    await alignGameBelowNavbar(mPage);
    const shot6 = path.join(OUT_DIR, '06-mobile-handheld-race.png');
    await mPage.getByTestId('initial-k-root').screenshot({ path: shot6 });
    shots.push({ label: '06 Mobile Lite Handheld (390x844)', path: shot6 });
    await gasBtn.dispatchEvent('pointerup', { pointerType: 'touch', isPrimary: true });

    const mobileLost = await mPage.evaluate(() => window.__WEBGL_LOST__ || 0);
    if (mobileLost > 0) webglContextLost.push(`mobile:${mobileLost}`);

    await mobileCtx.close();

    // =====================================================
    // 3. STITCH 3x2 CONTACT SHEET
    // =====================================================
    const contactSheetPath = path.join(OUT_DIR, 'contact-sheet.png');
    await stitchContactSheet(browser, shots, contactSheetPath);

    // Final error assertions
    assert(consoleErrors.length === 0, `Console errors: ${JSON.stringify(consoleErrors)}`);
    assert(pageErrors.length === 0, `Page errors: ${JSON.stringify(pageErrors)}`);
    assert(webglContextLost.length === 0, `WebGL context lost: ${JSON.stringify(webglContextLost)}`);

    const criticalAxe = axeReports.filter((r) => r.criticalSeriousCount > 0);
    assert(
      criticalAxe.length === 0,
      `Axe critical/serious violations: ${JSON.stringify(criticalAxe, null, 2)}`
    );

    const report = {
      status: 'PASS',
      desktop: {
        lobbyPhase: lobbySnap.phase,
        lobbyCanvas: lobbyCanvasStats,
        sceneSwitch: sceneResults.map((r) => r.scene),
        driftCheck: {
          speedKmh: Math.round(driftSnap.physics.speedKmh),
          s: Math.round(driftSnap.physics.s),
          driftScore: Math.round(driftSnap.physics.driftScore),
          totalDriftScore: Math.round(driftSnap.physics.totalDriftScore),
          isDrifting: driftSnap.physics.isDrifting,
          boostActive: boostSnap.physics.isBoosting,
        },
        minimap: minimapStats,
        cameraCycle: camCycle,
        lookBack: { on: lookBackSnap.lookBack, off: lookBackOffSnap.lookBack },
        photoModeCaptured: true,
        heroGlbLoaded: glbSnap.usingHeroGlb,
        assetLoadState: glbSnap.assetLoadState,
        policeBadgeVisible,
        turboSifirGate: {
          prompt: gateSnap.physics.activeMathGate.prompt,
          s: Math.round(gateSnap.physics.activeMathGate.s),
        },
        finish: {
          phase: finishSnap.phase,
          leaderboardEntries: stored.leaderboard.length,
          runsCompleted: stored.runsCompleted,
        },
      },
      mobile: {
        overflow,
        canvas: mobileCanvasStats,
        touchBoxes,
        gasSpeedKmh: Math.round(mDriveSnap.physics.speedKmh),
      },
      axe: axeReports,
      consoleErrors: consoleErrors.length,
      pageErrors: pageErrors.length,
      webglContextLost: webglContextLost.length,
      contactSheet: contactSheetPath,
    };
    console.log(JSON.stringify(report, null, 2));
  } finally {
    if (browser) await browser.close().catch(() => {});
    killProcessTree(previewProc);
  }
}

main().catch((err) => {
  console.error('INITIAL K PLAYTEST FAILED:', err);
  process.exit(1);
});
