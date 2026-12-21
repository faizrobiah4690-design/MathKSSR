import Phaser from 'phaser';
import type { VisualAidKind, VisualAidModel } from './types';

/**
 * Concrete-Pictorial-Abstract (CPA) Visual Math Scaffolding Panel.
 * Renders crisp dot groups, crossed-out subtraction dots, multiplication star arrays,
 * division sharing baskets, and mental-math jump ladders cleanly below the equation
 * banner (y=70..134) without occluding gameplay or ? blocks (y=188..224).
 */
export class VisualAidPanel {
  private container: Phaser.GameObjects.Container;
  private bg: Phaser.GameObjects.Rectangle;
  private captionTxt: Phaser.GameObjects.Text;
  private gfx: Phaser.GameObjects.Graphics;
  private dynamicTexts: Phaser.GameObjects.Text[] = [];
  private visibleKind: VisualAidKind | null = null;

  constructor(private scene: Phaser.Scene, centerX: number, centerY: number) {
    this.container = scene.add.container(centerX, centerY).setScrollFactor(0).setDepth(94);

    this.bg = scene.add
      .rectangle(0, 0, 424, 64, 0x0f172a, 0.94)
      .setStrokeStyle(2, 0x38bdf8);

    this.captionTxt = scene.add
      .text(0, -21, '', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#FEF9C3',
        align: 'center',
      })
      .setOrigin(0.5);

    this.gfx = scene.add.graphics();
    this.container.add([this.bg, this.gfx, this.captionTxt]);
    this.container.setVisible(false);
  }

  get isVisible(): boolean {
    return this.container.visible;
  }

  get currentKind(): VisualAidKind | null {
    return this.container.visible ? this.visibleKind : null;
  }

  hide(): void {
    this.container.setVisible(false);
    this.visibleKind = null;
  }

  show(model: VisualAidModel, accentColor = 0x38bdf8): void {
    this.clearDynamic();
    this.visibleKind = model.kind;
    this.bg.setStrokeStyle(2, accentColor);
    this.captionTxt.setText(`💡 ${model.caption}`);

    switch (model.kind) {
      case 'add-dots':
        this.drawAddDots(model.a, model.b);
        break;
      case 'sub-cross':
        this.drawSubCross(model.a, model.b);
        break;
      case 'mul-groups':
        this.drawMulGroups(model.groups ?? 2, model.perGroup ?? 2, model.steps ?? []);
        break;
      case 'div-baskets':
        this.drawDivBaskets(model.groups ?? 2, model.perGroup ?? 2);
        break;
      case 'add-jump':
      case 'sub-jump':
      case 'mul-split':
      case 'div-steps':
        this.drawStepPills(model.steps ?? []);
        break;
    }

    this.container.setVisible(true);
  }

  private clearDynamic(): void {
    this.gfx.clear();
    for (const t of this.dynamicTexts) {
      t.destroy();
    }
    this.dynamicTexts = [];
  }

  private addDynText(
    x: number,
    y: number,
    text: string,
    color = '#FFFFFF',
    fontSize = '10px'
  ): Phaser.GameObjects.Text {
    const t = this.scene.add
      .text(x, y, text, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize,
        fontStyle: 'bold',
        color,
      })
      .setOrigin(0.5);
    this.container.add(t);
    this.dynamicTexts.push(t);
    return t;
  }

  private drawAddDots(a: number, b: number): void {
    // Draw group A (sky blue dots) + '+' + group B (emerald dots), grouped in rows of 6
    const drawCluster = (count: number, startX: number, color: number, border: number) => {
      const cols = Math.min(6, Math.max(3, Math.ceil(count / 2)));
      const rows = Math.ceil(count / cols);
      const stepX = 14;
      const stepY = 13;
      const boxW = cols * stepX + 10;
      const boxH = rows * stepY + 8;

      this.gfx.fillStyle(0x1e293b, 0.9);
      this.gfx.fillRoundedRect(startX - 5, -4, boxW, boxH, 5);
      this.gfx.lineStyle(1.5, border, 0.9);
      this.gfx.strokeRoundedRect(startX - 5, -4, boxW, boxH, 5);

      for (let i = 0; i < count; i += 1) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const dx = startX + c * stepX + 7;
        const dy = 2 + r * stepY + (rows === 1 ? 6 : 0);
        this.gfx.fillStyle(color, 1);
        this.gfx.fillCircle(dx, dy, 4.5);
      }
      return boxW;
    };

    const colsA = Math.min(6, Math.max(3, Math.ceil(a / 2)));
    const colsB = Math.min(6, Math.max(3, Math.ceil(b / 2)));
    const wA = colsA * 14 + 10;
    const wB = colsB * 14 + 10;
    const totalW = wA + 28 + wB;
    const leftX = -totalW / 2 + 5;

    drawCluster(a, leftX, 0x38bdf8, 0x0284c7);
    this.addDynText(leftX + wA + 9, 10, '+', '#FACC15', '16px');
    drawCluster(b, leftX + wA + 28, 0x4ade80, 0x16a34a);
  }

  private drawSubCross(a: number, b: number): void {
    const perRow = a > 10 ? 10 : a;
    const rows = Math.ceil(a / perRow);
    const stepX = 20;
    const stepY = 15;
    const keepCount = Math.max(0, a - b);

    for (let i = 0; i < a; i += 1) {
      const r = Math.floor(i / perRow);
      const c = i % perRow;
      const rowItems = r === rows - 1 ? a - r * perRow : perRow;
      const rowStartX = -((rowItems - 1) * stepX) / 2;
      const x = rowStartX + c * stepX;
      const y = rows === 1 ? 10 : 2 + r * stepY;

      const crossed = i >= keepCount;
      if (crossed) {
        this.gfx.fillStyle(0x475569, 0.75);
        this.gfx.fillCircle(x, y, 5.5);
        this.gfx.lineStyle(2, 0xfb7185, 1);
        this.gfx.lineBetween(x - 4.5, y - 4.5, x + 4.5, y + 4.5);
        this.gfx.lineBetween(x + 4.5, y - 4.5, x - 4.5, y + 4.5);
      } else {
        this.gfx.fillStyle(0x38bdf8, 1);
        this.gfx.fillCircle(x, y, 5.5);
        this.gfx.fillStyle(0xe0f2fe, 0.9);
        this.gfx.fillCircle(x - 1.5, y - 1.5, 1.5);
      }
    }
  }

  private drawMulGroups(groups: number, perGroup: number, steps: string[]): void {
    const gap = 8;
    const maxTotalW = 396;
    const boxW = Math.min(62, Math.floor((maxTotalW - (groups - 1) * gap) / groups));
    const totalW = groups * boxW + (groups - 1) * gap;
    const startX = -totalW / 2;

    for (let g = 0; g < groups; g += 1) {
      const bx = startX + g * (boxW + gap);
      this.gfx.fillStyle(0x1e293b, 0.95);
      this.gfx.fillRoundedRect(bx, -6, boxW, 25, 5);
      this.gfx.lineStyle(1.5, g === groups - 1 ? 0xfacc15 : 0x38bdf8, 0.95);
      this.gfx.strokeRoundedRect(bx, -6, boxW, 25, 5);

      const cols = Math.min(4, Math.ceil(perGroup / 2));
      const rows = Math.ceil(perGroup / cols);
      const cellW = (boxW - 8) / cols;
      const cellH = rows === 1 ? 12 : 10;

      for (let d = 0; d < perGroup; d += 1) {
        const dc = d % cols;
        const dr = Math.floor(d / cols);
        const dx = bx + 4 + dc * cellW + cellW / 2;
        const dy = rows === 1 ? 6 : 1 + dr * cellH;
        this.gfx.fillStyle(0xfacc15, 1);
        this.gfx.fillCircle(dx, dy, Math.min(3.4, cellW * 0.32));
      }

      const stepLbl = steps[g] ?? '';
      if (stepLbl) {
        this.addDynText(
          bx + boxW / 2,
          24,
          stepLbl,
          stepLbl === '?' ? '#FACC15' : '#93C5FD',
          '10px'
        );
      }
    }
  }

  private drawDivBaskets(baskets: number, perBasket: number): void {
    const gap = 8;
    const maxTotalW = 396;
    const boxW = Math.min(64, Math.floor((maxTotalW - (baskets - 1) * gap) / baskets));
    const totalW = baskets * boxW + (baskets - 1) * gap;
    const startX = -totalW / 2;

    for (let b = 0; b < baskets; b += 1) {
      const bx = startX + b * (boxW + gap);
      const isHighlight = b === 0;
      this.gfx.fillStyle(isHighlight ? 0x1e3a5f : 0x1e293b, 0.95);
      this.gfx.fillRoundedRect(bx, -5, boxW, 24, 5);
      this.gfx.lineStyle(isHighlight ? 2 : 1.5, isHighlight ? 0xfacc15 : 0xd97706, 1);
      this.gfx.strokeRoundedRect(bx, -5, boxW, 24, 5);

      const cols = Math.min(4, Math.ceil(perBasket / 2));
      const rows = Math.ceil(perBasket / cols);
      const cellW = (boxW - 8) / cols;
      const cellH = rows === 1 ? 12 : 9.5;

      for (let d = 0; d < perBasket; d += 1) {
        const dc = d % cols;
        const dr = Math.floor(d / cols);
        const dx = bx + 4 + dc * cellW + cellW / 2;
        const dy = rows === 1 ? 7 : 2 + dr * cellH;
        this.gfx.fillStyle(isHighlight ? 0x4ade80 : 0xfbbf24, 1);
        this.gfx.fillCircle(dx, dy, Math.min(3.5, cellW * 0.32));
      }

      if (isHighlight) {
        this.addDynText(bx + boxW / 2, 24, '▲ ?', '#4ADE80', '10px');
      } else {
        this.addDynText(bx + boxW / 2, 24, `#${b + 1}`, '#94A3B8', '9px');
      }
    }
  }

  private drawStepPills(steps: string[]): void {
    if (steps.length === 0) return;
    const count = steps.length;
    const arrowGap = 16;
    const pillW = Math.min(110, Math.floor((392 - (count - 1) * arrowGap) / count));
    const totalW = count * pillW + (count - 1) * arrowGap;
    const startX = -totalW / 2;

    steps.forEach((step, idx) => {
      const px = startX + idx * (pillW + arrowGap);
      const isLast = idx === count - 1;
      this.gfx.fillStyle(isLast ? 0x1e3a5f : 0x1e293b, 0.96);
      this.gfx.fillRoundedRect(px, -3, pillW, 24, 6);
      this.gfx.lineStyle(1.5, isLast ? 0xfacc15 : 0x38bdf8, 1);
      this.gfx.strokeRoundedRect(px, -3, pillW, 24, 6);

      this.addDynText(
        px + pillW / 2,
        9,
        step,
        isLast ? '#FACC15' : '#E2E8F0',
        step.length > 10 ? '9.5px' : '11px'
      );

      if (!isLast) {
        this.addDynText(px + pillW + arrowGap / 2, 9, '→', '#FACC15', '12px');
      }
    });
  }

  destroy(): void {
    this.clearDynamic();
    this.container.destroy();
  }
}
