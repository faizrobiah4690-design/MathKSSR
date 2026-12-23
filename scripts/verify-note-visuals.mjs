import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const BANNED_COPY_RE = /\b(CPA|scaffold|scaffolding|blueprint|mock)\b/i;
const BANNED_BM_RE = /\bdenominator\b/i;

const VALID_KINDS = new Set([
  'place-value-blocks',
  'number-line-jump',
  'fraction-model',
  'operation-steps',
  'array-groups',
  'money-visual',
  'clock-timeline',
  'unit-staircase',
  'geometry-diagram',
  'coordinate-ratio',
  'data-chart',
  'comparison-cards',
]);

function parseExpectedNoteIds(year) {
  const filePath = path.join(ROOT_DIR, 'src', 'data', `year${year}.ts`);
  const src = fs.readFileSync(filePath, 'utf8');
  const noteIds = [];
  const chapters = new Set();

  for (let c = 1; c <= 8; c++) {
    const chId = `y${year}-c${c}`;
    const startIdx = src.search(new RegExp(`id:\\s*'${chId}'`));
    if (startIdx === -1) throw new Error(`Could not find chapter ${chId} in ${filePath}`);
    chapters.add(chId);
    const nextIdx = c < 8 ? src.search(new RegExp(`id:\\s*'y${year}-c${c + 1}'`)) : src.length;
    const block = src.slice(startIdx, nextIdx === -1 ? src.length : nextIdx);
    const noteRe = /id:\s*'(y\d-c\d-n\d+)'/g;
    let m;
    while ((m = noteRe.exec(block)) !== null) {
      noteIds.push(m[1]);
    }
  }
  return { chapters: chapters.size, noteIds };
}

function loadVisualModule(year) {
  const filePath = path.join(ROOT_DIR, 'src', 'data', 'noteVisuals', `year${year}Visuals.ts`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing visual file: ${filePath}`);
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  const js = raw
    .replace(/^import\s+type\s+[\s\S]*?;\s*/gm, '')
    .replace(/export\s+const\s+YEAR\d+_NOTE_VISUALS\s*:\s*[^=]+=/, 'return');
  // eslint-disable-next-line no-new-func
  const fn = new Function(js);
  const data = fn();
  if (!data || typeof data !== 'object') {
    throw new Error(`Failed to evaluate YEAR${year}_NOTE_VISUALS in ${filePath}`);
  }
  return data;
}

function checkBilingual(obj, ctx, errors) {
  if (!obj || typeof obj.bm !== 'string' || !obj.bm.trim()) {
    errors.push(`${ctx}: missing bm text`);
  } else {
    if (BANNED_COPY_RE.test(obj.bm)) errors.push(`${ctx}.bm: banned term ("${obj.bm}")`);
    if (BANNED_BM_RE.test(obj.bm)) errors.push(`${ctx}.bm: English "denominator" used (use "penyebut")`);
  }
  if (!obj || typeof obj.en !== 'string' || !obj.en.trim()) {
    errors.push(`${ctx}: missing en text`);
  } else if (BANNED_COPY_RE.test(obj.en)) {
    errors.push(`${ctx}.en: banned term ("${obj.en}")`);
  }
}

function validateSpec(spec, ctx, errors) {
  if (!spec || typeof spec !== 'object') {
    errors.push(`${ctx}: missing spec object`);
    return;
  }
  if (!VALID_KINDS.has(spec.kind)) {
    errors.push(`${ctx}: invalid spec.kind "${spec.kind}"`);
    return;
  }

  switch (spec.kind) {
    case 'place-value-blocks':
      if (!spec.numberLabel) errors.push(`${ctx}: place-value-blocks missing numberLabel`);
      if (!Array.isArray(spec.columns) || spec.columns.length === 0) {
        errors.push(`${ctx}: place-value-blocks requires non-empty columns`);
      } else {
        spec.columns.forEach((col, i) => checkBilingual(col.place, `${ctx}.columns[${i}].place`, errors));
      }
      break;
    case 'number-line-jump':
      if (typeof spec.min !== 'number' || typeof spec.max !== 'number' || spec.max <= spec.min) {
        errors.push(`${ctx}: number-line-jump requires numeric min < max`);
      }
      if (!Array.isArray(spec.highlights) || spec.highlights.length === 0) {
        errors.push(`${ctx}: number-line-jump requires non-empty highlights`);
      }
      if (spec.caption) checkBilingual(spec.caption, `${ctx}.caption`, errors);
      break;
    case 'fraction-model':
      if (!['bar', 'pie', 'grid100', 'equiv-bridge'].includes(spec.mode)) {
        errors.push(`${ctx}: invalid fraction-model mode "${spec.mode}"`);
      }
      if (spec.mode === 'equiv-bridge') {
        if (!spec.bridge) errors.push(`${ctx}: fraction-model equiv-bridge missing bridge`);
      } else if (!Array.isArray(spec.parts) || spec.parts.length === 0) {
        errors.push(`${ctx}: fraction-model requires non-empty parts`);
      }
      break;
    case 'operation-steps':
      if (!Array.isArray(spec.steps) || spec.steps.length === 0) {
        errors.push(`${ctx}: operation-steps requires non-empty steps`);
      } else {
        spec.steps.forEach((s, i) => {
          checkBilingual(s.title, `${ctx}.steps[${i}].title`, errors);
          if (s.note) checkBilingual(s.note, `${ctx}.steps[${i}].note`, errors);
        });
      }
      if (spec.caution) checkBilingual(spec.caution, `${ctx}.caution`, errors);
      break;
    case 'array-groups':
      if (typeof spec.groups !== 'number' || spec.groups <= 0 || typeof spec.perGroup !== 'number' || spec.perGroup <= 0) {
        errors.push(`${ctx}: array-groups requires positive groups and perGroup`);
      }
      if (!spec.expression) errors.push(`${ctx}: array-groups missing expression`);
      if (spec.caption) checkBilingual(spec.caption, `${ctx}.caption`, errors);
      break;
    case 'money-visual':
      if (spec.mode === 'flow') {
        if (!Array.isArray(spec.flowNodes) || spec.flowNodes.length === 0) {
          errors.push(`${ctx}: money-visual flow requires flowNodes`);
        } else {
          spec.flowNodes.forEach((n, i) => checkBilingual(n.label, `${ctx}.flowNodes[${i}].label`, errors));
        }
      } else if (spec.mode === 'notes-coins') {
        const totalItems = (spec.notes?.length || 0) + (spec.coins?.length || 0);
        if (totalItems === 0) errors.push(`${ctx}: money-visual notes-coins requires notes or coins`);
      } else {
        errors.push(`${ctx}: invalid money-visual mode "${spec.mode}"`);
      }
      break;
    case 'clock-timeline':
      if (spec.mode === 'clock') {
        if (typeof spec.hour !== 'number' || typeof spec.minute !== 'number') {
          errors.push(`${ctx}: clock-timeline clock requires hour and minute`);
        }
        if (spec.clockLabel) checkBilingual(spec.clockLabel, `${ctx}.clockLabel`, errors);
      } else if (spec.mode === 'timeline' || spec.mode === 'timezone') {
        if (!Array.isArray(spec.stops) || spec.stops.length === 0) {
          errors.push(`${ctx}: clock-timeline ${spec.mode} requires stops`);
        } else {
          spec.stops.forEach((st, i) => checkBilingual(st.label, `${ctx}.stops[${i}].label`, errors));
        }
        if (spec.durationLabel) checkBilingual(spec.durationLabel, `${ctx}.durationLabel`, errors);
      } else {
        errors.push(`${ctx}: invalid clock-timeline mode "${spec.mode}"`);
      }
      break;
    case 'unit-staircase':
      if (!Array.isArray(spec.steps) || spec.steps.length < 2) {
        errors.push(`${ctx}: unit-staircase requires at least 2 steps`);
      }
      if (!Array.isArray(spec.downFactors) || !Array.isArray(spec.upFactors)) {
        errors.push(`${ctx}: unit-staircase requires downFactors and upFactors arrays`);
      }
      if (spec.summaryRule) checkBilingual(spec.summaryRule, `${ctx}.summaryRule`, errors);
      break;
    case 'geometry-diagram': {
      const validShapes = [
        'rect',
        'square',
        'triangle',
        'circle',
        'cuboid',
        'angle',
        'lines',
        'polygon',
        'net-cube',
        'composite-L',
      ];
      if (!validShapes.includes(spec.shape)) {
        errors.push(`${ctx}: invalid geometry-diagram shape "${spec.shape}"`);
      }
      if (!spec.labels || typeof spec.labels !== 'object') {
        errors.push(`${ctx}: geometry-diagram missing labels object`);
      }
      break;
    }
    case 'coordinate-ratio':
      if (spec.mode === 'cartesian') {
        if (!Array.isArray(spec.points) || spec.points.length === 0) {
          errors.push(`${ctx}: coordinate-ratio cartesian requires points`);
        }
      } else if (spec.mode === 'ratio-tape') {
        if (!spec.ratioLeft || !spec.ratioRight) {
          errors.push(`${ctx}: coordinate-ratio ratio-tape requires ratioLeft and ratioRight`);
        } else {
          checkBilingual(spec.ratioLeft.label, `${ctx}.ratioLeft.label`, errors);
          checkBilingual(spec.ratioRight.label, `${ctx}.ratioRight.label`, errors);
        }
      } else if (spec.mode === 'scale') {
        if (!spec.scaleMap || !spec.scaleReal) {
          errors.push(`${ctx}: coordinate-ratio scale requires scaleMap and scaleReal`);
        }
      } else {
        errors.push(`${ctx}: invalid coordinate-ratio mode "${spec.mode}"`);
      }
      break;
    case 'data-chart':
      if (spec.mode === 'likelihood') {
        if (typeof spec.likelihoodIndex !== 'number' || spec.likelihoodIndex < 0 || spec.likelihoodIndex > 4) {
          errors.push(`${ctx}: data-chart likelihood requires likelihoodIndex 0..4`);
        }
      } else if (spec.mode === 'stats-tiles') {
        if (!spec.stats || !Array.isArray(spec.stats.values) || spec.stats.values.length === 0) {
          errors.push(`${ctx}: data-chart stats-tiles requires stats.values`);
        } else {
          checkBilingual(spec.stats.highlightLabel, `${ctx}.stats.highlightLabel`, errors);
        }
      } else if (['tally', 'pictograph', 'bar', 'pie'].includes(spec.mode)) {
        if (!Array.isArray(spec.items) || spec.items.length === 0) {
          errors.push(`${ctx}: data-chart ${spec.mode} requires non-empty items`);
        }
        if (spec.keyText) checkBilingual(spec.keyText, `${ctx}.keyText`, errors);
      } else {
        errors.push(`${ctx}: invalid data-chart mode "${spec.mode}"`);
      }
      break;
    case 'comparison-cards':
      if (!Array.isArray(spec.columns) || spec.columns.length < 2) {
        errors.push(`${ctx}: comparison-cards requires at least 2 columns`);
      } else {
        spec.columns.forEach((col, i) => {
          checkBilingual(col.heading, `${ctx}.columns[${i}].heading`, errors);
          if (!Array.isArray(col.points) || col.points.length === 0) {
            errors.push(`${ctx}.columns[${i}]: requires non-empty points`);
          } else {
            col.points.forEach((pt, pIdx) => checkBilingual(pt, `${ctx}.columns[${i}].points[${pIdx}]`, errors));
          }
        });
      }
      break;
  }
}

function main() {
  const errors = [];
  const kindCounts = new Map();
  let totalChapters = 0;
  let totalExpected = 0;
  let totalCovered = 0;

  for (const year of [1, 2, 3, 4, 5, 6]) {
    const { chapters, noteIds } = parseExpectedNoteIds(year);
    totalChapters += chapters;
    totalExpected += noteIds.length;

    let visualMap;
    try {
      visualMap = loadVisualModule(year);
    } catch (err) {
      errors.push(err.message);
      continue;
    }

    const expectedSet = new Set(noteIds);
    for (const id of noteIds) {
      const entry = visualMap[id];
      if (!entry) {
        errors.push(`Year ${year}: missing infographic for note ${id}`);
        continue;
      }
      totalCovered++;
      if (entry.noteId !== id) {
        errors.push(`Year ${year} ${id}: entry.noteId mismatch (${entry.noteId})`);
      }
      checkBilingual(entry.title, `${id}.title`, errors);
      checkBilingual(entry.memoryCue, `${id}.memoryCue`, errors);
      validateSpec(entry.spec, `${id}.spec`, errors);
      if (entry.spec?.kind) {
        kindCounts.set(entry.spec.kind, (kindCounts.get(entry.spec.kind) || 0) + 1);
      }
    }

    for (const key of Object.keys(visualMap)) {
      if (!expectedSet.has(key)) {
        errors.push(`Year ${year}: unexpected extra note visual key "${key}"`);
      }
    }
  }

  console.log('\n=== MathKSSR Note Infographics Verification Summary ===');
  console.log(`Chapters: ${totalChapters}/48`);
  console.log(`Notes:    ${totalCovered}/${totalExpected}`);
  console.log('Kinds:   ', Object.fromEntries([...kindCounts.entries()].sort()));
  console.log(`Errors:   ${errors.length}`);

  if (errors.length > 0) {
    console.log('\n--- Errors ---');
    for (const e of errors.slice(0, 50)) console.log('  FAIL:', e);
    if (errors.length > 50) console.log(`  ...and ${errors.length - 50} more`);
    process.exit(1);
  }
  console.log('\nPASS: All 48 chapters and 145 note infographics verified.');
}

main();
