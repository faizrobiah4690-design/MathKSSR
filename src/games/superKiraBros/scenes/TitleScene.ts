import Phaser from 'phaser';
import type { SuperKiraBrosController } from '../controller';
import { GAME_W, GROUND_Y, MARIO_WORLDS, prefersReducedMotion, TILE_SIZE } from '../engine';
import { marioSfx } from '../sfx';
import { ensureMarioTextures } from '../sprites';
import type { MarioWorldDef, MarioWorldId } from '../types';

export class TitleScene extends Phaser.Scene {
  private ctrl!: SuperKiraBrosController;
  private clouds: Phaser.GameObjects.Image[] = [];
  private hero!: Phaser.GameObjects.Image;
  private qBlock!: Phaser.GameObjects.Image;
  private worldCardContainers = new Map<MarioWorldId, Phaser.GameObjects.Container>();
  private worldCardBorders = new Map<MarioWorldId, Phaser.GameObjects.Rectangle>();
  private muteTxt!: Phaser.GameObjects.Text;
  private guidedBg!: Phaser.GameObjects.Rectangle;
  private guidedTxt!: Phaser.GameObjects.Text;
  private startBtn!: Phaser.GameObjects.Rectangle;
  private startLabel!: Phaser.GameObjects.Text;
  private keydownHandler?: (ev: KeyboardEvent) => void;

  constructor() {
    super('TitleScene');
  }

  create(): void {
    this.ctrl = this.registry.get('controller') as SuperKiraBrosController;
    this.clouds = [];
    this.worldCardContainers.clear();
    this.worldCardBorders.clear();

    ensureMarioTextures(this);

    const isBm = this.ctrl.lang === 'bm';
    this.cameras.main.setBackgroundColor('#5C94FC');

    // Parallax clouds
    const cloudCoords = [
      [68, 52],
      [210, 38],
      [372, 58],
    ];
    for (const [cx, cy] of cloudCoords) {
      const c = this.add.image(cx, cy, 'cloud_bg').setAlpha(0.92);
      this.clouds.push(c);
    }

    // Green retro hills
    const hills = this.add.graphics();
    hills.fillStyle(0x22a84a, 1);
    hills.fillCircle(74, GROUND_Y + 8, 62);
    hills.fillCircle(248, GROUND_Y + 18, 54);
    hills.fillCircle(424, GROUND_Y + 6, 70);
    hills.fillStyle(0x16a34a, 1);
    hills.fillCircle(156, GROUND_Y + 24, 40);

    // Classic Mario brick floor
    for (let x = 0; x < GAME_W + TILE_SIZE; x += TILE_SIZE) {
      this.add.image(x + TILE_SIZE / 2, GROUND_Y + 16, 'tile_ground_sunny');
      this.add.image(x + TILE_SIZE / 2, GROUND_Y + 48, 'tile_ground_sunny');
    }

    // Mini diorama on floor: Pipe & Boss peek on right, Hero & ? block on left
    this.add.image(442, GROUND_Y - 14, 'pipe_body');
    this.add.image(442, GROUND_Y - 34, 'pipe_top');
    const reducedMotion = prefersReducedMotion();
    const bossPeek = this.add.image(402, GROUND_Y - 18, 'boss_1').setScale(0.75);
    if (!reducedMotion) {
      this.tweens.add({
        targets: bossPeek,
        y: GROUND_Y - 23,
        duration: 680,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    this.hero = this.add.image(46, GROUND_Y - 14, 'hero_idle').setScale(1.1);
    this.qBlock = this.add.image(96, GROUND_Y - 56, 'block_q_active').setScale(0.78);
    this.add
      .text(96, GROUND_Y - 56, '?', {
        fontFamily: 'monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#78350F',
      })
      .setOrigin(0.5);

    if (!reducedMotion) {
      this.tweens.add({
        targets: this.hero,
        y: GROUND_Y - 22,
        duration: 520,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      this.tweens.add({
        targets: this.qBlock,
        scaleX: 0.84,
        scaleY: 0.84,
        duration: 700,
        yoyo: true,
        repeat: -1,
      });
    }

    // Top-right mute toggle (enlarged hit area for touch ergonomics)
    const muteBg = this.add
      .rectangle(GAME_W - 26, 20, 40, 32, 0x1e293b, 0.82)
      .setStrokeStyle(2, 0xfef08a)
      .setInteractive({ useHandCursor: true });
    this.muteTxt = this.add
      .text(GAME_W - 26, 20, this.ctrl.muted ? '🔇' : '🔊', {
        fontSize: '14px',
      })
      .setOrigin(0.5);
    muteBg.on('pointerdown', () => {
      const muted = this.ctrl.toggleMuted();
      this.muteTxt.setText(muted ? '🔇' : '🔊');
      marioSfx.tap(muted);
    });

    // Classic Super Mario-style Brick Title Plaque (compact for 2x2 World Grid + Helper Pill)
    const plaque = this.add.graphics();
    plaque.fillStyle(0x78350f, 1);
    plaque.fillRoundedRect(64, 10, 352, 58, 10);
    plaque.fillStyle(0xd97706, 1);
    plaque.fillRoundedRect(68, 14, 344, 50, 8);
    plaque.fillStyle(0xfbbf24, 1);
    plaque.fillRect(74, 16, 332, 3);
    plaque.fillStyle(0x78350f, 1);
    plaque.fillCircle(78, 22, 3);
    plaque.fillCircle(402, 22, 3);
    plaque.fillCircle(78, 56, 3);
    plaque.fillCircle(402, 56, 3);

    this.add
      .text(GAME_W / 2, 31, 'SUPER KIRA BROS', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#FFFBEB',
        stroke: '#7C2D12',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(
        GAME_W / 2,
        54,
        isBm ? 'LOMPAT SIFIR KSSR • PILIH DUNIA & LAWAN BOS' : 'MATH JUMP KSSR • SELECT WORLD & BOSS',
        {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#FEF3C7',
        }
      )
      .setOrigin(0.5);

    // 4 World Selection Cards in crisp 2x2 Grid (1-1, 1-2, 1-3, 1-4 Boss Castle)
    const cardW = 204;
    const cardH = 60;
    const colXs = [132, 348];
    const rowYs = [110, 178];

    MARIO_WORLDS.forEach((world, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      this.createWorldCard(world, colXs[col]!, rowYs[row]!, cardW, cardH);
    });

    // Mod Bimbingan Visual (Guided Helper Toggle for struggling learners)
    this.guidedBg = this.add
      .rectangle(GAME_W / 2, 225, 304, 28, 0x0f172a, 0.88)
      .setStrokeStyle(2, 0x38bdf8)
      .setInteractive({ useHandCursor: true });
    this.guidedTxt = this.add
      .text(GAME_W / 2, 225, '', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#FEF9C3',
      })
      .setOrigin(0.5);
    this.guidedBg.on('pointerdown', () => {
      const on = this.ctrl.toggleGuidedMode();
      marioSfx.hintSparkle(this.ctrl.muted);
      this.refreshGuidedPill();
      this.ctrl.announce(
        isBm
          ? on
            ? 'Bantuan Gambar diaktifkan'
            : 'Bantuan Gambar ditutup'
          : on
            ? 'Visual Helper enabled'
            : 'Visual Helper disabled'
      );
    });
    this.refreshGuidedPill();

    // Big Start Button
    const btnX = GAME_W / 2;
    const btnY = 266;
    const startShadow = this.add.rectangle(btnX, btnY + 4, 218, 42, 0x14532d).setOrigin(0.5);
    this.startBtn = this.add
      .rectangle(btnX, btnY, 218, 40, 0x16a34a)
      .setStrokeStyle(3, 0xfef08a)
      .setInteractive({ useHandCursor: true });

    this.startLabel = this.add
      .text(btnX, btnY, isBm ? '▶  MULA LOMPAT!' : '▶  START JUMP!', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#FFFFFF',
        stroke: '#14532D',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.startBtn.on('pointerover', () => {
      const isBoss = this.ctrl.selectedWorldId === 'world-1-4';
      this.startBtn.setFillStyle(isBoss ? 0xef4444 : 0x22c55e);
    });
    this.startBtn.on('pointerout', () => {
      const isBoss = this.ctrl.selectedWorldId === 'world-1-4';
      this.startBtn.setFillStyle(isBoss ? 0xdc2626 : 0x16a34a);
    });
    this.startBtn.on('pointerdown', () => {
      this.startBtn.y = btnY + 2;
      this.startLabel.y = btnY + 2;
      startShadow.setAlpha(0.7);
      this.launchSelectedWorld();
    });

    this.refreshSelectionVisuals();

    // Compact controls reminder bar on ground
    this.add
      .text(
        GAME_W / 2,
        332,
        isBm
          ? '← → Lari  •  SPACE/↑ Lompat  •  💡 Tekan H / Bantu Untuk Gambar Cara Kira!'
          : '← → Run  •  SPACE/↑ Jump  •  💡 Press H / Help For Visual Math Aid!',
        {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '10.5px',
          fontStyle: 'bold',
          color: '#FEF9C3',
          stroke: '#451A03',
          strokeThickness: 3,
        }
      )
      .setOrigin(0.5);

    this.ctrl.updateSnapshot({
      scene: 'TitleScene',
      worldId: this.ctrl.selectedWorldId,
      finished: false,
      activePrompt: null,
      activeAnswer: null,
      activeChoices: null,
      activeHint: null,
      visualAidVisible: false,
      visualAidKind: null,
      bossActive: false,
      bossHp: 0,
      bossMaxHp: 0,
      bossDefeated: false,
      lastEvent: 'title_ready',
    });

    this.keydownHandler = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (ev.repeat) return;

      if (ev.key === '1') {
        this.pickWorld('world-1-1');
      } else if (ev.key === '2') {
        this.pickWorld('world-1-2');
      } else if (ev.key === '3') {
        this.pickWorld('world-1-3');
      } else if (ev.key === '4') {
        this.pickWorld('world-1-4');
      } else if (ev.key === 'h' || ev.key === 'H') {
        this.ctrl.toggleGuidedMode();
        marioSfx.hintSparkle(this.ctrl.muted);
        this.refreshGuidedPill();
      } else if (ev.key === 'm' || ev.key === 'M') {
        const muted = this.ctrl.toggleMuted();
        this.muteTxt.setText(muted ? '🔇' : '🔊');
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        this.launchSelectedWorld();
      }
    };
    window.addEventListener('keydown', this.keydownHandler);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanupListeners, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanupListeners, this);
  }

  private refreshGuidedPill(): void {
    const isBm = this.ctrl.lang === 'bm';
    const on = this.ctrl.guidedMode;
    this.guidedBg
      .setFillStyle(on ? 0x0c4a6e : 0x1e293b, 0.92)
      .setStrokeStyle(2, on ? 0x38bdf8 : 0x64748b);
    this.guidedTxt.setText(
      isBm
        ? on
          ? '💡 Bantuan Gambar: AKTIF (Mesra Pemula)'
          : '💡 Bantuan Gambar: TUTUP (Mod Cabaran)'
        : on
          ? '💡 Visual Helper: ON (Beginner Friendly)'
          : '💡 Visual Helper: OFF (Challenge Mode)'
    );
  }

  private cleanupListeners(): void {
    if (this.keydownHandler) {
      window.removeEventListener('keydown', this.keydownHandler);
      this.keydownHandler = undefined;
    }
  }

  private createWorldCard(
    world: MarioWorldDef,
    cx: number,
    cy: number,
    w: number,
    h: number
  ): void {
    const isBm = this.ctrl.lang === 'bm';
    const unlocked = this.ctrl.isWorldUnlocked(world.id);
    const rec = this.ctrl.save.worlds[world.id];

    const container = this.add.container(cx, cy);
    const bgFill = unlocked ? (world.isBossWorld ? 0xfef3c7 : 0xffffff) : 0xe2e8f0;

    const border = this.add
      .rectangle(0, 0, w, h, bgFill)
      .setStrokeStyle(3, unlocked ? (world.isBossWorld ? 0xdc2626 : 0x1e293b) : 0x475569);

    // Left colored badge strip (50px wide)
    const badgeW = 50;
    const badgeX = -w / 2 + badgeW / 2 + 3;
    const band = this.add.rectangle(badgeX, 0, badgeW, h - 6, world.skyInt);
    const codeTxt = this.add
      .text(badgeX, world.isBossWorld ? 7 : 0, world.code, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#FFFFFF',
        stroke: '#0F172A',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const items: Phaser.GameObjects.GameObject[] = [border, band, codeTxt];

    if (world.isBossWorld) {
      const crown = this.add
        .text(badgeX, -13, '👑', { fontSize: '13px' })
        .setOrigin(0.5);
      items.push(crown);
    }

    // Right info block (generous right padding so text never touches card border)
    const textX = -w / 2 + badgeW + 9;
    const titleStr = isBm ? world.titleBm : world.titleEn;
    const titleTxt = this.add
      .text(textX, -17, titleStr, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: titleStr.length > 20 ? '10px' : '11px',
        fontStyle: 'bold',
        color: unlocked ? '#0F172A' : '#1E293B',
      })
      .setOrigin(0, 0.5);

    const opLabel = world.isBossWorld
      ? isBm
        ? 'BOS: + − × ÷'
        : 'BOSS: + − × ÷'
      : world.ops
          .map((o) => (o === 'add' ? '+' : o === 'sub' ? '−' : o === 'mul' ? '×' : '÷'))
          .join('  ');

    const opsTxt = this.add
      .text(textX, 1, opLabel, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: world.isBossWorld ? '#B91C1C' : '#475569',
      })
      .setOrigin(0, 0.5);

    const starStr = unlocked
      ? rec.cleared
        ? `${'★'.repeat(rec.bestStars)}${'☆'.repeat(3 - rec.bestStars)}  ${rec.bestScore}`
        : isBm
          ? '▶ SIAP MAIN'
          : '▶ READY'
      : isBm
        ? '🔒 TERKUNCI'
        : '🔒 LOCKED';

    const statusTxt = this.add
      .text(textX, 17, starStr, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: rec.cleared ? '#D97706' : unlocked ? '#15803D' : '#334155',
      })
      .setOrigin(0, 0.5);

    items.push(titleTxt, opsTxt, statusTxt);
    container.add(items);

    if (unlocked) {
      border.setInteractive({ useHandCursor: true });
      border.on('pointerdown', () => this.pickWorld(world.id));
    }

    this.worldCardContainers.set(world.id, container);
    this.worldCardBorders.set(world.id, border);
  }

  private pickWorld(worldId: MarioWorldId): void {
    if (!this.ctrl.selectWorld(worldId)) {
      marioSfx.blockWrong(this.ctrl.muted);
      return;
    }
    marioSfx.tap(this.ctrl.muted);
    this.refreshSelectionVisuals();
  }

  private refreshSelectionVisuals(): void {
    const isBm = this.ctrl.lang === 'bm';
    for (const world of MARIO_WORLDS) {
      const border = this.worldCardBorders.get(world.id);
      const container = this.worldCardContainers.get(world.id);
      if (!border || !container) continue;
      const isSelected = this.ctrl.selectedWorldId === world.id;
      const unlocked = this.ctrl.isWorldUnlocked(world.id);
      if (isSelected) {
        border.setStrokeStyle(4, 0xfacc15);
        container.setScale(1.03);
      } else {
        border.setStrokeStyle(2, unlocked ? (world.isBossWorld ? 0xdc2626 : 0x334155) : 0x64748b);
        container.setScale(1);
      }
    }

    if (this.startBtn && this.startLabel) {
      const isBoss = this.ctrl.selectedWorldId === 'world-1-4';
      this.startBtn.setFillStyle(isBoss ? 0xdc2626 : 0x16a34a);
      this.startLabel.setText(
        isBoss
          ? isBm
            ? '⚔  LAWAN BOS 1-4!'
            : '⚔  FIGHT BOSS 1-4!'
          : isBm
            ? '▶  MULA LOMPAT!'
            : '▶  START JUMP!'
      );
    }
  }

  private launchSelectedWorld(): void {
    marioSfx.jump(this.ctrl.muted);
    this.scene.start('PlayScene', { worldId: this.ctrl.selectedWorldId });
  }

  update(_time: number, delta: number): void {
    if (prefersReducedMotion()) return;
    const dt = Math.min(0.05, delta / 1000);
    for (const c of this.clouds) {
      c.x -= dt * 14;
      if (c.x < -40) c.x = GAME_W + 40;
    }
  }
}
