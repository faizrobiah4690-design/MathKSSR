import Phaser from 'phaser';
import type { AdventureWorldId } from './types';

export const GAME_W = 390;
export const GAME_H = 680;

export const PALETTE = {
  bgCream: 0xfaf8f3,
  bgCreamCss: '#FAF8F3',
  cardWhite: 0xffffff,
  cardBorder: 0xd5e2da,
  softSurface: 0xf0f5f1,
  ink: '#0F291E',
  inkHex: 0x0f291e,
  mutedInk: '#3B5549',
  emerald: 0x087246,
  emeraldDark: 0x065534,
  emeraldSoft: 0xe5f6ee,
  emeraldCss: '#087246',
  amber: 0xf59e0b,
  amberDark: 0xb45309,
  amberSoft: 0xfef3dc,
  amberCss: '#B45309',
  sky: 0x0284c7,
  skyDark: 0x0369a1,
  skySoft: 0xe0f2fe,
  purple: 0x7c3aed,
  purpleDark: 0x5b21b6,
  purpleSoft: 0xf3e8ff,
  coral: 0xe11d48,
  coralDark: 0x9f1239,
  coralSoft: 0xffe4e6,
  coralCss: '#BE123C',
  gold: 0xfbbf24,
} as const;

export const FONT_DISPLAY = '"Bricolage Grotesque", "Plus Jakarta Sans", system-ui, sans-serif';
export const FONT_BODY = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export interface TactileButton {
  container: Phaser.GameObjects.Container;
  labelObj: Phaser.GameObjects.Text;
  subLabelObj?: Phaser.GameObjects.Text;
  setEnabled: (enabled: boolean) => void;
  setColors: (fill: number, shadow: number, textColor?: string) => void;
  destroy: () => void;
}

export function createTactileButton(
  scene: Phaser.Scene,
  opts: {
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
    subLabel?: string;
    fill?: number;
    shadow?: number;
    textColor?: string;
    fontSize?: number;
    radius?: number;
    onClick: () => void;
  }
): TactileButton {
  const height = Math.max(48, opts.height);
  const width = Math.max(48, opts.width);
  const radius = opts.radius ?? 16;
  let fill = opts.fill ?? PALETTE.emerald;
  let shadow = opts.shadow ?? PALETTE.emeraldDark;
  let enabled = true;
  let pressed = false;

  const container = scene.add.container(opts.x, opts.y);
  const gfx = scene.add.graphics();

  const draw = (isPressed: boolean, isHovered: boolean) => {
    gfx.clear();
    const lip = isPressed ? 2 : 5;
    const offsetY = isPressed ? 3 : 0;
    const alpha = enabled ? 1 : 0.45;
    const bodyH = height - (lip - 2);

    // Ambient soft drop shadow
    gfx.fillStyle(0x0f291e, enabled ? 0.14 : 0.06);
    gfx.fillRoundedRect(-width / 2 + 1, -height / 2 + 6, width - 2, height, radius);

    // 3D bottom lip shadow
    gfx.fillStyle(shadow, alpha);
    gfx.fillRoundedRect(-width / 2, -height / 2 + 4, width, height, radius);

    // Main tactile cap
    gfx.fillStyle(fill, alpha);
    gfx.fillRoundedRect(-width / 2, -height / 2 + offsetY, width, bodyH, radius);

    // Glossy upper half bevel sheen
    gfx.fillStyle(0xffffff, (isHovered && enabled ? 0.22 : 0.13) * alpha);
    gfx.fillRoundedRect(
      -width / 2 + 3,
      -height / 2 + offsetY + 2,
      width - 6,
      Math.max(10, bodyH * 0.44),
      Math.max(6, radius - 3)
    );

    // Subtle crisp top specular lip line
    gfx.lineStyle(isHovered && enabled ? 2.5 : 1.5, 0xffffff, isHovered && enabled ? 0.58 : 0.28);
    gfx.strokeRoundedRect(
      -width / 2 + 1,
      -height / 2 + offsetY + 1,
      width - 2,
      bodyH - 2,
      radius - 1
    );
  };

  draw(false, false);
  container.add(gfx);

  const labelY = opts.subLabel ? -9 : 0;
  const labelObj = scene.add
    .text(0, labelY, opts.label, {
      fontFamily: FONT_DISPLAY,
      fontSize: `${opts.fontSize ?? 19}px`,
      fontStyle: 'bold',
      color: opts.textColor ?? '#FFFFFF',
      align: 'center',
    })
    .setOrigin(0.5);
  container.add(labelObj);

  let subLabelObj: Phaser.GameObjects.Text | undefined;
  if (opts.subLabel) {
    subLabelObj = scene.add
      .text(0, 12, opts.subLabel, {
        fontFamily: FONT_BODY,
        fontSize: '12px',
        fontStyle: '600',
        color: opts.textColor ?? '#FFFFFF',
        align: 'center',
      })
      .setAlpha(0.92)
      .setOrigin(0.5);
    container.add(subLabelObj);
  }

  const hitZone = scene.add
    .zone(0, 0, width, height)
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });
  container.add(hitZone);

  hitZone.on('pointerover', () => {
    if (!enabled) return;
    draw(pressed, true);
  });

  hitZone.on('pointerout', () => {
    pressed = false;
    labelObj.setY(labelY);
    if (subLabelObj) subLabelObj.setY(12);
    draw(false, false);
  });

  hitZone.on('pointerdown', () => {
    if (!enabled) return;
    pressed = true;
    labelObj.setY(labelY + 3);
    if (subLabelObj) subLabelObj.setY(15);
    draw(true, true);
  });

  hitZone.on('pointerup', () => {
    if (!enabled) return;
    const wasPressed = pressed;
    pressed = false;
    labelObj.setY(labelY);
    if (subLabelObj) subLabelObj.setY(12);
    draw(false, true);
    if (wasPressed) {
      opts.onClick();
    }
  });

  return {
    container,
    labelObj,
    subLabelObj,
    setEnabled(next: boolean) {
      enabled = next;
      pressed = false;
      if (hitZone.input) {
        hitZone.input.enabled = next;
      }
      draw(false, false);
    },
    setColors(nextFill: number, nextShadow: number, nextTextColor?: string) {
      fill = nextFill;
      shadow = nextShadow;
      if (nextTextColor) {
        labelObj.setColor(nextTextColor);
        if (subLabelObj) subLabelObj.setColor(nextTextColor);
      }
      draw(pressed, false);
    },
    destroy() {
      container.destroy(true);
    },
  };
}

/**
 * Draws a glossy elevated rounded UI card with soft ambient drop shadow and top highlight band.
 */
export function drawGlossyCard(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fillHex: number,
  borderHex: number,
  shadowAlpha = 0.1
): void {
  // Soft elevation shadow
  g.fillStyle(0x0f291e, shadowAlpha);
  g.fillRoundedRect(x, y + 4, w, h, radius);
  // Card body
  g.fillStyle(fillHex, 1);
  g.fillRoundedRect(x, y, w, h, radius);
  // Glossy top specular sheen
  g.fillStyle(0xffffff, 0.52);
  g.fillRoundedRect(x + 3, y + 2, w - 6, Math.min(24, h * 0.32), Math.max(4, radius - 3));
  // Crisp beveled border
  g.lineStyle(2, borderHex, 1);
  g.strokeRoundedRect(x, y, w, h, radius);
}

/**
 * Draws a crisp dual-tone faceted 5-point star medal (filled gold or frosted empty).
 */
export function drawFacetedStar(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  filled: boolean
): void {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }

  // Faceted triangles meeting at center
  for (let i = 0; i < 10; i += 1) {
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % 10]!;
    const lit = i === 0 || i === 1 || i === 8 || i === 9 || i === 2;
    const col = filled
      ? lit
        ? i % 2 === 0
          ? 0xfef08a
          : 0xfacc15
        : i % 2 === 0
          ? 0xf59e0b
          : 0xd97706
      : i % 2 === 0
        ? 0xe2e8f0
        : 0xcbd5e1;
    g.fillStyle(col, 1);
    g.fillTriangle(cx, cy, p1.x, p1.y, p2.x, p2.y);
  }

  g.lineStyle(1.2, filled ? 0x92400e : 0x94a3b8, 1);
  g.beginPath();
  pts.forEach((p, idx) => {
    if (idx === 0) g.moveTo(p.x, p.y);
    else g.lineTo(p.x, p.y);
  });
  g.closePath();
  g.strokePath();

  if (filled) {
    g.fillStyle(0xffffff, 0.85);
    g.fillCircle(cx - outerR * 0.22, cy - outerR * 0.25, Math.max(1.2, outerR * 0.14));
  }
}

/**
 * Generates or draws a rich illustrated 5-biome painted backdrop texture for either the
 * full Adventure stage viewport OR miniature biome map card thumbnails.
 */
export function ensureBiomeBackdropTexture(
  scene: Phaser.Scene,
  biomeId: AdventureWorldId,
  w: number,
  h: number,
  radius: number
): string {
  const key = `biome_bg_${biomeId}_${w}x${h}_r${radius}`;
  if (scene.textures.exists(key)) return key;

  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return '';
  const ctx = tex.getContext();
  if (!ctx) return '';

  const rr = (x: number, y: number, rw: number, rh: number, r: number) => {
    const rad = Math.min(r, rw / 2, rh / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
    ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
    ctx.arcTo(x, y + rh, x, y, rad);
    ctx.arcTo(x, y, x + rw, y, rad);
    ctx.closePath();
  };

  ctx.save();
  rr(0, 0, w, h, radius);
  ctx.clip();

  const sx = w / 354;
  const sy = h / 146;
  const isMini = w < 120;

  if (biomeId === 'pulau-tambah') {
    // Tropical Island Paradise: turquoise sky -> sunlit lagoon -> sandy cove -> swaying palms
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#38BDF8');
    sky.addColorStop(0.55, '#BAE6FD');
    sky.addColorStop(0.75, '#FEF9C3');
    sky.addColorStop(1, '#059669');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Radiant tropical sun
    const sg = ctx.createRadialGradient(w * 0.8, h * 0.24, 2, w * 0.8, h * 0.24, 46 * sx);
    sg.addColorStop(0, 'rgba(255,255,255,0.95)');
    sg.addColorStop(0.35, 'rgba(254,240,138,0.85)');
    sg.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, w, h);

    // Shaded clouds
    const drawCloud = (cx: number, cy: number, cs: number) => {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(cx, cy, 11 * cs, 0, Math.PI * 2);
      ctx.arc(cx + 12 * cs, cy - 4 * cs, 13 * cs, 0, Math.PI * 2);
      ctx.arc(cx + 25 * cs, cy, 10 * cs, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCloud(w * 0.14, h * 0.24, isMini ? 0.55 : 0.9);
    if (!isMini) drawCloud(w * 0.48, h * 0.2, 0.72);

    // Distant turquoise island hills
    ctx.fillStyle = '#2DD4BF';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.68);
    ctx.quadraticCurveTo(w * 0.25, h * 0.42, w * 0.5, h * 0.68);
    ctx.quadraticCurveTo(w * 0.78, h * 0.44, w, h * 0.68);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Shimmering ocean water band
    const wg = ctx.createLinearGradient(0, h * 0.64, 0, h * 0.8);
    wg.addColorStop(0, '#0EA5E9');
    wg.addColorStop(0.55, '#06B6D4');
    wg.addColorStop(1, '#34D399');
    ctx.fillStyle = wg;
    ctx.fillRect(0, h * 0.64, w, h * 0.16);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < (isMini ? 3 : 7); i += 1) {
      ctx.fillRect(w * (0.08 + i * 0.13), h * (0.68 + (i % 2) * 0.04), 18 * sx, 2.2 * sy);
    }

    // Lush island ground & warm sandy rim
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(0, h * 0.74, w, 5 * sy);
    const gg = ctx.createLinearGradient(0, h * 0.76, 0, h);
    gg.addColorStop(0, '#34D399');
    gg.addColorStop(0.3, '#059669');
    gg.addColorStop(1, '#065F46');
    ctx.fillStyle = gg;
    ctx.fillRect(0, h * 0.76, w, h * 0.24);

    // Palm tree silhouettes
    const drawPalm = (px: number, py: number, s: number, dir: number) => {
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = Math.max(2, 5 * s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px + dir * 10 * s, py - 24 * s, px + dir * 4 * s, py - 46 * s);
      ctx.stroke();
      const tx = px + dir * 4 * s;
      const ty = py - 46 * s;
      ctx.fillStyle = '#15803D';
      for (const ang of [-2.6, -2.0, -0.9, -0.3, 0.35]) {
        ctx.beginPath();
        ctx.ellipse(
          tx + Math.cos(ang) * 14 * s,
          ty + Math.sin(ang) * 7 * s,
          14 * s,
          4.2 * s,
          ang,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(tx, ty - 1, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    drawPalm(w * 0.12, h * 0.78, isMini ? 0.45 : 0.9, 1);
    if (!isMini) drawPalm(w * 0.88, h * 0.78, 0.82, -1);
  } else if (biomeId === 'lembah-tolak') {
    // Misty Azure Valley with Winding River & Layered Peaks
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0284C7');
    sky.addColorStop(0.5, '#7DD3FC');
    sky.addColorStop(0.75, '#E0F2FE');
    sky.addColorStop(1, '#0369A1');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const sun = ctx.createRadialGradient(w * 0.76, h * 0.25, 2, w * 0.76, h * 0.25, 42 * sx);
    sun.addColorStop(0, 'rgba(255,255,255,0.95)');
    sun.addColorStop(0.4, 'rgba(186,230,253,0.65)');
    sun.addColorStop(1, 'rgba(186,230,253,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    // Layered valley mountains
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w * 0.18, h * 0.34);
    ctx.lineTo(w * 0.42, h * 0.65);
    ctx.lineTo(w * 0.66, h * 0.28);
    ctx.lineTo(w * 0.9, h * 0.58);
    ctx.lineTo(w, h * 0.46);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Soft valley mist band
    const mist = ctx.createLinearGradient(0, h * 0.55, 0, h * 0.75);
    mist.addColorStop(0, 'rgba(255,255,255,0)');
    mist.addColorStop(0.5, 'rgba(255,255,255,0.48)');
    mist.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, h * 0.55, w, h * 0.2);

    // Shimmering foreground river + meadow bank
    ctx.fillStyle = '#0EA5E9';
    ctx.fillRect(0, h * 0.68, w, h * 0.1);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < (isMini ? 2 : 6); i += 1) {
      ctx.fillRect(w * (0.1 + i * 0.15), h * 0.72, 16 * sx, 2 * sy);
    }

    const gg = ctx.createLinearGradient(0, h * 0.76, 0, h);
    gg.addColorStop(0, '#38BDF8');
    gg.addColorStop(0.28, '#0284C7');
    gg.addColorStop(1, '#075985');
    ctx.fillStyle = gg;
    ctx.fillRect(0, h * 0.76, w, h * 0.24);

    // Crisp pine silhouettes along valley edge
    const drawPine = (px: number, py: number, s: number) => {
      ctx.fillStyle = '#0F766E';
      ctx.beginPath();
      ctx.moveTo(px, py - 24 * s);
      ctx.lineTo(px + 9 * s, py);
      ctx.lineTo(px - 9 * s, py);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2DD4BF';
      ctx.beginPath();
      ctx.moveTo(px, py - 32 * s);
      ctx.lineTo(px + 7 * s, py - 14 * s);
      ctx.lineTo(px - 7 * s, py - 14 * s);
      ctx.closePath();
      ctx.fill();
    };
    drawPine(w * 0.18, h * 0.78, isMini ? 0.55 : 0.95);
    if (!isMini) {
      drawPine(w * 0.26, h * 0.78, 0.7);
      drawPine(w * 0.84, h * 0.78, 0.9);
    }
  } else if (biomeId === 'hutan-sifir') {
    // Golden Sunlit Rainforest Canopy with Volumetric Sunbeams & Multi-Puff Trees
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#F59E0B');
    sky.addColorStop(0.45, '#FDE68A');
    sky.addColorStop(0.75, '#FEF3C7');
    sky.addColorStop(1, '#B45309');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Diagonal golden sunbeam shafts
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    for (let i = 0; i < (isMini ? 2 : 4); i += 1) {
      const bx = w * (0.1 + i * 0.24);
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 26 * sx, 0);
      ctx.lineTo(bx - 12 * sx, h * 0.82);
      ctx.lineTo(bx - 38 * sx, h * 0.82);
      ctx.closePath();
      ctx.fill();
    }

    // Lush golden-green layered jungle canopy hills
    ctx.fillStyle = '#84CC16';
    ctx.beginPath();
    ctx.arc(w * 0.2, h * 0.68, 46 * sy, 0, Math.PI * 2);
    ctx.arc(w * 0.55, h * 0.66, 56 * sy, 0, Math.PI * 2);
    ctx.arc(w * 0.88, h * 0.7, 48 * sy, 0, Math.PI * 2);
    ctx.fill();

    // Multi-puff tropical canopy trees
    const drawTree = (tx: number, ty: number, s: number) => {
      ctx.fillStyle = '#78350F';
      ctx.fillRect(tx - 3.5 * s, ty - 28 * s, 7 * s, 28 * s);
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.arc(tx - 10 * s, ty - 30 * s, 12 * s, 0, Math.PI * 2);
      ctx.arc(tx + 10 * s, ty - 30 * s, 12 * s, 0, Math.PI * 2);
      ctx.arc(tx, ty - 38 * s, 14 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(tx - 3 * s, ty - 40 * s, 7 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    drawTree(w * 0.14, h * 0.78, isMini ? 0.5 : 0.92);
    if (!isMini) drawTree(w * 0.86, h * 0.78, 0.88);

    // Golden mist + mossy forest ground
    const gg = ctx.createLinearGradient(0, h * 0.76, 0, h);
    gg.addColorStop(0, '#FBBF24');
    gg.addColorStop(0.28, '#D97706');
    gg.addColorStop(1, '#78350F');
    ctx.fillStyle = gg;
    ctx.fillRect(0, h * 0.76, w, h * 0.24);
  } else if (biomeId === 'puncak-bahagi') {
    // Alpine Lavender Twilight with Snow-Capped Jagged Peaks & Mist Sea
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#5B21B6');
    sky.addColorStop(0.45, '#A78BFA');
    sky.addColorStop(0.75, '#F5D0FE');
    sky.addColorStop(1, '#4C1D95');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Pale glowing moon/halo
    const mg = ctx.createRadialGradient(w * 0.8, h * 0.22, 2, w * 0.8, h * 0.22, 38 * sx);
    mg.addColorStop(0, 'rgba(255,255,255,0.98)');
    mg.addColorStop(0.45, 'rgba(245,208,254,0.65)');
    mg.addColorStop(1, 'rgba(245,208,254,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, h);

    // Twinkling alpine stars
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < (isMini ? 4 : 12); i += 1) {
      ctx.fillRect(w * ((i * 0.17 + 0.05) % 0.92), h * (0.08 + (i % 3) * 0.08), 2, 2);
    }

    // Faceted snow-capped peaks
    const drawPeak = (px: number, topY: number, halfW: number) => {
      // Shaded side
      ctx.fillStyle = '#6D28D9';
      ctx.beginPath();
      ctx.moveTo(px, topY);
      ctx.lineTo(px + halfW, h * 0.78);
      ctx.lineTo(px, h * 0.78);
      ctx.closePath();
      ctx.fill();
      // Lit side
      ctx.fillStyle = '#8B5CF6';
      ctx.beginPath();
      ctx.moveTo(px, topY);
      ctx.lineTo(px, h * 0.78);
      ctx.lineTo(px - halfW, h * 0.78);
      ctx.closePath();
      ctx.fill();
      // Snow cap
      ctx.fillStyle = '#FAF5FF';
      ctx.beginPath();
      ctx.moveTo(px, topY);
      ctx.lineTo(px + halfW * 0.36, topY + (h * 0.78 - topY) * 0.36);
      ctx.lineTo(px, topY + (h * 0.78 - topY) * 0.28);
      ctx.lineTo(px - halfW * 0.34, topY + (h * 0.78 - topY) * 0.36);
      ctx.closePath();
      ctx.fill();
    };
    drawPeak(w * 0.25, h * 0.26, 78 * sx);
    drawPeak(w * 0.62, h * 0.2, 96 * sx);
    if (!isMini) drawPeak(w * 0.9, h * 0.34, 68 * sx);

    // Swirling mist band
    const mist = ctx.createLinearGradient(0, h * 0.6, 0, h * 0.78);
    mist.addColorStop(0, 'rgba(255,255,255,0)');
    mist.addColorStop(0.55, 'rgba(250,245,255,0.52)');
    mist.addColorStop(1, 'rgba(250,245,255,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, h * 0.6, w, h * 0.18);

    const gg = ctx.createLinearGradient(0, h * 0.76, 0, h);
    gg.addColorStop(0, '#C4B5FD');
    gg.addColorStop(0.28, '#7C3AED');
    gg.addColorStop(1, '#4C1D95');
    ctx.fillStyle = gg;
    ctx.fillRect(0, h * 0.76, w, h * 0.24);
  } else {
    // Istana Campuran: Dramatic Coral/Sunset Royal Sky + Towering Citadel Silhouette
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#4C0519');
    sky.addColorStop(0.42, '#BE123C');
    sky.addColorStop(0.74, '#FDBA74');
    sky.addColorStop(1, '#881337');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Cresting golden royal horizon glow
    const hg = ctx.createRadialGradient(w * 0.5, h * 0.68, 4, w * 0.5, h * 0.68, 120 * sx);
    hg.addColorStop(0, 'rgba(254,249,195,0.75)');
    hg.addColorStop(0.5, 'rgba(251,113,133,0.35)');
    hg.addColorStop(1, 'rgba(251,113,133,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, w, h);

    // Towering multi-spired royal citadel silhouette
    const cw = isMini ? w * 0.56 : 124 * sx;
    const cx = w * 0.5 - cw / 2;
    ctx.fillStyle = '#4C0519';
    // Side towers
    ctx.fillRect(cx, h * 0.38, cw * 0.22, h * 0.4);
    ctx.fillRect(cx + cw * 0.78, h * 0.38, cw * 0.22, h * 0.4);
    // Center keep
    ctx.fillRect(cx + cw * 0.22, h * 0.26, cw * 0.56, h * 0.52);
    // Pointed spires
    const drawSpire = (sx0: number, sw: number, baseY: number, tipY: number) => {
      ctx.fillStyle = '#881337';
      ctx.beginPath();
      ctx.moveTo(sx0 + sw / 2, tipY);
      ctx.lineTo(sx0 + sw + 2, baseY);
      ctx.lineTo(sx0 - 2, baseY);
      ctx.closePath();
      ctx.fill();
      // Tiny golden finial
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(sx0 + sw / 2, tipY, Math.max(1.5, 2.5 * sx), 0, Math.PI * 2);
      ctx.fill();
    };
    drawSpire(cx, cw * 0.22, h * 0.38, h * 0.2);
    drawSpire(cx + cw * 0.78, cw * 0.22, h * 0.38, h * 0.2);
    drawSpire(cx + cw * 0.28, cw * 0.44, h * 0.26, h * 0.08);

    // Glowing golden castle windows
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(cx + cw * 0.45, h * 0.36, Math.max(3, cw * 0.1), 10 * sy);
    ctx.fillRect(cx + cw * 0.08, h * 0.46, Math.max(2, cw * 0.06), 7 * sy);
    ctx.fillRect(cx + cw * 0.86, h * 0.46, Math.max(2, cw * 0.06), 7 * sy);

    // Shimmering crimson mist band + courtyard stone floor
    const mist = ctx.createLinearGradient(0, h * 0.66, 0, h * 0.78);
    mist.addColorStop(0, 'rgba(254,240,138,0)');
    mist.addColorStop(0.5, 'rgba(254,240,138,0.38)');
    mist.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, h * 0.66, w, h * 0.12);

    const gg = ctx.createLinearGradient(0, h * 0.76, 0, h);
    gg.addColorStop(0, '#FB7185');
    gg.addColorStop(0.28, '#E11D48');
    gg.addColorStop(1, '#881337');
    ctx.fillStyle = gg;
    ctx.fillRect(0, h * 0.76, w, h * 0.24);
  }

  // Subtle top glossy sky sheen inside frame
  const sheen = ctx.createLinearGradient(0, 0, 0, h * 0.25);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h * 0.25);

  ctx.restore();
  tex.refresh();
  return key;
}

export function drawBackdropPattern(scene: Phaser.Scene): void {
  const bg = scene.add.graphics();
  // Smooth warm sunlit cream vertical gradient
  const cTop = Phaser.Display.Color.ValueToColor(0xf0f9ff);
  const cMid = Phaser.Display.Color.ValueToColor(0xfaf8f3);
  const cBot = Phaser.Display.Color.ValueToColor(0xecfdf5);
  const bands = 20;
  for (let i = 0; i < bands; i += 1) {
    const t = i / (bands - 1);
    const col =
      t < 0.5
        ? Phaser.Display.Color.Interpolate.ColorWithColor(cTop, cMid, 100, Math.round(t * 200))
        : Phaser.Display.Color.Interpolate.ColorWithColor(
            cMid,
            cBot,
            100,
            Math.round((t - 0.5) * 200)
          );
    bg.fillStyle(Phaser.Display.Color.GetColor(col.r, col.g, col.b), 1);
    bg.fillRect(0, (i * GAME_H) / bands, GAME_W, Math.ceil(GAME_H / bands) + 1);
  }

  // Soft sunlit pastel bokeh glows
  bg.fillStyle(0xd1fae5, 0.55);
  bg.fillCircle(42, 34, 106);
  bg.fillStyle(0xfef3c7, 0.6);
  bg.fillCircle(GAME_W - 28, 72, 92);
  bg.fillStyle(0xe0f2fe, 0.45);
  bg.fillCircle(GAME_W - 44, GAME_H - 54, 118);

  // Subtle warm geometric dot grid
  bg.fillStyle(0x087246, 0.05);
  for (let y = 24; y < GAME_H; y += 28) {
    for (let x = 20; x < GAME_W; x += 28) {
      bg.fillCircle(x, y, 1.4);
    }
  }
}

export function createMuteButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  getMuted: () => boolean,
  onToggle: () => void
): { updateLabel: () => void; container: Phaser.GameObjects.Container } {
  const btn = createTactileButton(scene, {
    x,
    y,
    width: 48,
    height: 48,
    label: getMuted() ? '🔇' : '🔊',
    fill: PALETTE.cardWhite,
    shadow: PALETTE.cardBorder,
    textColor: PALETTE.ink,
    fontSize: 20,
    radius: 14,
    onClick: () => {
      onToggle();
      btn.labelObj.setText(getMuted() ? '🔇' : '🔊');
    },
  });

  return {
    container: btn.container,
    updateLabel: () => {
      btn.labelObj.setText(getMuted() ? '🔇' : '🔊');
    },
  };
}

/**
 * Attaches a deterministic synchronous DOM keydown listener scoped strictly to a Phaser scene's lifecycle.
 * Avoids Phaser KeyboardPlugin frame-queue drops on rapid Numpad/keyboard typing and guarantees cleanup.
 */
export function attachSceneKeydown(
  scene: Phaser.Scene,
  handler: (ev: KeyboardEvent) => void
): void {
  if (typeof window === 'undefined') return;
  const wrapped = (ev: KeyboardEvent) => {
    if (ev.repeat) return;
    const tag = (ev.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    handler(ev);
  };
  window.addEventListener('keydown', wrapped);
  const cleanup = () => {
    window.removeEventListener('keydown', wrapped);
  };
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup);
  scene.events.once(Phaser.Scenes.Events.DESTROY, cleanup);
}
