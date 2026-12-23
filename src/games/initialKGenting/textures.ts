import * as THREE from 'three';
import type { MathGate } from './types';

const MAX_STATIC_CANVAS_CACHE = 48;
const STATIC_CANVAS_CACHE = new Map<string, HTMLCanvasElement>();

function getOrCreateStaticCanvas(key: string, factory: () => HTMLCanvasElement): HTMLCanvasElement {
  const cached = STATIC_CANVAS_CACHE.get(key);
  if (cached) return cached;
  const canvas = factory();
  if (STATIC_CANVAS_CACHE.size < MAX_STATIC_CANVAS_CACHE) {
    STATIC_CANVAS_CACHE.set(key, canvas);
  }
  return canvas;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not create 2D canvas context for procedural texture');
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  {
    repeatX = 1,
    repeatY = 1,
    srgb = true,
    anisotropy = 4,
    wrapS = THREE.RepeatWrapping,
    wrapT = THREE.RepeatWrapping,
  }: {
    repeatX?: number;
    repeatY?: number;
    srgb?: boolean;
    anisotropy?: number;
    wrapS?: THREE.Wrapping;
    wrapT?: THREE.Wrapping;
  } = {}
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = wrapS;
  tex.wrapT = wrapT;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/** Simple deterministic hash PRNG for aggregate road noise */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class TextureLibrary {
  readonly roadColor: THREE.CanvasTexture;
  readonly roadRoughnessDry: THREE.CanvasTexture;
  readonly roadRoughnessWet: THREE.CanvasTexture;
  readonly asphaltNormal: THREE.CanvasTexture;
  readonly rockNormal: THREE.CanvasTexture;
  readonly guardrailNormal: THREE.CanvasTexture;
  readonly contactShadow: THREE.CanvasTexture;
  readonly cloudSprite: THREE.CanvasTexture;
  readonly sunHalo: THREE.CanvasTexture;
  readonly honeycombGrille: THREE.CanvasTexture;
  readonly kerb: THREE.CanvasTexture;
  readonly guardrail: THREE.CanvasTexture;
  readonly chevronRedWhite: THREE.CanvasTexture;
  readonly chevronYellowBlack: THREE.CanvasTexture;
  readonly signGenting: THREE.CanvasTexture;
  readonly signKarak: THREE.CanvasTexture;
  readonly signWarning: THREE.CanvasTexture;
  readonly finishBanner: THREE.CanvasTexture;
  readonly smokeSprite: THREE.CanvasTexture;
  readonly sparkSprite: THREE.CanvasTexture;
  readonly rockColor: THREE.CanvasTexture;
  readonly grassColor: THREE.CanvasTexture;
  readonly foliageSprite: THREE.CanvasTexture;
  readonly headlightBeam: THREE.CanvasTexture;
  readonly licensePlates = new Map<string, THREE.CanvasTexture>();
  readonly gateTextures: THREE.CanvasTexture[] = [];
  readonly liveryStripes = new Map<string, THREE.CanvasTexture>();

  constructor(maxAnisotropy = 4) {
    const aniso = Math.max(1, Math.min(8, maxAnisotropy));
    this.roadColor = this.buildRoadAlbedo(aniso);
    this.roadRoughnessDry = this.buildRoadRoughness(false, aniso);
    this.roadRoughnessWet = this.buildRoadRoughness(true, aniso);
    this.asphaltNormal = this.buildAsphaltNormal(aniso);
    this.rockNormal = this.buildRockNormal(aniso);
    this.guardrailNormal = this.buildGuardrailNormal(aniso);
    this.contactShadow = this.buildContactShadow();
    this.cloudSprite = this.buildCloudSprite();
    this.sunHalo = this.buildSunHalo();
    this.honeycombGrille = this.buildHoneycombGrille(aniso);
    this.kerb = this.buildKerbTexture(aniso);
    this.guardrail = this.buildGuardrailTexture(aniso);
    this.chevronRedWhite = this.buildChevronTexture('#e62e2d', '#f8fafc', aniso);
    this.chevronYellowBlack = this.buildChevronTexture('#f5b800', '#14171d', aniso);
    this.signGenting = this.buildHighwaySign(
      '#0b6a44',
      '#f8fafc',
      'GENTING HIGHLANDS',
      '1,673m  ▼  KARAK E8',
      'AWAS SELEKOH',
      aniso
    );
    this.signKarak = this.buildHighwaySign(
      '#0d4b8c',
      '#f8fafc',
      'E8 KARAK HIGHWAY',
      'KUALA LUMPUR  ←  TAMAT',
      'SYABAS! FINISH',
      aniso
    );
    this.signWarning = this.buildWarningSign(aniso);
    this.finishBanner = this.buildFinishBanner(aniso);
    this.smokeSprite = this.buildRadialSprite('#e8edf5', 0.9, 0.0, 128);
    this.sparkSprite = this.buildRadialSprite('#fff6d6', 1.0, 0.0, 64);
    this.rockColor = this.buildTerrainTexture('#3a3d42', '#26292e', '#4c4640', 101, aniso);
    this.grassColor = this.buildTerrainTexture('#1f4c2f', '#143622', '#2f653b', 202, aniso);
    this.foliageSprite = this.buildRadialSprite('#2c6b3a', 0.95, 0.0, 64);
    this.headlightBeam = this.buildHeadlightBeamTexture();
  }

  private heightToNormalMap(
    cacheKey: string,
    heights: Float32Array,
    w: number,
    h: number,
    strength: number,
    aniso: number
  ): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas(cacheKey, () => {
      const [outCanvas, ctx] = makeCanvas(w, h);
      const img = ctx.createImageData(w, h);
      const data = img.data;
      for (let y = 0; y < h; y++) {
        const ym = (y - 1 + h) % h;
        const yp = (y + 1) % h;
        for (let x = 0; x < w; x++) {
          const xm = (x - 1 + w) % w;
          const xp = (x + 1) % w;
          const tl = heights[ym * w + xm];
          const t = heights[ym * w + x];
          const tr = heights[ym * w + xp];
          const l = heights[y * w + xm];
          const r = heights[y * w + xp];
          const bl = heights[yp * w + xm];
          const b = heights[yp * w + x];
          const br = heights[yp * w + xp];

          const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
          const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
          const dz = 1.0;
          const invLen = 1.0 / Math.hypot(dx, dy, dz);

          const i = (y * w + x) * 4;
          data[i] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
          data[i + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
          data[i + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
          data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      return outCanvas;
    });
    return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: false, anisotropy: aniso });
  }

  private buildAsphaltNormal(aniso: number): THREE.CanvasTexture {
    if (STATIC_CANVAS_CACHE.has('asphaltNormal')) {
      return finalizeTexture(STATIC_CANVAS_CACHE.get('asphaltNormal')!, {
        repeatX: 1,
        repeatY: 1,
        srgb: false,
        anisotropy: aniso,
      });
    }
    const w = 256;
    const h = 256;
    const heights = new Float32Array(w * h);
    const rng = mulberry32(7103);
    // Fine randomized tarmac stone aggregate micro-grain (ZERO wavy sine ripples!)
    for (let i = 0; i < w * h; i++) {
      heights[i] = (rng() - 0.5) * 0.42;
    }
    const smooth = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const ym = (y - 1 + h) % h;
      const yp = (y + 1) % h;
      for (let x = 0; x < w; x++) {
        const xm = (x - 1 + w) % w;
        const xp = (x + 1) % w;
        smooth[y * w + x] =
          heights[y * w + x] * 0.45 +
          (heights[ym * w + x] + heights[yp * w + x] + heights[y * w + xm] + heights[y * w + xp]) * 0.1375;
      }
    }
    return this.heightToNormalMap('asphaltNormal', smooth, w, h, 0.34, aniso);
  }

  private buildRockNormal(aniso: number): THREE.CanvasTexture {
    if (STATIC_CANVAS_CACHE.has('rockNormal')) {
      return finalizeTexture(STATIC_CANVAS_CACHE.get('rockNormal')!, {
        repeatX: 1,
        repeatY: 1,
        srgb: false,
        anisotropy: aniso,
      });
    }
    const w = 256;
    const h = 256;
    const heights = new Float32Array(w * h);
    const rng = mulberry32(8317);
    for (let y = 0; y < h; y++) {
      const strata =
        Math.sin((y / h) * Math.PI * 10) * 0.25 + Math.sin((y / h) * Math.PI * 22) * 0.1;
      for (let x = 0; x < w; x++) {
        const crag =
          Math.sin((x / w) * Math.PI * 6 + Math.cos((y / h) * Math.PI * 8)) * 0.2 +
          (rng() - 0.5) * 0.35;
        heights[y * w + x] = strata + crag;
      }
    }
    // Smooth rock facets slightly
    const smooth = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const ym = (y - 1 + h) % h;
      const yp = (y + 1) % h;
      for (let x = 0; x < w; x++) {
        const xm = (x - 1 + w) % w;
        const xp = (x + 1) % w;
        smooth[y * w + x] =
          heights[y * w + x] * 0.36 +
          (heights[ym * w + x] + heights[yp * w + x] + heights[y * w + xm] + heights[y * w + xp]) * 0.16;
      }
    }
    return this.heightToNormalMap('rockNormal', smooth, w, h, 2.35, aniso);
  }

  private buildGuardrailNormal(aniso: number): THREE.CanvasTexture {
    if (STATIC_CANVAS_CACHE.has('guardrailNormal')) {
      return finalizeTexture(STATIC_CANVAS_CACHE.get('guardrailNormal')!, {
        repeatX: 1,
        repeatY: 1,
        srgb: false,
        anisotropy: aniso,
      });
    }
    const w = 256;
    const h = 128;
    const heights = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const t = y / h;
      // Classic W-beam dual horizontal corrugation profile
      const rib = -Math.cos(t * Math.PI * 4) * 0.65;
      const edgeTaper = Math.sin(t * Math.PI);
      const val = rib * edgeTaper;
      for (let x = 0; x < w; x++) {
        let hVal = val;
        // Bolt head indentations along seams
        for (const bx of [16, 128, 240]) {
          const d = Math.hypot(x - bx, y - h * 0.5);
          if (d < 7) {
            hVal -= (1 - d / 7) * 0.45;
          }
        }
        heights[y * w + x] = hVal;
      }
    }
    return this.heightToNormalMap('guardrailNormal', heights, w, h, 2.6, aniso);
  }

  private buildContactShadow(): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas('contactShadow', () => {
      const w = 256;
      const h = 512;
      const [outCanvas, ctx] = makeCanvas(w, h);
      ctx.clearRect(0, 0, w, h);

      // Outer feathered soft ambient occlusion silhouette
      ctx.save();
      ctx.scale(1, 2);
      const outer = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
      outer.addColorStop(0.0, 'rgba(4, 6, 12, 0.86)');
      outer.addColorStop(0.45, 'rgba(4, 6, 12, 0.62)');
      outer.addColorStop(0.76, 'rgba(4, 6, 12, 0.22)');
      outer.addColorStop(1.0, 'rgba(4, 6, 12, 0.0)');
      ctx.fillStyle = outer;
      ctx.fillRect(0, 0, 256, 256);
      ctx.restore();

      // Extra deep shadow directly beneath the 4 tire contact patches
      const tires = [
        [58, 118],
        [198, 118],
        [58, 394],
        [198, 394],
      ];
      for (const [tx, ty] of tires) {
        const g = ctx.createRadialGradient(tx, ty, 4, tx, ty, 38);
        g.addColorStop(0, 'rgba(2, 4, 8, 0.65)');
        g.addColorStop(1, 'rgba(2, 4, 8, 0.0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(tx, ty, 34, 48, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      return outCanvas;
    });

    return finalizeTexture(canvas, {
      srgb: true,
      anisotropy: 2,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }

  private buildCloudSprite(): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas('cloudSprite', () => {
      const w = 256;
      const h = 128;
      const [outCanvas, ctx] = makeCanvas(w, h);
      ctx.clearRect(0, 0, w, h);

      const puffs: Array<[number, number, number, number]> = [
        [78, 72, 48, 0.55],
        [122, 56, 56, 0.72],
        [168, 66, 46, 0.58],
        [104, 78, 42, 0.45],
        [148, 78, 44, 0.48],
        [52, 82, 30, 0.36],
        [204, 82, 30, 0.36],
      ];
      for (const [cx, cy, r, a] of puffs) {
        const g = ctx.createRadialGradient(cx, cy - r * 0.15, 2, cx, cy, r);
        g.addColorStop(0, `rgba(255,255,255,${a})`);
        g.addColorStop(0.55, `rgba(248,250,252,${a * 0.48})`);
        g.addColorStop(1, 'rgba(248,250,252,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      return outCanvas;
    });

    return finalizeTexture(canvas, {
      srgb: true,
      anisotropy: 1,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }

  private buildSunHalo(): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas('sunHalo', () => {
      const size = 256;
      const [outCanvas, ctx] = makeCanvas(size, size);
      const half = size / 2;
      const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
      grad.addColorStop(0.0, 'rgba(255, 252, 235, 1.0)');
      grad.addColorStop(0.14, 'rgba(255, 238, 190, 0.85)');
      grad.addColorStop(0.35, 'rgba(255, 198, 118, 0.38)');
      grad.addColorStop(0.68, 'rgba(255, 148, 86, 0.10)');
      grad.addColorStop(1.0, 'rgba(255, 148, 86, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      return outCanvas;
    });
    return finalizeTexture(canvas, {
      srgb: true,
      anisotropy: 1,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }

  private buildHoneycombGrille(aniso: number): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas('honeycombGrille', () => {
      const w = 256;
      const h = 128;
      const [outCanvas, ctx] = makeCanvas(w, h);
      ctx.fillStyle = '#090c12';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      const r = 10;
      const dx = r * 1.732;
      const dy = r * 1.5;
      for (let row = -1; row < h / dy + 2; row++) {
        for (let col = -1; col < w / dx + 2; col++) {
          const cx = col * dx + (row % 2 === 0 ? 0 : dx * 0.5);
          const cy = row * dy;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2 + Math.PI / 6;
            const px = cx + Math.cos(ang) * (r - 1.5);
            const py = cy + Math.sin(ang) * (r - 1.5);
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      return outCanvas;
    });
    return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true, anisotropy: aniso });
  }

  private buildHeadlightBeamTexture(): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas('headlightBeam', () => {
      const w = 128;
      const h = 256;
      const [outCanvas, ctx] = makeCanvas(w, h);
      ctx.clearRect(0, 0, w, h);

      // Draw a soft feathered fan emanating from bottom-center (headlight lens) toward top (road ahead)
      const grad = ctx.createLinearGradient(0, h, 0, 0);
      grad.addColorStop(0.0, 'rgba(255, 250, 232, 0.92)');
      grad.addColorStop(0.18, 'rgba(240, 248, 255, 0.52)');
      grad.addColorStop(0.55, 'rgba(220, 238, 255, 0.16)');
      grad.addColorStop(1.0, 'rgba(200, 228, 255, 0.0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * 0.42, h);
      ctx.lineTo(w * 0.58, h);
      ctx.lineTo(w * 0.96, 0);
      ctx.lineTo(w * 0.04, 0);
      ctx.closePath();
      ctx.fill();

      // Soft lateral vignette mask so edges dissolve cleanly with zero hard seams
      ctx.globalCompositeOperation = 'destination-in';
      const sideMask = ctx.createLinearGradient(0, 0, w, 0);
      sideMask.addColorStop(0.0, 'rgba(0,0,0,0)');
      sideMask.addColorStop(0.28, 'rgba(0,0,0,1)');
      sideMask.addColorStop(0.5, 'rgba(0,0,0,1)');
      sideMask.addColorStop(0.72, 'rgba(0,0,0,1)');
      sideMask.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = sideMask;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      return outCanvas;
    });

    return finalizeTexture(canvas, {
      srgb: true,
      anisotropy: 2,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }

  private buildRoadAlbedo(aniso: number): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas('roadColor', () => {
      const w = 512;
      const h = 512;
      const [outCanvas, ctx] = makeCanvas(w, h);
      const rng = mulberry32(4207);

      // Rich charcoal highland asphalt base
      ctx.fillStyle = '#24272d';
      ctx.fillRect(0, 0, w, h);

      // Subtle longitudinal tire-wear darkening in the 3 lanes
      const laneCenters = [w * 0.21, w * 0.5, w * 0.79];
      for (const cx of laneCenters) {
        const grad = ctx.createLinearGradient(cx - 56, 0, cx + 56, 0);
        grad.addColorStop(0, 'rgba(10,12,16,0)');
        grad.addColorStop(0.28, 'rgba(10,12,16,0.28)');
        grad.addColorStop(0.5, 'rgba(30,34,40,0.08)');
        grad.addColorStop(0.72, 'rgba(10,12,16,0.28)');
        grad.addColorStop(1, 'rgba(10,12,16,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(cx - 56, 0, 112, h);
      }

      // Aggregate micro-speckle noise
      for (let i = 0; i < 6500; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const v = Math.floor(24 + rng() * 38);
        const a = 0.14 + rng() * 0.22;
        ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},${a.toFixed(2)})`;
        ctx.fillRect(x, y, 2, 2);
      }

      // Crisp outer white shoulder lines
      ctx.fillStyle = '#e8edf2';
      ctx.fillRect(18, 0, 12, h);
      ctx.fillRect(w - 30, 0, 12, h);

      // Slight asphalt shoulder edge tint
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, 18, h);
      ctx.fillRect(w - 18, 0, 18, h);

      // Subtle dashed lane dividers marking the 3 Turbo Sifir lanes
      ctx.fillStyle = 'rgba(235, 240, 246, 0.72)';
      const dashLen = 110;
      const gapLen = 146;
      for (let y = 0; y < h; y += dashLen + gapLen) {
        ctx.fillRect(Math.round(w * 0.34) - 3, y, 6, dashLen);
        ctx.fillRect(Math.round(w * 0.66) - 3, y, 6, dashLen);
      }

      // Iconic Malaysian amber-yellow double center edge markings (subtle centerline pair)
      ctx.fillStyle = 'rgba(245, 184, 24, 0.85)';
      ctx.fillRect(w / 2 - 9, 0, 4, h);
      ctx.fillRect(w / 2 + 5, 0, 4, h);
      return outCanvas;
    });

    return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true, anisotropy: aniso });
  }

  private buildRoadRoughness(wet: boolean, aniso: number): THREE.CanvasTexture {
    const cacheKey = wet ? 'roadRoughnessWet' : 'roadRoughnessDry';
    const canvas = getOrCreateStaticCanvas(cacheKey, () => {
      const w = 256;
      const h = 256;
      const [outCanvas, ctx] = makeCanvas(w, h);
      const rng = mulberry32(wet ? 9901 : 5503);

      const base = wet ? 46 : 208; // ~0.18 wet, ~0.82 dry
      ctx.fillStyle = `rgb(${base},${base},${base})`;
      ctx.fillRect(0, 0, w, h);

      // Puddle streaks when wet for dramatic specular reflections at night/rain
      if (wet) {
        for (let i = 0; i < 18; i++) {
          const px = rng() * w;
          const py = rng() * h;
          const rx = 14 + rng() * 34;
          const ry = 28 + rng() * 68;
          const g = ctx.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
          g.addColorStop(0, 'rgba(18,18,18,0.85)');
          g.addColorStop(1, 'rgba(65,65,65,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = 0; i < 2000; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const delta = wet ? 22 : 34;
        const v = Math.max(10, Math.min(250, Math.round(base + (rng() - 0.5) * delta)));
        ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
        ctx.fillRect(x, y, 2, 2);
      }
      return outCanvas;
    });

    return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: false, anisotropy: aniso });
  }

  private buildKerbTexture(aniso: number): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas('kerb', () => {
      const [outCanvas, ctx] = makeCanvas(128, 256);
      // Malaysian yellow-black high-contrast painted kerb stripes
      const stripes = 4;
      const step = 256 / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#f5b800' : '#181b21';
        ctx.fillRect(0, i * step, 128, step);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(0, 0, 128, 256);
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.fillRect(0, 0, 16, 256);
      return outCanvas;
    });
    return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true, anisotropy: aniso });
  }

  private buildGuardrailTexture(aniso: number): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas('guardrail', () => {
      const [outCanvas, ctx] = makeCanvas(256, 128);
      // Galvanized steel W-beam corrugated profile shading
      const grad = ctx.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0.0, '#d8dee6');
      grad.addColorStop(0.18, '#8d96a3');
      grad.addColorStop(0.36, '#cbd3dd');
      grad.addColorStop(0.5, '#5f6874');
      grad.addColorStop(0.64, '#cbd3dd');
      grad.addColorStop(0.84, '#7d8794');
      grad.addColorStop(1.0, '#adb6c2');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 128);

      // Subtle bolts along rail seams
      ctx.fillStyle = '#3d434c';
      for (const bx of [16, 128, 240]) {
        ctx.beginPath();
        ctx.arc(bx, 64, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      // High-vis reflector studs
      ctx.fillStyle = '#ff9800';
      ctx.fillRect(62, 54, 18, 20);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(178, 54, 18, 20);
      return outCanvas;
    });

    return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true, anisotropy: aniso });
  }

  private buildChevronTexture(bg: string, fg: string, aniso: number): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas(`chevron:${bg}:${fg}`, () => {
      const [outCanvas, ctx] = makeCanvas(256, 128);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 256, 128);

      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(106, 0);
      ctx.lineTo(170, 64);
      ctx.lineTo(106, 128);
      ctx.lineTo(28, 128);
      ctx.lineTo(92, 64);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(148, 0);
      ctx.lineTo(226, 0);
      ctx.lineTo(256, 30);
      ctx.lineTo(256, 98);
      ctx.lineTo(226, 128);
      ctx.lineTo(148, 128);
      ctx.lineTo(212, 64);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, 250, 122);
      return outCanvas;
    });

    return finalizeTexture(canvas, {
      srgb: true,
      anisotropy: aniso,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }

  private buildHighwaySign(
    bg: string,
    fg: string,
    line1: string,
    line2: string,
    badge: string,
    aniso: number
  ): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas(`sign:${bg}:${fg}:${line1}:${line2}:${badge}`, () => {
      const [outCanvas, ctx] = makeCanvas(512, 256);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 256);

      ctx.strokeStyle = fg;
      ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, 484, 228);

      ctx.fillStyle = '#f5b800';
      ctx.fillRect(156, 26, 200, 36);
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge, 256, 44);

      ctx.fillStyle = fg;
      ctx.font = '900 40px system-ui, -apple-system, sans-serif';
      ctx.fillText(line1, 256, 122);

      ctx.font = '700 28px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#e2f8ee';
      ctx.fillText(line2, 256, 184);
      return outCanvas;
    });

    return finalizeTexture(canvas, {
      srgb: true,
      anisotropy: aniso,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }

  private buildWarningSign(aniso: number): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas('signWarning', () => {
      const [outCanvas, ctx] = makeCanvas(256, 256);
      ctx.fillStyle = '#f5b800';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#111318';
      ctx.lineWidth = 12;
      ctx.strokeRect(10, 10, 236, 236);

      ctx.fillStyle = '#111318';
      ctx.font = '900 32px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AWAS', 128, 66);
      ctx.font = '900 26px system-ui, -apple-system, sans-serif';
      ctx.fillText('KURANGKAN', 128, 122);
      ctx.fillText('LAJU', 128, 158);
      ctx.font = '900 30px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#b91c1c';
      ctx.fillText('▼ 60 km/h', 128, 206);
      return outCanvas;
    });

    return finalizeTexture(canvas, {
      srgb: true,
      anisotropy: aniso,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }

  private buildFinishBanner(aniso: number): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas('finishBanner', () => {
      const [outCanvas, ctx] = makeCanvas(512, 128);
      const cols = 16;
      const rows = 4;
      const cw = 512 / cols;
      const ch = 128 / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fafc' : '#11141a';
          ctx.fillRect(c * cw, r * ch, cw, ch);
        }
      }
      ctx.fillStyle = 'rgba(220, 38, 38, 0.92)';
      ctx.fillRect(110, 28, 292, 72);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.strokeRect(110, 28, 292, 72);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 40px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('TAMAT · FINISH', 256, 65);
      return outCanvas;
    });

    return finalizeTexture(canvas, {
      srgb: true,
      anisotropy: aniso,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }

  private buildTerrainTexture(
    base: string,
    dark: string,
    light: string,
    seed: number,
    aniso: number
  ): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas(`terrain:${base}:${dark}:${light}:${seed}`, () => {
      const [outCanvas, ctx] = makeCanvas(256, 256);
      const rng = mulberry32(seed);
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 420; i++) {
        const x = rng() * 256;
        const y = rng() * 256;
        const r = 6 + rng() * 24;
        ctx.fillStyle = rng() > 0.5 ? light : dark;
        ctx.globalAlpha = 0.22 + rng() * 0.25;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      return outCanvas;
    });
    return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true, anisotropy: aniso });
  }

  private buildRadialSprite(
    color: string,
    innerAlpha: number,
    outerAlpha: number,
    size: number
  ): THREE.CanvasTexture {
    const canvas = getOrCreateStaticCanvas(`radial:${color}:${innerAlpha}:${outerAlpha}:${size}`, () => {
      const [outCanvas, ctx] = makeCanvas(size, size);
      const half = size / 2;
      const grad = ctx.createRadialGradient(half, half, 1, half, half, half);
      const c = new THREE.Color(color);
      const r = Math.round(c.r * 255);
      const g = Math.round(c.g * 255);
      const b = Math.round(c.b * 255);
      grad.addColorStop(0, `rgba(${r},${g},${b},${innerAlpha})`);
      grad.addColorStop(0.45, `rgba(${r},${g},${b},${innerAlpha * 0.55})`);
      grad.addColorStop(1, `rgba(${r},${g},${b},${outerAlpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      return outCanvas;
    });
    return finalizeTexture(canvas, {
      srgb: true,
      anisotropy: 1,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }

  getLicensePlate(plateText: string): THREE.CanvasTexture {
    const normalized = (plateText || 'KSR 2026').trim().toUpperCase().slice(0, 10) || 'KSR 2026';
    const cached = this.licensePlates.get(normalized);
    if (cached) {
      // Refresh LRU insertion order
      this.licensePlates.delete(normalized);
      this.licensePlates.set(normalized, cached);
      return cached;
    }

    const MAX_LICENSE_PLATES = 12;
    if (this.licensePlates.size >= MAX_LICENSE_PLATES) {
      const oldestKey = this.licensePlates.keys().next().value;
      if (oldestKey !== undefined) {
        const oldestTex = this.licensePlates.get(oldestKey);
        oldestTex?.dispose();
        this.licensePlates.delete(oldestKey);
      }
    }

    const [canvas, ctx] = makeCanvas(256, 64);
    ctx.fillStyle = '#0d1015';
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 56);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 36px "Courier New", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(normalized, 128, 34);

    const tex = finalizeTexture(canvas, {
      srgb: true,
      anisotropy: 2,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
    this.licensePlates.set(normalized, tex);
    return tex;
  }

  getLiveryStripe(accentHex: string): THREE.CanvasTexture {
    const cached = this.liveryStripes.get(accentHex);
    if (cached) return cached;
    const [canvas, ctx] = makeCanvas(256, 256);
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = accentHex;
    ctx.fillRect(92, 0, 28, 256);
    ctx.fillRect(136, 0, 28, 256);
    const tex = finalizeTexture(canvas, {
      srgb: true,
      anisotropy: 2,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
    this.liveryStripes.set(accentHex, tex);
    return tex;
  }

  /**
   * Builds a high-contrast Turbo Sifir overhead gantry texture readable from 150m away:
   * top prompt bar + 3 distinct lane answer panels (left / center / right).
   */
  createMathGateTexture(gate: MathGate): THREE.CanvasTexture {
    const [canvas, ctx] = makeCanvas(1024, 320);

    // Dark carbon gantry frame
    const bg = ctx.createLinearGradient(0, 0, 0, 320);
    bg.addColorStop(0, '#070b14');
    bg.addColorStop(1, '#111b2e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 320);

    // Glowing cyan/gold outer border
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 1008, 304);

    // Top prompt bar
    const pGrad = ctx.createLinearGradient(0, 18, 1024, 18);
    pGrad.addColorStop(0, '#0f2947');
    pGrad.addColorStop(0.5, '#1d4ed8');
    pGrad.addColorStop(1, '#0f2947');
    ctx.fillStyle = pGrad;
    ctx.fillRect(24, 22, 976, 128);

    ctx.fillStyle = '#fde047';
    ctx.font = '800 24px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TURBO SIFIR · PILIH LORONG', 512, 48);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 76px system-ui, -apple-system, sans-serif';
    ctx.fillText(gate.prompt, 512, 104);

    // 3 distinct lane answer panels
    const panelColors = [
      { fill: '#0c4a6e', stroke: '#38bdf8', label: '◀ KIRI' },
      { fill: '#312e81', stroke: '#a78bfa', label: '▲ TENGAH' },
      { fill: '#064e3b', stroke: '#34d399', label: 'KANAN ▶' },
    ];
    const panelW = 304;
    const gap = 32;
    const startX = 24;
    for (let i = 0; i < 3; i++) {
      const x = startX + i * (panelW + gap);
      const y = 168;
      const h = 132;
      const pc = panelColors[i];

      ctx.fillStyle = pc.fill;
      ctx.fillRect(x, y, panelW, h);
      ctx.strokeStyle = pc.stroke;
      ctx.lineWidth = 6;
      ctx.strokeRect(x, y, panelW, h);

      ctx.fillStyle = pc.stroke;
      ctx.font = '800 20px system-ui, -apple-system, sans-serif';
      ctx.fillText(pc.label, x + panelW / 2, y + 26);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 72px system-ui, -apple-system, sans-serif';
      ctx.fillText(gate.choices[i], x + panelW / 2, y + 84);
    }

    const tex = finalizeTexture(canvas, {
      srgb: true,
      anisotropy: 4,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
    this.gateTextures.push(tex);
    return tex;
  }

  clearGateTextures(): void {
    for (const tex of this.gateTextures) {
      tex.dispose();
    }
    this.gateTextures.length = 0;
  }

  dispose(): void {
    const list: THREE.Texture[] = [
      this.roadColor,
      this.roadRoughnessDry,
      this.roadRoughnessWet,
      this.asphaltNormal,
      this.rockNormal,
      this.guardrailNormal,
      this.contactShadow,
      this.cloudSprite,
      this.sunHalo,
      this.honeycombGrille,
      this.kerb,
      this.guardrail,
      this.chevronRedWhite,
      this.chevronYellowBlack,
      this.signGenting,
      this.signKarak,
      this.signWarning,
      this.finishBanner,
      this.smokeSprite,
      this.sparkSprite,
      this.rockColor,
      this.grassColor,
      this.foliageSprite,
      this.headlightBeam,
      ...this.licensePlates.values(),
      ...this.liveryStripes.values(),
      ...this.gateTextures,
    ];
    for (const tex of list) {
      tex.dispose();
    }
    this.licensePlates.clear();
    this.liveryStripes.clear();
    this.gateTextures.length = 0;
  }
}
