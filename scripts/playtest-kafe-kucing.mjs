/**
 * 1-Tab Automated 3D Playtest & Visual QC for Kafe Kucing Kira 3D
 * Verifies:
 *  - Desktop 1280x720 + Mobile 390x844 (sequential, 1 tab/context at a time)
 *  - 0 console errors, 0 page errors, 0 WebGL context loss / webglError
 *  - Option 1 Locked Gate (0/8, no WebGL mount) + real Parent/Teacher PIN unlock
 *  - Non-black WebGL canvas (>25% non-black pixels)
 *  - @axe-core/playwright on locked gate, unlocked #/hadiah-kafe, and #/ (0 critical/serious)
 *  - Real order solving across ALL 4 math stations (fraction, measurement, array, money)
 *  - RM balance increase + localStorage kafe_kucing_kira_v1 totalOrdersServed >= 4
 *  - Cat petting (lastPettedCatId), Decor purchase & placement (placedDecorCount >= 1)
 *  - Ambiance switching (morning -> teatime -> starlight) & camera presets (overview, counter, cats, decor)
 *  - Cat Lounge tab + Rush 90s mode start check + HomePage 2-card Student Reward spotlight
 *  - Mobile 390x844 zero horizontal overflow (scrollWidth <= 391) & >= 44px station button targets
 *  - Stitches 3x2 contact-sheet.png into D:\AntigravityStorage\scratch\kafe-kucing-playtest\
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import AxeBuilder from '@axe-core/playwright';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4179;
const BASE_URL = `http://127.0.0.1:${PORT}/`;
const GAME_URL = `${BASE_URL}#/hadiah-kafe`;
const OUT_DIR = 'D:\\AntigravityStorage\\scratch\\kafe-kucing-playtest';
const ROOT_DIR = path.resolve(
  path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
  '..'
);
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

async function waitForKafe(page, predicate, label, timeoutMs = 25000) {
  const start = Date.now();
  let lastErr = null;
  while (Date.now() - start < timeoutMs) {
    try {
      const snap = await page.evaluate(() => {
        const h = window.__KAFE_KUCING__;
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
    await page.waitForTimeout(150);
  }
  const latest = await page
    .evaluate(() => (window.__KAFE_KUCING__ ? window.__KAFE_KUCING__.getSnapshot() : null))
    .catch(() => null);
  throw new Error(
    `Timed out waiting for ${label}. Latest=${JSON.stringify(latest)} lastErr=${
      lastErr ? lastErr.message : 'none'
    }`
  );
}

async function waitFrames(page, count = 6) {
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

async function analyzeCanvasNonBlack(
  page,
  canvasLoc,
  label,
  minWidth = 220,
  minHeight = 160,
  minRatio = 0.25
) {
  await canvasLoc.waitFor({ state: 'visible', timeout: 15000 });
  const box = await canvasLoc.boundingBox();
  if (!box || box.width < minWidth || box.height < minHeight) {
    throw new Error(
      `[${label}] Canvas too small or missing: ${JSON.stringify(box)} (min ${minWidth}x${minHeight})`
    );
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
    throw new Error(
      `[${label}] Canvas appears blank/black: ratio=${stats.ratio.toFixed(3)} ${JSON.stringify(stats)}`
    );
  }
  return {
    width: Math.round(box.width),
    height: Math.round(box.height),
    ...stats,
    ratio: Number(stats.ratio.toFixed(3)),
  };
}

async function runAxe(page, label) {
  const results = await new AxeBuilder({ page }).analyze();
  const criticalSerious = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious'
  );
  const moderateMinor = results.violations.filter(
    (v) => v.impact !== 'critical' && v.impact !== 'serious'
  );
  return {
    label,
    criticalSeriousCount: criticalSerious.length,
    criticalSerious: criticalSerious.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 4).map((n) => n.target.join(' ')),
    })),
    moderateMinorCount: moderateMinor.length,
    moderateMinor: moderateMinor.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.length,
    })),
  };
}

async function unlockViaPin(page) {
  await page.getByTestId('kafe-pin-unlock-trigger').click();
  await page.getByTestId('kafe-pin-form').waitFor({ state: 'visible', timeout: 8000 });
  await page.getByTestId('kafe-parent-check').fill('84');
  await page.getByTestId('kafe-pin-input').fill('2468');
  await page.getByTestId('kafe-pin-confirm').fill('2468');
  await page.getByTestId('kafe-pin-submit').click();
  await page.getByTestId('kafe-game-root').waitFor({ state: 'visible', timeout: 15000 });
}

function parseRmText(text) {
  const m = String(text || '').match(/RM\s*([\d.,]+)/i);
  return m ? Number(m[1].replace(/,/g, '')) : NaN;
}

async function solveFractionOrder(page, capturePath) {
  const filterBtn = page.getByRole('button', { name: /^(Pecahan|Fractions)$/i });
  await filterBtn.click();
  await page.locator('[data-testid="kafe-slice-0"]').waitFor({ state: 'visible', timeout: 8000 });

  const info = await page.evaluate(() => {
    const slices = document.querySelectorAll('[data-testid^="kafe-slice-"]');
    const totalSlices = slices.length;
    const text = document.querySelector('[data-testid="kafe-game-root"]')?.innerText || '';
    const match = text.match(/(\d+)\s*\/\s*(\d+)/);
    return { totalSlices, match: match ? [Number(match[1]), Number(match[2])] : null, snippet: text.slice(0, 400) };
  });
  assert(info.match && info.totalSlices > 0, `Could not parse fraction target: ${JSON.stringify(info)}`);
  const [num, den] = info.match;
  const targetSlices = Math.round((num * info.totalSlices) / den);
  for (let i = 0; i < targetSlices; i += 1) {
    await page.getByTestId(`kafe-slice-${i}`).click();
  }
  if (capturePath) {
    await page.evaluate(() => {
      document.querySelector('[data-testid="kafe-game-root"]')?.scrollIntoView({ block: 'start' });
    });
    await waitFrames(page, 6);
    await page.screenshot({ path: capturePath });
  }
  await page.getByTestId('kafe-submit-btn').click();
  await page.getByTestId('kafe-feedback').waitFor({ state: 'visible', timeout: 8000 });
  const fb = await page.getByTestId('kafe-feedback').innerText();
  assert(/\+RM/i.test(fb), `Fraction order was not accepted: ${fb}`);
  return { num, den, totalSlices: info.totalSlices, targetSlices, fb };
}

async function solveMeasurementOrder(page) {
  const filterBtn = page.getByRole('button', { name: /^(Sukatan|Measure)$/i });
  await filterBtn.click();
  await page.locator('[data-testid^="kafe-scoop-"]').first().waitFor({ state: 'visible', timeout: 8000 });

  const info = await page.evaluate(() => {
    const rootText = document.querySelector('[data-testid="kafe-game-root"]')?.innerText || '';
    const targetMatch = rootText.match(/(?:Sasaran|Target):\s*([\d.]+)\s*(ml|g|kg|L)/i);
    const scoops = Array.from(document.querySelectorAll('[data-testid^="kafe-scoop-"]'))
      .map((el) => Number((el.getAttribute('data-testid') || '').replace('kafe-scoop-', '')))
      .filter((n) => Number.isFinite(n) && n > 0)
      .sort((a, b) => b - a);
    return { targetMatch: targetMatch ? [Number(targetMatch[1]), targetMatch[2]] : null, scoops };
  });
  assert(info.targetMatch && info.scoops.length > 0, `Could not parse measurement target: ${JSON.stringify(info)}`);
  let [val, unit] = info.targetMatch;
  let target = val;
  if (unit.toLowerCase() === 'kg' || unit.toLowerCase() === 'l') target = Math.round(val * 1000);

  let rem = target;
  for (const s of info.scoops) {
    while (rem >= s) {
      await page.getByTestId(`kafe-scoop-${s}`).click();
      rem -= s;
    }
  }
  assert(rem === 0, `Measurement scoop combination left remainder=${rem} for target=${target}`);
  await page.getByTestId('kafe-submit-btn').click();
  await page.getByTestId('kafe-feedback').waitFor({ state: 'visible', timeout: 8000 });
  const fb = await page.getByTestId('kafe-feedback').innerText();
  assert(/\+RM/i.test(fb), `Measurement order was not accepted: ${fb}`);
  return { target, unit, scoops: info.scoops, fb };
}

async function solveArrayOrder(page) {
  const filterBtn = page.getByRole('button', { name: /^(Sifir|Arrays)$/i });
  await filterBtn.click();
  await page.getByTestId('kafe-rows-inc').waitFor({ state: 'visible', timeout: 8000 });

  const info = await page.evaluate(() => {
    const rootText = document.querySelector('[data-testid="kafe-game-root"]')?.innerText || '';
    const m =
      rootText.match(/Susun tepat\s+(\d+)/i) ||
      rootText.match(/Arrange exactly\s+(\d+)/i);
    return { target: m ? Number(m[1]) : null };
  });
  assert(info.target && info.target > 0, `Could not parse array target: ${JSON.stringify(info)}`);

  // Find valid factor pair (r, c) within 1..9
  let pair = null;
  for (let r = 1; r <= 9; r += 1) {
    if (info.target % r === 0) {
      const c = info.target / r;
      if (c >= 1 && c <= 9) {
        pair = [r, c];
        if (r >= 2 && c >= 2) break;
      }
    }
  }
  assert(pair, `Could not factor array target=${info.target}`);
  const [targetRows, targetCols] = pair;

  // Reset rows/cols to 1 by clicking dec safely, then inc
  for (let i = 0; i < 9; i += 1) {
    const cur = await page.evaluate(() => {
      const txt = document.querySelector('[data-testid="kafe-game-root"]')?.innerText || '';
      const m = txt.match(/(\d+)\s*×\s*(\d+)\s*=\s*(\d+)/);
      return m ? [Number(m[1]), Number(m[2])] : null;
    });
    if (!cur || cur[0] <= 1) break;
    await page.getByTestId('kafe-rows-dec').click();
  }
  for (let i = 0; i < 9; i += 1) {
    const cur = await page.evaluate(() => {
      const txt = document.querySelector('[data-testid="kafe-game-root"]')?.innerText || '';
      const m = txt.match(/(\d+)\s*×\s*(\d+)\s*=\s*(\d+)/);
      return m ? [Number(m[1]), Number(m[2])] : null;
    });
    if (!cur || cur[1] <= 1) break;
    await page.getByTestId('kafe-cols-dec').click();
  }
  for (let i = 1; i < targetRows; i += 1) {
    await page.getByTestId('kafe-rows-inc').click();
  }
  for (let i = 1; i < targetCols; i += 1) {
    await page.getByTestId('kafe-cols-inc').click();
  }

  await page.getByTestId('kafe-submit-btn').click();
  await page.getByTestId('kafe-feedback').waitFor({ state: 'visible', timeout: 8000 });
  const fb = await page.getByTestId('kafe-feedback').innerText();
  assert(/\+RM/i.test(fb), `Array order was not accepted: ${fb}`);
  return { target: info.target, rows: targetRows, cols: targetCols, fb };
}

async function solveMoneyOrder(page) {
  const filterBtn = page.getByRole('button', { name: /^(Wang RM|RM Money)$/i });
  await filterBtn.click();
  await page.locator('[data-testid^="kafe-money-"]').first().waitFor({ state: 'visible', timeout: 8000 });

  const info = await page.evaluate(() => {
    const rootText = document.querySelector('[data-testid="kafe-game-root"]')?.innerText || '';
    const priceM = rootText.match(/(?:Harga Pesanan|Order Price)\s*\n?\s*RM\s*([\d.]+)/i);
    const paidM = rootText.match(/(?:Pelanggan Bayar|Customer Paid)\s*\n?\s*RM\s*([\d.]+)/i);
    const denoms = Array.from(document.querySelectorAll('[data-testid^="kafe-money-"]'))
      .map((el) => Number((el.getAttribute('data-testid') || '').replace('kafe-money-', '')))
      .filter((n) => Number.isFinite(n) && n > 0)
      .sort((a, b) => b - a);
    return {
      priceSen: priceM ? Math.round(Number(priceM[1]) * 100) : null,
      paidSen: paidM ? Math.round(Number(paidM[1]) * 100) : null,
      denoms,
    };
  });
  assert(
    info.priceSen !== null && info.paidSen !== null && info.denoms.length > 0,
    `Could not parse money order: ${JSON.stringify(info)}`
  );
  let rem = info.paidSen - info.priceSen;
  for (const d of info.denoms) {
    while (rem >= d) {
      await page.getByTestId(`kafe-money-${d}`).click();
      rem -= d;
    }
  }
  assert(rem === 0, `Money change combination left remainder=${rem} sen`);
  await page.getByTestId('kafe-submit-btn').click();
  await page.getByTestId('kafe-feedback').waitFor({ state: 'visible', timeout: 8000 });
  const fb = await page.getByTestId('kafe-feedback').innerText();
  assert(/\+RM/i.test(fb), `Money order was not accepted: ${fb}`);
  return { priceSen: info.priceSen, paidSen: info.paidSen, changeSen: info.paidSen - info.priceSen, fb };
}

async function stitchContactSheet(browser, shots, outPath) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1180 } });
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
    c.fillStyle = '#1b1411';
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
      c.fillStyle = '#2d201b';
      c.fillRect(x + pad, y + pad, cellW - pad * 2, cellH - pad * 2);
      c.fillStyle = '#fde68a';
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
      c.strokeStyle = '#5c463d';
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
  const report = {};

  function attachListeners(page, tag) {
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        consoleErrors.push({ tag, text });
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push({ tag, message: String(err.message || err) });
    });
    page.on('load', async () => {
      await page
        .evaluate(() => {
          document.addEventListener(
            'webglcontextlost',
            () => {
              window.__KAFE_WEBGL_LOST__ = (window.__KAFE_WEBGL_LOST__ || 0) + 1;
            },
            true
          );
        })
        .catch(() => {});
    });
  }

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
    attachListeners(page, 'desktop');

    await page.goto(GAME_URL, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });

    // 1a. Locked Gate
    const gate = page.getByTestId('kafe-locked-gate');
    await gate.waitFor({ state: 'visible', timeout: 15000 });
    const gateText = await gate.innerText();
    assert(/0\s*\/\s*8/.test(gateText), `Expected 0/8 in locked gate, got: ${gateText.slice(0, 200)}`);
    const handleWhileLocked = await page.evaluate(() => Boolean(window.__KAFE_KUCING__));
    assert(!handleWhileLocked, 'window.__KAFE_KUCING__ MUST NOT be mounted while locked!');

    const axeLocked = await runAxe(page, 'desktop-locked');
    axeReports.push(axeLocked);
    const shot1 = path.join(OUT_DIR, '01-desktop-locked.png');
    await page.screenshot({ path: shot1 });
    shots.push({ label: '1. Desktop Locked Gate (1280×720)', path: shot1 });

    // 1b. Unlock via Parent/Teacher PIN
    await unlockViaPin(page);
    const initialSnap = await waitForKafe(page, (s) => s.ambiance === 'morning', 'initial morning cafe');
    await waitFrames(page, 10);

    const desktopCanvas = page.locator('[data-testid="kafe-game-root"] canvas').first();
    report.desktopCanvas = await analyzeCanvasNonBlack(page, desktopCanvas, 'desktop-morning', 300, 200, 0.25);

    const axeUnlocked = await runAxe(page, 'desktop-unlocked');
    axeReports.push(axeUnlocked);
    await page.evaluate(() => {
      document.querySelector('[data-testid="kafe-game-root"]')?.scrollIntoView({ block: 'start' });
    });
    await waitFrames(page, 4);
    const shot2 = path.join(OUT_DIR, '02-desktop-cafe-morning.png');
    await page.screenshot({ path: shot2 });
    shots.push({ label: '2. Desktop Café Morning (1280×720)', path: shot2 });

    // 1c. Solve all 4 math stations via real UI clicks
    const initialBalanceText = await page.getByTestId('kafe-rm-balance').innerText();
    const initialBalance = parseRmText(initialBalanceText);

    const shot3 = path.join(OUT_DIR, '03-desktop-math-station.png');
    const fracRes = await solveFractionOrder(page, shot3);
    shots.push({ label: '3. Desktop Math Station (Fraction)', path: shot3 });
    const measRes = await solveMeasurementOrder(page);
    const arrRes = await solveArrayOrder(page);
    const monRes = await solveMoneyOrder(page);

    const finalBalanceText = await page.getByTestId('kafe-rm-balance').innerText();
    const finalBalance = parseRmText(finalBalanceText);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('kafe_kucing_kira_v1') || 'null'));
    assert(finalBalance > initialBalance, `Expected RM balance increase: ${initialBalance} -> ${finalBalance}`);
    assert(stored && stored.totalOrdersServed >= 4, `Expected totalOrdersServed >= 4, got ${JSON.stringify(stored?.totalOrdersServed)}`);
    report.orders = { initialBalance, finalBalance, totalOrdersServed: stored.totalOrdersServed, fracRes, measRes, arrRes, monRes };

    // 1d. Pet the 3D cat
    const beforePet = await page.evaluate(() => window.__KAFE_KUCING__?.getSnapshot());
    await page.getByTestId('kafe-pet-btn').click();
    const afterPet = await waitForKafe(
      page,
      (s) => Boolean(s.lastPettedCatId) && s.lastPetTimestamp > (beforePet?.lastPetTimestamp || 0),
      'cat petted'
    );
    report.petted = { lastPettedCatId: afterPet.lastPettedCatId, lastPetTimestamp: afterPet.lastPetTimestamp };

    // 1e. Decor buy & place + Ambiance & Camera preset cycling
    await page.getByTestId('kafe-tab-decor').click();
    const decorBtn = page.getByRole('button', { name: /Lampu Peri|Fairy Lights|Menara Kucing|Cat Tower/i }).first();
    await decorBtn.waitFor({ state: 'visible', timeout: 8000 });
    await decorBtn.click();
    await waitForKafe(page, (s) => s.placedDecorCount >= 1, 'decor placed');

    for (const ambRe of [/Pagi|Morning/i, /Senja|Teatime|Tea/i, /Malam|Starlight/i]) {
      await page.locator('[aria-label="Suasana kafe"], [aria-label="Café ambiance"]').getByRole('button', { name: ambRe }).click();
      await waitFrames(page, 4);
    }
    const camGroup = page.locator('[aria-label="Sudut kamera"], [aria-label="Camera angle"]');
    const camButtons = camGroup.getByRole('button');
    const camCount = await camButtons.count();
    for (let i = 1; i < camCount; i += 1) {
      await camButtons.nth(i).click();
      await waitFrames(page, 4);
    }
    await camButtons.nth(0).click(); // back to overview
    await waitFrames(page, 10);

    const starlightSnap = await waitForKafe(
      page,
      (s) => s.ambiance === 'starlight' && s.placedDecorCount >= 1 && s.cameraPreset === 'overview',
      'starlight + decor overview'
    );
    report.starlightSnap = starlightSnap;
    report.webglStats = await page.evaluate(() => window.__KAFE_KUCING__?.getStats?.() || null);

    const shot4 = path.join(OUT_DIR, '04-desktop-starlight-decor.png');
    await page.evaluate(() => {
      document.querySelector('[data-testid="kafe-game-root"]')?.scrollIntoView({ block: 'start' });
    });
    await waitFrames(page, 4);
    await page.screenshot({ path: shot4 });
    shots.push({ label: '4. Desktop Starlight & Decor', path: shot4 });

    // 1f. Cat Lounge tab
    await page.getByTestId('kafe-tab-cats').click();
    await page.evaluate(() => {
      document.querySelector('[data-testid="kafe-game-root"]')?.scrollIntoView({ block: 'start' });
    });
    await waitFrames(page, 6);
    const shot5 = path.join(OUT_DIR, '05-desktop-cats-lounge.png');
    await page.screenshot({ path: shot5 });
    shots.push({ label: '5. Desktop Cat Lounge Tab', path: shot5 });

    // 1g. Rush Hour mode start check (clicking Sibuk 90s starts immediately)
    await page.getByTestId('kafe-tab-orders').click();
    await page.getByRole('button', { name: /Sibuk 90s|Rush 90s/i }).click();
    const startRushBtn = page.getByRole('button', { name: /Mula Syif 90s|Start 90s Shift/i });
    if ((await startRushBtn.count()) > 0 && (await startRushBtn.isVisible().catch(() => false))) {
      await startRushBtn.click();
    }
    await page.waitForTimeout(300);
    const rushClockVisible = await page.evaluate(() =>
      /\b0?1:[23]\d\b/.test(document.querySelector('[data-testid="kafe-game-root"]')?.innerText || '')
    );
    assert(rushClockVisible, 'Rush 90s countdown clock did not appear after starting shift!');
    report.rushClockVisible = rushClockVisible;

    const desktopLost = await page.evaluate(() => window.__KAFE_WEBGL_LOST__ || 0);
    if (desktopLost > 0) webglContextLost.push({ tag: 'desktop', count: desktopLost });

    // 1h. HomePage 2-card Student Reward spotlight + axe
    await page.goto(`${BASE_URL}#/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    const homeText = await page.evaluate(() => document.body.innerText);
    assert(/INITIAL K/i.test(homeText) && /Kafe Kucing Kira/i.test(homeText), 'HomePage missing 2-card Student Reward spotlight (INITIAL K + Kafe Kucing Kira)');
    const axeHome = await runAxe(page, 'desktop-home');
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
    attachListeners(mPage, 'mobile');

    await mPage.goto(GAME_URL, { waitUntil: 'domcontentloaded' });
    await mPage.evaluate(() => localStorage.clear());
    await mPage.reload({ waitUntil: 'networkidle' });

    await mPage.getByTestId('kafe-locked-gate').waitFor({ state: 'visible', timeout: 15000 });
    const lockedScrollWidth = await mPage.evaluate(() => document.documentElement.scrollWidth);
    assert(lockedScrollWidth <= 391, `Mobile locked gate horizontal overflow: scrollWidth=${lockedScrollWidth}`);

    await unlockViaPin(mPage);
    await waitForKafe(mPage, (s) => s.ambiance === 'morning', 'mobile cafe');
    await waitFrames(mPage, 10);

    const mobileCanvas = mPage.locator('[data-testid="kafe-game-root"] canvas').first();
    report.mobileCanvas = await analyzeCanvasNonBlack(mPage, mobileCanvas, 'mobile-cafe', 200, 140, 0.25);

    const mobileLayout = await mPage.evaluate(() => {
      const scrollWidth = document.documentElement.scrollWidth;
      const root = document.querySelector('[data-testid="kafe-game-root"]');
      const buttons = root
        ? Array.from(
            root.querySelectorAll(
              '[data-testid^="kafe-scoop-"], [data-testid="kafe-rows-inc"], [data-testid="kafe-rows-dec"], [data-testid="kafe-cols-inc"], [data-testid="kafe-cols-dec"], [data-testid^="kafe-money-"], [data-testid="kafe-submit-btn"], [data-testid="kafe-pet-btn"]'
            )
          )
        : [];
      const buttonIssues = [];
      for (const btn of buttons) {
        const rect = btn.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.height < 43.5 || rect.right > 391 || rect.left < -1) {
          buttonIssues.push({
            testId: btn.getAttribute('data-testid'),
            text: (btn.textContent || '').trim().slice(0, 30),
            w: Math.round(rect.width),
            h: Math.round(rect.height),
            left: Math.round(rect.left),
            right: Math.round(rect.right),
          });
        }
      }
      return { scrollWidth, checkedButtons: buttons.length, buttonIssues };
    });
    report.mobileLayout = mobileLayout;

    const shot6 = path.join(OUT_DIR, '06-mobile-cafe.png');
    await mPage.evaluate(() => {
      document.querySelector('[data-testid="kafe-game-root"]')?.scrollIntoView({ block: 'start' });
    });
    await waitFrames(mPage, 4);
    await mPage.screenshot({ path: shot6 });
    shots.push({ label: '6. Mobile Portrait Café (390×844)', path: shot6 });

    const mobileLost = await mPage.evaluate(() => window.__KAFE_WEBGL_LOST__ || 0);
    if (mobileLost > 0) webglContextLost.push({ tag: 'mobile', count: mobileLost });

    await mobileCtx.close();

    // =====================================================
    // 3. STITCH 3x2 CONTACT SHEET
    // =====================================================
    const sheetPath = path.join(OUT_DIR, 'contact-sheet.png');
    await stitchContactSheet(browser, shots, sheetPath);
    report.contactSheet = sheetPath;

    report.consoleErrors = consoleErrors;
    report.pageErrors = pageErrors;
    report.webglContextLost = webglContextLost;
    report.axeReports = axeReports;
    report.initialSnap = initialSnap;

    const summaryPath = path.join(OUT_DIR, 'report.json');
    fs.writeFileSync(summaryPath, JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));

    // Strict assertions
    const critAxe = axeReports.filter((a) => a.criticalSeriousCount > 0);
    assert(consoleErrors.length === 0, `Console errors: ${JSON.stringify(consoleErrors)}`);
    assert(pageErrors.length === 0, `Page errors: ${JSON.stringify(pageErrors)}`);
    assert(webglContextLost.length === 0, `WebGL context losses: ${JSON.stringify(webglContextLost)}`);
    assert(critAxe.length === 0, `Axe critical/serious violations: ${JSON.stringify(critAxe)}`);
    assert(mobileLayout.scrollWidth <= 391, `Mobile unlocked horizontal overflow: scrollWidth=${mobileLayout.scrollWidth}`);
    assert(mobileLayout.buttonIssues.length === 0, `Mobile button issues: ${JSON.stringify(mobileLayout.buttonIssues)}`);
  } finally {
    if (browser) await browser.close().catch(() => {});
    killProcessTree(previewProc);
  }
}

main().catch((err) => {
  console.error('PLAYTEST FAILED:', err);
  process.exit(1);
});
