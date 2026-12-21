import Phaser from 'phaser';
import type { SuperKiraBrosController } from '../controller';
import {
  buildStageLayout,
  calculateStageStars,
  GAME_H,
  GAME_W,
  generateWorldQuestions,
  getMarioWorld,
  TILE_SIZE,
} from '../engine';
import { marioSfx } from '../sfx';
import { ensureMarioTextures } from '../sprites';
import type {
  GateZoneDef,
  MarioQuestion,
  MarioWorldDef,
  MarioWorldId,
  StageLayout,
} from '../types';

interface QuestionBlockRuntime {
  gateIndex: number;
  choiceIndex: 0 | 1 | 2;
  value: number;
  sprite: Phaser.Physics.Arcade.Image;
  label: Phaser.GameObjects.Text;
  baseY: number;
  state: 'active' | 'wrong' | 'correct';
  bonkCooldownUntil: number;
}

interface GateRuntime {
  def: GateZoneDef;
  question: MarioQuestion;
  blocks: QuestionBlockRuntime[];
  barrierSprites: Phaser.Physics.Arcade.Image[];
  solved: boolean;
  hadMistake: boolean;
}

interface EnemyRuntime {
  sprite: Phaser.Physics.Arcade.Sprite;
  minX: number;
  maxX: number;
  speed: number;
  dir: 1 | -1;
  alive: boolean;
}

interface MovingPlatRuntime {
  sprite: Phaser.Physics.Arcade.Image;
  startX: number;
  rangeX: number;
  speed: number;
  phase: number;
  prevX: number;
}

const RUN_SPEED = 188;
const POWERUP_RUN_SPEED = 212;
const JUMP_VELOCITY = -455;
const POWERUP_JUMP_VELOCITY = -478;
const COYOTE_MS = 110;
const JUMP_BUFFER_MS = 130;

export class PlayScene extends Phaser.Scene {
  private ctrl!: SuperKiraBrosController;
  private worldDef!: MarioWorldDef;
  private layout!: StageLayout;

  private player!: Phaser.Physics.Arcade.Sprite;
  private solids!: Phaser.Physics.Arcade.StaticGroup;
  private coinsGroup!: Phaser.Physics.Arcade.Group;
  private powerUpGroup!: Phaser.Physics.Arcade.Group;
  private gates: GateRuntime[] = [];
  private enemies: EnemyRuntime[] = [];
  private movingPlats: MovingPlatRuntime[] = [];
  private bounceClouds: Phaser.Physics.Arcade.Image[] = [];

  private flagPennant!: Phaser.GameObjects.Image;
  private flagZone!: Phaser.GameObjects.Zone;

  // Input
  private keyState = { left: false, right: false, jump: false };
  private keyJumpBufferedUntil = 0;
  private lastGroundedAt = 0;
  private keydownHandler?: (ev: KeyboardEvent) => void;
  private keyupHandler?: (ev: KeyboardEvent) => void;

  // Gameplay state
  private score = 0;
  private coins = 0;
  private lives = 3;
  private streak = 0;
  private stomps = 0;
  private gatesCleared = 0;
  private firstTryGates = 0;
  private checkpointX = 72;
  private powerUp = false;
  private invulnerableUntil = 0;
  private victoryTriggered = false;
  private animClock = 0;
  private lastSnapshotPush = 0;
  private currentHintText: string | null = null;
  private hintExpiresAt = 0;

  // HUD
  private hudScoreTxt!: Phaser.GameObjects.Text;
  private hudCoinTxt!: Phaser.GameObjects.Text;
  private hudLivesTxt!: Phaser.GameObjects.Text;
  private hudMuteTxt!: Phaser.GameObjects.Text;
  private mathBannerBox!: Phaser.GameObjects.Container;
  private mathBannerBg!: Phaser.GameObjects.Rectangle;
  private mathBannerTxt!: Phaser.GameObjects.Text;
  private hintBannerBox!: Phaser.GameObjects.Container;
  private hintBannerTxt!: Phaser.GameObjects.Text;

  constructor() {
    super('PlayScene');
  }

  init(data?: { worldId?: MarioWorldId }): void {
    this.ctrl = this.registry.get('controller') as SuperKiraBrosController;
    const worldId = data?.worldId ?? this.ctrl.selectedWorldId;
    this.worldDef = getMarioWorld(worldId);
    this.layout = buildStageLayout(worldId);
  }

  create(): void {
    ensureMarioTextures(this);

    // Reset runtime state cleanly
    this.gates = [];
    this.enemies = [];
    this.movingPlats = [];
    this.bounceClouds = [];
    this.score = 0;
    this.coins = 0;
    this.lives = 3;
    this.streak = 0;
    this.stomps = 0;
    this.gatesCleared = 0;
    this.firstTryGates = 0;
    this.checkpointX = this.layout.spawnX;
    this.powerUp = false;
    this.invulnerableUntil = 0;
    this.victoryTriggered = false;
    this.animClock = 0;
    this.lastSnapshotPush = 0;
    this.currentHintText = null;
    this.hintExpiresAt = 0;
    this.keyState = { left: false, right: false, jump: false };
    this.keyJumpBufferedUntil = 0;
    this.ctrl.clearVirtualControls();

    // World bounds & sky
    this.physics.world.setBounds(0, 0, this.layout.worldWidth, this.layout.worldHeight + 120);
    this.cameras.main.setBackgroundColor(this.worldDef.skyHex);
    this.cameras.main.setBounds(0, 0, this.layout.worldWidth, this.layout.worldHeight);

    this.buildBackgroundScenery();

    // Static solids group
    this.solids = this.physics.add.staticGroup();
    this.buildPlatformsAndPipes();
    this.buildMathGates();
    this.buildMovingPlatforms();
    this.buildBounceClouds();
    this.buildCoins();
    this.buildEnemies();
    this.buildFlagpoleAndCastle();
    this.buildPlayer();
    this.buildHud();
    this.setupPhysicsCollisions();
    this.setupKeyboard();

    this.cameras.main.startFollow(this.player, true, 0.14, 0.14, -70, 0);

    this.ctrl.callbacks.onScoreChange(0, `${this.ctrl.lang === 'bm' ? 'Dunia' : 'World'} ${this.worldDef.code}`);
    this.publishState('stage_start', true);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanupListeners, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanupListeners, this);
  }

  private buildBackgroundScenery(): void {
    const { theme, hillInt } = this.worldDef;

    if (theme === 'underground') {
      // Twinkling cavern crystals / stars
      const g = this.add.graphics().setScrollFactor(0.15);
      for (let i = 0; i < 42; i += 1) {
        const sx = (i * 89 + 27) % 1000;
        const sy = 36 + ((i * 53) % 210);
        g.fillStyle(i % 2 === 0 ? 0x38bdf8 : 0xfef08a, 0.45);
        g.fillRect(sx, sy, 3, 3);
      }
    } else {
      // Sunset orb for World 1-3
      if (theme === 'sunset') {
        const sun = this.add.graphics().setScrollFactor(0.08);
        sun.fillStyle(0xfef08a, 0.9);
        sun.fillCircle(390, 92, 34);
        sun.fillStyle(0xfde047, 0.35);
        sun.fillCircle(390, 92, 48);
      }
      // Parallax clouds
      for (let i = 0; i < 10; i += 1) {
        const cx = 70 + i * 240;
        const cy = 54 + (i % 3) * 26;
        this.add.image(cx, cy, 'cloud_bg').setScrollFactor(0.28).setAlpha(0.85);
      }
    }

    // Parallax hills
    const hillG = this.add.graphics().setScrollFactor(0.42);
    for (let i = 0; i < 12; i += 1) {
      const hx = 60 + i * 210;
      const radius = 52 + (i % 3) * 18;
      hillG.fillStyle(hillInt, 0.85);
      hillG.fillCircle(hx, this.layout.groundY + 18, radius);
    }
  }

  private buildPlatformsAndPipes(): void {
    const groundKey = `tile_ground_${this.worldDef.theme}`;
    const brickKey = `tile_brick_${this.worldDef.theme}`;

    for (const seg of this.layout.platforms) {
      const tex = seg.kind === 'ground' ? groundKey : brickKey;
      for (let i = 0; i < seg.tiles; i += 1) {
        const tx = seg.x + i * TILE_SIZE + TILE_SIZE / 2;
        const ty = seg.y + TILE_SIZE / 2;
        const tile = this.solids.create(tx, ty, tex) as Phaser.Physics.Arcade.Image;
        tile.refreshBody();

        // Fill second row below ground tiles so floor looks solid to bottom of canvas
        if (seg.kind === 'ground') {
          this.add.image(tx, ty + TILE_SIZE, groundKey);
        }
      }
    }

    // Mario green warp pipes (2-tile = 48px high, 3-tile = 68px high — flush hitbox so jumps never snag on rim!)
    for (const pipe of this.layout.pipes) {
      const totalH = pipe.heightTiles === 3 ? 68 : 48;
      const topY = this.layout.groundY - totalH;
      const bodyH = totalH - 18;

      // Visual pipe body + overhanging rim lip
      this.add
        .image(pipe.x, topY + 18 + bodyH / 2, 'pipe_body')
        .setDisplaySize(38, bodyH)
        .setDepth(6);
      this.add.image(pipe.x, topY + 9, 'pipe_top').setDepth(7);

      // Single flush static collider (38px wide, zero lip snag when jumping next to pipe)
      const colliderZone = this.add.zone(pipe.x, topY + totalH / 2, 38, totalH);
      this.physics.add.existing(colliderZone, true);
      this.solids.add(colliderZone);
    }
  }

  private buildMathGates(): void {
    const questions = generateWorldQuestions(this.worldDef.id, this.ctrl.difficulty);

    this.layout.gates.forEach((gateDef, idx) => {
      const question = questions[idx]!;
      const blocks: QuestionBlockRuntime[] = [];

      gateDef.blockXs.forEach((bx, cIdx) => {
        const choiceIndex = cIdx as 0 | 1 | 2;
        const val = question.choices[choiceIndex];

        const sprite = this.solids.create(
          bx,
          gateDef.blockY,
          'block_q_active'
        ) as Phaser.Physics.Arcade.Image;
        sprite.setData('gateIndex', idx);
        sprite.setData('choiceIndex', choiceIndex);
        sprite.refreshBody();

        const label = this.add
          .text(bx, gateDef.blockY, String(val), {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: val >= 100 ? '13px' : '15px',
            fontStyle: 'bold',
            color: '#451A03',
            stroke: '#FEF9C3',
            strokeThickness: 2,
          })
          .setOrigin(0.5)
          .setDepth(12);

        blocks.push({
          gateIndex: idx,
          choiceIndex,
          value: val,
          sprite,
          label,
          baseY: gateDef.blockY,
          state: 'active',
          bonkCooldownUntil: 0,
        });
      });

      // Vertical locked brick gate ahead of the 3 blocks:
      // 5 visible padlock bricks (y=288..160, cleanly below HUD/hint band) + invisible upper sky blocker
      const barrierSprites: Phaser.Physics.Arcade.Image[] = [];
      for (let row = 0; row < 8; row += 1) {
        const by = this.layout.groundY - TILE_SIZE / 2 - row * TILE_SIZE;
        const b = this.solids.create(
          gateDef.barrierX,
          by,
          'tile_gate'
        ) as Phaser.Physics.Arcade.Image;
        if (row >= 5) {
          b.setVisible(false);
        }
        b.refreshBody();
        barrierSprites.push(b);
      }

      this.gates.push({
        def: gateDef,
        question,
        blocks,
        barrierSprites,
        solved: false,
        hadMistake: false,
      });
    });
  }

  private buildMovingPlatforms(): void {
    for (const mp of this.layout.movingPlatforms) {
      const sprite = this.physics.add.image(mp.x, mp.y, 'moving_plat');
      sprite.setImmovable(true);
      (sprite.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      this.movingPlats.push({
        sprite,
        startX: mp.x,
        rangeX: mp.rangeX,
        speed: mp.speed,
        phase: 0,
        prevX: mp.x,
      });
    }
  }

  private buildBounceClouds(): void {
    for (const bc of this.layout.bounceClouds) {
      const cloud = this.physics.add.image(bc.x, bc.y, 'bounce_cloud');
      cloud.setImmovable(true);
      (cloud.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      cloud.setDisplaySize(bc.width, 22);
      this.bounceClouds.push(cloud);
    }
  }

  private buildCoins(): void {
    this.coinsGroup = this.physics.add.group({ allowGravity: false, immovable: true });
    for (const c of this.layout.coins) {
      this.coinsGroup.create(c.x, c.y, 'coin_1');
    }
    this.powerUpGroup = this.physics.add.group();
  }

  private buildEnemies(): void {
    for (const e of this.layout.enemies) {
      const sprite = this.physics.add.sprite(e.x, e.y, 'enemy_1');
      sprite.setBounce(0);
      sprite.setSize(16, 16);
      sprite.setOffset(2, 2);
      this.enemies.push({
        sprite,
        minX: e.minX,
        maxX: e.maxX,
        speed: e.speed,
        dir: -1,
        alive: true,
      });
    }
  }

  private buildFlagpoleAndCastle(): void {
    const poleX = this.layout.flagX;
    const poleY = this.layout.groundY - 90;

    // Base pedestal under flagpole
    const base = this.solids.create(poleX, this.layout.groundY - 12, 'tile_brick_sunny') as Phaser.Physics.Arcade.Image;
    base.setDisplaySize(24, 24);
    base.refreshBody();

    this.add.image(poleX, poleY, 'flag_pole').setDepth(4);
    this.flagPennant = this.add.image(poleX + 18, poleY - 64, 'flag_pennant').setDepth(5);

    this.flagZone = this.add.zone(poleX, poleY, 28, 180);
    this.physics.add.existing(this.flagZone, true);

    // Pixel Istana (Castle) behind finish line
    this.add.image(this.layout.castleX, this.layout.groundY - 48, 'castle_tex').setDepth(3);
  }

  private buildPlayer(): void {
    this.player = this.physics.add.sprite(this.layout.spawnX, this.layout.spawnY, 'hero_idle');
    this.player.setCollideWorldBounds(true);
    this.player.setSize(14, 26);
    this.player.setOffset(5, 2);
    this.player.setDepth(20);
  }

  private buildHud(): void {
    const isBm = this.ctrl.lang === 'bm';

    // Top retro HUD bar
    this.add
      .rectangle(GAME_W / 2, 16, GAME_W, 32, 0x0f172a, 0.84)
      .setScrollFactor(0)
      .setDepth(100);

    this.add
      .text(10, 16, `${isBm ? 'DUNIA' : 'WORLD'} ${this.worldDef.code}`, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#FACC15',
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(101);

    this.hudScoreTxt = this.add
      .text(118, 16, `${isBm ? 'SKOR' : 'SCORE'} 0`, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#FFFFFF',
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(101);

    this.hudCoinTxt = this.add
      .text(230, 16, '🪙 0', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#FEF08A',
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(101);

    this.hudLivesTxt = this.add
      .text(312, 16, '♥♥♥', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#FB7185',
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(101);

    // Mute button
    const muteBtn = this.add
      .rectangle(GAME_W - 56, 16, 28, 22, 0x334155, 0.9)
      .setStrokeStyle(1, 0x94a3b8)
      .setScrollFactor(0)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });
    this.hudMuteTxt = this.add
      .text(GAME_W - 56, 16, this.ctrl.muted ? '🔇' : '🔊', { fontSize: '11px' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(102);
    muteBtn.on('pointerdown', () => {
      const m = this.ctrl.toggleMuted();
      this.hudMuteTxt.setText(m ? '🔇' : '🔊');
      marioSfx.tap(m);
    });

    // Home / Map button
    const homeBtn = this.add
      .rectangle(GAME_W - 22, 16, 28, 22, 0x334155, 0.9)
      .setStrokeStyle(1, 0x94a3b8)
      .setScrollFactor(0)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(GAME_W - 22, 16, '🏠', { fontSize: '11px' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(102);
    homeBtn.on('pointerdown', () => {
      marioSfx.tap(this.ctrl.muted);
      this.scene.start('TitleScene');
    });

    // Active Math Equation Banner (positioned cleanly at y=54, well above ? blocks at y=206)
    this.mathBannerBox = this.add.container(GAME_W / 2, 54).setScrollFactor(0).setDepth(95);
    this.mathBannerBg = this.add
      .rectangle(0, 0, 320, 32, 0xfffbeb, 0.96)
      .setStrokeStyle(3, 0xd97706);
    this.mathBannerTxt = this.add
      .text(0, 0, '', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#1E293B',
      })
      .setOrigin(0.5);
    this.mathBannerBox.add([this.mathBannerBg, this.mathBannerTxt]);
    this.mathBannerBox.setVisible(false);

    // Friendly KSSR Hint Ribbon (y=84, shown briefly on wrong block bonk)
    this.hintBannerBox = this.add.container(GAME_W / 2, 84).setScrollFactor(0).setDepth(95);
    const hintBg = this.add
      .rectangle(0, 0, 412, 22, 0x1e293b, 0.92)
      .setStrokeStyle(2, 0xfacc15);
    this.hintBannerTxt = this.add
      .text(0, 0, '', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#FEF9C3',
      })
      .setOrigin(0.5);
    this.hintBannerBox.add([hintBg, this.hintBannerTxt]);
    this.hintBannerBox.setVisible(false);
  }

  private setupPhysicsCollisions(): void {
    // Player vs solids (also catches upward head-bonk on ? blocks)
    this.physics.add.collider(this.player, this.solids, (_playerObj, solidObj) => {
      const solid = solidObj as Phaser.Physics.Arcade.Image;
      const gateIdx = solid.getData('gateIndex') as number | undefined;
      const choiceIdx = solid.getData('choiceIndex') as (0 | 1 | 2) | undefined;
      if (gateIdx === undefined || choiceIdx === undefined) return;

      const body = this.player.body as Phaser.Physics.Arcade.Body;
      // Head bonk from underneath (player collided upwards with block bottom)
      if (body.blocked.up || body.touching.up || this.player.y > solid.y + 10) {
        this.handleQuestionBlockHit(gateIdx, choiceIdx);
      }
    });

    // Moving platforms
    for (const mp of this.movingPlats) {
      this.physics.add.collider(this.player, mp.sprite);
    }

    // Safety bouncy clouds over chasms
    for (const cloud of this.bounceClouds) {
      this.physics.add.overlap(this.player, cloud, () => {
        if (this.victoryTriggered) return;
        const body = this.player.body as Phaser.Physics.Arcade.Body;
        if (body.velocity.y >= -20) {
          this.player.setVelocityY(-520);
          marioSfx.bounce(this.ctrl.muted);
          this.spawnFloatingText(cloud.x, cloud.y - 16, 'BOING!', '#FFFFFF');
          this.tweens.add({
            targets: cloud,
            scaleY: 0.72,
            duration: 90,
            yoyo: true,
          });
        }
      });
    }

    // Collectible coins
    this.physics.add.overlap(this.player, this.coinsGroup, (_p, coinObj) => {
      const coin = coinObj as Phaser.Physics.Arcade.Image;
      if (!coin.active) return;
      coin.disableBody(true, true);
      this.coins += 1;
      this.addScore(20);
      marioSfx.coin(this.ctrl.muted);
      this.spawnSparkBurst(coin.x, coin.y, 6);
      this.spawnFloatingText(coin.x, coin.y - 10, '+20', '#FEF08A');
      this.refreshHud();
    });

    // Super Bintang power-up
    this.physics.add.collider(this.powerUpGroup, this.solids);
    this.physics.add.overlap(this.player, this.powerUpGroup, (_p, starObj) => {
      const star = starObj as Phaser.Physics.Arcade.Image;
      if (!star.active) return;
      star.disableBody(true, true);
      this.powerUp = true;
      this.addScore(100);
      marioSfx.powerUp(this.ctrl.muted);
      this.spawnSparkBurst(this.player.x, this.player.y, 12);
      this.spawnFloatingText(
        this.player.x,
        this.player.y - 24,
        this.ctrl.lang === 'bm' ? 'SUPER BINTANG!' : 'SUPER STAR!',
        '#FACC15'
      );
      this.publishState('powerup_collected', true);
    });

    // Enemies
    for (const enemy of this.enemies) {
      this.physics.add.collider(enemy.sprite, this.solids);
      this.physics.add.overlap(this.player, enemy.sprite, () => {
        this.handleEnemyOverlap(enemy);
      });
    }

    // Flagpole victory zone
    this.physics.add.overlap(this.player, this.flagZone, () => {
      if (!this.victoryTriggered) {
        this.triggerFlagpoleVictory();
      }
    });
  }

  private setupKeyboard(): void {
    this.keydownHandler = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
        this.keyState.left = true;
      } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
        this.keyState.right = true;
      } else if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W' || ev.key === ' ') {
        ev.preventDefault();
        if (!this.keyState.jump) {
          this.keyJumpBufferedUntil = performance.now() + JUMP_BUFFER_MS;
        }
        this.keyState.jump = true;
      } else if ((ev.key === 'm' || ev.key === 'M') && !ev.repeat) {
        const m = this.ctrl.toggleMuted();
        this.hudMuteTxt.setText(m ? '🔇' : '🔊');
      } else if ((ev.key === 'r' || ev.key === 'R') && !ev.repeat && !this.victoryTriggered) {
        this.scene.restart({ worldId: this.worldDef.id });
      }
    };

    this.keyupHandler = (ev: KeyboardEvent) => {
      if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
        this.keyState.left = false;
      } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
        this.keyState.right = false;
      } else if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W' || ev.key === ' ') {
        this.keyState.jump = false;
        // Variable jump height: release early for short hop
        const body = this.player?.body as Phaser.Physics.Arcade.Body | undefined;
        if (body && body.velocity.y < -180) {
          this.player.setVelocityY(body.velocity.y * 0.52);
        }
      }
    };

    window.addEventListener('keydown', this.keydownHandler);
    window.addEventListener('keyup', this.keyupHandler);
  }

  private cleanupListeners(): void {
    if (this.keydownHandler) {
      window.removeEventListener('keydown', this.keydownHandler);
      this.keydownHandler = undefined;
    }
    if (this.keyupHandler) {
      window.removeEventListener('keyup', this.keyupHandler);
      this.keyupHandler = undefined;
    }
    this.ctrl.clearVirtualControls();
  }

  private handleQuestionBlockHit(gateIndex: number, choiceIndex: 0 | 1 | 2): void {
    const gate = this.gates[gateIndex];
    if (!gate || gate.solved) return;

    const block = gate.blocks[choiceIndex];
    if (!block) return;

    const now = performance.now();
    if (now < block.bonkCooldownUntil) return;
    block.bonkCooldownUntil = now + 350;

    // Classic Mario upward bump tween
    this.tweens.add({
      targets: [block.sprite, block.label],
      y: block.baseY - 10,
      duration: 85,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    const isCorrect = choiceIndex === gate.question.correctIndex;
    const isBm = this.ctrl.lang === 'bm';

    if (isCorrect) {
      gate.solved = true;
      this.gatesCleared += 1;
      if (!gate.hadMistake) {
        this.firstTryGates += 1;
      }
      this.streak += 1;
      this.checkpointX = gate.def.checkpointX;

      const points = 150 + Math.min(this.streak - 1, 4) * 30;
      this.addScore(points);
      this.coins += 2;
      block.state = 'correct';
      block.sprite.setTexture('block_q_correct');
      block.label.setColor('#FFFFFF');

      marioSfx.blockCorrect(this.ctrl.muted);
      this.spawnSparkBurst(block.sprite.x, block.sprite.y - 16, 12);
      this.spawnFloatingText(
        block.sprite.x,
        block.sprite.y - 26,
        `+${points}${this.streak >= 2 ? `  x${this.streak}!` : ''}`,
        '#86EFAC'
      );

      // Clear any active hint
      this.currentHintText = null;
      this.hintBannerBox.setVisible(false);

      // Shatter locked barrier bricks so player runs forward!
      this.shatterGateBarrier(gate);

      // Spawn Super Bintang power-up on streak >= 2!
      if (this.streak >= 2 && !this.powerUp) {
        const star = this.powerUpGroup.create(
          block.sprite.x,
          block.sprite.y - 24,
          'powerup_star'
        ) as Phaser.Physics.Arcade.Image;
        star.setBounce(0.65);
        star.setVelocity(80, -210);
      }

      // Flash celebratory banner briefly
      this.mathBannerBg.setFillStyle(0x16a34a, 0.96).setStrokeStyle(3, 0xfef08a);
      this.mathBannerTxt
        .setText(isBm ? `✓ BETUL! ${gate.question.prompt.replace('?', String(gate.question.answer))}` : `✓ CORRECT! ${gate.question.prompt.replace('?', String(gate.question.answer))}`)
        .setColor('#FFFFFF');

      this.ctrl.announce(
        isBm
          ? `Betul! ${gate.question.answer}. Pintu dibuka!`
          : `Correct! ${gate.question.answer}. Gate opened!`
      );
      this.refreshHud();
      this.publishState('gate_cleared', true);
    } else {
      // Friendly KSSR wrong block: 0 score penalty, dim block, display helpful visual hint
      gate.hadMistake = true;
      this.streak = 0;
      block.state = 'wrong';
      block.sprite.setTexture('block_q_wrong');
      block.label.setColor('#1E293B');

      marioSfx.blockWrong(this.ctrl.muted);
      this.cameras.main.shake(90, 0.003);

      const hintStr = isBm ? gate.question.hintBm : gate.question.hintEn;
      this.currentHintText = hintStr;
      this.hintExpiresAt = now + 7500;
      this.hintBannerTxt.setText(hintStr);
      this.hintBannerBox.setVisible(true);

      this.spawnFloatingText(
        block.sprite.x,
        block.sprite.y - 24,
        isBm ? 'Cuba lagi!' : 'Try again!',
        '#FDE68A'
      );
      this.ctrl.announce(hintStr);
      this.publishState('block_wrong_hint', true);
    }
  }

  private shatterGateBarrier(gate: GateRuntime): void {
    for (const b of gate.barrierSprites) {
      const bx = b.x;
      const by = b.y;
      b.disableBody(true, true);
      // Spawn lightweight brick debris bursts for lower bricks
      if (by > 140) {
        for (let k = 0; k < 2; k += 1) {
          const bit = this.add.image(bx, by, 'px_brick_bit').setDepth(25);
          this.tweens.add({
            targets: bit,
            x: bx + (k === 0 ? -24 : 26),
            y: by - 28 + Math.random() * 14,
            alpha: 0,
            angle: k === 0 ? -160 : 160,
            duration: 380,
            ease: 'Quad.easeOut',
            onComplete: () => bit.destroy(),
          });
        }
      }
    }
  }

  private handleEnemyOverlap(enemy: EnemyRuntime): void {
    if (!enemy.alive || this.victoryTriggered) return;

    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    const isStomp = pBody.velocity.y > 15 || this.player.y < enemy.sprite.y - 5;

    if (isStomp) {
      enemy.alive = false;
      enemy.sprite.setVelocity(0, 0);
      enemy.sprite.setTexture('enemy_flat');
      (enemy.sprite.body as Phaser.Physics.Arcade.Body).enable = false;

      this.player.setVelocityY(-285);
      this.stomps += 1;
      this.addScore(50);
      marioSfx.stomp(this.ctrl.muted);
      this.spawnSparkBurst(enemy.sprite.x, enemy.sprite.y - 4, 8);
      this.spawnFloatingText(enemy.sprite.x, enemy.sprite.y - 16, '+50', '#FACC15');

      this.tweens.add({
        targets: enemy.sprite,
        alpha: 0,
        duration: 360,
        onComplete: () => enemy.sprite.destroy(),
      });

      this.refreshHud();
      this.publishState('enemy_stomped', true);
      return;
    }

    // Side bump — gentle invulnerability & shield heart loss
    const now = performance.now();
    if (now < this.invulnerableUntil) return;
    this.invulnerableUntil = now + 1500;

    marioSfx.hurt(this.ctrl.muted);
    this.cameras.main.shake(120, 0.005);

    if (this.powerUp) {
      // Super Bintang absorbs the hit!
      this.powerUp = false;
      this.player.setVelocityY(-220);
      this.spawnFloatingText(
        this.player.x,
        this.player.y - 20,
        this.ctrl.lang === 'bm' ? 'PERISAI BINTANG!' : 'STAR SHIELD!',
        '#FACC15'
      );
    } else {
      this.lives = Math.max(0, this.lives - 1);
      this.streak = 0;
      const pushDir = this.player.x < enemy.sprite.x ? -1 : 1;
      this.player.setVelocity(pushDir * 140, -240);

      if (this.lives <= 0) {
        // Gentle checkpoint recovery (kid-friendly!)
        this.lives = 3;
        this.player.setPosition(this.checkpointX, this.layout.groundY - 40);
        this.player.setVelocity(0, 0);
        this.spawnFloatingText(
          this.checkpointX,
          this.layout.groundY - 64,
          this.ctrl.lang === 'bm' ? 'Teruskan usaha! ♥♥♥' : 'Keep going! ♥♥♥',
          '#FEF08A'
        );
      }
    }

    this.refreshHud();
    this.publishState('player_hurt', true);
  }

  private triggerFlagpoleVictory(): void {
    this.victoryTriggered = true;
    const isBm = this.ctrl.lang === 'bm';
    marioSfx.flagpole(this.ctrl.muted);

    // Bonus points for height on flagpole + remaining hearts
    const heightBonus = Math.max(100, Math.round((this.layout.groundY - this.player.y) * 2));
    this.addScore(heightBonus + this.lives * 50);
    this.refreshHud();

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    this.player.setVelocity(0, 0);
    this.player.x = this.layout.flagX - 10;
    this.player.setTexture(this.powerUp ? 'hero_star_idle' : 'hero_idle');

    this.mathBannerBg.setFillStyle(0x16a34a, 0.96).setStrokeStyle(3, 0xfef08a);
    this.mathBannerTxt
      .setText(isBm ? '🏁 TAHAP TAMAT! SYABAS!' : '🏁 STAGE CLEAR! AWESOME!')
      .setColor('#FFFFFF');
    this.mathBannerBox.setVisible(true);
    this.hintBannerBox.setVisible(false);

    this.spawnFloatingText(this.layout.flagX, this.player.y - 24, `+${heightBonus}`, '#FEF08A');

    // Slide hero + flag down pole
    this.tweens.add({
      targets: this.flagPennant,
      y: this.layout.groundY - 34,
      duration: 620,
      ease: 'Sine.easeInOut',
    });

    this.tweens.add({
      targets: this.player,
      y: this.layout.groundY - 14,
      duration: 620,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        // Fireworks over Istana
        this.spawnSparkBurst(this.layout.castleX - 24, this.layout.groundY - 108, 12);
        this.spawnSparkBurst(this.layout.castleX + 22, this.layout.groundY - 120, 12);

        // Hero runs into castle door
        this.player.setFlipX(false);
        this.tweens.add({
          targets: this.player,
          x: this.layout.castleX,
          duration: 520,
          ease: 'Linear',
          onComplete: () => {
            this.player.setVisible(false);
            const stars = calculateStageStars(
              this.firstTryGates,
              this.gates.length,
              this.lives
            );
            this.ctrl.recordStageClear({
              worldId: this.worldDef.id,
              worldCode: this.worldDef.code,
              score: this.score,
              coins: this.coins,
              stomps: this.stomps,
              firstTryGates: this.firstTryGates,
              totalGates: this.gates.length,
              livesRemaining: this.lives,
              stars,
              unlockedNextWorldId: null,
            });
            this.scene.start('ResultScene');
          },
        });
      },
    });
  }

  private addScore(delta: number): void {
    this.score += delta;
    this.ctrl.callbacks.onScoreChange(
      this.score,
      `${this.ctrl.lang === 'bm' ? 'Dunia' : 'World'} ${this.worldDef.code}`
    );
  }

  private refreshHud(): void {
    const isBm = this.ctrl.lang === 'bm';
    this.hudScoreTxt.setText(`${isBm ? 'SKOR' : 'SCORE'} ${this.score}`);
    this.hudCoinTxt.setText(`🪙 ${this.coins}`);
    this.hudLivesTxt.setText('♥'.repeat(Math.max(0, this.lives)) + '♡'.repeat(Math.max(0, 3 - this.lives)));
  }

  private spawnSparkBurst(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i += 1) {
      const p = this.add.image(x, y, 'px_spark').setDepth(35);
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const dist = 18 + Math.random() * 24;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 10,
        alpha: 0,
        scale: 0.3,
        duration: 360 + Math.random() * 140,
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const txt = this.add
      .text(x, y, text, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#0F172A',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(45);

    this.tweens.add({
      targets: txt,
      y: y - 24,
      duration: 540,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: txt,
          alpha: 0,
          duration: 240,
          onComplete: () => txt.destroy(),
        });
      },
    });
  }

  private getCurrentActiveGate(): GateRuntime | null {
    for (const gate of this.gates) {
      if (!gate.solved) {
        return gate;
      }
    }
    return null;
  }

  private updateMathBanner(now: number): void {
    if (this.victoryTriggered) return;

    const nextGate = this.getCurrentActiveGate();
    if (!nextGate) {
      const isBm = this.ctrl.lang === 'bm';
      this.mathBannerBg.setFillStyle(0x16a34a, 0.94).setStrokeStyle(3, 0xfef08a);
      this.mathBannerTxt
        .setText(isBm ? '🏁 LARI KE TIANG BENDERA!' : '🏁 RACE TO THE FLAGPOLE!')
        .setColor('#FFFFFF');
      this.mathBannerBox.setVisible(true);
      return;
    }

    const nearGate = this.player.x >= nextGate.def.triggerX - 180;
    if (nearGate) {
      const isBm = this.ctrl.lang === 'bm';
      this.mathBannerBg.setFillStyle(0xfffbeb, 0.96).setStrokeStyle(3, 0xd97706);
      this.mathBannerTxt
        .setText(
          `${isBm ? 'TANDUK' : 'BONK'} ? :  ${nextGate.question.prompt}`
        )
        .setColor('#1E293B');
      this.mathBannerBox.setVisible(true);
    } else {
      this.mathBannerBox.setVisible(false);
    }

    if (this.currentHintText && now > this.hintExpiresAt) {
      this.currentHintText = null;
      this.hintBannerBox.setVisible(false);
    }
  }

  private publishState(lastEvent: string, force = false): void {
    const now = performance.now();
    if (!force && now - this.lastSnapshotPush < 75) return;
    this.lastSnapshotPush = now;

    const activeGate = this.getCurrentActiveGate();
    const body = this.player?.body as Phaser.Physics.Arcade.Body | undefined;

    this.ctrl.updateSnapshot({
      scene: 'PlayScene',
      worldId: this.worldDef.id,
      score: this.score,
      coins: this.coins,
      lives: this.lives,
      streak: this.streak,
      stomps: this.stomps,
      gateIndex: activeGate ? activeGate.def.index : this.gates.length,
      gatesCleared: this.gatesCleared,
      totalGates: this.gates.length,
      activePrompt: activeGate ? activeGate.question.prompt : null,
      activeAnswer: activeGate ? activeGate.question.answer : null,
      activeChoices: activeGate ? [...activeGate.question.choices] : null,
      activeHint: this.currentHintText,
      playerX: Math.round(this.player?.x ?? 0),
      playerY: Math.round(this.player?.y ?? 0),
      onGround: Boolean(body?.blocked.down || body?.touching.down),
      powerUp: this.powerUp,
      finished: this.victoryTriggered,
      lastEvent,
    });
  }

  update(_time: number, delta: number): void {
    if (this.victoryTriggered) return;

    const now = performance.now();
    const dt = delta / 1000;
    this.animClock += delta;

    // 1. Update moving platforms & carry player gently if standing on top
    for (const mp of this.movingPlats) {
      mp.phase += dt * mp.speed;
      mp.prevX = mp.sprite.x;
      const nextX = mp.startX + Math.sin(mp.phase) * mp.rangeX;
      mp.sprite.setX(nextX);
      const dx = nextX - mp.prevX;
      const pBody = this.player.body as Phaser.Physics.Arcade.Body;
      if (
        (pBody.blocked.down || pBody.touching.down) &&
        Math.abs(this.player.y + 14 - (mp.sprite.y - 8)) < 10 &&
        Math.abs(this.player.x - mp.sprite.x) < 38
      ) {
        this.player.x += dx;
      }
    }

    // 2. Player movement (keyboard + mobile virtual controls merged)
    const moveLeft = this.keyState.left || this.ctrl.virtualInput.left;
    const moveRight = this.keyState.right || this.ctrl.virtualInput.right;
    const speed = this.powerUp ? POWERUP_RUN_SPEED : RUN_SPEED;
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    if (moveLeft && !moveRight) {
      this.player.setVelocityX(-speed);
      this.player.setFlipX(true);
    } else if (moveRight && !moveLeft) {
      this.player.setVelocityX(speed);
      this.player.setFlipX(false);
    } else {
      // Snappy platformer deceleration
      this.player.setVelocityX(body.velocity.x * 0.65);
      if (Math.abs(body.velocity.x) < 12) this.player.setVelocityX(0);
    }

    // Coyote time + Jump buffer
    const onGround = body.blocked.down || body.touching.down;
    if (onGround) {
      this.lastGroundedAt = now;
    }

    const canCoyoteJump = now - this.lastGroundedAt <= COYOTE_MS;
    const jumpBuffered =
      now <= this.keyJumpBufferedUntil || now <= this.ctrl.virtualInput.jumpBufferedUntil;

    if (canCoyoteJump && jumpBuffered) {
      const jumpVel = this.powerUp ? POWERUP_JUMP_VELOCITY : JUMP_VELOCITY;
      this.player.setVelocityY(jumpVel);
      this.lastGroundedAt = 0;
      this.keyJumpBufferedUntil = 0;
      this.ctrl.virtualInput.jumpBufferedUntil = 0;
      marioSfx.jump(this.ctrl.muted);

      // Subtle squash & stretch feel
      this.tweens.add({
        targets: this.player,
        scaleX: 0.88,
        scaleY: 1.14,
        duration: 95,
        yoyo: true,
      });
    }

    // 3. Forgiving underside head-bonk detector (so slight horizontal graze still registers!)
    if (body.velocity.y < -40) {
      for (const gate of this.gates) {
        if (gate.solved) continue;
        for (const block of gate.blocks) {
          const dx = Math.abs(this.player.x - block.sprite.x);
          const headY = this.player.y - 13;
          const blockBottom = block.baseY + 18;
          if (dx <= 20 && headY <= blockBottom + 6 && headY >= block.baseY - 6) {
            this.handleQuestionBlockHit(gate.def.index, block.choiceIndex);
            this.player.setVelocityY(40);
            break;
          }
        }
      }
    }

    // 4. Hero animation & invulnerability blink
    if (!onGround) {
      this.player.setTexture(this.powerUp ? 'hero_star_jump' : 'hero_jump');
    } else if (Math.abs(body.velocity.x) > 25) {
      const runFrame = Math.floor(this.animClock / 120) % 2 === 0 ? 'hero_run1' : 'hero_run2';
      this.player.setTexture(this.powerUp && Math.floor(this.animClock / 120) % 2 === 0 ? 'hero_star_idle' : runFrame);
    } else {
      this.player.setTexture(this.powerUp ? 'hero_star_idle' : 'hero_idle');
    }

    if (now < this.invulnerableUntil) {
      this.player.setAlpha(Math.floor(this.animClock / 80) % 2 === 0 ? 0.35 : 1);
    } else {
      this.player.setAlpha(1);
    }

    // 5. Safety net if player ever falls below canvas
    if (this.player.y > GAME_H + 56) {
      this.player.setPosition(this.checkpointX, this.layout.groundY - 48);
      this.player.setVelocity(0, -180);
      marioSfx.bounce(this.ctrl.muted);
    }

    // 6. Animate coins, ? blocks shimmer, and patrolling enemies
    const coinTex = Math.floor(this.animClock / 220) % 2 === 0 ? 'coin_1' : 'coin_2';
    this.coinsGroup.children.each((child) => {
      const img = child as Phaser.Physics.Arcade.Image;
      if (img.active) img.setTexture(coinTex);
      return true;
    });

    const qTex = Math.floor(this.animClock / 360) % 2 === 0 ? 'block_q_active' : 'block_q_glow';
    for (const gate of this.gates) {
      if (gate.solved) continue;
      for (const b of gate.blocks) {
        if (b.state === 'active') b.sprite.setTexture(qTex);
      }
    }

    const enemyTex = Math.floor(this.animClock / 200) % 2 === 0 ? 'enemy_1' : 'enemy_2';
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      if (enemy.sprite.x <= enemy.minX) enemy.dir = 1;
      if (enemy.sprite.x >= enemy.maxX) enemy.dir = -1;
      enemy.sprite.setVelocityX(enemy.dir * enemy.speed);
      enemy.sprite.setTexture(enemyTex);
      enemy.sprite.setFlipX(enemy.dir > 0);
    }

    this.updateMathBanner(now);
    this.publishState('tick');
  }
}
