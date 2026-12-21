import Phaser from 'phaser';
import type { SuperKiraBrosController } from '../controller';
import { GAME_W, GROUND_Y, MARIO_WORLDS, TILE_SIZE } from '../engine';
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

    // Mini diorama on floor: Pipe on right, Hero & ? block on left
    this.add.image(436, GROUND_Y - 14, 'pipe_body');
    this.add.image(436, GROUND_Y - 34, 'pipe_top');

    this.hero = this.add.image(56, GROUND_Y - 14, 'hero_idle').setScale(1.15);
    this.qBlock = this.add.image(108, GROUND_Y - 62, 'block_q_active').setScale(0.85);
    this.add
      .text(108, GROUND_Y - 62, '?', {
        fontFamily: 'monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#78350F',
      })
      .setOrigin(0.5);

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
      scaleX: 0.9,
      scaleY: 0.9,
      duration: 700,
      yoyo: true,
      repeat: -1,
    });

    // Top-right mute toggle
    const muteBg = this.add
      .rectangle(GAME_W - 26, 22, 36, 28, 0x1e293b, 0.78)
      .setStrokeStyle(2, 0xfef08a)
      .setInteractive({ useHandCursor: true });
    this.muteTxt = this.add
      .text(GAME_W - 26, 22, this.ctrl.muted ? '🔇' : '🔊', {
        fontSize: '14px',
      })
      .setOrigin(0.5);
    muteBg.on('pointerdown', () => {
      const muted = this.ctrl.toggleMuted();
      this.muteTxt.setText(muted ? '🔇' : '🔊');
      marioSfx.tap(muted);
    });

    // Classic Super Mario-style Brick Title Plaque
    const plaque = this.add.graphics();
    plaque.fillStyle(0x78350f, 1);
    plaque.fillRoundedRect(64, 16, 352, 74, 10);
    plaque.fillStyle(0xd97706, 1);
    plaque.fillRoundedRect(68, 20, 344, 66, 8);
    plaque.fillStyle(0xfbbf24, 1);
    plaque.fillRect(74, 23, 332, 4);
    // Corner bolts
    plaque.fillStyle(0x78350f, 1);
    plaque.fillCircle(78, 30, 3);
    plaque.fillCircle(402, 30, 3);
    plaque.fillCircle(78, 76, 3);
    plaque.fillCircle(402, 76, 3);

    this.add
      .text(GAME_W / 2, 43, 'SUPER KIRA BROS', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '27px',
        fontStyle: 'bold',
        color: '#FFFBEB',
        stroke: '#7C2D12',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(
        GAME_W / 2,
        71,
        isBm ? 'LOMPAT SIFIR KSSR • PILIH DUNIA' : 'MATH JUMP KSSR • SELECT WORLD',
        {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#FEF3C7',
        }
      )
      .setOrigin(0.5);

    // 3 World Selection Cards
    const cardW = 142;
    const cardH = 102;
    const startX = 90;
    const gap = 150;

    MARIO_WORLDS.forEach((world, idx) => {
      const cx = startX + idx * gap;
      const cy = 154;
      this.createWorldCard(world, cx, cy, cardW, cardH);
    });

    this.refreshSelectionVisuals();

    // Big green Start Button
    const btnX = GAME_W / 2;
    const btnY = 250;
    const startShadow = this.add.rectangle(btnX, btnY + 4, 212, 46, 0x14532d).setOrigin(0.5);
    const startBtn = this.add
      .rectangle(btnX, btnY, 212, 44, 0x16a34a)
      .setStrokeStyle(3, 0xfef08a)
      .setInteractive({ useHandCursor: true });

    const startLabel = this.add
      .text(btnX, btnY, isBm ? '▶  MULA LOMPAT!' : '▶  START JUMP!', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#FFFFFF',
        stroke: '#14532D',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    startBtn.on('pointerover', () => startBtn.setFillStyle(0x22c55e));
    startBtn.on('pointerout', () => startBtn.setFillStyle(0x16a34a));
    startBtn.on('pointerdown', () => {
      startBtn.y = btnY + 2;
      startLabel.y = btnY + 2;
      startShadow.setAlpha(0.7);
      this.launchSelectedWorld();
    });

    // Compact controls reminder bar on ground
    this.add
      .text(
        GAME_W / 2,
        332,
        isBm
          ? '← → Lari  •  SPACE/↑ Lompat  •  Tanduk Bongkah ? Untuk Buka Pintu!'
          : '← → Run  •  SPACE/↑ Jump  •  Bonk ? Blocks to Open Gates!',
        {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '11px',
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
      lastEvent: 'title_ready',
    });

    this.keydownHandler = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (ev.repeat) return;

      if (ev.key === '1') {
        this.pickWorld('world-1-1');
      } else if (ev.key === '2') {
        this.pickWorld('world-1-2');
      } else if (ev.key === '3') {
        this.pickWorld('world-1-3');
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
    const bgFill = unlocked ? 0xffffff : 0xe2e8f0;

    const border = this.add
      .rectangle(0, 0, w, h, bgFill)
      .setStrokeStyle(3, unlocked ? 0x1e293b : 0x475569);

    // Header color band
    const band = this.add.rectangle(0, -h / 2 + 15, w - 6, 26, world.skyInt);
    const codeTxt = this.add
      .text(0, -h / 2 + 15, `${isBm ? 'DUNIA' : 'WORLD'} ${world.code}`, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#FFFFFF',
        stroke: '#0F172A',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const titleTxt = this.add
      .text(0, -4, isBm ? world.titleBm : world.titleEn, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: unlocked ? '#0F172A' : '#1E293B',
        align: 'center',
        wordWrap: { width: w - 12 },
      })
      .setOrigin(0.5);

    const starStr = unlocked
      ? rec.cleared
        ? `${'★'.repeat(rec.bestStars)}${'☆'.repeat(3 - rec.bestStars)}`
        : isBm
          ? 'SIAP MAIN'
          : 'READY'
      : isBm
        ? '🔒 TERKUNCI'
        : '🔒 LOCKED';

    const statusTxt = this.add
      .text(0, 25, starStr, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: rec.cleared ? '16px' : '11px',
        fontStyle: 'bold',
        color: rec.cleared ? '#D97706' : unlocked ? '#15803D' : '#334155',
      })
      .setOrigin(0.5);

    const bestTxt = this.add
      .text(
        0,
        41,
        rec.bestScore > 0 ? `${isBm ? 'Terbaik' : 'Best'}: ${rec.bestScore}` : world.ops.join(' • ').toUpperCase(),
        {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#334155',
        }
      )
      .setOrigin(0.5);

    container.add([border, band, codeTxt, titleTxt, statusTxt, bestTxt]);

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
    for (const world of MARIO_WORLDS) {
      const border = this.worldCardBorders.get(world.id);
      const container = this.worldCardContainers.get(world.id);
      if (!border || !container) continue;
      const isSelected = this.ctrl.selectedWorldId === world.id;
      const unlocked = this.ctrl.isWorldUnlocked(world.id);
      if (isSelected) {
        border.setStrokeStyle(4, 0xfacc15);
        container.setScale(1.04);
      } else {
        border.setStrokeStyle(2, unlocked ? 0x334155 : 0x64748b);
        container.setScale(1);
      }
    }
  }

  private launchSelectedWorld(): void {
    marioSfx.jump(this.ctrl.muted);
    this.scene.start('PlayScene', { worldId: this.ctrl.selectedWorldId });
  }

  update(_time: number, delta: number): void {
    for (const c of this.clouds) {
      c.x -= (delta / 1000) * 14;
      if (c.x < -40) c.x = GAME_W + 40;
    }
  }
}
