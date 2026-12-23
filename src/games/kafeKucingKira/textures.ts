import * as THREE from 'three';
import type { CafeThemeId, CafeThemeSpec } from './types';

const MAX_STATIC_CANVAS_CACHE = 64;
const STATIC_CANVAS_CACHE = new Map<string, HTMLCanvasElement>();

function getOrCreateStaticCanvas(key: string, factory: () => HTMLCanvasElement): HTMLCanvasElement {
  const cached = STATIC_CANVAS_CACHE.get(key);
  if (cached) return cached;
  const canvas = factory();
  if (STATIC_CANVAS_CACHE.size >= MAX_STATIC_CANVAS_CACHE) {
    const oldestKey = STATIC_CANVAS_CACHE.keys().next().value;
    if (oldestKey !== undefined) {
      STATIC_CANVAS_CACHE.delete(oldestKey);
    }
  }
  STATIC_CANVAS_CACHE.set(key, canvas);
  return canvas;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for procedural texture.');
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function shadeHex(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r * factor)}, ${clamp(g * factor)}, ${clamp(b * factor)})`;
}

/**
 * Convert a greyscale height canvas into a tangent-space normal map CanvasTexture.
 * Uses central differences with wrapping at tile borders for seamless tiling.
 */
function heightCanvasToNormalCanvas(
  heightCanvas: HTMLCanvasElement,
  strength: number,
): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d');
  if (!srcCtx) {
    throw new Error('Could not acquire 2D context for normal map height buffer.');
  }
  const srcData = srcCtx.getImageData(0, 0, w, h).data;
  const [outCanvas, outCtx] = makeCanvas(w, h);
  const outImg = outCtx.createImageData(w, h);
  const out = outImg.data;

  const sampleH = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return srcData[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);
      const nx = -dX * strength;
      const ny = dY * strength;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);

      const i = (y * w + x) * 4;
      out[i] = Math.round(((nx * invLen) * 0.5 + 0.5) * 255);
      out[i + 1] = Math.round(((ny * invLen) * 0.5 + 0.5) * 255);
      out[i + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      out[i + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

function createFloorTexture(baseHex: string, accentHex: string): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas(`floor:${baseHex}:${accentHex}`, () => {
    const [outCanvas, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    const plankW = 64;
    const plankH = 128;
    const seedValues = [0.96, 1.03, 0.91, 1.06, 0.98, 0.93, 1.04, 0.95];

    // Warm herringbone-inspired chevron oak parquet with satin varnish sheen
    for (let row = -2; row < 10; row++) {
      for (let col = -2; col < 10; col++) {
        const idx = Math.abs(row * 7 + col * 13) % seedValues.length;
        const shade = seedValues[idx];
        const useAccent = (row + col) % 5 === 0;
        const x = col * plankW;
        const y = row * (plankH / 2);

        ctx.save();
        ctx.translate(x + plankW / 2, y + plankH / 4);
        const flip = (col % 2 === 0) ? 1 : -1;
        ctx.rotate(flip * Math.PI * 0.25);

        ctx.fillStyle = shadeHex(useAccent ? accentHex : baseHex, shade);
        ctx.fillRect(-plankH / 2, -plankW / 2, plankH, plankW);

        // Subtle warm highlight across plank face
        const pGrad = ctx.createLinearGradient(0, -plankW / 2, 0, plankW / 2);
        pGrad.addColorStop(0, 'rgba(255, 240, 215, 0.14)');
        pGrad.addColorStop(0.5, 'rgba(255, 240, 215, 0.0)');
        pGrad.addColorStop(1, 'rgba(52, 28, 14, 0.11)');
        ctx.fillStyle = pGrad;
        ctx.fillRect(-plankH / 2, -plankW / 2, plankH, plankW);

        // Wood grain strokes + occasional tiny knot
        ctx.strokeStyle = 'rgba(72, 42, 22, 0.12)';
        ctx.lineWidth = 1.4;
        for (let g = -24; g <= 24; g += 8) {
          ctx.beginPath();
          ctx.moveTo(-plankH / 2 + 4, g + Math.sin(idx + g) * 2.2);
          ctx.bezierCurveTo(
            -plankH * 0.15,
            g - Math.cos(idx + g) * 2.4,
            plankH * 0.15,
            g + Math.sin(idx * 2 + g) * 2.0,
            plankH / 2 - 4,
            g - Math.cos(idx + g) * 1.5,
          );
          ctx.stroke();
        }
        if (idx === 2 || idx === 6) {
          ctx.fillStyle = 'rgba(65, 36, 18, 0.14)';
          ctx.beginPath();
          ctx.ellipse((idx - 4) * 9, (idx % 3 - 1) * 8, 6, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.strokeStyle = 'rgba(60, 34, 18, 0.24)';
        ctx.lineWidth = 2;
        ctx.strokeRect(-plankH / 2, -plankW / 2, plankH, plankW);
        ctx.restore();
      }
    }
    return outCanvas;
  });

  return finalizeTexture(canvas, 3.2, 2.5, true);
}

function createFloorNormalTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('floorNormal', () => {
    const [heightCanvas, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#E6E6E6';
    ctx.fillRect(0, 0, 512, 512);

    const plankW = 64;
    const plankH = 128;
    const seedValues = [228, 240, 218, 246, 232, 222, 238, 226];

    for (let row = -2; row < 10; row++) {
      for (let col = -2; col < 10; col++) {
        const idx = Math.abs(row * 7 + col * 13) % seedValues.length;
        const base = seedValues[idx];
        const x = col * plankW;
        const y = row * (plankH / 2);

        ctx.save();
        ctx.translate(x + plankW / 2, y + plankH / 4);
        const flip = (col % 2 === 0) ? 1 : -1;
        ctx.rotate(flip * Math.PI * 0.25);

        ctx.fillStyle = `rgb(${base}, ${base}, ${base})`;
        ctx.fillRect(-plankH / 2 + 2, -plankW / 2 + 2, plankH - 4, plankW - 4);

        // Subtle wood grain height ridges
        ctx.strokeStyle = `rgb(${base - 18}, ${base - 18}, ${base - 18})`;
        ctx.lineWidth = 1.6;
        for (let g = -22; g <= 22; g += 9) {
          ctx.beginPath();
          ctx.moveTo(-plankH / 2 + 4, g + Math.sin(idx + g) * 2);
          ctx.lineTo(plankH / 2 - 4, g - Math.cos(idx + g) * 1.5);
          ctx.stroke();
        }

        // Recessed chamfer seam between planks
        ctx.strokeStyle = '#383838';
        ctx.lineWidth = 4;
        ctx.strokeRect(-plankH / 2, -plankW / 2, plankH, plankW);
        ctx.strokeStyle = '#8C8C8C';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(-plankH / 2 + 2.5, -plankW / 2 + 2.5, plankH - 5, plankW - 5);
        ctx.restore();
      }
    }

    return heightCanvasToNormalCanvas(heightCanvas, 1.8);
  });

  return finalizeTexture(canvas, 3.2, 2.5, false);
}

function createCounterTileNormalTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('counterTileNormal', () => {
    const [heightCanvas, ctx] = makeCanvas(512, 256);
    // Deep recessed grout bed
    ctx.fillStyle = '#3C3C3C';
    ctx.fillRect(0, 0, 512, 256);

    const cols = 16;
    const rows = 8;
    const tw = 512 / cols;
    const th = 256 / rows;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (tw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * tw + offset + 2.2;
        const y = r * th + 2.2;
        const w = tw - 4.4;
        const h = th - 4.4;

        // Soft pillowed ceramic tile bevel
        ctx.fillStyle = '#B8B8B8';
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 4.5);
        ctx.fill();

        const grad = ctx.createRadialGradient(
          x + w * 0.5,
          y + h * 0.45,
          2,
          x + w * 0.5,
          y + h * 0.5,
          Math.max(w, h) * 0.62,
        );
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.75, '#DCDCDC');
        grad.addColorStop(1, '#9E9E9E');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, 3.5);
        ctx.fill();
      }
    }

    return heightCanvasToNormalCanvas(heightCanvas, 2.2);
  });

  return finalizeTexture(canvas, 2.6, 1, false);
}

function createMarbleNormalTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('marbleNormal', () => {
    const [heightCanvas, ctx] = makeCanvas(512, 256);
    ctx.fillStyle = '#E8E8E8';
    ctx.fillRect(0, 0, 512, 256);

    // Extremely delicate mineral vein micro-relief
    ctx.lineCap = 'round';
    for (let i = 0; i < 20; i++) {
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(180, 180, 180, 0.45)' : 'rgba(205, 205, 205, 0.35)';
      ctx.lineWidth = i % 4 === 0 ? 3.2 : 1.5;
      ctx.beginPath();
      let x = (i * 41) % 512;
      let y = (i * 23) % 256;
      ctx.moveTo(x, y);
      for (let s = 0; s < 6; s++) {
        x += 48 + Math.sin(i * 2 + s) * 28;
        y += 22 + Math.cos(i + s * 1.4) * 18;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    return heightCanvasToNormalCanvas(heightCanvas, 1.0);
  });

  return finalizeTexture(canvas, 2, 1, false);
}

function createAoShadowTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('aoShadow', () => {
    const [outCanvas, ctx] = makeCanvas(256, 256);
    ctx.clearRect(0, 0, 256, 256);
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 122);
    grad.addColorStop(0, 'rgba(38, 22, 14, 0.56)');
    grad.addColorStop(0.38, 'rgba(42, 25, 16, 0.34)');
    grad.addColorStop(0.72, 'rgba(46, 28, 18, 0.12)');
    grad.addColorStop(1, 'rgba(46, 28, 18, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    return outCanvas;
  });
  return finalizeTexture(canvas, 1, 1, true);
}

function createSunbeamTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('sunbeam', () => {
    const [outCanvas, ctx] = makeCanvas(256, 256);
    ctx.clearRect(0, 0, 256, 256);

    // Soft vertical beam falloff (bright near window top, fading softly toward floor)
    const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
    vGrad.addColorStop(0, 'rgba(255, 244, 210, 0.92)');
    vGrad.addColorStop(0.35, 'rgba(255, 232, 175, 0.52)');
    vGrad.addColorStop(0.78, 'rgba(255, 220, 145, 0.16)');
    vGrad.addColorStop(1, 'rgba(255, 214, 130, 0.0)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, 256, 256);

    // Feathered horizontal soft shaft edges via destination-in mask
    ctx.globalCompositeOperation = 'destination-in';
    const hGrad = ctx.createLinearGradient(0, 0, 256, 0);
    hGrad.addColorStop(0, 'rgba(0,0,0,0)');
    hGrad.addColorStop(0.22, 'rgba(0,0,0,0.85)');
    hGrad.addColorStop(0.5, 'rgba(0,0,0,1)');
    hGrad.addColorStop(0.78, 'rgba(0,0,0,0.85)');
    hGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.globalCompositeOperation = 'source-over';
    return outCanvas;
  });

  return finalizeTexture(canvas, 1, 1, true);
}

function createCounterTileTexture(baseHex: string, accentHex: string): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas(`counterTile:${baseHex}:${accentHex}`, () => {
    const [outCanvas, ctx] = makeCanvas(512, 256);
    ctx.fillStyle = '#F8EFE6';
    ctx.fillRect(0, 0, 512, 256);

    const cols = 16;
    const rows = 8;
    const tw = 512 / cols;
    const th = 256 / rows;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (tw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * tw + offset + 2;
        const y = r * th + 2;
        const tint = (r * 3 + c * 5) % 4;
        ctx.fillStyle = tint === 0
          ? baseHex
          : tint === 1
            ? shadeHex(baseHex, 1.04)
            : tint === 2
              ? accentHex
              : '#FFF9F3';

        ctx.beginPath();
        ctx.roundRect(x, y, tw - 4, th - 4, 4);
        ctx.fill();

        // Glazed ceramic sheen highlight
        const grad = ctx.createLinearGradient(x, y, x, y + th);
        grad.addColorStop(0, 'rgba(255,255,255,0.28)');
        grad.addColorStop(0.5, 'rgba(255,255,255,0.0)');
        grad.addColorStop(1, 'rgba(40,20,10,0.06)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, tw - 4, th - 4, 4);
        ctx.fill();
      }
    }
    return outCanvas;
  });

  return finalizeTexture(canvas, 2.6, 1, true);
}

function createWallpaperTexture(theme: CafeThemeSpec): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas(`wallpaper:${theme.id}:${theme.wallColor}`, () => {
    const [outCanvas, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = theme.wallColor;
    ctx.fillRect(0, 0, 512, 512);

    if (theme.id === 'vanilla-berry') {
      // Soft cream patisserie stripes with tiny berry dots
      const stripeW = 32;
      for (let x = 0; x < 512; x += stripeW * 2) {
        ctx.fillStyle = 'rgba(201, 59, 107, 0.065)';
        ctx.fillRect(x, 0, stripeW, 512);
      }
      ctx.fillStyle = 'rgba(201, 59, 107, 0.14)';
      for (let y = 32; y < 512; y += 64) {
        for (let x = 16; x < 512; x += 64) {
          ctx.beginPath();
          ctx.arc(x, y, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (theme.id === 'matcha-garden') {
      // Botanical sage leaf sprigs
      ctx.fillStyle = 'rgba(31, 110, 88, 0.06)';
      for (let x = 0; x < 512; x += 64) {
        ctx.fillRect(x, 0, 3, 512);
      }
      for (let y = 36; y < 512; y += 96) {
        for (let x = 36; x < 512; x += 96) {
          const ox = ((y / 96) % 2 === 0) ? 0 : 48;
          ctx.save();
          ctx.translate((x + ox) % 512, y);
          ctx.strokeStyle = 'rgba(31, 110, 88, 0.22)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 22);
          ctx.quadraticCurveTo(6, 0, 0, -24);
          ctx.stroke();

          ctx.fillStyle = 'rgba(63, 148, 112, 0.18)';
          for (const [lx, ly, rot] of [
            [-10, 8, -0.7],
            [10, 2, 0.7],
            [-9, -8, -0.6],
            [9, -12, 0.6],
          ] as const) {
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(rot);
            ctx.beginPath();
            ctx.ellipse(0, 0, 10, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }
      }
    } else if (theme.id === 'batik-moden') {
      // Modern Malaysian geometric bunga/diamond batik motif
      const cell = 64;
      for (let y = 0; y < 512; y += cell) {
        for (let x = 0; x < 512; x += cell) {
          const cx = x + cell / 2;
          const cy = y + cell / 2;
          ctx.strokeStyle = 'rgba(217, 119, 6, 0.22)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, y + 4);
          ctx.lineTo(x + cell - 4, cy);
          ctx.lineTo(cx, y + cell - 4);
          ctx.lineTo(x + 4, cy);
          ctx.closePath();
          ctx.stroke();

          // 4-petal bunga raya inspired center motif
          ctx.fillStyle = 'rgba(190, 62, 92, 0.13)';
          for (let a = 0; a < 4; a++) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate((a * Math.PI) / 2 + Math.PI / 4);
            ctx.beginPath();
            ctx.ellipse(10, 0, 9, 4.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = 'rgba(217, 119, 6, 0.32)';
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // starlight-velvet: deep indigo-violet with golden constellations
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, shadeHex(theme.wallColor, 0.92));
      grad.addColorStop(1, shadeHex(theme.wallColor, 1.15));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      const stars: [number, number, number][] = [
        [64, 80, 3.2], [140, 120, 2.2], [210, 68, 3.8], [320, 110, 2.5],
        [420, 74, 3.4], [96, 230, 2.4], [190, 270, 3.0], [295, 220, 2.2],
        [390, 250, 3.5], [470, 200, 2.4], [60, 380, 3.1], [160, 420, 2.6],
        [260, 360, 3.6], [355, 430, 2.4], [450, 390, 3.0], [250, 170, 2.1],
      ];
      ctx.strokeStyle = 'rgba(248, 214, 120, 0.24)';
      ctx.lineWidth = 1.4;
      const links: [number, number][] = [
        [0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [7, 8],
        [8, 9], [10, 11], [11, 12], [12, 13], [13, 14], [1, 15], [15, 7],
      ];
      for (const [a, b] of links) {
        ctx.beginPath();
        ctx.moveTo(stars[a][0], stars[a][1]);
        ctx.lineTo(stars[b][0], stars[b][1]);
        ctx.stroke();
      }
      for (const [sx, sy, sr] of stars) {
        ctx.fillStyle = 'rgba(255, 232, 158, 0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 232, 158, 0.22)';
        ctx.beginPath();
        ctx.arc(sx, sy, sr * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return outCanvas;
  });

  return finalizeTexture(canvas, 3.2, 1.4, true);
}

function createMarbleTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('marble', () => {
    const [outCanvas, ctx] = makeCanvas(512, 256);
    ctx.fillStyle = '#FCF9F5';
    ctx.fillRect(0, 0, 512, 256);

    // Delicate warm grey & champagne veins
    ctx.lineCap = 'round';
    for (let i = 0; i < 18; i++) {
      ctx.strokeStyle = i % 4 === 0
        ? 'rgba(205, 178, 145, 0.22)'
        : 'rgba(138, 130, 125, 0.14)';
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
      ctx.beginPath();
      let x = (i * 41) % 512;
      let y = (i * 23) % 256;
      ctx.moveTo(x, y);
      for (let s = 0; s < 6; s++) {
        x += 48 + Math.sin(i * 2 + s) * 28;
        y += 22 + Math.cos(i + s * 1.4) * 18;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    return outCanvas;
  });
  return finalizeTexture(canvas, 2, 1, true);
}

function createChalkboardTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('chalkboard', () => {
    const [outCanvas, ctx] = makeCanvas(640, 360);
    const bg = ctx.createLinearGradient(0, 0, 640, 360);
    bg.addColorStop(0, '#21302A');
    bg.addColorStop(0.5, '#1D2924');
    bg.addColorStop(1, '#19221F');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 360);

    // Soft chalk dust texture
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    for (let i = 0; i < 80; i++) {
      ctx.beginPath();
      ctx.arc((i * 89) % 640, (i * 53) % 360, 18 + (i % 5) * 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ornate border
    ctx.strokeStyle = 'rgba(252, 232, 185, 0.65)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 604, 324);
    ctx.strokeStyle = 'rgba(252, 232, 185, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(28, 28, 584, 304);

    // Cat ear silhouette header
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(320, 62, 14, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(308, 52);
    ctx.lineTo(311, 38);
    ctx.lineTo(318, 49);
    ctx.moveTo(332, 52);
    ctx.lineTo(329, 38);
    ctx.lineTo(322, 49);
    ctx.stroke();

    // Title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFF8E7';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('KAFE KUCING KIRA', 320, 114);

    ctx.strokeStyle = '#F472B6';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(150, 130);
    ctx.lineTo(490, 130);
    ctx.stroke();

    // Menu items
    ctx.font = 'bold 22px system-ui, sans-serif';
    const rows: [string, string, string][] = [
      ['Kek Pandan Gebu', 'RM 4.50', '#86EFAC'],
      ['Tart Strawberi', 'RM 5.00', '#FDA4AF'],
      ['Teh Boba Gula Melaka', 'RM 6.50', '#FCD34D'],
      ['Macaron Matcha', 'RM 4.00', '#A7F3D0'],
    ];
    let y = 178;
    for (const [name, price, dotColor] of rows) {
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(82, y - 7, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F7F3EA';
      ctx.fillText(name, 102, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#FDE68A';
      ctx.fillText(price, 556, y);
      y += 40;
    }
    return outCanvas;
  });

  return finalizeTexture(canvas, 1, 1, true);
}

function createGinghamTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas(`gingham:${accentHex}`, () => {
    const [outCanvas, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, 256, 256);

    const [r, g, b] = hexToRgb(accentHex);
    const step = 32;
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.24)`;
    for (let x = 0; x < 256; x += step * 2) {
      ctx.fillRect(x, 0, step, 256);
    }
    for (let y = 0; y < 256; y += step * 2) {
      ctx.fillRect(0, y, 256, step);
    }
    return outCanvas;
  });

  return finalizeTexture(canvas, 2, 2, true);
}

function createAwningTexture(primary: string, secondary: string): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas(`awning:${primary}:${secondary}`, () => {
    const [outCanvas, ctx] = makeCanvas(512, 128);
    const stripes = 12;
    const w = 512 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? primary : secondary;
      ctx.fillRect(i * w, 0, w + 1, 128);
    }
    // Subtle fabric weave shading
    const shade = ctx.createLinearGradient(0, 0, 0, 128);
    shade.addColorStop(0, 'rgba(0,0,0,0.08)');
    shade.addColorStop(0.7, 'rgba(255,255,255,0.06)');
    shade.addColorStop(1, 'rgba(0,0,0,0.16)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 512, 128);
    return outCanvas;
  });

  return finalizeTexture(canvas, 1, 1, true);
}

function createNeonSignTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('neonSign', () => {
    const [outCanvas, ctx] = makeCanvas(512, 256);
    ctx.fillStyle = '#241422';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle brick backing lines
    ctx.strokeStyle = 'rgba(255, 190, 210, 0.08)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Glowing frame
    ctx.save();
    ctx.shadowColor = '#F43F85';
    ctx.shadowBlur = 22;
    ctx.strokeStyle = '#FF9ECA';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(24, 24, 464, 208, 28);
    ctx.stroke();
    ctx.restore();

    // Cat ear crown doodle at top
    ctx.save();
    ctx.shadowColor = '#FBBF24';
    ctx.shadowBlur = 18;
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(212, 72);
    ctx.lineTo(222, 46);
    ctx.lineTo(240, 64);
    ctx.lineTo(272, 64);
    ctx.lineTo(290, 46);
    ctx.lineTo(300, 72);
    ctx.stroke();
    ctx.restore();

    // Main neon text
    ctx.textAlign = 'center';
    ctx.save();
    ctx.shadowColor = '#EC4899';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#FFD6E7';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('KIRA CAFE', 256, 152);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = '#F59E0B';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#FEF08A';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('★ CAT & PATISSERIE ★', 256, 198);
    ctx.restore();
    return outCanvas;
  });

  return finalizeTexture(canvas, 1, 1, true);
}

function createHeartSpriteTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('heartSprite', () => {
    const [outCanvas, ctx] = makeCanvas(128, 128);
    ctx.clearRect(0, 0, 128, 128);
    ctx.save();
    ctx.shadowColor = '#EC4899';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.moveTo(64, 102);
    ctx.bezierCurveTo(20, 72, 16, 30, 44, 24);
    ctx.bezierCurveTo(56, 21, 64, 34, 64, 40);
    ctx.bezierCurveTo(64, 34, 72, 21, 84, 24);
    ctx.bezierCurveTo(112, 30, 108, 72, 64, 102);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Glossy heart highlight
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.beginPath();
    ctx.ellipse(46, 44, 8, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    return outCanvas;
  });

  return finalizeTexture(canvas, 1, 1, true);
}

function createStarSpriteTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('starSprite', () => {
    const [outCanvas, ctx] = makeCanvas(128, 128);
    ctx.clearRect(0, 0, 128, 128);
    ctx.save();
    ctx.shadowColor = '#F59E0B';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 44 : 15;
      const angle = (i * Math.PI) / 4 - Math.PI / 2;
      const x = 64 + Math.cos(angle) * r;
      const y = 64 + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(64, 64, 10, 0, Math.PI * 2);
    ctx.fill();
    return outCanvas;
  });

  return finalizeTexture(canvas, 1, 1, true);
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('glowSprite', () => {
    const [outCanvas, ctx] = makeCanvas(128, 128);
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    grad.addColorStop(0, 'rgba(255, 250, 240, 0.95)');
    grad.addColorStop(0.45, 'rgba(255, 238, 210, 0.48)');
    grad.addColorStop(1, 'rgba(255, 238, 210, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return outCanvas;
  });
  return finalizeTexture(canvas, 1, 1, true);
}

function createSteamSpriteTexture(): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas('steamSprite', () => {
    const [outCanvas, ctx] = makeCanvas(128, 128);
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
    grad.addColorStop(0, 'rgba(255, 252, 248, 0.72)');
    grad.addColorStop(0.55, 'rgba(248, 242, 236, 0.32)');
    grad.addColorStop(1, 'rgba(248, 242, 236, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return outCanvas;
  });
  return finalizeTexture(canvas, 1, 1, true);
}

function createWindowBackdropTexture(mode: 'morning' | 'teatime' | 'starlight'): THREE.CanvasTexture {
  const canvas = getOrCreateStaticCanvas(`windowBackdrop:${mode}`, () => {
    const [outCanvas, ctx] = makeCanvas(512, 384);
    const sky = ctx.createLinearGradient(0, 0, 0, 384);
    if (mode === 'morning') {
      sky.addColorStop(0, '#74C0FC');
      sky.addColorStop(0.55, '#D0EBFF');
      sky.addColorStop(1, '#FFF4E6');
    } else if (mode === 'teatime') {
      sky.addColorStop(0, '#F59E7B');
      sky.addColorStop(0.52, '#FBD39A');
      sky.addColorStop(1, '#FFF2D6');
    } else {
      sky.addColorStop(0, '#1B1A44');
      sky.addColorStop(0.58, '#2D2A68');
      sky.addColorStop(1, '#58447A');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 384);

    if (mode === 'starlight') {
      // Glowing crescent moon + stars
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(365, 92, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#232051';
      ctx.beginPath();
      ctx.arc(378, 84, 30, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 42; i++) {
        const sx = (i * 97 + 19) % 500;
        const sy = (i * 61 + 11) % 210;
        ctx.fillStyle = i % 3 === 0 ? '#FEF08A' : 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 4 === 0) ? 2.6 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Soft puffy sunlit clouds
      ctx.fillStyle = mode === 'morning'
        ? 'rgba(255, 255, 255, 0.88)'
        : 'rgba(255, 240, 215, 0.82)';
      const clouds = [
        [110, 96, 1.0],
        [345, 76, 1.15],
        [230, 142, 0.72],
      ];
      for (const [cx, cy, s] of clouds) {
        ctx.beginPath();
        ctx.arc(cx, cy, 26 * s, 0, Math.PI * 2);
        ctx.arc(cx + 28 * s, cy - 10 * s, 32 * s, 0, Math.PI * 2);
        ctx.arc(cx + 58 * s, cy, 24 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rolling distant garden hills
    ctx.fillStyle = mode === 'starlight' ? '#1E3A34' : mode === 'teatime' ? '#5E8A5C' : '#69B578';
    ctx.beginPath();
    ctx.moveTo(0, 384);
    ctx.lineTo(0, 268);
    ctx.quadraticCurveTo(135, 218, 280, 272);
    ctx.quadraticCurveTo(410, 232, 512, 264);
    ctx.lineTo(512, 384);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = mode === 'starlight' ? '#162C27' : mode === 'teatime' ? '#497349' : '#4C9A5E';
    ctx.beginPath();
    ctx.moveTo(0, 384);
    ctx.lineTo(0, 308);
    ctx.quadraticCurveTo(175, 268, 340, 314);
    ctx.quadraticCurveTo(445, 290, 512, 306);
    ctx.lineTo(512, 384);
    ctx.closePath();
    ctx.fill();

    // Garden flower dots
    const flowerColors = mode === 'starlight'
      ? ['#F9A8D4', '#FDE68A']
      : ['#FB7185', '#FDE047', '#FFFFFF'];
    for (let i = 0; i < 20; i++) {
      ctx.fillStyle = flowerColors[i % flowerColors.length];
      ctx.beginPath();
      ctx.arc(24 + (i * 25) % 470, 326 + ((i * 19) % 44), 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    return outCanvas;
  });

  return finalizeTexture(canvas, 1, 1, true);
}

export interface KafeTextureAtlas {
  marble: THREE.CanvasTexture;
  marbleNormal: THREE.CanvasTexture;
  floorNormal: THREE.CanvasTexture;
  counterTileNormal: THREE.CanvasTexture;
  aoShadow: THREE.CanvasTexture;
  sunbeam: THREE.CanvasTexture;
  chalkboard: THREE.CanvasTexture;
  neonSign: THREE.CanvasTexture;
  heartSprite: THREE.CanvasTexture;
  starSprite: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  steamSprite: THREE.CanvasTexture;
  windowBackdrops: {
    morning: THREE.CanvasTexture;
    teatime: THREE.CanvasTexture;
    starlight: THREE.CanvasTexture;
  };
  getThemeTextures: (theme: CafeThemeSpec) => {
    floor: THREE.CanvasTexture;
    counterTile: THREE.CanvasTexture;
    wallpaper: THREE.CanvasTexture;
    gingham: THREE.CanvasTexture;
    awning: THREE.CanvasTexture;
  };
  dispose: () => void;
}

export function createKafeTextureAtlas(): KafeTextureAtlas {
  const ownedTextures: THREE.CanvasTexture[] = [];
  const track = <T extends THREE.CanvasTexture>(tex: T): T => {
    ownedTextures.push(tex);
    return tex;
  };

  const marble = track(createMarbleTexture());
  const marbleNormal = track(createMarbleNormalTexture());
  const floorNormal = track(createFloorNormalTexture());
  const counterTileNormal = track(createCounterTileNormalTexture());
  const aoShadow = track(createAoShadowTexture());
  const sunbeam = track(createSunbeamTexture());
  const chalkboard = track(createChalkboardTexture());
  const neonSign = track(createNeonSignTexture());
  const heartSprite = track(createHeartSpriteTexture());
  const starSprite = track(createStarSpriteTexture());
  const glowSprite = track(createGlowSpriteTexture());
  const steamSprite = track(createSteamSpriteTexture());

  const windowBackdrops = {
    morning: track(createWindowBackdropTexture('morning')),
    teatime: track(createWindowBackdropTexture('teatime')),
    starlight: track(createWindowBackdropTexture('starlight')),
  };

  const themeCache = new Map<
    CafeThemeId,
    {
      floor: THREE.CanvasTexture;
      counterTile: THREE.CanvasTexture;
      wallpaper: THREE.CanvasTexture;
      gingham: THREE.CanvasTexture;
      awning: THREE.CanvasTexture;
    }
  >();

  const getThemeTextures = (theme: CafeThemeSpec) => {
    const existing = themeCache.get(theme.id);
    if (existing) return existing;

    const entry = {
      floor: track(createFloorTexture(theme.floorColor, theme.floorAccentColor)),
      counterTile: track(createCounterTileTexture(theme.counterColor, theme.awningPrimary)),
      wallpaper: track(createWallpaperTexture(theme)),
      gingham: track(createGinghamTexture(theme.awningPrimary)),
      awning: track(createAwningTexture(theme.awningPrimary, theme.awningSecondary)),
    };
    themeCache.set(theme.id, entry);
    return entry;
  };

  const dispose = () => {
    for (const tex of ownedTextures) {
      tex.dispose();
    }
    ownedTextures.length = 0;
    themeCache.clear();
  };

  return {
    marble,
    marbleNormal,
    floorNormal,
    counterTileNormal,
    aoShadow,
    sunbeam,
    chalkboard,
    neonSign,
    heartSprite,
    starSprite,
    glowSprite,
    steamSprite,
    windowBackdrops,
    getThemeTextures,
    dispose,
  };
}
