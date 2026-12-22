import Phaser from 'phaser';
import { FONT_BODY, FONT_DISPLAY, PALETTE, prefersReducedMotion } from './theme';
import type { VisualHint } from './types';

function makeTex(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  if (!ctx) return;
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  draw(ctx);
  ctx.restore();
  tex.refresh();
}

/**
 * Generates crisp, zero-asset illustrated Canvas 2D VFX textures once per Phaser instance.
 * Features faceted golden stars, radiant 4-point diamond sparks, glossy confetti, and soft shadows.
 */
export function ensureProceduralTextures(scene: Phaser.Scene): void {
  // Faceted gleaming golden star medal (22×22)
  makeTex(scene, 'px_star', 22, 22, (ctx) => {
    const cx = 11;
    const cy = 11.2;
    const outerR = 9.5;
    const innerR = 4.5;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? outerR : innerR;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    for (let i = 0; i < 10; i += 1) {
      const p1 = pts[i]!;
      const p2 = pts[(i + 1) % 10]!;
      const lit = i === 0 || i === 1 || i === 8 || i === 9 || i === 2;
      ctx.fillStyle = lit
        ? i % 2 === 0
          ? '#FEF08A'
          : '#FACC15'
        : i % 2 === 0
          ? '#F59E0B'
          : '#D97706';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.stroke();
    // Specular glint
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx - 2.4, cy - 2.6, 1.3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Radiant 4-point diamond spark (16×16)
  makeTex(scene, 'px_spark', 16, 16, (ctx) => {
    const halo = ctx.createRadialGradient(8, 8, 1, 8, 8, 7.8);
    halo.addColorStop(0, 'rgba(255,255,255,0.95)');
    halo.addColorStop(0.5, 'rgba(255,255,255,0.4)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 16, 16);

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(8, 0.5);
    ctx.lineTo(10, 6);
    ctx.lineTo(15.5, 8);
    ctx.lineTo(10, 10);
    ctx.lineTo(8, 15.5);
    ctx.lineTo(6, 10);
    ctx.lineTo(0.5, 8);
    ctx.lineTo(6, 6);
    ctx.closePath();
    ctx.fill();
  });

  // Glossy soft-shaded orb confetti (10×10)
  makeTex(scene, 'px_dot', 10, 10, (ctx) => {
    const g = ctx.createRadialGradient(3.5, 3.5, 0.6, 5, 5, 4.8);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.65, '#F8FAFC');
    g.addColorStop(1, 'rgba(226,232,240,0.85)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(5, 5, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Angled glossy ribbon confetti (12×7)
  makeTex(scene, 'px_confetti', 12, 7, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 12, 7);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.5, '#F1F5F9');
    g.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(12, 1.5);
    ctx.lineTo(10, 7);
    ctx.lineTo(0, 5.5);
    ctx.closePath();
    ctx.fill();
  });

  // Soft feathered radial grounded contact shadow (48×14)
  makeTex(scene, 'shadow_ellipse', 48, 14, (ctx) => {
    const sg = ctx.createRadialGradient(24, 7, 2, 24, 7, 23);
    sg.addColorStop(0, 'rgba(15, 41, 30, 0.36)');
    sg.addColorStop(0.6, 'rgba(15, 41, 30, 0.16)');
    sg.addColorStop(1, 'rgba(15, 41, 30, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(24, 7, 23, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function burstCelebration(
  scene: Phaser.Scene,
  x: number,
  y: number,
  intensity: 'normal' | 'combo' | 'victory' = 'normal'
): void {
  ensureProceduralTextures(scene);
  const reduced = prefersReducedMotion();
  const count = reduced
    ? 4
    : intensity === 'victory'
      ? 24
      : intensity === 'combo'
        ? 18
        : 12;

  const tints = [0xfbbf24, 0x10b981, 0x38bdf8, 0xf43f5e, 0xa855f7];

  const primaryTex = intensity === 'normal' ? 'px_spark' : 'px_star';
  const emitter = scene.add.particles(x, y, primaryTex, {
    speed: { min: 75, max: intensity === 'victory' ? 245 : 185 },
    angle: { min: 195, max: 345 },
    gravityY: 270,
    scale: { start: intensity === 'victory' ? 1.08 : 0.88, end: 0.1 },
    alpha: { start: 1, end: 0 },
    lifespan: { min: 480, max: 820 },
    rotate: { min: -180, max: 180 },
    tint: tints,
    maxAliveParticles: 32,
    emitting: false,
  });
  emitter.setDepth(50);
  emitter.explode(count, 0, 0);

  // Add lush angled confetti layer on combo/victory bursts
  let confettiEmitter: Phaser.GameObjects.Particles.ParticleEmitter | undefined;
  if (!reduced && intensity !== 'normal') {
    confettiEmitter = scene.add.particles(x, y, 'px_confetti', {
      speed: { min: 90, max: intensity === 'victory' ? 260 : 190 },
      angle: { min: 210, max: 330 },
      gravityY: 320,
      scale: { start: 1.0, end: 0.4 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 520, max: 880 },
      rotate: { min: -280, max: 280 },
      tint: tints,
      maxAliveParticles: 20,
      emitting: false,
    });
    confettiEmitter.setDepth(49);
    confettiEmitter.explode(intensity === 'victory' ? 14 : 8, 0, 0);
  }

  scene.time.delayedCall(960, () => {
    if (emitter && emitter.scene) {
      emitter.destroy();
    }
    if (confettiEmitter && confettiEmitter.scene) {
      confettiEmitter.destroy();
    }
  });
}

export function spawnFloatingText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  message: string,
  color = '#087246',
  fontSize = 22
): void {
  const txt = scene.add
    .text(x, y, message, {
      fontFamily: FONT_DISPLAY,
      fontSize: `${fontSize}px`,
      fontStyle: 'bold',
      color,
      stroke: '#FFFFFF',
      strokeThickness: 4,
    })
    .setOrigin(0.5)
    .setDepth(60);

  scene.tweens.add({
    targets: txt,
    y: y - (prefersReducedMotion() ? 14 : 46),
    alpha: { from: 1, to: 0 },
    scale: { from: 0.85, to: 1.15 },
    duration: 780,
    ease: 'Cubic.easeOut',
    onComplete: () => txt.destroy(),
  });
}

export function gentleShake(scene: Phaser.Scene, duration = 115, intensity = 0.0045): void {
  if (prefersReducedMotion()) return;
  scene.cameras.main.shake(duration, intensity);
}

/**
 * Draws a crisp, child-friendly KSSR visual hint diagram inside a glossy bounded box.
 * Supports Tambah (blocks/tens), Tolak (cross-out blocks), Darab (array grid), and Bahagi (equal groups).
 */
export function drawVisualHintBoard(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  hint: VisualHint,
  boxW: number,
  boxH: number,
  lang: 'bm' | 'en'
): void {
  container.removeAll(true);

  const bg = scene.add.graphics();
  // Soft elevation shadow
  bg.fillStyle(0x78350f, 0.14);
  bg.fillRoundedRect(-boxW / 2, -boxH / 2 + 4, boxW, boxH, 16);
  // Warm amber body
  bg.fillStyle(PALETTE.amberSoft, 1);
  bg.fillRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 16);
  // Glossy top sheen
  bg.fillStyle(0xffffff, 0.45);
  bg.fillRoundedRect(-boxW / 2 + 3, -boxH / 2 + 2, boxW - 6, 20, 12);
  bg.lineStyle(2, PALETTE.amber, 0.9);
  bg.strokeRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 16);
  container.add(bg);

  const caption = lang === 'bm' ? hint.captionBm : hint.captionEn;
  const header = scene.add
    .text(0, -boxH / 2 + 16, `💡 ${caption}`, {
      fontFamily: FONT_BODY,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#78350F',
      align: 'center',
      wordWrap: { width: boxW - 22 },
    })
    .setOrigin(0.5, 0);
  container.add(header);

  const diagram = scene.add.graphics();
  container.add(diagram);

  const areaTop = -boxH / 2 + 46;
  const areaH = boxH - 58;
  const centerY = areaTop + areaH / 2;

  if (hint.op === 'add') {
    drawAdditionBlocks(scene, container, diagram, hint.a, hint.b, boxW, centerY);
  } else if (hint.op === 'sub') {
    drawSubtractionBlocks(scene, container, diagram, hint.a, hint.b, boxW, centerY);
  } else if (hint.op === 'mul') {
    drawMultiplicationGrid(diagram, hint.a, hint.b, boxW - 32, areaH - 6, centerY);
  } else {
    drawDivisionGroups(scene, container, diagram, hint.b, hint.answer, boxW - 24, areaH - 6, centerY);
  }
}

function drawAdditionBlocks(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  g: Phaser.GameObjects.Graphics,
  a: number,
  b: number,
  boxW: number,
  centerY: number
): void {
  if (a <= 20 && b <= 20) {
    drawDotCluster(g, -boxW * 0.24, centerY - 2, a, PALETTE.emerald);
    const plus = scene.add
      .text(0, centerY - 2, '+', {
        fontFamily: FONT_DISPLAY,
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#0F291E',
      })
      .setOrigin(0.5);
    container.add(plus);
    drawDotCluster(g, boxW * 0.24, centerY - 2, b, PALETTE.sky);
    return;
  }

  const tensA = Math.floor(a / 10) * 10;
  const onesA = a % 10;
  const tensB = Math.floor(b / 10) * 10;
  const onesB = b % 10;

  const pillW = (boxW - 36) / 2;
  g.fillStyle(PALETTE.emeraldSoft, 1);
  g.fillRoundedRect(-boxW / 2 + 12, centerY - 22, pillW, 44, 10);
  g.fillStyle(PALETTE.skySoft, 1);
  g.fillRoundedRect(6, centerY - 22, pillW, 44, 10);

  container.add(
    scene.add
      .text(-boxW / 2 + 12 + pillW / 2, centerY, `Puluh: ${tensA} + ${tensB}\n= ${tensA + tensB}`, {
        fontFamily: FONT_BODY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#065534',
        align: 'center',
      })
      .setOrigin(0.5)
  );
  container.add(
    scene.add
      .text(6 + pillW / 2, centerY, `Sa: ${onesA} + ${onesB}\n= ${onesA + onesB}`, {
        fontFamily: FONT_BODY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#0369A1',
        align: 'center',
      })
      .setOrigin(0.5)
  );
}

function drawSubtractionBlocks(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  g: Phaser.GameObjects.Graphics,
  a: number,
  b: number,
  boxW: number,
  centerY: number
): void {
  if (a <= 24) {
    const cols = Math.min(12, a);
    const rows = Math.ceil(a / cols);
    const gap = 18;
    const startX = -((cols - 1) * gap) / 2;
    const startY = centerY - ((rows - 1) * gap) / 2;
    const remain = a - b;
    for (let i = 0; i < a; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = startX + c * gap;
      const y = startY + r * gap;
      if (i < remain) {
        g.fillStyle(PALETTE.emerald, 1);
        g.fillCircle(x, y, 6);
        g.fillStyle(0xffffff, 0.35);
        g.fillCircle(x - 1.8, y - 1.8, 1.8);
      } else {
        g.fillStyle(PALETTE.coral, 0.25);
        g.fillCircle(x, y, 6);
        g.lineStyle(2, PALETTE.coral, 1);
        g.lineBetween(x - 5, y - 5, x + 5, y + 5);
        g.lineBetween(x + 5, y - 5, x - 5, y + 5);
      }
    }
    return;
  }

  const lineW = boxW - 56;
  const leftX = -lineW / 2;
  const rightX = lineW / 2;
  g.lineStyle(3, PALETTE.sky, 1);
  g.lineBetween(leftX, centerY + 12, rightX, centerY + 12);
  g.fillStyle(PALETTE.sky, 1);
  g.fillCircle(rightX, centerY + 12, 5);
  g.fillStyle(PALETTE.emerald, 1);
  g.fillCircle(leftX, centerY + 12, 5);

  g.lineStyle(2, PALETTE.coral, 0.9);
  g.beginPath();
  g.arc(0, centerY + 12, lineW / 2, Math.PI, Math.PI * 2, false);
  g.strokePath();

  container.add(
    scene.add
      .text(0, centerY - 12, `− ${b}`, {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#BE123C',
      })
      .setOrigin(0.5)
  );
  container.add(
    scene.add
      .text(rightX, centerY + 24, String(a), {
        fontFamily: FONT_BODY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#0F291E',
      })
      .setOrigin(0.5)
  );
  container.add(
    scene.add
      .text(leftX, centerY + 24, '?', {
        fontFamily: FONT_BODY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#087246',
      })
      .setOrigin(0.5)
  );
}

function drawMultiplicationGrid(
  g: Phaser.GameObjects.Graphics,
  a: number,
  b: number,
  maxW: number,
  maxH: number,
  centerY: number
): void {
  const rows = Math.min(a, 6);
  const cols = Math.min(b, 12);
  const stepX = Math.min(18, maxW / Math.max(cols, 1));
  const stepY = Math.min(13, maxH / Math.max(rows, 1));
  const radius = Math.max(3, Math.min(5, Math.min(stepX, stepY) * 0.36));
  const startX = -((cols - 1) * stepX) / 2;
  const startY = centerY - ((rows - 1) * stepY) / 2;

  for (let r = 0; r < rows; r++) {
    const color = r % 2 === 0 ? PALETTE.emerald : PALETTE.sky;
    for (let c = 0; c < cols; c++) {
      const x = startX + c * stepX;
      const y = startY + r * stepY;
      g.fillStyle(color, 1);
      g.fillCircle(x, y, radius);
      g.fillStyle(0xffffff, 0.35);
      g.fillCircle(x - radius * 0.3, y - radius * 0.3, radius * 0.32);
    }
  }
}

function drawDivisionGroups(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  g: Phaser.GameObjects.Graphics,
  groups: number,
  perGroup: number,
  maxW: number,
  maxH: number,
  centerY: number
): void {
  const shownGroups = Math.min(groups, 6);
  const gap = 8;
  const boxW = Math.min(52, (maxW - gap * (shownGroups - 1)) / shownGroups);
  const boxH = Math.min(46, maxH);
  const totalW = shownGroups * boxW + (shownGroups - 1) * gap;
  const startX = -totalW / 2;

  for (let i = 0; i < shownGroups; i++) {
    const x = startX + i * (boxW + gap);
    g.fillStyle(PALETTE.purpleSoft, 1);
    g.fillRoundedRect(x, centerY - boxH / 2, boxW, boxH, 10);
    g.lineStyle(1.5, PALETTE.purple, 0.7);
    g.strokeRoundedRect(x, centerY - boxH / 2, boxW, boxH, 10);

    container.add(
      scene.add
        .text(
          x + boxW / 2,
          centerY,
          perGroup <= 9
            ? '●'.repeat(Math.min(perGroup, 3)) + (perGroup > 3 ? `\n(${perGroup})` : '')
            : `${perGroup}`,
          {
            fontFamily: FONT_BODY,
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#5B21B6',
            align: 'center',
          }
        )
        .setOrigin(0.5)
    );
  }
}

function drawDotCluster(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  count: number,
  color: number
): void {
  const cols = Math.min(5, Math.max(1, count));
  const rows = Math.ceil(count / cols);
  const gap = 12;
  const startX = cx - ((cols - 1) * gap) / 2;
  const startY = cy - ((rows - 1) * gap) / 2;
  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = startX + c * gap;
    const y = startY + r * gap;
    g.fillStyle(color, 1);
    g.fillCircle(x, y, 4.4);
    g.fillStyle(0xffffff, 0.35);
    g.fillCircle(x - 1.3, y - 1.3, 1.4);
  }
}
