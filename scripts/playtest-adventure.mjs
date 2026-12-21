import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = 'D:\\AntigravityStorage\\scratch\\kira-cerdas-adventure-playtest';
const PORT = 4181;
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
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview server did not respond on ${url}`);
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
    return { ok: nonBlack > 1500 && buckets.size >= 5, nonBlack, distinctBuckets: buckets.size };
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

async function waitForReadyAdventure(page, timeoutMs = 8000) {
  await page.waitForFunction(
    () =>
      window.__KIRA_CERDAS_PHASER__ &&
      window.__KIRA_CERDAS_PHASER__.scene === 'adventure-play' &&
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

  const server = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    {
      cwd: ROOT_DIR,
      env: { ...process.env, NODE_OPTIONS: '--max-old-space-size=2048' },
      stdio: 'ignore',
    }
  );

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
    // PASS 1: DESKTOP (1280x720) — FULL ADVENTURE WORLD + BOSS BATTLE LOOP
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

    // Click DUNIA KEMBARA (5 BOSS) button (logical 195, 600)
    await clickLogical(page, 195, 600);
    await waitForScene(page, 'adventure-map');
    const mapStats = await assertNonBlackCanvas(page, 'desktop-adv-map');
    const initialMap = await getSnapshot(page);
    if (initialMap.adventureUnlockedCount !== 1) {
      throw new Error(`Expected unlockedCount=1 initially, got ${initialMap.adventureUnlockedCount}`);
    }
    await page.screenshot({ path: path.join(OUT_DIR, '01-adv-map-desktop.png') });

    // Enter World 1: Pulau Tambah (logical 195, 122)
    await clickLogical(page, 195, 122);
    await waitForScene(page, 'adventure-play');
    await assertNonBlackCanvas(page, 'desktop-adv-trail');
    await page.screenshot({ path: path.join(OUT_DIR, '02-adv-trail-desktop.png') });

    // Clear all 4 trail obstacles via 1-4 hotkeys
    for (let i = 0; i < 4; i++) {
      await waitForReadyAdventure(page);
      const snap = await getSnapshot(page);
      const idx = snap.choices.indexOf(snap.answer);
      if (idx < 0) throw new Error(`Answer ${snap.answer} missing in choices ${snap.choices}`);
      await page.keyboard.press(String(idx + 1));
      await page.waitForFunction(
        (prevIdx) =>
          window.__KIRA_CERDAS_PHASER__ &&
          window.__KIRA_CERDAS_PHASER__.questionIndex > prevIdx &&
          !window.__KIRA_CERDAS_PHASER__.inputLocked,
        snap.questionIndex,
        { timeout: 8000 }
      );
    }

    // Verify we entered Boss Phase with 3 HP!
    await waitForReadyAdventure(page);
    const bossEntry = await getSnapshot(page);
    if (!bossEntry.inBossPhase || bossEntry.bossHp !== 3) {
      throw new Error(`Expected inBossPhase=true and bossHp=3, got ${JSON.stringify(bossEntry)}`);
    }
    await page.screenshot({ path: path.join(OUT_DIR, '03-adv-boss-desktop.png') });

    // Intentionally miss once during Boss fight -> verify Knowledge Shield + Visual Hint + 0 score penalty
    const scoreBeforeMiss = bossEntry.score;
    const wrongIdx = bossEntry.choices.findIndex((c) => c !== bossEntry.answer);
    await page.keyboard.press(String(wrongIdx + 1));
    await page.waitForFunction(
      () => window.__KIRA_CERDAS_PHASER__ && window.__KIRA_CERDAS_PHASER__.hintVisible === true,
      undefined,
      { timeout: 5000 }
    );
    await page.waitForTimeout(150);
    const afterShield = await getSnapshot(page);
    if (!afterShield.shieldActivated || !afterShield.hintVisible || afterShield.score !== scoreBeforeMiss) {
      throw new Error(`Shield/hint check failed: ${JSON.stringify(afterShield)}`);
    }
    await page.screenshot({ path: path.join(OUT_DIR, '04-adv-boss-shield-hint.png') });

    // Switch to Numpad mode ('n') and defeat the 3-HP Boss!
    await page.keyboard.press('n');
    await page.waitForFunction(
      () => window.__KIRA_CERDAS_PHASER__ && window.__KIRA_CERDAS_PHASER__.inputStyle === 'numpad',
      undefined,
      { timeout: 5000 }
    );

    for (let hit = 0; hit < 4; hit++) {
      const s = await getSnapshot(page);
      if (s.scene === 'result') break;
      await waitForReadyAdventure(page);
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
    if (resultSnap.stars < 2 || resultSnap.adventureUnlockedCount !== 2) {
      throw new Error(`Expected >=2 stars & unlockedCount=2, got ${JSON.stringify(resultSnap)}`);
    }
    await assertNonBlackCanvas(page, 'desktop-adv-result');
    await page.screenshot({ path: path.join(OUT_DIR, '05-adv-result-desktop.png') });

    // Return to Adventure World Map (logical 195, 576) -> confirm World 2 unlocked!
    await clickLogical(page, 195, 576);
    await waitForScene(page, 'adventure-map');
    const unlockedMap = await getSnapshot(page);
    if (unlockedMap.adventureUnlockedCount !== 2) {
      throw new Error(`Map did not reflect World 2 unlock: ${JSON.stringify(unlockedMap)}`);
    }
    await page.screenshot({ path: path.join(OUT_DIR, '06-adv-map-unlocked.png') });

    // Verify localStorage saved Adventure progression
    const savedRaw = await page.evaluate(() => window.localStorage.getItem('kiracerdas_phaser_v1'));
    const saved = savedRaw ? JSON.parse(savedRaw) : null;
    if (!saved?.adventure || saved.adventure.unlockedCount !== 2 || !saved.adventure.worlds['pulau-tambah']?.cleared) {
      throw new Error(`Adventure localStorage incomplete: ${savedRaw}`);
    }

    await desktopCtx.close();

    // =========================================================================
    // PASS 2: MOBILE PORTRAIT (390x844) — TOUCH + ZERO OVERFLOW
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
    await mPage.locator('[data-testid="kira-cerdas-phaser-stage"]').scrollIntoViewIfNeeded();
    await mPage.waitForTimeout(180);

    // Open Dunia Kembara on mobile
    await clickLogical(mPage, 195, 600);
    await waitForScene(mPage, 'adventure-map');
    const overflow = await mPage.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
    }));
    if (overflow.scrollW > overflow.clientW + 1) {
      throw new Error(`Mobile overflow detected: ${JSON.stringify(overflow)}`);
    }
    const mobileMapStats = await assertNonBlackCanvas(mPage, 'mobile-adv-map');
    if (mobileMapStats.left < -1 || mobileMapStats.right > 391 || mobileMapStats.width < 260) {
      throw new Error(`Mobile canvas clipped: ${JSON.stringify(mobileMapStats)}`);
    }
    await mPage.screenshot({ path: path.join(OUT_DIR, '07-adv-mobile-map.png') });

    // Tap Pulau Tambah -> Play on mobile
    await clickLogical(mPage, 195, 122);
    await waitForScene(mPage, 'adventure-play');
    await assertNonBlackCanvas(mPage, 'mobile-adv-play');
    await mPage.screenshot({ path: path.join(OUT_DIR, '08-adv-mobile-play.png') });

    await mobileCtx.close();

    if (errors.length > 0) {
      throw new Error(`Console/page errors detected:\n${errors.join('\n')}`);
    }

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          consoleErrors: 0,
          desktopMapCanvas: mapStats,
          mobileMapCanvas: mobileMapStats,
          bossPhaseReached: true,
          shieldAndHintVerified: true,
          bossDefeatedViaNumpad: true,
          world2Unlocked: resultSnap.adventureUnlockedCount === 2,
          resultStars: resultSnap.stars,
          resultScore: resultSnap.score,
          localStoragePersisted: true,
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
  console.error('ADVENTURE PLAYTEST FAILED:', err);
  process.exit(1);
});
