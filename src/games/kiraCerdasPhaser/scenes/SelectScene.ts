import Phaser from 'phaser';
import type { ArcadeDifficulty } from '../../../types/math';
import type { KiraCerdasController } from '../controller';
import { LEVEL_META, MODE_META } from '../engine';
import { gameSfx } from '../sfx';
import {
  attachSceneKeydown,
  createMuteButton,
  createTactileButton,
  drawBackdropPattern,
  FONT_BODY,
  FONT_DISPLAY,
  GAME_W,
  PALETTE,
  type TactileButton,
} from '../theme';
import type { MathMode } from '../types';

const MODES_ORDER: readonly MathMode[] = ['add', 'sub', 'mul', 'div', 'mixed'];
const LEVELS_ORDER: readonly ArcadeDifficulty[] = ['easy', 'medium', 'hard'];

const MODE_SHADOWS: Record<MathMode, number> = {
  add: PALETTE.emeraldDark,
  sub: PALETTE.skyDark,
  mul: PALETTE.amberDark,
  div: PALETTE.purpleDark,
  mixed: PALETTE.coralDark,
};

export class SelectScene extends Phaser.Scene {
  private ctrl!: KiraCerdasController;
  private levelButtons = new Map<ArcadeDifficulty, TactileButton>();

  constructor() {
    super('SelectScene');
  }

  create(): void {
    this.ctrl = this.registry.get('controller') as KiraCerdasController;
    this.levelButtons.clear();
    drawBackdropPattern(this);

    const isBm = this.ctrl.lang === 'bm';

    // Top-left Back Button (>=48x48)
    createTactileButton(this, {
      x: 36,
      y: 36,
      width: 48,
      height: 48,
      label: '←',
      fill: PALETTE.cardWhite,
      shadow: PALETTE.cardBorder,
      textColor: PALETTE.ink,
      fontSize: 22,
      radius: 14,
      onClick: () => {
        gameSfx.tap(this.ctrl.muted);
        this.scene.start('TitleScene');
      },
    });

    // Header Title
    this.add
      .text(GAME_W / 2, 36, isBm ? 'Pilih Tahap & Mod' : 'Choose Level & Mode', {
        fontFamily: FONT_DISPLAY,
        fontSize: '20px',
        fontStyle: 'bold',
        color: PALETTE.ink,
      })
      .setOrigin(0.5);

    // Top-right Mute Button
    const muteBtn = createMuteButton(
      this,
      GAME_W - 36,
      36,
      () => this.ctrl.muted,
      () => {
        this.ctrl.toggleMute();
        gameSfx.tap(this.ctrl.muted);
        this.ctrl.publishSnapshot({ scene: 'select' });
      }
    );

    // Step 1: Level Selector Label
    this.add
      .text(22, 82, isBm ? '1. Pilih Tahap Murid:' : '1. Choose Level:', {
        fontFamily: FONT_BODY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: PALETTE.mutedInk,
      })
      .setOrigin(0, 0.5);

    const lvlW = 108;
    const lvlGap = 11;
    const totalLvlW = lvlW * 3 + lvlGap * 2;
    const startLvlX = GAME_W / 2 - totalLvlW / 2 + lvlW / 2;

    LEVELS_ORDER.forEach((lvl, idx) => {
      const meta = LEVEL_META[lvl];
      const active = this.ctrl.selectedLevel === lvl;
      const btn = createTactileButton(this, {
        x: startLvlX + idx * (lvlW + lvlGap),
        y: 124,
        width: lvlW,
        height: 52,
        label: isBm ? meta.labelBm : meta.labelEn.split(' ')[0]!,
        subLabel: isBm ? meta.yearsBm : meta.labelEn.split(' ')[1] ?? '',
        fill: active ? PALETTE.emerald : PALETTE.cardWhite,
        shadow: active ? PALETTE.emeraldDark : PALETTE.cardBorder,
        textColor: active ? '#FFFFFF' : PALETTE.ink,
        fontSize: 14,
        radius: 14,
        onClick: () => {
          gameSfx.tap(this.ctrl.muted);
          this.ctrl.selectedLevel = lvl;
          this.refreshLevelButtons();
          this.ctrl.publishSnapshot({ scene: 'select', level: lvl });
        },
      });
      this.levelButtons.set(lvl, btn);
    });

    // Step 2: 5 Operation Modes
    this.add
      .text(22, 174, isBm ? '2. Pilih Operasi Matematik:' : '2. Pick Math Mode:', {
        fontFamily: FONT_BODY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: PALETTE.mutedInk,
      })
      .setOrigin(0, 0.5);

    const startModeY = 226;
    const modeStepY = 82;

    MODES_ORDER.forEach((mode, idx) => {
      const meta = MODE_META[mode];
      const bestStars = this.ctrl.save.bestStars[mode] ?? 0;
      const bestScore = this.ctrl.save.bestScores[mode] ?? 0;
      const y = startModeY + idx * modeStepY;

      this.createModeCard(mode, y, meta.symbol, isBm ? meta.labelBm : meta.labelEn, isBm ? meta.descBm : meta.descEn, meta.colorHex, MODE_SHADOWS[mode], bestStars, bestScore, idx + 1);
    });

    // Footer tip
    this.add
      .text(
        GAME_W / 2,
        652,
        isBm ? 'Tip: Tekan kekunci 1–5 untuk pilih mod pantas' : 'Tip: Press keys 1–5 to pick a mode quickly',
        {
          fontFamily: FONT_BODY,
          fontSize: '12px',
          fontStyle: '600',
          color: PALETTE.mutedInk,
        }
      )
      .setOrigin(0.5);

    attachSceneKeydown(this, (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        this.scene.start('TitleScene');
        return;
      }
      if (ev.key.toLowerCase() === 'm') {
        this.ctrl.toggleMute();
        muteBtn.updateLabel();
        this.ctrl.publishSnapshot({ scene: 'select' });
        return;
      }
      const num = Number(ev.key);
      if (num >= 1 && num <= 5) {
        const chosen = MODES_ORDER[num - 1]!;
        gameSfx.tap(this.ctrl.muted);
        this.ctrl.selectedMode = chosen;
        this.scene.start('PlayScene');
      }
    });

    this.ctrl.publishSnapshot({ scene: 'select' });
    this.ctrl.announce(isBm ? 'Pilih tahap dan operasi matematik.' : 'Choose level and math mode.');
  }

  private refreshLevelButtons(): void {
    for (const [lvl, btn] of this.levelButtons.entries()) {
      const active = this.ctrl.selectedLevel === lvl;
      btn.setColors(
        active ? PALETTE.emerald : PALETTE.cardWhite,
        active ? PALETTE.emeraldDark : PALETTE.cardBorder,
        active ? '#FFFFFF' : PALETTE.ink
      );
    }
  }

  private createModeCard(
    mode: MathMode,
    y: number,
    symbol: string,
    title: string,
    desc: string,
    accent: number,
    shadow: number,
    stars: number,
    bestScore: number,
    hotkey: number
  ): void {
    const cardW = 346;
    const cardH = 68;
    const c = this.add.container(GAME_W / 2, y);
    const g = this.add.graphics();

    const draw = (pressed: boolean, hovered: boolean) => {
      g.clear();
      const oy = pressed ? 3 : 0;
      g.fillStyle(shadow, 0.22);
      g.fillRoundedRect(-cardW / 2, -cardH / 2 + 4, cardW, cardH, 16);

      g.fillStyle(PALETTE.cardWhite, 1);
      g.fillRoundedRect(-cardW / 2, -cardH / 2 + oy, cardW, cardH - 2, 16);

      g.lineStyle(hovered ? 2.5 : 1.5, hovered ? accent : PALETTE.cardBorder, 1);
      g.strokeRoundedRect(-cardW / 2, -cardH / 2 + oy, cardW, cardH - 2, 16);

      // Left colored emblem box
      g.fillStyle(accent, 1);
      g.fillRoundedRect(-cardW / 2 + 10, -24 + oy, 48, 48, 12);
    };

    draw(false, false);
    c.add(g);

    const symTxt = this.add
      .text(-cardW / 2 + 34, 0, symbol, {
        fontFamily: FONT_DISPLAY,
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#FFFFFF',
      })
      .setOrigin(0.5);
    c.add(symTxt);

    const titleTxt = this.add
      .text(-cardW / 2 + 70, -10, title, {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: PALETTE.ink,
      })
      .setOrigin(0, 0.5);
    c.add(titleTxt);

    const descTxt = this.add
      .text(-cardW / 2 + 70, 12, desc, {
        fontFamily: FONT_BODY,
        fontSize: '11.5px',
        fontStyle: '600',
        color: PALETTE.mutedInk,
      })
      .setOrigin(0, 0.5);
    c.add(descTxt);

    // Right stars + score
    const starStr = `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`;
    c.add(
      this.add
        .text(cardW / 2 - 14, -10, starStr, {
          fontFamily: FONT_BODY,
          fontSize: '13px',
          color: stars > 0 ? '#D97706' : '#94A3B8',
        })
        .setOrigin(1, 0.5)
    );
    c.add(
      this.add
        .text(cardW / 2 - 14, 12, bestScore > 0 ? `${bestScore}` : `[${hotkey}]`, {
          fontFamily: FONT_BODY,
          fontSize: '11px',
          fontStyle: 'bold',
          color: PALETTE.mutedInk,
        })
        .setOrigin(1, 0.5)
    );

    const zone = this.add
      .zone(0, 0, cardW, cardH)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    c.add(zone);

    let isDown = false;
    zone.on('pointerover', () => draw(isDown, true));
    zone.on('pointerout', () => {
      isDown = false;
      draw(false, false);
    });
    zone.on('pointerdown', () => {
      isDown = true;
      draw(true, true);
    });
    zone.on('pointerup', () => {
      const trigger = isDown;
      isDown = false;
      draw(false, true);
      if (trigger) {
        gameSfx.tap(this.ctrl.muted);
        this.ctrl.selectedMode = mode;
        this.scene.start('PlayScene');
      }
    });
  }
}
