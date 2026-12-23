import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TMP_DIR = 'D:\\AntigravityStorage\\scratch\\og-tmp';

const OUT_JPG = path.join(ROOT_DIR, 'public', 'og-preview.jpg');
const OUT_FAVICON = path.join(ROOT_DIR, 'public', 'favicon.png');
const OUT_APPLE_ICON = path.join(ROOT_DIR, 'public', 'apple-touch-icon.png');

const MAX_OG_BYTES = 200 * 1024;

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
  if (msPlaywrightDir && fs.existsSync(msPlaywrightDir)) {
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
  throw new Error('Could not find Chromium, Edge, or Chrome executable on host.');
}

const BRAND_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#054A2E"/>
      <stop offset="100%" stop-color="#0A7A4C"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="120" height="120" rx="28" fill="url(#bg)"/>
  <rect x="8" y="8" width="112" height="112" rx="24" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
  <path d="M34 44H58M46 32V56" stroke="#FAF8F3" stroke-width="10" stroke-linecap="round"/>
  <path d="M72 44H94" stroke="#FCD34D" stroke-width="10" stroke-linecap="round"/>
  <path d="M36 74L56 94M56 74L36 94" stroke="#FAF8F3" stroke-width="10" stroke-linecap="round"/>
  <path d="M72 78H94M72 92H94" stroke="#FAF8F3" stroke-width="10" stroke-linecap="round"/>
</svg>`;

const OG_HTML = `<!doctype html>
<html lang="ms">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
    background: linear-gradient(135deg, #053320 0%, #075334 52%, #0A6F45 100%);
    color: #FFFFFF;
    position: relative;
  }
  .dots {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(255,255,255,0.11) 1.5px, transparent 1.5px);
    background-size: 26px 26px;
    pointer-events: none;
  }
  .glow-gold {
    position: absolute;
    top: -150px;
    right: -100px;
    width: 580px;
    height: 580px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(245,166,35,0.28) 0%, rgba(245,166,35,0) 70%);
    pointer-events: none;
  }
  .glow-emerald {
    position: absolute;
    bottom: -160px;
    left: -90px;
    width: 480px;
    height: 480px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(45,212,143,0.22) 0%, rgba(45,212,143,0) 70%);
    pointer-events: none;
  }
  .canvas {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    padding: 30px 42px;
    display: grid;
    grid-template-columns: 1.24fr 0.88fr;
    gap: 28px;
    align-items: center;
  }

  /* Left Column */
  .left {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .brand-row {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: nowrap;
  }
  .logo-wrap {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    border-radius: 11px;
    overflow: hidden;
    box-shadow: 0 8px 18px rgba(0,0,0,0.3);
  }
  .brand-name {
    font-size: 23px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #F4FBF7;
    white-space: nowrap;
  }
  .trust-badge {
    display: inline-flex;
    align-items: center;
    background: #F5A623;
    color: #06281A;
    font-size: 13px;
    font-weight: 900;
    letter-spacing: 0.015em;
    padding: 5px 11px;
    border-radius: 999px;
    white-space: nowrap;
    box-shadow: 0 4px 12px rgba(0,0,0,0.22);
  }
  h1 {
    font-size: 46px;
    line-height: 1.08;
    font-weight: 900;
    letter-spacing: -0.03em;
    color: #FFFFFF;
  }
  h1 .gold {
    color: #FCD34D;
    display: block;
  }
  .sub {
    font-size: 17.5px;
    line-height: 1.4;
    color: #E3F4EB;
    font-weight: 500;
    max-width: 620px;
  }
  .feat-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-top: 2px;
  }
  .feat-card {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    background: rgba(5, 42, 26, 0.78);
    border: 1.5px solid rgba(110, 231, 183, 0.4);
    border-radius: 14px;
    padding: 11px 12px;
  }
  .feat-icon {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 2px;
  }
  .fi-gold { background: rgba(245,166,35,0.22); border: 1.5px solid #FCD34D; color: #FCD34D; }
  .fi-mint { background: rgba(52,211,153,0.2); border: 1.5px solid #6EE7B7; color: #6EE7B7; }
  .feat-title {
    font-size: 14.5px;
    font-weight: 800;
    color: #FFFFFF;
    line-height: 1.22;
  }
  .feat-desc {
    font-size: 13px;
    font-weight: 500;
    color: #D4F0E3;
    line-height: 1.28;
    margin-top: 3px;
  }
  .cta-bar {
    margin-top: 4px;
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    gap: 10px;
    background: #F5A623;
    color: #06281A;
    padding: 12px 22px;
    border-radius: 14px;
    font-size: 17px;
    font-weight: 900;
    letter-spacing: -0.01em;
    box-shadow: 0 6px 0 #A86805, 0 12px 24px rgba(0,0,0,0.3);
  }

  /* Right Column: 3 Complementary Snapshots */
  .right {
    display: flex;
    flex-direction: column;
    gap: 13px;
    justify-content: center;
  }
  .show-card {
    background: #FAF8F3;
    color: #0F291E;
    border-radius: 18px;
    padding: 14px 16px;
    border: 2.5px solid rgba(255,255,255,0.92);
    box-shadow: 0 16px 34px rgba(0,0,0,0.3);
  }
  .show-card.focus {
    border-color: #FCD34D;
    box-shadow: 0 18px 38px rgba(0,0,0,0.34);
  }
  .card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
  }
  .badge-emerald {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: #075334;
    color: #FAF8F3;
    font-size: 13px;
    font-weight: 800;
    padding: 4px 9px;
    border-radius: 8px;
    white-space: nowrap;
  }
  .badge-gold {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: #FEF3C7;
    color: #78350F;
    border: 1px solid #F59E0B;
    font-size: 13px;
    font-weight: 800;
    padding: 4px 9px;
    border-radius: 8px;
    white-space: nowrap;
  }

  /* Game Pills Card */
  .game-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 9px;
  }
  .g-pill {
    background: #E7F4ED;
    border: 1.5px solid #0A6F45;
    color: #063823;
    font-size: 13px;
    font-weight: 800;
    padding: 4px 10px;
    border-radius: 999px;
    white-space: nowrap;
  }
  .g-pill.warm {
    background: #FEF3C7;
    border-color: #D97706;
    color: #78350F;
  }
  .card-caption {
    font-size: 13px;
    font-weight: 700;
    color: #2E4B3E;
    line-height: 1.3;
  }

  /* Video Card */
  .vid-row {
    display: flex;
    align-items: center;
    gap: 13px;
  }
  .vid-thumb {
    width: 96px;
    height: 60px;
    border-radius: 11px;
    background: linear-gradient(135deg, #053320 0%, #0A6F45 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border: 2px solid #075334;
  }
  .play-circle {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: #F5A623;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 10px rgba(0,0,0,0.3);
  }
  .vid-title {
    font-size: 15px;
    font-weight: 900;
    color: #063823;
    line-height: 1.25;
  }
  .vid-sub {
    font-size: 13.5px;
    font-weight: 700;
    color: #2E4B3E;
    margin-top: 3px;
  }

  /* Infographic Visual Card */
  .frac-rows {
    display: flex;
    flex-direction: column;
    gap: 7px;
    margin-bottom: 10px;
  }
  .frac-line {
    display: grid;
    grid-template-columns: 44px 1fr;
    align-items: center;
    gap: 9px;
  }
  .frac-lbl {
    font-size: 16px;
    font-weight: 900;
    color: #063823;
    text-align: right;
  }
  .frac-bar {
    display: grid;
    gap: 4px;
    height: 24px;
  }
  .frac-bar.cols-2 { grid-template-columns: 1fr 1fr; }
  .frac-bar.cols-4 { grid-template-columns: 1fr 1fr 1fr 1fr; }
  .seg-em {
    background: #087246;
    border-radius: 6px;
    border: 1.5px solid #054A2E;
  }
  .seg-gold {
    background: #F5A623;
    border-radius: 6px;
    border: 1.5px solid #B45309;
  }
  .seg-off {
    background: #E2ECE7;
    border-radius: 6px;
    border: 1.5px solid #B9CEC3;
  }
  .tip-strip {
    display: flex;
    align-items: center;
    gap: 7px;
    background: #FEF3C7;
    border: 1.5px solid #F59E0B;
    border-radius: 10px;
    padding: 6px 10px;
    font-size: 13px;
    font-weight: 800;
    color: #78350F;
    margin-bottom: 9px;
  }
  .parent-foot {
    border-top: 1.5px dashed #B9CEC3;
    padding-top: 8px;
    font-size: 13px;
    font-weight: 800;
    color: #075334;
    text-align: center;
  }
</style>
</head>
<body>
  <div class="dots"></div>
  <div class="glow-gold"></div>
  <div class="glow-emerald"></div>

  <div class="canvas">
    <!-- LEFT COLUMN -->
    <div class="left">
      <div class="brand-row">
        <div class="logo-wrap">${BRAND_ICON_SVG}</div>
        <span class="brand-name">KiraCerdas KSSR</span>
        <span class="trust-badge">100% PERCUMA · TIADA IKLAN · TANPA DAFTAR</span>
      </div>

      <h1>
        Matematik Tahun 1–6
        <span class="gold">Jadi Mudah &amp; Seronok!</span>
      </h1>

      <p class="sub">
        Bantu anak lemah &amp; kurang minat Matematik kuasai asas hingga UASA mengikut DSKP KSSR Semakan (BM &amp; DLP).
      </p>

      <div class="feat-grid">
        <div class="feat-card">
          <div class="feat-icon fi-gold">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="11" rx="4"/><path d="M8 11v4M6 13h4"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/><circle cx="18" cy="14" r="1" fill="currentColor"/></svg>
          </div>
          <div>
            <div class="feat-title">55 Game Matematik &amp; 7 Dunia</div>
            <div class="feat-desc">13 Arked (Super Kira Bros, Congkak, Kilat Sifir) + 42 Latih Kemahiran</div>
          </div>
        </div>

        <div class="feat-card">
          <div class="feat-icon fi-mint">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>
          </div>
          <div>
            <div class="feat-title">193 Video Cikgu BM HD</div>
            <div class="feat-desc">48 bab &amp; 145 subtopik KSSR, penerangan langkah demi langkah</div>
          </div>
        </div>

        <div class="feat-card">
          <div class="feat-icon fi-mint">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 17v-5M12 17V7M16 17v-3"/></svg>
          </div>
          <div>
            <div class="feat-title">145 Nota Infografik + Audio</div>
            <div class="feat-desc">8 Makmal interaktif, 192 kad imbas, 29 rumus &amp; 233 kuiz</div>
          </div>
        </div>

        <div class="feat-card">
          <div class="feat-icon fi-gold">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/></svg>
          </div>
          <div>
            <div class="feat-title">6 Set UASA &amp; Panel Ibu Ayah</div>
            <div class="feat-desc">Ujian diagnostik, misi harian, rekod <span style="white-space:nowrap">TP1–TP6</span> &amp; PIN anak</div>
          </div>
        </div>
      </div>

      <div class="cta-bar">
        <span>kiracerdas.pages.dev · Mula Percuma Sekarang</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
      </div>
    </div>

    <!-- RIGHT COLUMN -->
    <div class="right">
      <!-- Card 1: Game & Kembara -->
      <div class="show-card">
        <div class="card-top">
          <span class="badge-emerald">55 GAME · 7 DUNIA · 28 TAHAP</span>
          <span class="badge-gold">
            +50 XP
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#B45309"><polygon points="12,2 15,9 22,9.5 16.5,14 18.2,21 12,17.2 5.8,21 7.5,14 2,9.5 9,9"/></svg>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#B45309"><polygon points="12,2 15,9 22,9.5 16.5,14 18.2,21 12,17.2 5.8,21 7.5,14 2,9.5 9,9"/></svg>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#B45309"><polygon points="12,2 15,9 22,9.5 16.5,14 18.2,21 12,17.2 5.8,21 7.5,14 2,9.5 9,9"/></svg>
          </span>
        </div>
        <div class="game-pills">
          <span class="g-pill">Super Kira Bros</span>
          <span class="g-pill warm">Initial K Genting</span>
          <span class="g-pill">Congkak</span>
          <span class="g-pill warm">Kilat Sifir</span>
          <span class="g-pill">Kafe Kucing Kira</span>
        </div>
        <p class="card-caption">Anak seronok bermain sambil hafal sifir &amp; operasi</p>
      </div>

      <!-- Card 2: Video Cikgu BM HD -->
      <div class="show-card">
        <div class="card-top">
          <span class="badge-emerald">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>
            193 VIDEO BM · HD
          </span>
          <span class="badge-gold">48 Bab KSSR</span>
        </div>
        <div class="vid-row">
          <div class="vid-thumb">
            <div class="play-circle">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#06281A"><polygon points="7,4 20,12 7,20"/></svg>
            </div>
          </div>
          <div>
            <div class="vid-title">DidikTV KPM &amp; Guru KSSR Malaysia</div>
            <div class="vid-sub">Langkah demi langkah, mudah difahami</div>
          </div>
        </div>
      </div>

      <!-- Card 3: Nota Infografik, Makmal & Ibu Ayah -->
      <div class="show-card focus">
        <div class="card-top">
          <span class="badge-emerald">145 INFOGRAFIK + 8 MAKMAL</span>
          <span class="badge-gold">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>
            Audio
          </span>
        </div>
        <div class="frac-rows">
          <div class="frac-line">
            <div class="frac-lbl">1/2</div>
            <div class="frac-bar cols-2">
              <div class="seg-em"></div>
              <div class="seg-off"></div>
            </div>
          </div>
          <div class="frac-line">
            <div class="frac-lbl">2/4</div>
            <div class="frac-bar cols-4">
              <div class="seg-gold"></div>
              <div class="seg-gold"></div>
              <div class="seg-off"></div>
              <div class="seg-off"></div>
            </div>
          </div>
        </div>
        <div class="tip-strip">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#92400E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/></svg>
          <span>Tip Ingat Mudah: 1/2 sama nilai dengan 2/4</span>
        </div>
        <div class="parent-foot">Panel Ibu Ayah: Diagnostik · TP1→TP6 · 6 Set UASA</div>
      </div>
    </div>
  </div>
</body>
</html>`;

function buildIconHtml(size) {
  return `<!doctype html><html><head><meta charset="utf-8" /><style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:${size}px;height:${size}px;overflow:hidden;background:transparent}</style></head><body>${BRAND_ICON_SVG}</body></html>`;
}

function isBaselineJfif(buf) {
  return (
    buf.length >= 4 &&
    buf[0] === 0xff &&
    buf[1] === 0xd8 &&
    buf[2] === 0xff &&
    buf[3] === 0xe0
  );
}

async function main() {
  let browser = null;
  try {
    fs.mkdirSync(TMP_DIR, { recursive: true });
    const tmpPng = path.join(TMP_DIR, 'og-raw.png');
    const tmpJpg = path.join(TMP_DIR, 'og-out.jpg');
    const execPath = findBrowserExecutable();
    browser = await chromium.launch({ executablePath: execPath, headless: true });

    const ogContext = await browser.newContext({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 2,
    });
    const ogPage = await ogContext.newPage();
    await ogPage.setContent(OG_HTML, { waitUntil: 'load' });
    await ogPage.waitForTimeout(200);
    await ogPage.screenshot({ path: tmpPng, fullPage: false });
    await ogContext.close();

    const favContext = await browser.newContext({
      viewport: { width: 192, height: 192 },
      deviceScaleFactor: 1,
    });
    const favPage = await favContext.newPage();
    await favPage.setContent(buildIconHtml(192), { waitUntil: 'load' });
    await favPage.screenshot({ path: OUT_FAVICON, omitBackground: true });
    await favContext.close();

    const appleContext = await browser.newContext({
      viewport: { width: 180, height: 180 },
      deviceScaleFactor: 1,
    });
    const applePage = await appleContext.newPage();
    await applePage.setContent(buildIconHtml(180), { waitUntil: 'load' });
    await applePage.screenshot({ path: OUT_APPLE_ICON, omitBackground: true });
    await appleContext.close();

    let finalQuality = 3;
    let finalBytes = 0;
    for (const q of ['3', '4', '5', '6']) {
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-i',
          tmpPng,
          '-vf',
          'scale=1200:630:flags=lanczos,format=yuvj420p',
          '-pix_fmt',
          'yuvj420p',
          '-map_metadata',
          '-1',
          '-fflags',
          '+bitexact',
          '-q:v',
          q,
          tmpJpg,
        ],
        { stdio: 'pipe' }
      );
      const size = fs.statSync(tmpJpg).size;
      finalQuality = Number(q);
      finalBytes = size;
      if (size <= MAX_OG_BYTES) break;
    }

    const encodedBuf = fs.readFileSync(tmpJpg);
    if (isBaselineJfif(encodedBuf)) {
      fs.writeFileSync(OUT_JPG, encodedBuf);
    } else {
      const fbContext = await browser.newContext({
        viewport: { width: 1200, height: 630 },
        deviceScaleFactor: 1,
      });
      const fbPage = await fbContext.newPage();
      await fbPage.setContent(OG_HTML, { waitUntil: 'load' });
      await fbPage.waitForTimeout(200);
      await fbPage.screenshot({ path: OUT_JPG, type: 'jpeg', quality: 88, fullPage: false });
      await fbContext.close();
      finalBytes = fs.statSync(OUT_JPG).size;
      finalQuality = 88;
    }

    const finalHeader = fs.readFileSync(OUT_JPG).subarray(0, 4).toString('hex');
    const favStat = fs.statSync(OUT_FAVICON);
    const appleStat = fs.statSync(OUT_APPLE_ICON);
    console.log(
      `Generated ${OUT_JPG} (${finalBytes} B, ${(finalBytes / 1024).toFixed(1)} KB, q=${finalQuality}, header=${finalHeader})`
    );
    console.log(
      `Generated icons: ${OUT_FAVICON} (${favStat.size} B), ${OUT_APPLE_ICON} (${appleStat.size} B)`
    );
  } finally {
    await browser?.close().catch(() => {});
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
