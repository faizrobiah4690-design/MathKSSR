#!/usr/bin/env node
/**
 * KiraCerdas KSSR — Royalty-free Media Curator & Bundler
 * Searches Wikimedia Commons (and Internet Archive PD fallback) for strictly
 * CC0 / Public Domain / CC BY / CC BY-SA images and B-roll videos,
 * transcodes them with ffmpeg into public/media/, verifies with ffprobe,
 * and cleans up .media-tmp.
 *
 * Usage:
 *   node scripts/fetch-media.mjs            # Full fetch, transcode, verify, cleanup
 *   node scripts/fetch-media.mjs --dry-run  # Search & inspect candidates without downloading
 *   node scripts/fetch-media.mjs --keep-tmp # Keep .media-tmp after completion
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TMP_DIR = path.join(ROOT_DIR, '.media-tmp');
const IMAGES_DIR = path.join(ROOT_DIR, 'public', 'media', 'images');
const VIDEOS_DIR = path.join(ROOT_DIR, 'public', 'media', 'videos');

const USER_AGENT = 'KiraCerdas-KSSR-EduApp/1.0 (https://github.com/kiracerdas-kssr; edu-app)';
const REQUEST_DELAY_MS = 1100;

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const KEEP_TMP = args.has('--keep-tmp');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let lastRequestAt = 0;
async function throttledFetch(url, options = {}, retries = 4) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const now = Date.now();
    const wait = REQUEST_DELAY_MS - (now - lastRequestAt);
    if (wait > 0) await sleep(wait);
    lastRequestAt = Date.now();

    const res = await fetch(url, {
      ...options,
      headers: {
        'User-Agent': USER_AGENT,
        ...(options.headers || {}),
      },
    });

    if (res.status === 429 || res.status === 503) {
      const backoff = 1500 * Math.pow(2, attempt);
      console.warn(`  [rate-limit ${res.status}] waiting ${backoff}ms before retry...`);
      await sleep(backoff);
      continue;
    }

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
    }
    return res;
  }
  throw new Error(`Exceeded retries for ${url}`);
}

async function fetchJsonWithRetry(url, retries = 4) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await throttledFetch(url, {}, retries);
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      if (text.toLowerCase().includes('too many requests')) {
        const backoff = 2000 * Math.pow(2, attempt);
        console.warn(`  [api throttle] waiting ${backoff}ms before retry...`);
        await sleep(backoff);
        continue;
      }
      throw new Error(`Invalid JSON from ${url}: ${text.slice(0, 120)}`);
    }
  }
  throw new Error(`Failed JSON parse after retries for ${url}`);
}

function stripHtml(input) {
  if (!input) return '';
  return String(input)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strictly allow only CC0, Public Domain, CC BY, or CC BY-SA.
 * Rejects NC (NonCommercial), ND (NoDerivatives), fair use, copyrighted, or unknown.
 */
function parseAllowedLicense(extmetadata) {
  const rawShort = stripHtml(extmetadata?.LicenseShortName?.value || '');
  const rawName = stripHtml(extmetadata?.License?.value || '');
  const combined = `${rawShort} ${rawName}`.trim();
  const lower = combined.toLowerCase();

  if (!combined) return null;

  if (
    /cc[\s-]*by[\s-]*nc/i.test(combined) ||
    /cc[\s-]*by.*nd/i.test(combined) ||
    lower.includes('noncommercial') ||
    lower.includes('non-commercial') ||
    lower.includes('noderiv') ||
    lower.includes('no-deriv') ||
    lower.includes('fair use') ||
    lower.includes('copyrighted') ||
    lower.includes('all rights reserved') ||
    lower.includes('restricted') ||
    (lower.includes('gfdl') && !lower.includes('cc'))
  ) {
    return null;
  }

  if (/\bcc0\b|\bcc-0\b|cc zero/i.test(combined)) {
    return rawShort || 'CC0 1.0';
  }
  if (/\bpublic domain\b|\bpd-/i.test(combined) || /^pd$/i.test(rawShort)) {
    return rawShort || 'Public domain';
  }
  if (/cc[\s-]*by[\s-]*sa/i.test(combined)) {
    return rawShort || rawName;
  }
  if (/cc[\s-]*by\b/i.test(combined)) {
    return rawShort || rawName;
  }
  return null;
}

function isBadTitle(title, desc = '') {
  const t = `${title} ${desc}`.toLowerCase();
  return (
    t.includes('west wing week') ||
    t.includes('new horizons') ||
    t.includes('nara - ') ||
    t.includes('carlisle indian') ||
    t.includes('army soldiers') ||
    t.includes('marines train') ||
    t.includes('cloister') ||
    t.includes('capital') ||
    t.includes('logo') ||
    t.includes('coat of arms') ||
    t.includes('flag of') ||
    t.includes('signature') ||
    t.includes('1908.') ||
    t.includes('1929.') ||
    t.includes('book_page') ||
    t.includes('masque de femme') ||
    t.includes('schwertlilie') ||
    t.includes('krabbenspinne') ||
    t.includes('agaricales') ||
    t.includes('trametes') ||
    t.includes('bejeweled') ||
    t.includes('water pollution') ||
    t.includes('quelques coins') ||
    t.includes('supertux') ||
    t.includes('cutting - sport') ||
    t.includes('cutting (sport)') ||
    t.includes('angle grinder') ||
    t.includes('stir fry') ||
    t.includes('sapromyza')
  );
}

async function searchWikimedia(query, limit = 15) {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrnamespace: '6',
    gsrsearch: query,
    gsrlimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata|mediatype',
    format: 'json',
  });
  const url = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const data = await fetchJsonWithRetry(url);
  const pages = Object.values(data.query?.pages || {});
  pages.sort((a, b) => (a.index ?? 999) - (b.index ?? 999));
  return pages;
}

async function searchInternetArchiveVideos(query, limit = 10) {
  const params = new URLSearchParams({
    q: `(${query}) AND mediatype:(movies) AND licenseurl:(*publicdomain* OR *zero* OR *licenses/by/* OR *licenses/by-sa/*)`,
    'fl[]': 'identifier,title,creator,licenseurl',
    rows: String(limit),
    page: '1',
    output: 'json',
  });
  const url = `https://archive.org/advancedsearch.php?${params.toString()}`;
  const data = await fetchJsonWithRetry(url);
  return data.response?.docs || [];
}

function matchesAnyKeyword(text, keywords) {
  if (!keywords || keywords.length === 0) return true;
  const lower = text.toLowerCase();
  return keywords.some((kw) => lower.includes(kw.toLowerCase()));
}

async function findImageCandidate(spec, usedUrls) {
  for (const query of spec.queries) {
    let pages = [];
    try {
      pages = await searchWikimedia(query, 15);
    } catch (err) {
      console.warn(`  [warn] Wikimedia search failed for "${query}": ${err.message}`);
      continue;
    }

    for (const page of pages) {
      const title = page.title || '';
      const ii = page.imageinfo?.[0];
      if (!ii || !ii.url) continue;
      if (usedUrls.has(ii.url)) continue;

      const desc = stripHtml(ii.extmetadata?.ImageDescription?.value || '');
      const objName = stripHtml(ii.extmetadata?.ObjectName?.value || '');
      const combinedText = `${title} ${objName} ${desc}`;

      if (isBadTitle(title, desc)) continue;
      if (!matchesAnyKeyword(combinedText, spec.mustMatchAny)) continue;

      const mime = (ii.mime || '').toLowerCase();
      if (mime !== 'image/jpeg' && mime !== 'image/png') continue;

      const width = Number(ii.width || 0);
      const height = Number(ii.height || 0);
      const size = Number(ii.size || 0);
      if (width < 800 || height < 450) continue;
      if (width <= height) continue; // Landscape only
      if (size > 25 * 1024 * 1024) continue;

      const license = parseAllowedLicense(ii.extmetadata);
      if (!license) continue;

      const author =
        stripHtml(ii.extmetadata?.Artist?.value) ||
        stripHtml(ii.extmetadata?.Credit?.value) ||
        'Wikimedia Commons Contributor';
      const cleanTitle =
        objName ||
        title.replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');

      return {
        id: spec.id,
        kind: 'image',
        source: 'wikimedia',
        fileTitle: title,
        title: cleanTitle.slice(0, 120),
        author: author.slice(0, 100),
        license,
        sourceUrl:
          ii.descriptionurl ||
          `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
        downloadUrl: ii.url,
        mime,
        width,
        height,
        size,
        matchedQuery: query,
      };
    }
  }
  return null;
}

async function findVideoCandidate(spec, usedUrls) {
  for (const query of spec.queries) {
    let pages = [];
    try {
      pages = await searchWikimedia(query, 15);
    } catch (err) {
      console.warn(`  [warn] Wikimedia video search failed for "${query}": ${err.message}`);
      continue;
    }

    for (const page of pages) {
      const title = page.title || '';
      const ii = page.imageinfo?.[0];
      if (!ii || !ii.url) continue;
      if (usedUrls.has(ii.url)) continue;

      const desc = stripHtml(ii.extmetadata?.ImageDescription?.value || '');
      const objName = stripHtml(ii.extmetadata?.ObjectName?.value || '');
      const combinedText = `${title} ${objName} ${desc}`;

      if (isBadTitle(title, desc)) continue;
      if (!matchesAnyKeyword(combinedText, spec.mustMatchAny)) continue;

      const mime = (ii.mime || '').toLowerCase();
      const isSupportedVideo =
        mime === 'video/webm' ||
        mime === 'video/ogg' ||
        mime === 'application/ogg' ||
        mime === 'video/mp4';
      if (!isSupportedVideo) continue;

      const width = Number(ii.width || 0);
      const height = Number(ii.height || 0);
      const duration = Number(ii.duration || 0);
      const size = Number(ii.size || 0);

      if (width < 480 || height < 270) continue;
      if (width < height) continue;
      if (duration < 6 || duration > 240) continue;
      if (size > 60 * 1024 * 1024) continue;

      const license = parseAllowedLicense(ii.extmetadata);
      if (!license) continue;

      const author =
        stripHtml(ii.extmetadata?.Artist?.value) ||
        stripHtml(ii.extmetadata?.Credit?.value) ||
        'Wikimedia Commons Contributor';
      const cleanTitle =
        objName ||
        title.replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');

      return {
        id: spec.id,
        kind: 'video',
        source: 'wikimedia',
        fileTitle: title,
        title: cleanTitle.slice(0, 120),
        author: author.slice(0, 100),
        license,
        sourceUrl:
          ii.descriptionurl ||
          `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
        downloadUrl: ii.url,
        mime,
        width,
        height,
        duration,
        size,
        matchedQuery: query,
      };
    }
  }

  // Internet Archive fallback
  for (const query of spec.queries) {
    const cleanQ = query.replace(/^filetype:video\s+/i, '');
    let docs = [];
    try {
      docs = await searchInternetArchiveVideos(cleanQ, 8);
    } catch {
      continue;
    }
    for (const doc of docs) {
      const meta = await fetchJsonWithRetry(`https://archive.org/metadata/${doc.identifier}`);
      const files = meta.files || [];
      const mp4 = files.find(
        (f) =>
          f.name?.endsWith('.mp4') &&
          Number(f.size || 0) > 100_000 &&
          Number(f.size || 0) < 50 * 1024 * 1024
      );
      if (!mp4) continue;
      const dlUrl = `https://archive.org/download/${doc.identifier}/${encodeURIComponent(mp4.name)}`;
      if (usedUrls.has(dlUrl)) continue;
      const licUrl = String(doc.licenseurl || '').toLowerCase();
      let license = null;
      if (licUrl.includes('publicdomain') || licUrl.includes('zero')) license = 'CC0 / Public Domain';
      else if (licUrl.includes('/by-sa/')) license = 'CC BY-SA';
      else if (licUrl.includes('/by/')) license = 'CC BY';
      if (!license) continue;

      return {
        id: spec.id,
        kind: 'video',
        source: 'internet-archive',
        fileTitle: doc.title || doc.identifier,
        title: String(doc.title || doc.identifier).slice(0, 120),
        author: String(doc.creator || 'Internet Archive Contributor').slice(0, 100),
        license,
        sourceUrl: `https://archive.org/details/${doc.identifier}`,
        downloadUrl: dlUrl,
        mime: 'video/mp4',
        width: 640,
        height: 360,
        duration: Number(mp4.length || 10),
        size: Number(mp4.size || 0),
        matchedQuery: cleanQ,
      };
    }
  }

  return null;
}

const IMAGE_SPECS = [
  {
    id: 'hero',
    mustMatchAny: ['cuisenaire', 'rod', 'abacus', 'blocks'],
    queries: [
      'Cuisenaire rod experimentation',
      'Cuisenaire-Rods',
      'wooden abacus',
    ],
  },
  {
    id: 'uasa',
    mustMatchAny: ['exam', 'notebook', 'pencil', 'study'],
    queries: [
      'student writing exam',
      'stationery notebook desk',
      'pencil notebook',
    ],
  },
  {
    id: 'numbers',
    mustMatchAny: ['dienes', 'abacus', 'soroban', 'counting', 'blocks'],
    queries: [
      'Dienes Material',
      'wooden abacus',
      'counting blocks',
    ],
  },
  {
    id: 'fractions',
    mustMatchAny: ['pizza', 'orange', 'pie', 'slice', 'cake'],
    queries: [
      'Two pizza slices',
      'pizza slices',
      'apple pie slice',
    ],
  },
  {
    id: 'money',
    mustMatchAny: ['ringgit', 'sen', 'malaysia', 'banknote', 'coin'],
    queries: [
      'Malaysia sen coin',
      'Malaysian ringgit',
      'ringgit banknote',
    ],
  },
  {
    id: 'time',
    mustMatchAny: ['clock', 'watch', 'timepiece'],
    queries: [
      'Clock, Johor Bahru',
      'filetype:bitmap wall clock',
      'filetype:bitmap station clock',
    ],
  },
  {
    id: 'measurement',
    mustMatchAny: ['tape', 'ruler', 'cylinder', 'beaker', 'scale'],
    queries: [
      'graduated cylinder',
      'measuring tape',
      'balance scale',
    ],
  },
  {
    id: 'geometry',
    mustMatchAny: ['rubik', 'speedcube', 'cube', 'polyhedr', 'geometric', 'mosaic'],
    queries: [
      'Speedcube MoYu',
      'rubik cube',
      'geometric polyhedra',
    ],
  },
  {
    id: 'coordinates',
    mustMatchAny: ['chessboard', 'compass', 'map', 'grid'],
    queries: [
      'chessboard',
      'compass map',
      'graph paper',
    ],
  },
  {
    id: 'data',
    mustMatchAny: ['chart', 'graph', 'blocks', 'statistics', 'survey'],
    queries: [
      'graph paper',
      'bar chart',
      'colorful blocks',
    ],
  },
  {
    id: 'classroom',
    mustMatchAny: ['chalkboard', 'blackboard', 'math', 'classroom', 'books'],
    queries: [
      'chalkboard math',
      'mathematics blackboard',
      'school classroom',
    ],
  },
  {
    id: 'math-tools',
    mustMatchAny: ['protractor', 'compass', 'ruler'],
    queries: [
      'protractor',
      'drafting compass',
      'wooden ruler',
    ],
  },
];

const VIDEO_SPECS = [
  {
    id: 'numbers',
    mustMatchAny: ['dice', 'abacus', 'calculator', 'domino', 'würfel'],
    queries: [
      'filetype:video dice',
      'filetype:video abacus',
      'filetype:video dominoes',
    ],
  },
  {
    id: 'fractions',
    mustMatchAny: ['cake', 'pizza', 'pie', 'slice', 'zatiki'],
    queries: [
      'filetype:video cutting',
      'filetype:video Zatikien azalpena',
    ],
  },
  {
    id: 'money',
    mustMatchAny: ['coin', 'banknote', 'currency', 'pound', 'dollar'],
    queries: [
      'filetype:video US Coins 20th Century',
      'filetype:video coins',
      'filetype:video banknote',
    ],
  },
  {
    id: 'time',
    mustMatchAny: ['clock', 'uhr', 'hourglass', 'pendulum', 'metronome'],
    queries: [
      'filetype:video clock ticking',
      'filetype:video hourglass',
      'filetype:video pendulum clock',
    ],
  },
  {
    id: 'measurement',
    mustMatchAny: ['scale', 'measure', 'ruler', 'tape', 'beaker', 'cylinder'],
    queries: [
      'filetype:video measuring',
      'filetype:video balance scale',
      'filetype:video graduated cylinder',
    ],
  },
  {
    id: 'geometry',
    mustMatchAny: ['rubik', 'origami', 'cube', 'polyhedr', 'geometric', 'kaleidoscope'],
    queries: [
      'filetype:video rubik cube',
      'filetype:video origami',
      'filetype:video rotating cube',
    ],
  },
  {
    id: 'coordinates',
    mustMatchAny: ['globe', 'compass', 'chess', 'map', 'grid', 'coordinate'],
    queries: [
      'filetype:video Globe in Japan',
      'filetype:video HoloGlobe',
      'filetype:video compass',
    ],
  },
  {
    id: 'data',
    mustMatchAny: ['graph', 'chart', 'traffic', 'marble', 'sort', 'weather'],
    queries: [
      'filetype:video Annual Arctic Sea Ice',
      'filetype:video traffic',
      'filetype:video bar chart',
    ],
  },
];

async function downloadFile(url, destPath) {
  const res = await throttledFetch(url);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

async function runCmd(bin, cmdArgs) {
  const { stdout, stderr } = await execFileAsync(bin, cmdArgs, {
    windowsHide: true,
    maxBuffer: 10 * 1024 * 1024,
  });
  return { stdout, stderr };
}

async function transcodeImage(srcPath, destPath) {
  await runCmd('ffmpeg', [
    '-y',
    '-i', srcPath,
    '-vf', "scale='min(1280,iw)':-2:flags=lanczos",
    '-q:v', '3',
    '-frames:v', '1',
    destPath,
  ]);
}

async function transcodeVideo(srcPath, destMp4, destPoster, sourceDuration) {
  const dur = Number(sourceDuration || 8);
  const startSec = dur >= 11 ? 2 : 0;
  const clipLen = Math.min(8, Math.max(6, Math.floor(dur - startSec)));

  await runCmd('ffmpeg', [
    '-y',
    '-ss', String(startSec),
    '-i', srcPath,
    '-t', String(clipLen),
    '-vf', "scale=-2:'min(720,ih)':flags=lanczos,pad=ceil(iw/2)*2:ceil(ih/2)*2",
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '24',
    '-maxrate', '1500k',
    '-bufsize', '3000k',
    '-pix_fmt', 'yuv420p',
    '-an',
    '-movflags', '+faststart',
    destMp4,
  ]);

  await runCmd('ffmpeg', [
    '-y',
    '-ss', '1',
    '-i', destMp4,
    '-frames:v', '1',
    '-q:v', '3',
    destPoster,
  ]);
}

async function verifyWithFfprobe(filePath) {
  const stat = fs.statSync(filePath);
  if (stat.size <= 0) {
    throw new Error(`Zero-byte file: ${filePath}`);
  }
  const { stdout } = await runCmd('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=format_name,duration,size:stream=codec_type,codec_name,width,height,pix_fmt',
    '-of', 'json',
    filePath,
  ]);
  const info = JSON.parse(stdout);
  const videoStream = (info.streams || []).find((s) => s.codec_type === 'video');
  if (!videoStream || !videoStream.width || !videoStream.height) {
    throw new Error(`No valid video/image stream in ${filePath}`);
  }
  await runCmd('ffmpeg', ['-v', 'error', '-i', filePath, '-f', 'null', '-']);
  return {
    bytes: stat.size,
    codec: videoStream.codec_name,
    width: videoStream.width,
    height: videoStream.height,
    duration: info.format?.duration ? Number(info.format.duration) : null,
  };
}

async function main() {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  fs.mkdirSync(VIDEOS_DIR, { recursive: true });
  if (!DRY_RUN) {
    fs.mkdirSync(TMP_DIR, { recursive: true });
  }

  const usedUrls = new Set();
  const imageCandidates = [];
  const videoCandidates = [];

  console.log('=== Searching Image Candidates (12 slots) ===');
  for (const spec of IMAGE_SPECS) {
    const found = await findImageCandidate(spec, usedUrls);
    if (!found) {
      if (DRY_RUN) {
        console.log(`[MISS IMG ${spec.id}]`);
        continue;
      }
      throw new Error(`No suitable royalty-free image found for slot "${spec.id}"`);
    }
    usedUrls.add(found.downloadUrl);
    imageCandidates.push(found);
    console.log(
      `[IMG ${found.id}] ${found.width}x${found.height} | ${found.license} | ${found.fileTitle} | query="${found.matchedQuery}"`
    );
  }

  console.log('\n=== Searching Video Candidates (8 strands) ===');
  for (const spec of VIDEO_SPECS) {
    const found = await findVideoCandidate(spec, usedUrls);
    if (!found) {
      if (DRY_RUN) {
        console.log(`[MISS VID ${spec.id}]`);
        continue;
      }
      throw new Error(`No suitable royalty-free video found for strand "${spec.id}"`);
    }
    usedUrls.add(found.downloadUrl);
    videoCandidates.push(found);
    console.log(
      `[VID ${found.id}] ${found.width}x${found.height} (${found.duration.toFixed(1)}s, ${(found.size / 1024 / 1024).toFixed(2)}MB) | ${found.license} | ${found.fileTitle} | query="${found.matchedQuery}"`
    );
  }

  if (DRY_RUN) {
    console.log('\nDry run complete. No files downloaded.');
    return;
  }

  console.log('\n=== Downloading & Transcoding Images ===');
  const results = { images: [], videos: [] };

  for (const item of imageCandidates) {
    const ext = item.mime === 'image/png' ? '.png' : '.jpg';
    const tmpFile = path.join(TMP_DIR, `img-${item.id}${ext}`);
    const outFile = path.join(IMAGES_DIR, `${item.id}.jpg`);
    await downloadFile(item.downloadUrl, tmpFile);
    await transcodeImage(tmpFile, outFile);
    const probe = await verifyWithFfprobe(outFile);
    console.log(
      `[OK IMG] public/media/images/${item.id}.jpg -> ${probe.width}x${probe.height}, ${(probe.bytes / 1024).toFixed(1)} KB (${item.license})`
    );
    results.images.push({ ...item, localPath: `/media/images/${item.id}.jpg`, probe });
  }

  console.log('\n=== Downloading & Transcoding Videos + Posters ===');
  for (const item of videoCandidates) {
    const ext = item.mime.includes('webm')
      ? '.webm'
      : item.mime.includes('ogg')
        ? '.ogv'
        : '.mp4';
    const tmpFile = path.join(TMP_DIR, `vid-${item.id}${ext}`);
    const outMp4 = path.join(VIDEOS_DIR, `${item.id}.mp4`);
    const outPoster = path.join(VIDEOS_DIR, `${item.id}-poster.jpg`);

    await downloadFile(item.downloadUrl, tmpFile);
    await transcodeVideo(tmpFile, outMp4, outPoster, item.duration);

    const mp4Probe = await verifyWithFfprobe(outMp4);
    const posterProbe = await verifyWithFfprobe(outPoster);
    console.log(
      `[OK VID] public/media/videos/${item.id}.mp4 -> ${mp4Probe.width}x${mp4Probe.height}, ${mp4Probe.duration?.toFixed(2)}s, ${(mp4Probe.bytes / 1024).toFixed(1)} KB | poster ${posterProbe.width}x${posterProbe.height}, ${(posterProbe.bytes / 1024).toFixed(1)} KB (${item.license})`
    );
    results.videos.push({
      ...item,
      localPath: `/media/videos/${item.id}.mp4`,
      posterPath: `/media/videos/${item.id}-poster.jpg`,
      probe: mp4Probe,
      posterProbe,
    });
  }

  const summaryPath = path.join(TMP_DIR, 'media-results.json');
  fs.writeFileSync(summaryPath, JSON.stringify(results, null, 2));
  console.log('\n=== Manifest Summary (for src/data/mediaAssets.ts) ===');
  console.log(JSON.stringify(results, null, 2));

  if (!KEEP_TMP) {
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
    console.log('\nCleaned up .media-tmp directory.');
  } else {
    console.log(`\nKept .media-tmp at ${TMP_DIR}`);
  }
}

main().catch((err) => {
  console.error('\n[FATAL]', err);
  process.exit(1);
});
