import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = 'D:\\AntigravityStorage\\scratch\\kira-cerdas-playtest';
const PORT = 4179;
const URL = `http://127.0.0.1:${PORT}/#/quest/arcade/kira-cerdas-phaser`;

function findBrowserExecutable() {
  const localAppData = process.env.LOCALAPPDATA || '';
  const candidates = [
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
  throw new Error('No Chromium/Edge/Chrome executable found.');
}

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview server did not start on ${url}`);
}

function killTree(proc) {
  if (!proc || !proc.pid) return;
  try {
    execFileSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' });
  } catch {
    try {
      proc.kill('SIGKILL');
    } catch {
      // ignore
    }
  }
}

async function clickLogical(page, lx, ly) {
  const rect = await page.locator('[data-testid="kira-cerdas-phaser-stage"] canvas').boundingBox();
  if (!rect || rect.width < 100 || rect.height < 100) {
    throw new Error(`Invalid canvas bounding box: ${JSON.stringify(rect)}`);
  }
  const px = rect.x + (lx / 390) * rect.width;
  const py = rect.y + (ly / 680) * rect.height;
  await page.mouse.click(px, py);
}

async function assertNonBlackCanvas(page, label) {
  const canvasLoc = page.locator('[data-testid="kira-cerdas-phaser-stage"] canvas');
  const rect = await canvasLoc.boundingBox();
  if (!rect || rect.width < 100 || rect.height < 100) {
    throw new Error(`[${label}] Invalid canvas bounding box: ${JSON.stringify(rect)}`);
  }

  // Capture the real composited canvas pixels as seen by the user (works for both WebGL & Canvas2D)
  const pngBuffer = await canvasLoc.screenshot();
  const dataUrl = `data:image/png;base64,${pngBuffer.toString('base64')}`;

  const stats = await page.evaluate(async (url) => {
    const img = new Image();
    img.src = url;
    await img.decode();
    const tmp = document.createElement('canvas');
    tmp.width = 64;
    tmp.height = 112;
    const ctx = tmp.getContext('2d');
    ctx.drawImage(img, 0, 0, 64, 112);
    const data = ctx.getImageData(0, 0, 64, 112).data;
    let nonBlack = 0;
    const buckets = new Set();
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      if (a > 0 && (r > 20 || g > 20 || b > 20)) nonBlack++;
      buckets.add(`${r >> 5},${g >> 5},${b >> 5}`);
    }
    return {
      ok: nonBlack > 1500 && buckets.size >= 5,
      nonBlack,
      distinctBuckets: buckets.size,
    };
  }, dataUrl);

  const result = {
    ...stats,
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    left: Math.round(rect.x),
    right: Math.round(rect.x + rect.width),
  };

  if (!result.ok) {
    throw new Error(`[${label}] Canvas visual check failed: ${JSON.stringify(result)}`);
  }
  return result;
}

async function waitForScene(page, expectedScene, timeoutMs = 8000) {
  await page.waitForFunction(
    (s) => window.__KIRA_CERDAS_PHASER__ && window.__KIRA_CERDAS_PHASER__.scene === s,
    expectedScene,
    { timeout: timeoutMs }
  );
  await page.waitForTimeout(260);
}

async function waitForReadyInput(page, timeoutMs = 8000) {
  await page.waitForFunction(
    () =>
      window.__KIRA_CERDAS_PHASER__ &&
      window.__KIRA_CERDAS_PHASER__.scene === 'play' &&
      !window.__KIRA_CERDAS_PHASER__.inputLocked,
    undefined,
    { timeout: timeoutMs }
  );
  await page.waitForTimeout(80);
}

async function getSnapshot(page) {
  return page.evaluate(() => window.__KIRA_CERDAS_PHASER__);
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browserPath = findBrowserExecutable();

  const viteBin = path.join(ROOT_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
  const server = spawn(process.execPath, [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT_DIR,
    env: { ...process.env, NODE_OPTIONS: '--max-old-space-size=2048' },
    stdio: 'ignore',
  });

  let browser;
  const errors = [];

  try {
    await waitForServer(`http://127.0.0.1:${PORT}/`);

    browser = await chromium.launch({
      executablePath: browserPath,
      headless: true,
      args: [
        '--disable-dev-shm-usage',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
      ],
    });

    // =========================================================================
    // PASS 1: DESKTOP (1280x720) — FULL END-TO-END PLAYTEST LOOP (1 TAB ONLY)
    // =========================================================================
    const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await desktopCtx.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`[desktop console.error] ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      errors.push(`[desktop pageerror] ${err.message}`);
    });

    await page.goto(URL, { waitUntil: 'networkidle' });
    await waitForScene(page, 'title');
    const titleStats = await assertNonBlackCanvas(page, 'desktop-title');
    await page.screenshot({ path: path.join(OUT_DIR, '01-desktop-title.png') });

    // Verify Mute toggle via keyboard 'm'
    const beforeMute = (await getSnapshot(page)).muted;
    await page.keyboard.press('m');
    await page.waitForTimeout(150);
    const afterMute = (await getSnapshot(page)).muted;
    if (beforeMute === afterMute) throw new Error('Mute toggle with M key failed');
    await page.keyboard.press('m'); // restore

    // Click MULA MAIN button (logical 195, 526)
    await clickLogical(page, 195, 526);
    await waitForScene(page, 'select');
    await assertNonBlackCanvas(page, 'desktop-select');
    await page.screenshot({ path: path.join(OUT_DIR, '02-desktop-select.png') });

    // Click Sederhana level (middle button at logical 195, 124)
    await clickLogical(page, 195, 124);
    await page.waitForTimeout(150);
    if ((await getSnapshot(page)).level !== 'medium') {
      throw new Error('Failed to select Sederhana (medium) level');
    }

    // Click Darab (Sifir 2-12) card (3rd mode card: y = 226 + 2*82 = 390)
    await clickLogical(page, 195, 390);
    await waitForScene(page, 'play');
    await assertNonBlackCanvas(page, 'desktop-play');
    await page.screenshot({ path: path.join(OUT_DIR, '03-desktop-play.png') });

    // Answer 3 questions right in a row -> verify Combo x3 + Adaptive Tier 2
    for (let i = 0; i < 3; i++) {
      await waitForReadyInput(page);
      const snap = await getSnapshot(page);
      const idx = snap.choices.indexOf(snap.answer);
      if (idx < 0) throw new Error(`Answer ${snap.answer} not in choices ${snap.choices}`);
      await page.keyboard.press(String(idx + 1));
      await page.waitForFunction(
        (prevIdx) =>
          window.__KIRA_CERDAS_PHASER__ &&
          (window.__KIRA_CERDAS_PHASER__.scene === 'result' ||
            (window.__KIRA_CERDAS_PHASER__.questionIndex > prevIdx &&
              !window.__KIRA_CERDAS_PHASER__.inputLocked)),
        snap.questionIndex,
        { timeout: 8000 }
      );
    }
    const afterCombo = await getSnapshot(page);
    if (afterCombo.streak < 3 || afterCombo.adaptiveTier < 2) {
      throw new Error(`Expected streak>=3 and adaptiveTier>=2, got ${JSON.stringify(afterCombo)}`);
    }

    // Q4: Intentionally answer WRONG once -> verify visual hint appears & zero score penalty
    await waitForReadyInput(page);
    const scoreBeforeWrong = afterCombo.score;
    const wrongIdx = afterCombo.choices.findIndex((c) => c !== afterCombo.answer);
    await page.keyboard.press(String(wrongIdx + 1));
    await page.waitForFunction(
      () => window.__KIRA_CERDAS_PHASER__ && window.__KIRA_CERDAS_PHASER__.hintVisible === true,
      undefined,
      { timeout: 5000 }
    );
    await page.waitForTimeout(150);
    const afterWrong = await getSnapshot(page);
    if (!afterWrong.hintVisible) throw new Error('Visual hint did not appear after wrong answer');
    if (afterWrong.score !== scoreBeforeWrong) {
      throw new Error(`Score penalized harshly: ${scoreBeforeWrong} -> ${afterWrong.score}`);
    }
    await page.screenshot({ path: path.join(OUT_DIR, '04-desktop-hint.png') });

    // Solve Q4 correctly after seeing the visual hint
    const rightIdx = afterWrong.choices.indexOf(afterWrong.answer);
    await page.keyboard.press(String(rightIdx + 1));
    await page.waitForFunction(
      (prevIdx) =>
        window.__KIRA_CERDAS_PHASER__ &&
        window.__KIRA_CERDAS_PHASER__.questionIndex > prevIdx &&
        !window.__KIRA_CERDAS_PHASER__.inputLocked,
      afterWrong.questionIndex,
      { timeout: 8000 }
    );

    // Q5: Switch to Numpad Mode ('n') and type answer with keyboard + Enter!
    await page.keyboard.press('n');
    await page.waitForFunction(
      () => window.__KIRA_CERDAS_PHASER__ && window.__KIRA_CERDAS_PHASER__.inputStyle === 'numpad',
      undefined,
      { timeout: 5000 }
    );
    await page.waitForTimeout(150);
    const numpadSnap = await getSnapshot(page);
    await page.screenshot({ path: path.join(OUT_DIR, '05-desktop-numpad.png') });
    await page.keyboard.type(String(numpadSnap.answer));
    await page.keyboard.press('Enter');
    await page.waitForFunction(
      (prevIdx) =>
        window.__KIRA_CERDAS_PHASER__ &&
        (window.__KIRA_CERDAS_PHASER__.scene === 'result' ||
          (window.__KIRA_CERDAS_PHASER__.questionIndex > prevIdx &&
            !window.__KIRA_CERDAS_PHASER__.inputLocked)),
      numpadSnap.questionIndex,
      { timeout: 8000 }
    );

    // Finish remaining questions cleanly via Numpad keyboard
    for (let guard = 0; guard < 12; guard++) {
      const s = await getSnapshot(page);
      if (s.scene === 'result') break;
      await waitForReadyInput(page);
      const ready = await getSnapshot(page);
      if (ready.scene === 'result') break;
      await page.keyboard.type(String(ready.answer));
      await page.keyboard.press('Enter');
      await page.waitForFunction(
        (prevIdx) =>
          window.__KIRA_CERDAS_PHASER__ &&
          (window.__KIRA_CERDAS_PHASER__.scene === 'result' ||
            (window.__KIRA_CERDAS_PHASER__.questionIndex > prevIdx &&
              !window.__KIRA_CERDAS_PHASER__.inputLocked)),
        ready.questionIndex,
        { timeout: 8000 }
      );
    }

    await waitForScene(page, 'result');
    const resultSnap = await getSnapshot(page);
    if (resultSnap.stars !== 3 || resultSnap.score < 1200) {
      throw new Error(`Expected 3 stars (9/10 first-try) and high score, got: ${JSON.stringify(resultSnap)}`);
    }
    await assertNonBlackCanvas(page, 'desktop-result');
    await page.screenshot({ path: path.join(OUT_DIR, '06-desktop-result.png') });

    // Verify localStorage saved scores, stars & Sifir 2-12 mastery
    const savedRaw = await page.evaluate(() => window.localStorage.getItem('kiracerdas_phaser_v1'));
    const saved = savedRaw ? JSON.parse(savedRaw) : null;
    if (!saved || saved.bestScores.mul <= 0 || saved.totalStars < 1) {
      throw new Error(`localStorage save incomplete: ${savedRaw}`);
    }

    // Click MAIN SEMULA button (logical 195, 506) -> verify restart!
    await clickLogical(page, 195, 506);
    await waitForScene(page, 'play');
    const restarted = await getSnapshot(page);
    if (restarted.questionIndex !== 0 || restarted.score !== 0) {
      throw new Error(`Restart failed: ${JSON.stringify(restarted)}`);
    }

    await desktopCtx.close();

    // =========================================================================
    // PASS 2: MOBILE PORTRAIT (390x844) — TOUCH & ZERO-CLIP VERIFICATION
    // =========================================================================
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const mPage = await mobileCtx.newPage();
    mPage.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`[mobile console.error] ${msg.text()}`);
    });
    mPage.on('pageerror', (err) => {
      errors.push(`[mobile pageerror] ${err.message}`);
    });

    await mPage.goto(URL, { waitUntil: 'networkidle' });
    await waitForScene(mPage, 'title');

    // Scroll canvas cleanly into view & check zero horizontal overflow
    const stageLoc = mPage.locator('[data-testid="kira-cerdas-phaser-stage"]');
    await stageLoc.scrollIntoViewIfNeeded();
    await mPage.waitForTimeout(200);

    const overflow = await mPage.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
    }));
    if (overflow.scrollW > overflow.clientW + 1) {
      throw new Error(`Mobile horizontal overflow detected: ${JSON.stringify(overflow)}`);
    }

    const mobileCanvasStats = await assertNonBlackCanvas(mPage, 'mobile-title');
    if (mobileCanvasStats.left < -1 || mobileCanvasStats.right > 391 || mobileCanvasStats.width < 260) {
      throw new Error(`Mobile canvas clipped or too small: ${JSON.stringify(mobileCanvasStats)}`);
    }
    await mPage.screenshot({ path: path.join(OUT_DIR, '07-mobile-title.png') });

    // Tap MULA MAIN -> Select -> Tap Tambah
    await clickLogical(mPage, 195, 526);
    await waitForScene(mPage, 'select');
    await clickLogical(mPage, 195, 226); // Tambah card
    await waitForScene(mPage, 'play');
    await assertNonBlackCanvas(mPage, 'mobile-play');
    await mPage.screenshot({ path: path.join(OUT_DIR, '08-mobile-play.png') });

    await mobileCtx.close();

    if (errors.length > 0) {
      throw new Error(`Console/page errors detected:\n${errors.join('\n')}`);
    }

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          consoleErrors: 0,
          desktopCanvas: titleStats,
          mobileCanvas: mobileCanvasStats,
          comboStreakVerified: afterCombo.streak,
          adaptiveTierVerified: afterCombo.adaptiveTier,
          hintVerified: afterWrong.hintVisible,
          numpadVerified: true,
          resultStars: resultSnap.stars,
          resultScore: resultSnap.score,
          localStoragePersisted: true,
          restartVerified: true,
          screenshotsDir: OUT_DIR,
        },
        null,
        2
      )
    );
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    killTree(server);
  }
}

run().catch((err) => {
  console.error('PLAYTEST FAILED:', err);
  process.exit(1);
});
