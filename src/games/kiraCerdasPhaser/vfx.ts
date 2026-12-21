import Phaser from 'phaser';
import { FONT_BODY, FONT_DISPLAY, PALETTE, prefersReducedMotion } from './theme';
import type { VisualHint } from './types';

/**
 * Generates crisp, zero-asset procedural pixel-art textures once per Phaser instance.
 * Keeps RAM minimal (< 32 KB GPU memory) and removes any external PNG loading failures.
 */
export function ensureProceduralTextures(scene: Phaser.Scene): void {
  if (!scene.textures.exists('px_star')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xfbbf24, 1);
    const px = [
      '....11....',
      '....11....',
      '...1111...',
      '1111111111',
      '.11111111.',
      '..111111..',
      '..111111..',
      '.111..111.',
      '11......11',
    ];
    px.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] === '1') g.fillRect(c * 2, r * 2, 2, 2);
      }
    });
    g.generateTexture('px_star', 20, 18);
    g.destroy();
  }

  if (!scene.textures.exists('px_spark')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xffffff, 1);
    g.fillRect(4, 0, 4, 12);
    g.fillRect(0, 4, 12, 4);
    g.generateTexture('px_spark', 12, 12);
    g.destroy();
  }

  if (!scene.textures.exists('px_dot')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(0, 0, 8, 8, 3);
    g.generateTexture('px_dot', 8, 8);
    g.destroy();
  }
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

  const emitter = scene.add.particles(x, y, intensity === 'normal' ? 'px_spark' : 'px_star', {
    speed: { min: 70, max: intensity === 'victory' ? 240 : 180 },
    angle: { min: 200, max: 340 },
    gravityY: 280,
    scale: { start: intensity === 'victory' ? 1.15 : 0.9, end: 0.1 },
    alpha: { start: 1, end: 0 },
    lifespan: { min: 450, max: 780 },
    rotate: { min: -140, max: 140 },
    tint: tints,
    maxAliveParticles: 28,
    emitting: false,
  });

  emitter.setDepth(50);
  emitter.explode(count, 0, 0);

  scene.time.delayedCall(900, () => {
    if (emitter && emitter.scene) {
      emitter.destroy();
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
 * Draws a crisp, child-friendly KSSR visual hint diagram inside a bounded box.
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
  bg.fillStyle(PALETTE.amberSoft, 1);
  bg.fillRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 16);
  bg.lineStyle(2, PALETTE.amber, 0.85);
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
    // Concrete dot groups for early years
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

  // Place-value pill breakdown for larger numbers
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

  // Number-line jump hint for larger subtraction
  const lineW = boxW - 56;
  const leftX = -lineW / 2;
  const rightX = lineW / 2;
  g.lineStyle(3, PALETTE.sky, 1);
  g.lineBetween(leftX, centerY + 12, rightX, centerY + 12);
  g.fillStyle(PALETTE.sky, 1);
  g.fillCircle(rightX, centerY + 12, 5);
  g.fillStyle(PALETTE.emerald, 1);
  g.fillCircle(leftX, centerY + 12, 5);

  // Jump arc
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
    g.fillStyle(color, 1);
    for (let c = 0; c < cols; c++) {
      g.fillCircle(startX + c * stepX, startY + r * stepY, radius);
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
        .text(x + boxW / 2, centerY, perGroup <= 9 ? '●'.repeat(Math.min(perGroup, 3)) + (perGroup > 3 ? `\n(${perGroup})` : '') : `${perGroup}`, {
          fontFamily: FONT_BODY,
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#5B21B6',
          align: 'center',
        })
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
  g.fillStyle(color, 1);
  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    g.fillCircle(startX + c * gap, startY + r * gap, 4.2);
  }
}
