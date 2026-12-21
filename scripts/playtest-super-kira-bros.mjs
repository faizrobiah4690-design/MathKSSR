/**
 * 1-Tab Automated Playtest for Super Kira Bros: Lompat Sifir (Phaser 3 Platformer)
 * Verifies:
 *  - Desktop 1280x720 + Mobile 390x844 viewports, 0 console/page errors
 *  - Non-black, unclipped Phaser canvas
 *  - TitleScene -> PlayScene -> Wrong ? block bonk (0 penalty + visual hint) ->
 *    Right ? block bonk (opens locked gate) -> Flagpole victory -> ResultScene -> World 1-2 unlocked
 *  - Mobile touch buttons (>=48px) move & jump Kira cleanly
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4177;
const BASE_URL = `http://127.0.0.1:${PORT}/`;
const GAME_URL = `${BASE_URL}#/quest/arcade/super-kira-bros`;
const OUT_DIR = 'D:\\AntigravityStorage\\scratch\\super-kira-bros-playtest';
fs.mkdirSync(OUT_DIR, { recursive: true });

function findBrowserExecutable() {
  const candidates = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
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
  throw new Error(`Preview server did not start in ${timeoutMs}ms`);
}

async function waitForSnap(page, predicate, label, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const snap = await page.evaluate(() => window.__SUPER_KIRA_BROS__ || null);
    if (snap && predicate(snap)) return snap;
    await page.waitForTimeout(80);
  }
  const latest = await page.evaluate(() => window.__SUPER_KIRA_BROS__ || null);
  throw new Error(`Timed out waiting for ${label}. Latest=${JSON.stringify(latest)}`);
}

async function assertNonBlackCanvas(page, label) {
  const canvasLoc = page.locator('[data-testid="super-kira-bros-stage"] canvas');
  await canvasLoc.waitFor({ state: 'visible', timeout: 10000 });
  const box = await canvasLoc.boundingBox();
  if (!box || box.width < 240 || box.height < 180) {
    throw new Error(`[${label}] Canvas too small or missing: ${JSON.stringify(box)}`);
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
          resolve({ sampled, nonBlack });
        };
        img.src = src;
      }),
    dataUrl
  );
  if (stats.nonBlack < stats.sampled * 0.25) {
    throw new Error(`[${label}] Canvas appears blank/black: ${JSON.stringify(stats)}`);
  }
  return { width: Math.round(box.width), height: Math.round(box.height), ...stats };
}

/**
 * Helper: steer Kira horizontally toward targetX, auto-hopping over pipes/obstacles when blocked.
 */
async function moveToX(page, targetX, tolerance = 10, maxMs = 9500) {
  const start = Date.now();
  let stuckTicks = 0;
  let lastX = -999;

  while (Date.now() - start < maxMs) {
    const snap = await page.evaluate(() => window.__SUPER_KIRA_BROS__);
    if (!snap || snap.scene !== 'PlayScene' || snap.finished) return snap;

    const dx = targetX - snap.playerX;
    if (Math.abs(dx) <= tolerance) {
      await page.keyboard.up('ArrowRight');
      await page.keyboard.up('ArrowLeft');
      await page.waitForTimeout(90);
      return snap;
    }

    const dirKey = dx > 0 ? 'ArrowRight' : 'ArrowLeft';
    const oppKey = dx > 0 ? 'ArrowLeft' : 'ArrowRight';
    await page.keyboard.up(oppKey);
    await page.keyboard.down(dirKey);

    if (Math.abs(snap.playerX - lastX) < 3) {
      stuckTicks += 1;
      if (stuckTicks >= 2 && snap.onGround) {
        await page.keyboard.down('Space');
        await page.waitForTimeout(240);
        await page.keyboard.up('Space');
        stuckTicks = 0;
      }
    } else {
      stuckTicks = 0;
    }
    lastX = snap.playerX;
    await page.waitForTimeout(75);
  }

  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('ArrowLeft');
  return page.evaluate(() => window.__SUPER_KIRA_BROS__);
}

async function bonkBlockAt(page, blockX) {
  await moveToX(page, blockX, 7, 8000);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('ArrowLeft');
  await page.waitForTimeout(120);
  await page.keyboard.down('Space');
  await page.waitForTimeout(220);
  await page.keyboard.up('Space');
  await page.waitForTimeout(380);
  return page.evaluate(() => window.__SUPER_KIRA_BROS__);
}

const GATE_BLOCK_XS = [
  [432, 512, 592],
  [1008, 1088, 1168],
  [1544, 1624, 1704],
  [2096, 2176, 2256],
];

async function run() {
  const previewProc = spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vite', 'preview', '--port', String(PORT), '--host', '127.0.0.1', '--strictPort'],
    {
      cwd: process.cwd(),
      stdio: 'ignore',
      shell: process.platform === 'win32',
    }
  );

  const consoleErrors = [];
  const pageErrors = [];
  let browser;

  try {
    await waitForServer(BASE_URL);
    const exe = findBrowserExecutable();
    browser = await chromium.launch({
      headless: true,
      executablePath: exe,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });

    // =====================================================
    // 1. DESKTOP 1280x720 FULL PLAYTHROUGH
    // =====================================================
    const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await desktopCtx.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    await page.goto(GAME_URL, { waitUntil: 'networkidle' });
    await page.evaluate(() => window.localStorage.removeItem('super_kira_bros_v1'));
    await page.reload({ waitUntil: 'networkidle' });

    await waitForSnap(page, (s) => s.scene === 'TitleScene', 'TitleScene');
    const desktopCanvas = await assertNonBlackCanvas(page, 'Desktop TitleScene');
    await page.screenshot({ path: path.join(OUT_DIR, '01-desktop-title.png') });

    // Start World 1-1 via Enter
    await page.keyboard.press('Enter');
    await waitForSnap(page, (s) => s.scene === 'PlayScene', 'PlayScene start');
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT_DIR, '02-desktop-play-start.png') });

    // Run through all 4 Math Gates
    for (let g = 0; g < 4; g += 1) {
      const pre = await page.evaluate(() => window.__SUPER_KIRA_BROS__);
      const choices = pre.activeChoices;
      const answer = pre.activeAnswer;
      const rightIdx = choices.indexOf(answer);
      const wrongIdx = choices.findIndex((c) => c !== answer);

      // Gate 0: deliberately bonk WRONG block first to verify 0 penalty + KSSR hint!
      if (g === 0) {
        const beforeWrongScore = (await moveToX(page, GATE_BLOCK_XS[0][wrongIdx], 8)).score;
        const afterWrong = await bonkBlockAt(page, GATE_BLOCK_XS[0][wrongIdx]);
        if (afterWrong.score < beforeWrongScore) {
          throw new Error(`Score decreased on wrong block: ${beforeWrongScore} -> ${afterWrong.score}`);
        }
        if (!afterWrong.activeHint) {
          throw new Error(
            `Expected KSSR visual hint after bonking wrong block at Gate 0 (targetX=${GATE_BLOCK_XS[0][wrongIdx]}). Snap=${JSON.stringify(afterWrong)}`
          );
        }
        await page.screenshot({ path: path.join(OUT_DIR, '03-desktop-wrong-hint.png') });
      }

      // Bonk RIGHT block (retry up to 3 times if Kira jumped past)
      let cleared = false;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const snap = await bonkBlockAt(page, GATE_BLOCK_XS[g][rightIdx]);
        if (snap.gatesCleared > g) {
          cleared = true;
          break;
        }
      }
      if (!cleared) {
        const latest = await page.evaluate(() => window.__SUPER_KIRA_BROS__);
        throw new Error(`Failed to clear Gate ${g}. Latest=${JSON.stringify(latest)}`);
      }
      if (g === 0) {
        await page.screenshot({ path: path.join(OUT_DIR, '04-desktop-gate-cleared.png') });
      }
    }

    // Run & hop to the Flagpole (x = 2512)
    await moveToX(page, 2520, 24, 12000);
    const resultSnap = await waitForSnap(
      page,
      (s) => s.scene === 'ResultScene',
      'ResultScene after flagpole',
      10000
    );
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(OUT_DIR, '05-desktop-result.png') });

    const savedAfterClear = await page.evaluate(() =>
      JSON.parse(window.localStorage.getItem('super_kira_bros_v1') || '{}')
    );
    if (savedAfterClear.unlockedWorlds < 2) {
      throw new Error(`Expected World 1-2 unlocked after clearing 1-1, got ${JSON.stringify(savedAfterClear)}`);
    }

    // Click/Enter Next World (1-2 Gua Sifir) to verify underground cavern loads cleanly!
    await page.keyboard.press('Enter');
    const w2Snap = await waitForSnap(
      page,
      (s) => s.scene === 'PlayScene' && s.worldId === 'world-1-2',
      'World 1-2 Gua Sifir start'
    );
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT_DIR, '06-desktop-world-1-2.png') });

    await desktopCtx.close();

    // =====================================================
    // 2. MOBILE 390x844 TOUCH CONTROLS & LAYOUT CHECK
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

    await mPage.goto(GAME_URL, { waitUntil: 'networkidle' });
    await waitForSnap(mPage, (s) => s.scene === 'TitleScene', 'Mobile TitleScene');
    const mobileCanvas = await assertNonBlackCanvas(mPage, 'Mobile TitleScene');
    await mPage.screenshot({ path: path.join(OUT_DIR, '07-mobile-title.png') });

    // Check touch buttons >= 48px
    for (const tid of ['mario-btn-left', 'mario-btn-right', 'mario-btn-jump']) {
      const b = await mPage.getByTestId(tid).boundingBox();
      if (!b || b.width < 48 || b.height < 48) {
        throw new Error(`Mobile touch button ${tid} smaller than 48px: ${JSON.stringify(b)}`);
      }
    }

    // Tap canvas start button area or press Enter, then hold mobile right + jump buttons!
    await mPage.keyboard.press('Enter');
    const mStart = await waitForSnap(mPage, (s) => s.scene === 'PlayScene', 'Mobile PlayScene');

    const rightBtn = mPage.getByTestId('mario-btn-right');
    const jumpBtn = mPage.getByTestId('mario-btn-jump');
    await rightBtn.dispatchEvent('pointerdown', { pointerType: 'touch' });
    await mPage.waitForTimeout(500);
    await jumpBtn.dispatchEvent('pointerdown', { pointerType: 'touch' });
    await mPage.waitForTimeout(160);
    await jumpBtn.dispatchEvent('pointerup', { pointerType: 'touch' });
    await mPage.waitForTimeout(240);
    await rightBtn.dispatchEvent('pointerup', { pointerType: 'touch' });

    const mAfter = await mPage.evaluate(() => window.__SUPER_KIRA_BROS__);
    if (mAfter.playerX <= mStart.playerX + 35) {
      throw new Error(`Mobile touch controls did not move player: ${mStart.playerX} -> ${mAfter.playerX}`);
    }
    await mPage.screenshot({ path: path.join(OUT_DIR, '08-mobile-play.png') });

    await mobileCtx.close();

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(
        `Console/Page errors detected: console=${JSON.stringify(consoleErrors)} page=${JSON.stringify(pageErrors)}`
      );
    }

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          desktopCanvas,
          mobileCanvas,
          world1Result: {
            score: resultSnap.score,
            coins: resultSnap.coins,
            stars: resultSnap.stars,
            unlockedWorlds: savedAfterClear.unlockedWorlds,
          },
          world2Loaded: w2Snap.worldId,
          mobilePlayerMoved: `${mStart.playerX} -> ${mAfter.playerX}`,
          consoleErrors: 0,
          pageErrors: 0,
          screenshots: OUT_DIR,
        },
        null,
        2
      )
    );
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (previewProc && !previewProc.killed) {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', String(previewProc.pid), '/T', '/F'], { stdio: 'ignore' });
      } else {
        previewProc.kill('SIGTERM');
      }
    }
  }
}

run().catch((err) => {
  console.error('PLAYTEST FAILED:', err);
  process.exit(1);
});
