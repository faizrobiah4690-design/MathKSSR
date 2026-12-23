import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SCRATCH_DIR = 'D:\\AntigravityStorage\\scratch';
const CACHE_PATH = path.join(SCRATCH_DIR, 'mathkssr-yt-cache.json');
const LOCK_DIR = path.join(SCRATCH_DIR, 'mathkssr-yt.lock');
const LAST_REQ_PATH = path.join(SCRATCH_DIR, 'mathkssr-yt-lastreq.txt');
const RUSTXNG_CLI = 'C:\\Users\\sklei\\.gemini\\config\\plugins\\lean-studio\\scripts\\rustxng-cli.mjs';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';

export const BANNED_TITLE_RE =
  /notebooklm|slideshow|rakaman kelas|google meet|zoom meeting|pdpr live|live stream|siaran langsung|kelas live|tuisyen live|\[live\]|🔴|#shorts|\bshorts\b/i;

export const CJK_RE = /[\u4e00-\u9fff]/;
export const TAMIL_RE = /[\u0b80-\u0bff]/;
export const ID_NON_KSSR_RE =
  /\b(matematika|kelas\s+[1-6]\s+sd|kurikulum\s+merdeka|sd\/mi|smp|sma|tema\s+\d)\b/i;

export const MIN_DURATION_SECONDS = 90;
export const MAX_DURATION_SECONDS = 1200;

const MANUAL_CC_CHANNELS = new Set([
  'mathantics',
  'khan academy',
  'ted-ed',
  'numberock',
  'scratch garden',
  'the singing walrus - english songs for kids',
  'numberblocks',
  'two cents',
  'crash course kids',
]);

function ensureScratchDir() {
  if (!fs.existsSync(SCRATCH_DIR)) {
    fs.mkdirSync(SCRATCH_DIR, { recursive: true });
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function withGlobalLock(fn, { minIntervalMs = 0, trackRequest = false } = {}) {
  ensureScratchDir();
  const staleMs = 30_000;
  let acquired = false;
  const startWait = Date.now();
  while (!acquired) {
    try {
      fs.mkdirSync(LOCK_DIR);
      acquired = true;
    } catch (err) {
      if (err?.code === 'EEXIST') {
        try {
          const stat = fs.statSync(LOCK_DIR);
          if (Date.now() - stat.mtimeMs > staleMs) {
            fs.rmSync(LOCK_DIR, { recursive: true, force: true });
            continue;
          }
        } catch {
          // lock just released
        }
        if (Date.now() - startWait > 90_000) {
          throw new Error('Timed out waiting for cross-process lock.');
        }
        await sleep(80);
      } else {
        throw err;
      }
    }
  }

  try {
    if (trackRequest && minIntervalMs > 0) {
      let lastTs = 0;
      try {
        if (fs.existsSync(LAST_REQ_PATH)) {
          lastTs = Number(fs.readFileSync(LAST_REQ_PATH, 'utf8').trim()) || 0;
        }
      } catch {
        lastTs = 0;
      }
      const waitMs = lastTs + minIntervalMs - Date.now();
      if (waitMs > 0) {
        await sleep(waitMs);
      }
      fs.writeFileSync(LAST_REQ_PATH, String(Date.now()), 'utf8');
    }
    return await fn();
  } finally {
    try {
      fs.rmSync(LOCK_DIR, { recursive: true, force: true });
    } catch {
      // ignore cleanup error
    }
  }
}

async function lockedFetch(url, options = {}, minIntervalMs = 120) {
  return withGlobalLock(
    async () => fetch(url, options),
    { minIntervalMs, trackRequest: true }
  );
}

export function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function parseDurationToSeconds(dur) {
  if (!dur || typeof dur !== 'string') return 0;
  const parts = dur.trim().split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

export function loadCache() {
  try {
    if (fs.existsSync(CACHE_PATH)) {
      const raw = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
      if (raw && typeof raw === 'object') return raw;
    }
  } catch {
    // start fresh if corrupt
  }
  return {};
}

export function saveCache(cache) {
  ensureScratchDir();
  const tmp = `${CACHE_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(cache, null, 2), 'utf8');
  fs.renameSync(tmp, CACHE_PATH);
}

async function mergeAndSaveCache(newEntries) {
  if (!newEntries || Object.keys(newEntries).length === 0) return;
  await withGlobalLock(async () => {
    const latest = loadCache();
    Object.assign(latest, newEntries);
    saveCache(latest);
  });
}

function searchViaRustXNG(query, limit = 10) {
  if (!fs.existsSync(RUSTXNG_CLI)) {
    throw new Error(`Missing RustXNG CLI at ${RUSTXNG_CLI}`);
  }
  const maxHits = Math.max(limit * 2, 12);
  let stdout = '';
  try {
    stdout = execFileSync(
      process.execPath,
      [RUSTXNG_CLI, 'search', `youtube ${query}`, '--max', String(maxHits)],
      { encoding: 'utf8', timeout: 30_000, stdio: ['ignore', 'pipe', 'pipe'] }
    );
  } catch (err) {
    throw new Error(`RustXNG search failed: ${err.message}`);
  }

  const items = [];
  const seen = new Set();
  const linkRe =
    /\[([^\]]+)\]\((https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?[^\s)]*v=([A-Za-z0-9_-]{11})[^\s)]*|youtu\.be\/([A-Za-z0-9_-]{11})[^\s)]*))\)/g;
  let m;
  while ((m = linkRe.exec(stdout)) !== null) {
    const title = m[1].replace(/\*\*/g, '').trim();
    const id = m[3] || m[4];
    if (!id || seen.has(id)) continue;
    seen.add(id);

    const tail = stdout.slice(m.index + m[0].length, m.index + m[0].length + 450);
    const snippetBlock = tail.split(/\n\d+\.\s+\*\*\[/)[0] || '';

    const chMatch = snippetBlock.match(/Video by\s+(.+?)\s*\(/i);
    const channel = chMatch ? chMatch[1].trim() : '';

    let duration = '';
    const durDotMatch = snippetBlock.match(/·\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*·/);
    const durMinSecMatch = snippetBlock.match(/(\d+)\s*min\s*(\d+)\s*sec/i);
    if (durDotMatch) {
      duration = durDotMatch[1];
    } else if (durMinSecMatch) {
      duration = `${durMinSecMatch[1]}:${String(durMinSecMatch[2]).padStart(2, '0')}`;
    } else {
      const anyDur = snippetBlock.match(/\b(\d{1,2}:\d{2}(?::\d{2})?)\b/);
      if (anyDur && !snippetBlock.includes(`[${anyDur[1]}]`)) {
        duration = anyDur[1];
      }
    }

    const viewsMatch = snippetBlock.match(/·\s*([\d,]+\s*views)/i);
    const views = viewsMatch ? viewsMatch[1] : '';
    const hasTranscript = /\[\d+:\d{2}\]/.test(snippetBlock);

    items.push({
      id,
      title,
      channel,
      duration,
      durationSeconds: parseDurationToSeconds(duration),
      views,
      hasTranscript,
    });
    if (items.length >= limit) break;
  }
  return items;
}

export async function searchYouTube(query, limit = 10) {
  return searchViaRustXNG(query, limit);
}

async function checkThumbnailUrl(id) {
  const candidates = [
    `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${id}/hq720.jpg`,
  ];
  for (const url of candidates) {
    try {
      const res = await fetch(url, {
        method: 'HEAD',
        headers: { 'User-Agent': USER_AGENT },
      });
      if (res.status === 200) {
        return url;
      }
    } catch {
      // try next candidate
    }
  }
  return null;
}

export function isKnownManualCcChannel(channel) {
  return MANUAL_CC_CHANNELS.has(String(channel || '').trim().toLowerCase());
}

export async function inspectVideo(
  id,
  { cache = null, refresh = false, languageHint = null, newEntries = null } = {}
) {
  const cleanId = String(id || '').trim();
  if (!/^[A-Za-z0-9_-]{11}$/.test(cleanId)) {
    return { id: cleanId, pass: false, reasons: ['Invalid 11-char YouTube video ID'] };
  }

  const cached = cache?.[cleanId];
  if (!refresh && cached && (cached.oembedVerified || cached.status === 'OK') && cached.fetchedAt) {
    return evaluateEntry(cached, languageHint);
  }

  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
    `https://www.youtube.com/watch?v=${cleanId}`
  )}&format=json`;
  const res = await lockedFetch(oembedUrl, { headers: { 'User-Agent': USER_AGENT } }, 120);

  if (res.status === 429) {
    throw new Error(`HTTP 429 from YouTube oEmbed on ${cleanId}. Stopping cleanly.`);
  }
  if (res.status === 401 || res.status === 403) {
    return { id: cleanId, pass: false, status: 'NOT_EMBEDDABLE', playableInEmbed: false, reasons: [`not embeddable (oEmbed HTTP ${res.status})`] };
  }
  if (res.status === 404) {
    return { id: cleanId, pass: false, status: 'NOT_FOUND', playableInEmbed: false, reasons: ['video not found or private (oEmbed HTTP 404)'] };
  }
  if (!res.ok) {
    return { id: cleanId, pass: false, status: `HTTP_${res.status}`, playableInEmbed: false, reasons: [`oEmbed HTTP ${res.status}`] };
  }

  const oembed = await res.json();
  const title = String(oembed.title || '').trim();
  const channel = String(oembed.author_name || '').trim();
  const authorUrl = String(oembed.author_url || '').trim();
  const thumbnailUrl = await checkThumbnailUrl(cleanId);
  const isHd = Boolean(thumbnailUrl);

  const prevManual = Boolean(cached?.hasManualCaptions);
  const prevCaps = Array.isArray(cached?.captionLanguages) ? cached.captionLanguages : [];
  const hasManualCaptions = prevManual || isKnownManualCcChannel(channel);
  const captionLanguages = prevCaps.length > 0 ? prevCaps : hasManualCaptions ? ['en'] : [];

  const entry = {
    id: cleanId,
    title,
    channel,
    authorUrl,
    durationSeconds: Number(cached?.durationSeconds) || 0,
    duration: cached?.duration || (cached?.durationSeconds ? formatDuration(cached.durationSeconds) : ''),
    viewCount: Number(cached?.viewCount) || 0,
    status: 'OK',
    oembedVerified: true,
    playableInEmbed: true,
    isLiveContent: Boolean(cached?.isLiveContent),
    isPrivate: false,
    thumbnailUrl,
    isHd,
    captionLanguages,
    hasManualCaptions,
    hasEnglishCaptions: prevCaps.some((l) => /^en/i.test(l)) || isKnownManualCcChannel(channel),
    fetchedAt: new Date().toISOString(),
  };

  if (cache) cache[cleanId] = entry;
  if (newEntries) newEntries[cleanId] = entry;
  return evaluateEntry(entry, languageHint);
}

export function evaluateEntry(entry, languageHint = null) {
  const reasons = [];
  if (entry.status !== 'OK') reasons.push(`status=${entry.status}`);
  if (!entry.playableInEmbed) reasons.push('not embeddable');
  if (entry.isLiveContent) reasons.push('livestream');
  if (entry.isPrivate) reasons.push('private');
  if (!entry.isHd || !entry.thumbnailUrl) {
    reasons.push(`not HD (missing maxresdefault.jpg and hq720.jpg)`);
  }
  if (entry.durationSeconds > 0 && entry.durationSeconds < MIN_DURATION_SECONDS) {
    reasons.push(`too short (${entry.durationSeconds}s < ${MIN_DURATION_SECONDS}s)`);
  }
  if (entry.durationSeconds > MAX_DURATION_SECONDS) {
    reasons.push(`too long (${entry.durationSeconds}s > ${MAX_DURATION_SECONDS}s)`);
  }
  if (BANNED_TITLE_RE.test(entry.title)) {
    reasons.push(`banned keyword in title: "${entry.title}"`);
  }
  if (BANNED_TITLE_RE.test(entry.channel)) {
    reasons.push(`banned keyword in channel: "${entry.channel}"`);
  }
  if (languageHint === 'bm') {
    const combined = `${entry.title || ''} ${entry.channel || ''}`;
    if (CJK_RE.test(combined)) {
      reasons.push(`CJK characters rejected for BM slot: "${entry.title}"`);
    }
    if (TAMIL_RE.test(combined)) {
      reasons.push(`Tamil characters rejected for BM slot: "${entry.title}"`);
    }
    if (ID_NON_KSSR_RE.test(combined)) {
      reasons.push(`Indonesian non-KSSR marker rejected for BM slot: "${entry.title}"`);
    }
  }
  return {
    id: entry.id,
    title: entry.title,
    channel: entry.channel,
    authorUrl: entry.authorUrl || '',
    duration: entry.duration || '',
    durationSeconds: entry.durationSeconds || 0,
    isHd: entry.isHd,
    thumbnailUrl: entry.thumbnailUrl,
    hasManualCaptions: Boolean(entry.hasManualCaptions),
    captionLanguages: entry.captionLanguages || [],
    playableInEmbed: Boolean(entry.playableInEmbed),
    oembedVerified: Boolean(entry.oembedVerified || entry.status === 'OK'),
    status: entry.status,
    languageHint: languageHint || null,
    pass: reasons.length === 0,
    reasons,
  };
}

export async function inspectMany(ids, { refresh = false, languageHint = null } = {}) {
  const cache = loadCache();
  const newEntries = {};
  const results = [];

  for (const id of ids) {
    const res = await inspectVideo(id, { cache, refresh, languageHint, newEntries });
    results.push(res);
    if (Object.keys(newEntries).length >= 10) {
      await mergeAndSaveCache(newEntries);
      for (const k of Object.keys(newEntries)) delete newEntries[k];
    }
  }
  await mergeAndSaveCache(newEntries);
  return results;
}

export function extractVideoIdFromUrl(raw) {
  const input = String(raw || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(input)) {
    return { id: input, url: `https://www.youtube.com/watch?v=${input}` };
  }
  let parsed;
  try {
    parsed = new URL(input);
  } catch {
    return { error: `Invalid URL or video ID: "${input}"` };
  }
  const host = parsed.hostname.toLowerCase();
  const pathname = parsed.pathname;
  if (/\/shorts(\/|$)/i.test(pathname)) {
    return { error: 'YouTube Shorts rejected', resolvedUrl: input };
  }
  if (host === 'youtu.be') {
    const seg = pathname.replace(/^\/+/, '').split('/')[0];
    if (/^[A-Za-z0-9_-]{11}$/.test(seg)) {
      return { id: seg, url: input };
    }
    return { error: `Could not extract 11-char ID from youtu.be URL: "${input}"`, resolvedUrl: input };
  }
  if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
    const vParam = parsed.searchParams.get('v');
    if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) {
      return { id: vParam, url: input };
    }
    const embedMatch = pathname.match(/^\/embed\/([A-Za-z0-9_-]{11})(?:\/|$)/);
    if (embedMatch) {
      return { id: embedMatch[1], url: input };
    }
    return { error: `Could not extract 11-char video ID from YouTube URL: "${input}"`, resolvedUrl: input };
  }
  return { error: `Unsupported URL host: "${host}"`, resolvedUrl: input };
}

export async function resolveUrls(rawArgs, { refresh = false, languageHint = null } = {}) {
  const resolvedItems = [];
  const validIds = [];

  for (const raw of rawArgs) {
    const input = String(raw || '').trim();
    if (!input) continue;

    if (input.startsWith('https://vertexaisearch.cloud.google.com/grounding-api-redirect/')) {
      try {
        const res = await fetch(input, {
          method: 'HEAD',
          redirect: 'manual',
          headers: { 'User-Agent': USER_AGENT },
        });
        const location = res.headers.get('location') || '';
        if (!location) {
          resolvedItems.push({
            url: input,
            pass: false,
            reasons: [`Redirect did not return Location header (HTTP ${res.status})`],
          });
          continue;
        }
        const extracted = extractVideoIdFromUrl(location);
        if (extracted.error) {
          resolvedItems.push({
            url: input,
            resolvedUrl: location,
            pass: false,
            reasons: [extracted.error],
          });
          continue;
        }
        resolvedItems.push({ url: input, resolvedUrl: location, id: extracted.id });
        validIds.push(extracted.id);
      } catch (err) {
        resolvedItems.push({
          url: input,
          pass: false,
          reasons: [`Redirect HEAD failed: ${err.message}`],
        });
      }
      continue;
    }

    const extracted = extractVideoIdFromUrl(input);
    if (extracted.error) {
      resolvedItems.push({
        url: input,
        resolvedUrl: extracted.resolvedUrl || input,
        pass: false,
        reasons: [extracted.error],
      });
      continue;
    }
    resolvedItems.push({ url: input, resolvedUrl: extracted.url, id: extracted.id });
    validIds.push(extracted.id);
  }

  const uniqueValidIds = [...new Set(validIds)];
  const inspectedList =
    uniqueValidIds.length > 0
      ? await inspectMany(uniqueValidIds, { refresh, languageHint })
      : [];
  const inspectedById = new Map(inspectedList.map((r) => [r.id, r]));

  return resolvedItems.map((item) => {
    if (item.pass === false) return item;
    const inspected = inspectedById.get(item.id);
    if (!inspected) {
      return {
        url: item.url,
        resolvedUrl: item.resolvedUrl,
        id: item.id,
        pass: false,
        reasons: ['Inspection returned no result'],
      };
    }
    return {
      url: item.url,
      resolvedUrl: item.resolvedUrl,
      ...inspected,
    };
  });
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (cmd === 'search') {
    const limitIdx = args.indexOf('--limit');
    const limit = limitIdx !== -1 ? Math.max(1, Number(args[limitIdx + 1]) || 10) : 10;
    const query = args
      .slice(1)
      .filter((a, i, arr) => a !== '--limit' && (i === 0 || arr[i - 1] !== '--limit'))
      .join(' ')
      .trim();
    if (!query) {
      console.error('Usage: node scripts/yt-curate-helper.mjs search "<query>" [--limit 10]');
      process.exit(1);
    }
    const items = await searchYouTube(query, limit);
    for (const r of items) {
      console.log(
        `${r.id} | ${r.duration || '?:??'} | ${r.channel || '?'} | ${r.views || '?'} | transcript:${r.hasTranscript ? 'yes' : 'no'} | ${r.title}`
      );
    }
    return;
  }

  if (cmd === 'inspect') {
    const refresh = args.includes('--refresh');
    const bm = args.includes('--bm');
    const ids = args.slice(1).filter((a) => !a.startsWith('--'));
    if (ids.length === 0) {
      console.error('Usage: node scripts/yt-curate-helper.mjs inspect <id1> <id2> ... [--bm] [--refresh]');
      process.exit(1);
    }
    const results = await inspectMany(ids, {
      refresh,
      languageHint: bm ? 'bm' : 'en',
    });
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  if (cmd === 'resolve') {
    const refresh = args.includes('--refresh');
    const bm = args.includes('--bm');
    const urls = args.slice(1).filter((a) => !a.startsWith('--'));
    if (urls.length === 0) {
      console.error('Usage: node scripts/yt-curate-helper.mjs resolve <url1> <url2> ... [--bm] [--refresh]');
      process.exit(1);
    }
    const results = await resolveUrls(urls, {
      refresh,
      languageHint: bm ? 'bm' : 'en',
    });
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  console.error('Commands: search, inspect, resolve (sanctioned RustXNG + oEmbed + HD thumbnail HEAD only)');
  process.exit(1);
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  main().catch((err) => {
    console.error('ERROR:', err.message);
    process.exit(1);
  });
}
