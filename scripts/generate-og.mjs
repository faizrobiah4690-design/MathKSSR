import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TMP_DIR = path.join(ROOT_DIR, '.media-tmp');
const OUT_JPG = path.join(ROOT_DIR, 'public', 'og-preview.jpg');

function findBrowserExecutable() {
  const localAppData = process.env.LOCALAPPDATA || '';
  const candidates = [
    path.join(localAppData, 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe'),
    path.join(localAppData, 'ms-playwright', 'chromium-1255', 'chrome-win', 'chrome.exe'),
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  throw new Error('Could not find Chromium/Edge executable');
}

const HTML = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
    background: linear-gradient(135deg, #063823 0%, #095C3A 52%, #0B7A4B 100%);
    color: #FFFFFF;
    position: relative;
  }
  .dots {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(255,255,255,0.12) 1.5px, transparent 1.5px);
    background-size: 24px 24px;
    pointer-events: none;
  }
  .glow-amber {
    position: absolute;
    top: -120px;
    right: -80px;
    width: 560px;
    height: 560px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(245,166,35,0.28) 0%, rgba(245,166,35,0) 70%);
  }
  .glow-mint {
    position: absolute;
    bottom: -140px;
    left: -80px;
    width: 480px;
    height: 480px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(45,212,143,0.25) 0%, rgba(45,212,143,0) 70%);
  }
  .wrap {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    padding: 34px 52px;
    display: grid;
    grid-template-columns: 1.08fr 0.92fr;
    gap: 36px;
    align-items: center;
  }
  .left {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  .brand-row {
    display: inline-flex;
    align-items: center;
    gap: 14px;
  }
  .logo-box {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    background: #2DD48F;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 10px 24px rgba(0,0,0,0.28);
  }
  .brand-name {
    font-size: 26px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #EEF7F2;
  }
  .kssr-tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    align-self: flex-start;
    background: rgba(255,255,255,0.13);
    border: 1px solid rgba(255,255,255,0.24);
    border-radius: 999px;
    padding: 6px 14px;
    font-size: 14px;
    font-weight: 700;
    color: #FDE68A;
  }
  h1 {
    font-size: 44px;
    line-height: 1.1;
    font-weight: 900;
    letter-spacing: -0.03em;
    color: #FFFFFF;
  }
  h1 .accent {
    color: #FCD34D;
  }
  .sub {
    font-size: 18px;
    line-height: 1.45;
    color: #D9EFE4;
    font-weight: 500;
    max-width: 530px;
  }
  .pills {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .pill {
    background: rgba(6, 56, 35, 0.72);
    border: 1.5px solid rgba(90, 228, 170, 0.45);
    border-radius: 10px;
    padding: 7px 12px;
    font-size: 13px;
    font-weight: 700;
    color: #EEF7F2;
  }
  .cta-bar {
    margin-top: 4px;
    display: inline-flex;
    align-items: center;
    gap: 12px;
    align-self: flex-start;
    background: #F5A623;
    color: #082418;
    padding: 12px 22px;
    border-radius: 14px;
    font-size: 17px;
    font-weight: 900;
    box-shadow: 0 8px 0 #B87206, 0 14px 28px rgba(0,0,0,0.3);
  }

  /* Right playful collage */
  .right {
    position: relative;
    height: 530px;
  }
  .card {
    background: #FAF8F3;
    color: #0F291E;
    border-radius: 22px;
    box-shadow: 0 22px 44px rgba(0,0,0,0.34);
    border: 3px solid rgba(255,255,255,0.85);
    position: absolute;
  }
  .card-mascot {
    top: 10px;
    right: 6px;
    width: 315px;
    padding: 16px 18px;
    transform: rotate(2deg);
    display: flex;
    align-items: center;
    gap: 14px;
    z-index: 3;
  }
  .stars {
    color: #D97706;
    font-size: 17px;
    letter-spacing: 2px;
    font-weight: 900;
  }
  .mascot-title {
    font-size: 16px;
    font-weight: 900;
    color: #087246;
  }
  .mascot-sub {
    font-size: 12.5px;
    font-weight: 700;
    color: #3B5549;
  }

  .card-hands {
    top: 132px;
    left: 0px;
    width: 445px;
    padding: 18px 20px;
    transform: rotate(-1.5deg);
    z-index: 4;
  }
  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .chip-green {
    background: #E5F6EE;
    color: #065534;
    font-size: 12px;
    font-weight: 800;
    padding: 5px 10px;
    border-radius: 8px;
  }
  .chip-amber {
    background: #FEF3DC;
    color: #924D00;
    font-size: 12px;
    font-weight: 800;
    padding: 5px 10px;
    border-radius: 8px;
  }
  .fingers-row {
    display: flex;
    justify-content: center;
    align-items: flex-end;
    gap: 10px;
    padding-top: 8px;
  }
  .finger {
    width: 54px;
    border-radius: 22px 22px 12px 12px;
    border: 2.5px solid #065534;
    border-bottom-width: 5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 7px 4px;
    font-weight: 900;
  }
  .f-done {
    background: #087246;
    color: #FFFFFF;
  }
  .f-next {
    background: #FEF3DC;
    border-color: #C26B04;
    color: #924D00;
    position: relative;
  }
  .f-wait {
    background: #FFFFFF;
    border-color: #CBD5E1;
    color: #64748B;
  }
  .tap-pill {
    position: absolute;
    top: -16px;
    background: #D97706;
    color: #FFFFFF;
    font-size: 10px;
    font-weight: 900;
    padding: 2px 7px;
    border-radius: 999px;
  }
  .nail {
    width: 24px;
    height: 8px;
    border-radius: 999px;
    background: rgba(255,255,255,0.32);
  }
  .f-next .nail, .f-wait .nail {
    background: rgba(15,41,30,0.08);
  }
  .f-num { font-size: 20px; line-height: 1; }
  .f-sub { font-size: 10.5px; opacity: 0.9; }

  .card-frac {
    bottom: 12px;
    left: 16px;
    width: 225px;
    padding: 14px 16px;
    transform: rotate(-2.5deg);
    z-index: 3;
  }
  .frac-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4px;
    margin: 10px 0 6px;
  }
  .fg-cell {
    height: 22px;
    border-radius: 4px;
    border: 1.5px solid #D5E2DA;
    background: #FFFFFF;
  }
  .fg-both { background: #087246; }
  .fg-row { background: #BDEBD4; }
  .fg-col { background: #FDE68A; }

  .card-rm {
    bottom: 24px;
    right: 0px;
    width: 215px;
    padding: 14px 16px;
    transform: rotate(3deg);
    z-index: 5;
  }
  .rm-notes {
    display: flex;
    gap: 8px;
    margin-top: 8px;
  }
  .rm-note {
    flex: 1;
    height: 40px;
    border-radius: 8px;
    color: #FFFFFF;
    font-weight: 900;
    font-size: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 10px rgba(0,0,0,0.14);
  }
</style>
</head>
<body>
  <div class="dots"></div>
  <div class="glow-amber"></div>
  <div class="glow-mint"></div>

  <div class="wrap">
    <div class="left">
      <div class="brand-row">
        <div class="logo-box">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M7 10.5H15M11 6.5V14.5" stroke="#063823" stroke-width="3" stroke-linecap="round"/>
            <path d="M18 10.5H25" stroke="#FEF3DC" stroke-width="3" stroke-linecap="round"/>
            <path d="M8 18.5L14 24.5M14 18.5L8 24.5" stroke="#063823" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M18 20H25M18 23.8H25" stroke="#063823" stroke-width="2.8" stroke-linecap="round"/>
          </svg>
        </div>
        <span class="brand-name">KiraCerdas KSSR</span>
      </div>

      <div class="kssr-tag">★ DSKP KSSR Semakan · Tahun 1–6 · BM &amp; EN (DLP)</div>

      <h1>
        Matematik Sekolah Rendah<br/>
        <span class="accent">Kini Lebih Mudah &amp; Seronok!</span>
      </h1>

      <p class="sub">
        Belajar dari asas mengira jari hingga Juara UASA dengan permainan bertahap, tip visual &amp; makmal interaktif.
      </p>

      <div class="pills">
        <span class="pill">🎮 7 Dunia · 28 Tahap Game</span>
        <span class="pill">🧪 8 Makmal Interaktif</span>
        <span class="pill">📚 48 Bab + UASA</span>
      </div>

      <div class="cta-bar">
        <span>Mula Main Percuma</span>
        <span>→</span>
      </div>
    </div>

    <div class="right">
      <!-- Floating Mascot Card -->
      <div class="card card-mascot">
        <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
          <line x1="32" y1="7" x2="32" y2="15" stroke="#087246" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="32" cy="6" r="4.5" fill="#F5A623"/>
          <rect x="11" y="15" width="42" height="38" rx="13" fill="#FFFFFF" stroke="#087246" stroke-width="3.5"/>
          <rect x="17" y="23" width="30" height="21" rx="7" fill="#E5F6EE"/>
          <path d="M22 31 Q25 27 28 31" stroke="#065534" stroke-width="3" stroke-linecap="round"/>
          <path d="M36 31 Q39 27 42 31" stroke="#065534" stroke-width="3" stroke-linecap="round"/>
          <path d="M26 37 Q32 42 38 37" stroke="#087246" stroke-width="2.8" stroke-linecap="round"/>
          <rect x="6" y="29" width="5" height="10" rx="2.5" fill="#087246"/>
          <rect x="53" y="29" width="5" height="10" rx="2.5" fill="#087246"/>
        </svg>
        <div>
          <div class="stars">★★★</div>
          <div class="mascot-title">Tahniah! +50 XP</div>
          <div class="mascot-sub">Cikgu Kira bimbing langkah demi langkah</div>
        </div>
      </div>

      <!-- Floating Interactive Finger Hands Card -->
      <div class="card card-hands">
        <div class="card-head">
          <span class="chip-green">Simpan di Kepala: 15</span>
          <span class="chip-amber">15 − 5 = ? · Kembara Game</span>
        </div>
        <div class="fingers-row">
          <div class="finger f-done" style="height:82px">
            <div class="nail"></div>
            <div class="f-num">14</div>
            <div class="f-sub">✓ -1</div>
          </div>
          <div class="finger f-done" style="height:94px">
            <div class="nail"></div>
            <div class="f-num">13</div>
            <div class="f-sub">✓ -2</div>
          </div>
          <div class="finger f-done" style="height:102px">
            <div class="nail"></div>
            <div class="f-num">12</div>
            <div class="f-sub">✓ -3</div>
          </div>
          <div class="finger f-next" style="height:94px">
            <span class="tap-pill">TEKAN!</span>
            <div class="nail"></div>
            <div class="f-num">?</div>
            <div class="f-sub">-4</div>
          </div>
          <div class="finger f-wait" style="height:76px">
            <div class="nail"></div>
            <div class="f-num">?</div>
            <div class="f-sub">-5</div>
          </div>
        </div>
      </div>

      <!-- Floating Fraction Area Grid Card -->
      <div class="card card-frac">
        <div style="font-size:13px;font-weight:900;color:#087246;">Grid Luas Pecahan</div>
        <div style="font-size:17px;font-weight:900;color:#0F291E;margin-top:2px;">2/3 × 3/4 = 1/2</div>
        <div class="frac-grid">
          <div class="fg-cell fg-both"></div><div class="fg-cell fg-both"></div><div class="fg-cell fg-both"></div><div class="fg-cell fg-row"></div>
          <div class="fg-cell fg-both"></div><div class="fg-cell fg-both"></div><div class="fg-cell fg-both"></div><div class="fg-cell fg-row"></div>
          <div class="fg-cell fg-col"></div><div class="fg-cell fg-col"></div><div class="fg-cell fg-col"></div><div class="fg-cell"></div>
        </div>
      </div>

      <!-- Floating Ringgit Lab Card -->
      <div class="card card-rm">
        <div style="font-size:13px;font-weight:900;color:#924D00;">Makmal Wang Malaysia</div>
        <div class="rm-notes">
          <div class="rm-note" style="background:#0D9488;">RM50</div>
          <div class="rm-note" style="background:#DC2626;">RM10</div>
          <div class="rm-note" style="background:#059669;">RM5</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

async function main() {
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const tmpPng = path.join(TMP_DIR, 'og-raw.png');
  const execPath = findBrowserExecutable();
  const browser = await chromium.launch({ executablePath: execPath, headless: true });

  try {
    const context = await browser.newContext({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await page.setContent(HTML, { waitUntil: 'load' });
    await page.waitForTimeout(200);
    await page.screenshot({ path: tmpPng, fullPage: false });
  } finally {
    await browser.close();
  }

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      tmpPng,
      '-vf',
      'scale=1200:630:flags=lanczos',
      '-q:v',
      '3',
      OUT_JPG,
    ],
    { stdio: 'inherit' }
  );

  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  const stat = fs.statSync(OUT_JPG);
  console.log(`Generated ${OUT_JPG} (${Math.round(stat.size / 1024)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
