import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const ARTIFACT_DIR =
  process.env.QA_ARTIFACT_DIR ||
  'D:\\AntigravityStorage\\scratch\\mathkssr-qa';

const PREVIEW_PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}/`;

const ROUTES = [
  '#/',
  '#/tuition',
  '#/tuition/add_regrouping',
  '#/curriculum',
  '#/quest',
  '#/quest/w0-s1',
  '#/quest/w3-s2',
  '#/quest/arcade',
  '#/quest/arcade/kira-epal',
  '#/quest/arcade/congkak',
  '#/quest/arcade/batu-seremban',
  '#/quest/arcade/sudoku-mini',
  '#/quest/arcade/arena-ox',
  '#/quest/mastery-games',
  '#/quest/play/rumah-nombor',
  '#/quest/mission',
  '#/chapter/y1-c1',
  '#/chapter/y6-c2',
  '#/labs',
  '#/uasa',
  '#/vault',
  '#/mastery',
  '#/guide',
  '#/about',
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

  // Also scan ms-playwright for any chromium-* directory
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

async function waitForServer(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Preview server did not respond at ${url} within ${timeoutMs}ms`);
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

function assert(cond, message) {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

async function navigateAndWait(page, hashRoute) {
  await page.evaluate((h) => {
    window.location.hash = h;
  }, hashRoute);
  await page.waitForTimeout(350);
  await page.waitForLoadState('networkidle').catch(() => {});
  // Wait for any React.lazy Suspense spinner inside <main> to settle
  const spinner = page.locator('main [role="status"] svg.animate-spin');
  if ((await spinner.count()) > 0) {
    await spinner.first().waitFor({ state: 'detached', timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(150);
  }
}

async function scrollAndCheckMediaAndOverflow(page, route, label) {
  // Scroll down gradually to trigger lazy images
  const docHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= docHeight; y += 500) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(80);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);

  // Check horizontal overflow
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert(
    overflow.scrollWidth <= overflow.innerWidth,
    `Horizontal overflow on ${route} (${label}): scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`
  );

  // Check visible images
  const imgIssues = await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll('img')).filter((img) => {
      const rect = img.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((res) => {
              img.addEventListener('load', res, { once: true });
              img.addEventListener('error', res, { once: true });
              setTimeout(res, 4000);
            })
      )
    );
    return imgs
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => ({ src: img.getAttribute('src'), complete: img.complete, naturalWidth: img.naturalWidth }));
  });
  assert(
    imgIssues.length === 0,
    `Broken visible <img> on ${route} (${label}): ${JSON.stringify(imgIssues)}`
  );

  // Check visible videos metadata loaded (error === null && readyState >= 1)
  const vidIssues = await page.evaluate(async () => {
    const videos = Array.from(document.querySelectorAll('video')).filter((v) => {
      const rect = v.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    await Promise.all(
      videos.map((v) =>
        v.readyState >= 1 || v.error
          ? Promise.resolve()
          : new Promise((res) => {
              v.addEventListener('loadedmetadata', res, { once: true });
              v.addEventListener('error', res, { once: true });
              setTimeout(res, 5000);
            })
      )
    );
    return videos
      .filter((v) => v.error !== null || v.readyState < 1)
      .map((v) => ({
        src: v.getAttribute('src'),
        error: v.error ? v.error.message || v.error.code : null,
        readyState: v.readyState,
      }));
  });
  assert(
    vidIssues.length === 0,
    `Broken visible <video> on ${route} (${label}): ${JSON.stringify(vidIssues)}`
  );

  // Check zero raw frac( or mixed( leaks in innerText
  const rawLeak = await page.evaluate(() => {
    const txt = document.body.innerText || '';
    const fracMatch = txt.match(/frac\(/i);
    const mixedMatch = txt.match(/mixed\(/i);
    const lazimMatch = txt.match(/lazim\(/i);
    if (fracMatch || mixedMatch || lazimMatch) {
      const idx = (fracMatch || mixedMatch || lazimMatch).index ?? 0;
      return txt.slice(Math.max(0, idx - 30), idx + 60);
    }
    return null;
  });
  assert(rawLeak === null, `Raw math token leak on ${route} (${label}): "${rawLeak}"`);
}

async function assertChapterNoteInfographics(page, route, label) {
  await page.waitForTimeout(250);
  const res = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('[data-testid="note-infographic"]'));
    const bad = cards.filter((card) => {
      const svg = card.querySelector('svg');
      if (!svg) return true;
      const r = svg.getBoundingClientRect();
      return !(r.width > 0 && r.height > 0);
    });
    return {
      count: cards.length,
      badCount: bad.length,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    };
  });
  assert(
    res.count >= 3,
    `Expected >=3 [data-testid="note-infographic"] cards on ${route} (${label}), got ${res.count}`
  );
  assert(
    res.badCount === 0,
    `${res.badCount}/${res.count} note infographics missing visible SVG on ${route} (${label})`
  );
  assert(
    res.scrollWidth <= res.innerWidth,
    `Horizontal overflow on ${route} (${label}): scrollWidth=${res.scrollWidth} > innerWidth=${res.innerWidth}`
  );
}

async function assertChapterVideosBm(page, route, label) {
  await page.locator('[role="tab"]', { hasText: /Video Pelajaran|Video Lessons/i }).click();
  await page.waitForTimeout(300);
  const vidTabSpinner = page.locator('main [role="status"] svg.animate-spin');
  if ((await vidTabSpinner.count()) > 0) {
    await vidTabSpinner.first().waitFor({ state: 'detached', timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
  const check = await page.evaluate(() => {
    const panel = document.querySelector('main [role="tabpanel"]') || document.querySelector('main');
    const txt = panel?.innerText || '';
    const hasBmBadge = /Bahasa Melayu/i.test(txt);
    const hasDoubleDot = /·\s*·/.test(txt);
    return { hasBmBadge, hasDoubleDot };
  });
  assert(check.hasBmBadge, `Missing "Bahasa Melayu" badge on ${route}#videos (${label})`);
  assert(!check.hasDoubleDot, `Double-dot metadata artifact found on ${route}#videos (${label})`);
  await scrollAndCheckMediaAndOverflow(page, `${route}#videos`, label);
}

async function testVideoPlayPause(page, route) {
  const playBtn = page.locator('button', { hasText: /Mainkan Klip|Play Clip/i }).first();
  const count = await playBtn.count();
  if (count === 0) return;

  await playBtn.scrollIntoViewIfNeeded();
  await playBtn.click();
  await page.waitForTimeout(350);

  const playingState = await page.evaluate(() => {
    const videos = Array.from(document.querySelectorAll('video'));
    return videos.some((v) => !v.paused && v.error === null);
  });
  assert(playingState, `Video did not play when Play button clicked on ${route}`);

  const pauseBtn = page.locator('button', { hasText: /Jeda Klip|Pause Clip/i }).first();
  if ((await pauseBtn.count()) > 0) {
    await pauseBtn.click();
    await page.waitForTimeout(200);
    const allPaused = await page.evaluate(() =>
      Array.from(document.querySelectorAll('video')).every((v) => v.paused)
    );
    assert(allPaused, `Video did not pause when Pause button clicked on ${route}`);
  }
}

async function collectAxeViolations(page, route, themeLabel) {
  const results = await new AxeBuilder({ page }).analyze();
  const bad = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious'
  );
  return {
    total: results.violations.length,
    bad: bad.map((v) => ({
      route,
      theme: themeLabel,
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        failureSummary: n.failureSummary,
      })),
    })),
  };
}

async function setLanguage(page, langCode) {
  const label = langCode === 'bm' ? 'BM' : 'EN';
  const btn = page.locator('header [role="group"] button', { hasText: label }).first();
  await btn.click();
  await page.waitForTimeout(150);
  const expectedHtmlLang = langCode === 'bm' ? 'ms' : 'en';
  const actualHtmlLang = await page.evaluate(() => document.documentElement.lang);
  assert(
    actualHtmlLang === expectedHtmlLang,
    `Expected <html lang="${expectedHtmlLang}">, got "${actualHtmlLang}"`
  );
}

async function setTheme(page, targetTheme) {
  const current = await page.evaluate(() => document.documentElement.getAttribute('data-theme') || 'light');
  if (current !== targetTheme) {
    const themeBtn = page.locator('header button[aria-label*="tema" i], header button[aria-label*="theme" i]').first();
    await themeBtn.click();
    await page.waitForTimeout(150);
  }
  const after = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  assert(after === targetTheme, `Expected data-theme="${targetTheme}", got "${after}"`);
}

async function main() {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  const executablePath = findBrowserExecutable();
  console.log(`Using browser: ${executablePath}`);

  const previewProc = spawn(
    process.platform === 'win32' ? 'cmd.exe' : 'npx',
    process.platform === 'win32'
      ? ['/c', 'npx', 'vite', 'preview', '--port', String(PREVIEW_PORT), '--strictPort', '--host', '127.0.0.1']
      : ['vite', 'preview', '--port', String(PREVIEW_PORT), '--strictPort', '--host', '127.0.0.1'],
    {
      cwd: ROOT_DIR,
      stdio: 'pipe',
      windowsHide: true,
    }
  );

  let serverStderr = '';
  previewProc.stderr?.on('data', (d) => {
    serverStderr += d.toString();
  });

  let browser = null;
  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];

  try {
    await waitForServer(BASE_URL);
    console.log(`Preview server ready at ${BASE_URL}`);

    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    });

    // Single sequential tab
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(`[${page.url()}] ${msg.text()}`);
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(`[${page.url()}] ${err.message}`);
    });
    page.on('response', (res) => {
      if (res.status() >= 400) {
        httpErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });

    // 1. Desktop Light BM across all routes + screenshot 1
    await setTheme(page, 'light');
    await setLanguage(page, 'bm');
    const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

    await navigateAndWait(page, '#/');
    await scrollAndCheckMediaAndOverflow(page, '#/', 'desktop-light-bm');
    await testVideoPlayPause(page, '#/');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const shot1 = path.join(ARTIFACT_DIR, 'home-desktop-light-bm.png');
    await page.screenshot({ path: shot1, fullPage: false });
    console.log(`Saved ${shot1}`);

    await navigateAndWait(page, '#/guide');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const shotGuideLight = path.join(ARTIFACT_DIR, 'guide-desktop-light-bm.png');
    await page.screenshot({ path: shotGuideLight, fullPage: false });
    console.log(`Saved ${shotGuideLight}`);

    for (const r of ROUTES.slice(1)) {
      await navigateAndWait(page, r);
      await scrollAndCheckMediaAndOverflow(page, r, 'desktop-light-bm');
    }

    // 1b. Arcade Hub & Quest Hub Light BM Screenshots + Arcade E2E (Desktop 1280x800 Light BM)
    await navigateAndWait(page, '#/quest');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    const shotQuestHub = path.join(ARTIFACT_DIR, 'quest-hub-map-desktop-light.png');
    await page.screenshot({ path: shotQuestHub, fullPage: false });
    console.log(`Saved ${shotQuestHub}`);

    await navigateAndWait(page, '#/quest/arcade');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    const arcadeCards = page.locator('#quest-panel-arcade article');
    const initialCardCount = await arcadeCards.count();
    assert(initialCardCount === 13, `Expected 13 arcade game cards on #/quest/arcade, got ${initialCardCount}`);
    const shotArcadeHub = path.join(ARTIFACT_DIR, 'arcade-hub-desktop-light.png');
    await page.screenshot({ path: shotArcadeHub, fullPage: false });
    console.log(`Saved ${shotArcadeHub}`);

    // Click an age filter tab and verify filtering works, then click All again
    const filterGroup = page.locator('#quest-panel-arcade [role="group"]').first();
    const heritageFilterBtn = filterGroup
      .locator('button', { hasText: /Tradisional MY|MY Heritage/i })
      .first();
    await heritageFilterBtn.click();
    await page.waitForTimeout(150);
    const heritageCount = await arcadeCards.count();
    assert(heritageCount === 2, `Expected 2 heritage arcade cards after filtering, got ${heritageCount}`);
    const allFilterBtn = filterGroup.locator('button', { hasText: /Semua|All/i }).first();
    await allFilterBtn.click();
    await page.waitForTimeout(150);
    const restoredCount = await arcadeCards.count();
    assert(restoredCount === 13, `Expected 13 arcade cards after resetting filter to All, got ${restoredCount}`);

    // Arena OX Desktop Light BM screenshot + E2E interaction
    await navigateAndWait(page, '#/quest/arcade/arena-ox');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    const shotArenaOx = path.join(ARTIFACT_DIR, 'arena-ox-desktop-light.png');
    await page.screenshot({ path: shotArenaOx, fullPage: false });
    console.log(`Saved ${shotArenaOx}`);

    const oxPadBtn = page.locator('button[aria-label*="Pilih O" i], button[aria-label*="Choose O" i]').first();
    assert((await oxPadBtn.count()) > 0, 'Arena OX O-pad button did not render');
    await oxPadBtn.click();
    await page.waitForTimeout(200);
    const oxFeedbackText = await page.evaluate(() => document.body.innerText);
    assert(
      /Tepat sekali|Kurang tepat|Kombo Mahkota Emas|Spot on|Not quite|Golden Crown Combo/i.test(oxFeedbackText),
      'Arena OX feedback did not render after clicking O zone'
    );

    // 2. Screenshot 3: chapter-y1-notes-desktop.png, chapter-y6-notes-desktop.png, chapter-y6-videos-desktop.png
    await navigateAndWait(page, '#/chapter/y1-c1');
    await assertChapterNoteInfographics(page, '#/chapter/y1-c1', 'desktop-light-bm');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    const shotY1NotesDesktop = path.join(ARTIFACT_DIR, 'chapter-y1-notes-desktop.png');
    await page.screenshot({ path: shotY1NotesDesktop, fullPage: false });
    console.log(`Saved ${shotY1NotesDesktop}`);
    await assertChapterVideosBm(page, '#/chapter/y1-c1', 'desktop-light-bm');

    await navigateAndWait(page, '#/chapter/y6-c2');
    await assertChapterNoteInfographics(page, '#/chapter/y6-c2', 'desktop-light-bm');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    const shot3 = path.join(ARTIFACT_DIR, 'chapter-y6-desktop-light.png');
    await page.screenshot({ path: shot3, fullPage: false });
    console.log(`Saved ${shot3}`);
    const shotY6NotesDesktop = path.join(ARTIFACT_DIR, 'chapter-y6-notes-desktop.png');
    await page.screenshot({ path: shotY6NotesDesktop, fullPage: false });
    console.log(`Saved ${shotY6NotesDesktop}`);

    // Test video play/pause inside BrollPlayer on chapter page
    await testVideoPlayPause(page, '#/chapter/y6-c2');

    // Switch to Video Pelajaran tab, check BM badge/no double-dots/overflow/media/axe, and capture screenshot
    await assertChapterVideosBm(page, '#/chapter/y6-c2', 'desktop-light-bm');
    const vidDesktopAxe = await collectAxeViolations(page, '#/chapter/y6-c2#videos', 'light');
    assert(
      vidDesktopAxe.bad.length === 0,
      `Axe critical/serious violations on #/chapter/y6-c2#videos (desktop light): ${JSON.stringify(vidDesktopAxe.bad)}`
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const shotVideosDesktop = path.join(ARTIFACT_DIR, 'chapter-y6-videos-desktop.png');
    await page.screenshot({ path: shotVideosDesktop, fullPage: false });
    console.log(`Saved ${shotVideosDesktop}`);
    await page.locator('[role="tab"]', { hasText: /Nota Visual|Visual Notes/i }).click();
    await page.waitForTimeout(150);

    // Mark chapter notes as read via inline Semakan Faham Mini (2-3 Q Understanding Check)
    const markReadBtn = page
      .locator('button', {
        hasText: /Semak Faham & Selesai Nota|Check Understanding & Complete|Tandakan Nota Selesai|Mark Notes Complete/i,
      })
      .first();
    if (await markReadBtn.count() > 0 && await markReadBtn.isEnabled()) {
      await markReadBtn.click();
      await page.waitForTimeout(150);
      const recallHeading = page.locator('text=/Semakan Faham Mini|Quick Understanding Check/i').first();
      assert((await recallHeading.count()) > 0, 'Quick Understanding Check did not open on Mark Notes Complete');
      let recallPassed = false;
      for (let qStep = 0; qStep < 3; qStep++) {
        let stepRight = false;
        for (const letter of ['A', 'B', 'C', 'D']) {
          const recallOpt = page
            .locator('header button')
            .filter({ has: page.locator('span', { hasText: new RegExp(`^${letter}$`) }) })
            .first();
          if ((await recallOpt.count()) === 0) continue;
          if (!(await recallOpt.isEnabled())) {
            stepRight = true;
            break;
          }
          await recallOpt.click();
          await page.waitForTimeout(80);
          const confirmRecallBtn = page
            .locator('header button', { hasText: /Sahkan Jawapan|Confirm Answer/i })
            .first();
          if ((await confirmRecallBtn.count()) > 0 && (await confirmRecallBtn.isEnabled())) {
            await confirmRecallBtn.click();
            await page.waitForTimeout(150);
          }
          const confirmed = await page
            .locator('text=/Kefahaman disahkan|Understanding confirmed/i')
            .count();
          if (confirmed > 0) {
            recallPassed = true;
            stepRight = true;
            break;
          }
          const nextStepBtn = page
            .locator('header button', { hasText: /Soalan Seterusnya|Next Check/i })
            .first();
          if ((await nextStepBtn.count()) > 0) {
            await nextStepBtn.click();
            await page.waitForTimeout(120);
            stepRight = true;
            break;
          }
        }
        if (recallPassed || !stepRight) break;
      }
      assert(recallPassed, 'Could not complete Notes Understanding Check on #/chapter/y6-c2');
    }

    // Switch to Worked Examples & reveal steps
    await page.locator('[role="tab"]', { hasText: /Jalan Kira|Worked Steps/i }).click();
    await page.waitForTimeout(150);
    const revealAllBtn = page.locator('button', { hasText: /Tunjuk Semua Langkah|Show All Steps/i }).first();
    if ((await revealAllBtn.count()) > 0) {
      await revealAllBtn.click();
    } else {
      const revealNextBtn = page.locator('button', { hasText: /Tunjuk Langkah Seterusnya|Reveal Next Step/i }).first();
      if ((await revealNextBtn.count()) > 0) await revealNextBtn.click();
    }
    await page.waitForTimeout(150);
    await scrollAndCheckMediaAndOverflow(page, '#/chapter/y6-c2#examples', 'desktop-light-bm');

    // Switch to Tips & verify ChapterVisualGuide SVG + capture screenshot
    await page.locator('[role="tab"]', { hasText: /Tip & KBAT|Tips & HOTS/i }).click();
    await page.waitForTimeout(200);
    const tipsText = await page.evaluate(() => document.body.innerText);
    assert(tipsText.includes('KBAT') || tipsText.includes('HOTS'), 'Tips & KBAT content did not render');
    const guideSvgCount = await page.locator('main svg[role="img"]').count();
    assert(guideSvgCount > 0, 'ChapterVisualGuide SVG did not render on #/chapter/y6-c2 Tab 3');
    await scrollAndCheckMediaAndOverflow(page, '#/chapter/y6-c2#tips', 'desktop-light-bm');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const shotTips = path.join(ARTIFACT_DIR, 'chapter-y6-tips-visual.png');
    await page.screenshot({ path: shotTips, fullPage: false });
    console.log(`Saved ${shotTips}`);

    // Verify w3-s2 Warm-Up in Light BM (NO "tekan jari", grid skip-count prompt present) + capture screenshot
    await navigateAndWait(page, '#/quest/w3-s2');
    await scrollAndCheckMediaAndOverflow(page, '#/quest/w3-s2#warmup', 'desktop-light-bm');
    const w3s2Text = await page.evaluate(() => document.body.innerText);
    assert(!/tekan jari|tap each finger/i.test(w3s2Text), 'w3-s2 Warm-Up unexpectedly showed finger prompt');
    assert(/baris demi baris|skip-count/i.test(w3s2Text), 'w3-s2 Warm-Up did not show grid skip-count prompt');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const shotW3S2 = path.join(ARTIFACT_DIR, 'w3-s2-warmup.png');
    await page.screenshot({ path: shotW3S2, fullPage: false });
    console.log(`Saved ${shotW3S2}`);
    await navigateAndWait(page, '#/chapter/y6-c2');
    await page.locator('[role="tab"]', { hasText: /Tip & KBAT|Tips & HOTS/i }).click();
    await page.waitForTimeout(150);

    // Switch to Flashcards & flip + master
    await page.locator('[role="tab"]', { hasText: /Kad Imbas|Flashcards/i }).click();
    await page.waitForTimeout(150);
    const flipCard = page.locator('[role="button"][aria-pressed]').first();
    await flipCard.click();
    await page.waitForTimeout(150);
    const pressedAfter = await flipCard.getAttribute('aria-pressed');
    assert(pressedAfter === 'true', 'Flashcard did not flip on click');
    const knowBtn = page.locator('button', { hasText: /Sudah Kuasai|Mark Mastered/i }).first();
    if ((await knowBtn.count()) > 0) {
      await knowBtn.click();
      await page.waitForTimeout(150);
    }

    // Switch to Quiz & complete all questions (handles 1 retry-with-hint on first wrong)
    await page.locator('[role="tab"]', { hasText: /Latihan Topikal|Practice Quiz/i }).click();
    await page.waitForTimeout(150);
    for (let step = 0; step < 12; step++) {
      const retryVisible = await page.locator('button', { hasText: /Cuba Lagi|Try Again/i }).count();
      if (retryVisible > 0) break;

      const optBtns = page.locator('main section button').filter({ has: page.locator('span', { hasText: /^[A-D]$/ }) });
      await optBtns.first().click();
      await page.waitForTimeout(100);

      const submitBtn = page.locator('button', { hasText: /Semak Jawapan|Check Answer/i });
      await submitBtn.click();
      await page.waitForTimeout(150);

      let nextOrFinish = page.locator('button', {
        hasText: /Soalan Seterusnya|Lihat Keputusan|Next Question|View Results/i,
      });
      if ((await nextOrFinish.count()) === 0) {
        // First wrong triggers retry-with-hint: pick second enabled option & re-check
        const secondOpt = optBtns.nth(1);
        if ((await secondOpt.count()) > 0 && (await secondOpt.isEnabled())) {
          await secondOpt.click();
          await page.waitForTimeout(100);
          await submitBtn.click();
          await page.waitForTimeout(150);
        }
        nextOrFinish = page.locator('button', {
          hasText: /Soalan Seterusnya|Lihat Keputusan|Next Question|View Results/i,
        });
      }

      const feedbackText = await page.evaluate(() => document.body.innerText);
      assert(
        /Mengapa jawapan ini betul|Why is this right/i.test(feedbackText),
        'Quiz feedback explanation did not appear after checking answer'
      );

      await nextOrFinish.click();
      await page.waitForTimeout(150);
    }
    const quizSummaryVisible = await page.locator('button', { hasText: /Cuba Lagi|Try Again/i }).count();
    assert(quizSummaryVisible > 0, 'Quiz did not complete to score summary');

    // 3. Language BM -> EN + Theme Light -> Dark verification + Screenshot 2
    await navigateAndWait(page, '#/');
    const bmHero = await page.locator('h1').first().innerText();
    await setLanguage(page, 'en');
    const enHero = await page.locator('h1').first().innerText();
    assert(bmHero !== enHero, 'Hero H1 did not translate when switching BM -> EN');
    assert(/Guide Struggling Students Step-by-Step to Grade A|KSSR Math foundations|Master KSSR Mathematics/i.test(enHero), `Unexpected EN hero text: ${enHero}`);

    // Verify chapter title translates too (no mixed-language leak)
    await navigateAndWait(page, '#/chapter/y6-c2');
    const enChapHeading = await page.locator('h1').first().innerText();
    assert(!/Bahagian|Nombor Bulat|Pecahan Tahun/i.test(enChapHeading), `Possible BM leak in EN chapter heading: ${enChapHeading}`);

    await navigateAndWait(page, '#/');
    await setTheme(page, 'dark');
    const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    assert(lightBg !== darkBg, `Body background did not change between Light (${lightBg}) and Dark (${darkBg})`);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const shot2 = path.join(ARTIFACT_DIR, 'home-desktop-dark-en.png');
    await page.screenshot({ path: shot2, fullPage: false });
    console.log(`Saved ${shot2}`);

    await navigateAndWait(page, '#/guide');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const shotGuideDark = path.join(ARTIFACT_DIR, 'guide-desktop-dark-en.png');
    await page.screenshot({ path: shotGuideDark, fullPage: false });
    console.log(`Saved ${shotGuideDark}`);

    // Verify y1-c1 and y6-c2 infographics + BM video badges in Desktop Dark
    await navigateAndWait(page, '#/chapter/y1-c1');
    await assertChapterNoteInfographics(page, '#/chapter/y1-c1', 'desktop-dark-en');
    await assertChapterVideosBm(page, '#/chapter/y1-c1', 'desktop-dark-en');
    await navigateAndWait(page, '#/chapter/y6-c2');
    await assertChapterNoteInfographics(page, '#/chapter/y6-c2', 'desktop-dark-en');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const shotY6NotesDark = path.join(ARTIFACT_DIR, 'chapter-y6-notes-dark.png');
    await page.screenshot({ path: shotY6NotesDark, fullPage: false });
    console.log(`Saved ${shotY6NotesDark}`);
    await assertChapterVideosBm(page, '#/chapter/y6-c2', 'desktop-dark-en');

    // 4. Labs E2E + Screenshot 4 (labs-fractions-desktop-dark.png)
    await navigateAndWait(page, '#/labs');
    const labBtns = page.locator('section[aria-label="Select Lab"] button, section[aria-label="Pilih Makmal"] button');
    const labCount = await labBtns.count();
    assert(labCount === 8, `Expected 8 lab selector buttons, got ${labCount}`);
    for (let i = 0; i < labCount; i++) {
      await labBtns.nth(i).click();
      await page.waitForTimeout(120);
      await scrollAndCheckMediaAndOverflow(page, `#/labs#${i}`, 'desktop-dark-en');
    }
    // Select FractionLab + Year 6 preset (fresh default is Year 1 halves/quarters) and test Area-Grid mode
    await labBtns.nth(1).click();
    await page.waitForTimeout(150);
    const year6Preset = page.locator('main button', { hasText: /^(Year 6|Tahun 6)$/i }).first();
    if ((await year6Preset.count()) > 0) {
      await year6Preset.click();
      await page.waitForTimeout(150);
    }
    const areaGridBtn = page.locator('button', { hasText: /Multiply|Area Grid|Grid Luas/i }).first();
    await areaGridBtn.click();
    await page.waitForTimeout(200);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const shot4 = path.join(ARTIFACT_DIR, 'labs-fractions-desktop-dark.png');
    await page.screenshot({ path: shot4, fullPage: false });
    console.log(`Saved ${shot4}`);

    // 5. UASA E2E
    await navigateAndWait(page, '#/uasa');
    const startExamBtn = page.locator('button', { hasText: /Start Assessment|Mula Pentaksiran/i }).first();
    await startExamBtn.click();
    await page.waitForTimeout(200);
    await scrollAndCheckMediaAndOverflow(page, '#/uasa#active', 'desktop-dark-en');
    const firstUasaOpt = page.locator('main article button').first();
    await firstUasaOpt.click();
    await page.waitForTimeout(100);
    await page.locator('button', { hasText: /Submit Paper|Hantar Kertas Jawapan/i }).click();
    await page.waitForTimeout(200);
    const confirmDialog = page.locator('[role="dialog"]').first();
    assert((await confirmDialog.count()) > 0, 'UASA submit confirmation dialog did not open');
    await confirmDialog.locator('button', { hasText: /Yes, Submit Now|Ya, Hantar Sekarang/i }).click();
    await page.waitForTimeout(250);
    await scrollAndCheckMediaAndOverflow(page, '#/uasa#review', 'desktop-dark-en');
    const reviewText = await page.evaluate(() => document.body.innerText);
    assert(/Marking Scheme|Skema Pemarkahan/i.test(reviewText), 'UASA review marking scheme did not render');

    // 6. Vault E2E (search glossary)
    await navigateAndWait(page, '#/vault');
    await page.locator('[role="tab"]', { hasText: /Glossary|Glosari/i }).click();
    await page.waitForTimeout(150);
    const searchInput = page.locator('input[type="search"]').first();
    await searchInput.fill('fraction');
    await page.waitForTimeout(150);
    await scrollAndCheckMediaAndOverflow(page, '#/vault#glossary', 'desktop-dark-en');
    const vaultText = await page.evaluate(() => document.body.innerText);
    assert(/Fraction|Numerator/i.test(vaultText), 'Vault glossary search did not display expected matches');

    // 7. Mastery E2E (verify localStorage progress reflected)
    await navigateAndWait(page, '#/mastery');
    await scrollAndCheckMediaAndOverflow(page, '#/mastery', 'desktop-dark-en');
    const storedRaw = await page.evaluate(() => {
      try {
        const keys = Object.keys(localStorage);
        return keys.map((k) => ({ k, v: localStorage.getItem(k) }));
      } catch {
        return [];
      }
    });
    assert(storedRaw.length > 0, 'Expected localStorage progress keys to be populated');
    const masteryText = await page.evaluate(() => document.body.innerText);
    assert(!/Complete at least 1 chapter quiz/i.test(masteryText), 'Mastery page still shows zero quiz activity despite completing y6-c2 quiz');

    // 7b. Quest E2E: map -> warmup -> wrong answer Hint 1 visual coach -> Unlock All -> Boss w6-s4
    await navigateAndWait(page, '#/quest');
    await scrollAndCheckMediaAndOverflow(page, '#/quest', 'desktop-dark-en');
    await navigateAndWait(page, '#/quest/w0-s1');
    await scrollAndCheckMediaAndOverflow(page, '#/quest/w0-s1#warmup', 'desktop-dark-en');
    const startWarmupBtn = page.locator('button', { hasText: /Got It! Let's Play|Faham! Mula Main/i }).first();
    if ((await startWarmupBtn.count()) > 0) {
      await startWarmupBtn.click();
      await page.waitForTimeout(150);
    }
    await scrollAndCheckMediaAndOverflow(page, '#/quest/w0-s1', 'desktop-dark-en');
    const hintBtn = page.locator('button', { hasText: /Visual Hint|Bantuan Visual/i });
    await hintBtn.click();
    await page.waitForTimeout(150);
    const questTextAfterHint = await page.evaluate(() => document.body.innerText);
    assert(/Visual Clue|Petunjuk Visual/i.test(questTextAfterHint), 'Quest Hint 1 visual clue did not appear');
    // Toggle Unlock All (via Parent/Teacher PIN gate) & open Grand Boss w6-s4
    await navigateAndWait(page, '#/quest');
    const unlockSwitch = page.locator('button[role="switch"]').first();
    const isChecked = await unlockSwitch.getAttribute('aria-checked');
    if (isChecked !== 'true') {
      await unlockSwitch.click();
      await page.waitForTimeout(150);
      const pinDialog = page.locator('[role="dialog"]').first();
      if ((await pinDialog.count()) > 0) {
        const mathCheck = pinDialog.locator('input[type="text"], input[inputmode="numeric"]').first();
        if (await mathCheck.count() > 0 && (await pinDialog.locator('input[type="password"]').count()) >= 2) {
          await mathCheck.fill('84');
          const pwInputs = pinDialog.locator('input[type="password"]');
          await pwInputs.nth(0).fill('1234');
          await pwInputs.nth(1).fill('1234');
        } else {
          await pinDialog.locator('input[type="password"]').first().fill('1234');
        }
        await pinDialog.locator('button[type="submit"]').click();
        await page.waitForTimeout(200);
      }
    }
    await navigateAndWait(page, '#/quest/w6-s4');
    const bossWarmupBtn = page.locator('button', { hasText: /Got It! Let's Play|Faham! Mula Main/i }).first();
    if ((await bossWarmupBtn.count()) > 0) {
      await bossWarmupBtn.click();
      await page.waitForTimeout(150);
    }
    await scrollAndCheckMediaAndOverflow(page, '#/quest/w6-s4', 'desktop-dark-en');
    const bossText = await page.evaluate(() => document.body.innerText);
    assert(/Boss Shield|Perisai Boss/i.test(bossText), 'Boss Shield HUD did not render on w6-s4');

    // 7c. Congkak Desktop Dark EN screenshot + E2E interaction
    await navigateAndWait(page, '#/quest/arcade/congkak');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    const shotCongkakDark = path.join(ARTIFACT_DIR, 'congkak-desktop-dark.png');
    await page.screenshot({ path: shotCongkakDark, fullPage: false });
    console.log(`Saved ${shotCongkakDark}`);

    const congkakBefore = await page.evaluate(() => document.body.innerText);
    const congkakHoleBtn = page
      .locator('button[aria-label*="Player 1 Hole" i]:not([disabled]), button[aria-label*="Pemain 1 Lubang" i]:not([disabled])')
      .first();
    assert((await congkakHoleBtn.count()) > 0, 'Playable Congkak hole button did not render');
    await congkakHoleBtn.click();
    await page.waitForTimeout(450);
    const congkakAfter = await page.evaluate(() => document.body.innerText);
    assert(
      congkakAfter !== congkakBefore,
      'Congkak board/text did not update after clicking a playable hole'
    );

    // 8. Axe-core accessibility audit on key pages in BOTH Light and Dark modes
    const axeRoutes = [
      '#/',
      '#/tuition',
      '#/tuition/add_regrouping',
      '#/quest',
      '#/quest/w0-s1',
      '#/quest/w3-s2',
      '#/quest/arcade',
      '#/quest/arcade/congkak',
      '#/quest/arcade/arena-ox',
      '#/quest/mastery-games',
      '#/chapter/y6-c2',
      '#/labs',
      '#/uasa',
      '#/guide',
      '#/about',
    ];
    const axeCounts = [];
    const axeBadAll = [];
    for (const themeMode of ['light', 'dark']) {
      await setTheme(page, themeMode);
      for (const ar of axeRoutes) {
        await navigateAndWait(page, ar);
        const { total, bad } = await collectAxeViolations(page, ar, themeMode);
        axeBadAll.push(...bad);
        axeCounts.push(`${ar}[${themeMode}]:${bad.length}-crit/ser(total=${total})`);
      }
    }
    console.log('Axe audit summary:', axeCounts.join(', '));

    // 9. Mobile 390x844 audit across ALL routes in Light BM + Screenshot 5
    await page.setViewportSize({ width: 390, height: 844 });
    await setTheme(page, 'light');
    await setLanguage(page, 'bm');
    for (const r of ROUTES) {
      await navigateAndWait(page, r);
      await scrollAndCheckMediaAndOverflow(page, r, 'mobile-390-light-bm');
    }
    await navigateAndWait(page, '#/');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    const shot5 = path.join(ARTIFACT_DIR, 'home-mobile-390.png');
    await page.screenshot({ path: shot5, fullPage: false });
    console.log(`Saved ${shot5}`);

    await navigateAndWait(page, '#/guide');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    const shotGuideMobile = path.join(ARTIFACT_DIR, 'guide-mobile-390.png');
    await page.screenshot({ path: shotGuideMobile, fullPage: false });
    console.log(`Saved ${shotGuideMobile}`);

    await navigateAndWait(page, '#/quest/arcade');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    const shotArcadeMobile = path.join(ARTIFACT_DIR, 'arcade-mobile-390.png');
    await page.screenshot({ path: shotArcadeMobile, fullPage: false });
    console.log(`Saved ${shotArcadeMobile}`);

    await navigateAndWait(page, '#/chapter/y1-c1');
    await assertChapterNoteInfographics(page, '#/chapter/y1-c1', 'mobile-390-light-bm');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const shotY1NotesMobile = path.join(ARTIFACT_DIR, 'chapter-y1-notes-mobile.png');
    await page.screenshot({ path: shotY1NotesMobile, fullPage: false });
    console.log(`Saved ${shotY1NotesMobile}`);
    await assertChapterVideosBm(page, '#/chapter/y1-c1', 'mobile-390-light-bm');

    await navigateAndWait(page, '#/chapter/y6-c2');
    await assertChapterNoteInfographics(page, '#/chapter/y6-c2', 'mobile-390-light-bm');
    await assertChapterVideosBm(page, '#/chapter/y6-c2', 'mobile-390-light-bm');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const shotVideosMobile = path.join(ARTIFACT_DIR, 'chapter-y6-videos-mobile.png');
    await page.screenshot({ path: shotVideosMobile, fullPage: false });
    console.log(`Saved ${shotVideosMobile}`);

    if (axeBadAll.length > 0) {
      throw new Error(
        `Axe critical/serious violations found:\n${JSON.stringify(axeBadAll, null, 2)}`
      );
    }

    // Final error gates
    const errorSummary = [];
    if (httpErrors.length > 0) errorSummary.push(`HTTP >=400 errors (${httpErrors.length}): ${httpErrors.join(' | ')}`);
    if (consoleErrors.length > 0) errorSummary.push(`Console errors (${consoleErrors.length}): ${consoleErrors.join(' | ')}`);
    if (pageErrors.length > 0) errorSummary.push(`Page errors (${pageErrors.length}): ${pageErrors.join(' | ')}`);
    assert(errorSummary.length === 0, errorSummary.join('\n'));

    console.log('ALL_CHECKS_PASSED');
    console.log(`CONSOLE_ERRORS=0 PAGE_ERRORS=0 HTTP_ERRORS=0`);
    console.log(`ROUTES_VERIFIED=${ROUTES.length} VIEWPORTS=1280x800,390x844 THEMES=light,dark LANGS=bm,en`);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    killProcessTree(previewProc);
    if (serverStderr.trim()) {
      // Only log if non-empty and not just normal shutdown
      console.log('Preview stderr:', serverStderr.trim().slice(0, 400));
    }
  }
}

main().catch((err) => {
  console.error('VERIFY_FAILED:', err);
  process.exit(1);
});
