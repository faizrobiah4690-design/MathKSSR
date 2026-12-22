import Phaser from 'phaser';
import type { SuperKiraBrosController } from '../controller';
import {
  buildStageLayout,
  buildVisualAid,
  calculateStageStars,
  GAME_H,
  GAME_W,
  generateGentleQuestion,
  generateWorldQuestions,
  getMarioWorld,
  prefersReducedMotion,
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
import { VisualAidPanel } from '../visualAid';

interface QuestionBlockRuntime {
  gateIndex: number;
  choiceIndex: 0 | 1 | 2;
  value: number;
  sprite: Phaser.Physics.Arcade.Image;
  label: Phaser.GameObjects.Text;
  baseY: number;
  state: 'active' | 'wrong' | 'correct' | 'hinted';
  bonkCooldownUntil: number;
}

interface GateRuntime {
  def: GateZoneDef;
  question: MarioQuestion;
  blocks: QuestionBlockRuntime[];
  barrierSprites: Phaser.Physics.Arcade.Image[];
  solved: boolean;
  hadMistake: boolean;
  wrongCount: number;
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
  private torches: Phaser.GameObjects.Image[] = [];
  private ambientMotes: {
    img: Phaser.GameObjects.Image;
    baseX: number;
    baseY: number;
    phase: number;
    speed: number;
    rise: boolean;
  }[] = [];
  private playerShadow?: Phaser.GameObjects.Image;
  private bossShadow?: Phaser.GameObjects.Image;

  private flagPennant?: Phaser.GameObjects.Image;
  private flagZone?: Phaser.GameObjects.Zone;

  // Boss Castle (World 1-4) runtime
  private bossQuestions: MarioQuestion[] = [];
  private bossBlocks: QuestionBlockRuntime[] = [];
  private bossBridgePlanks: Phaser.Physics.Arcade.Image[] = [];
  private bossSprite?: Phaser.Physics.Arcade.Sprite;
  private kapakAxe?: Phaser.GameObjects.Image;
  private fireballGroup?: Phaser.Physics.Arcade.Group;
  private bossActive = false;
  private bossDefeated = false;
  private bossTransitioning = false;
  private bossHp = 0;
  private bossMaxHp = 0;
  private bossPhaseIndex = 0;
  private bossPhaseWrongCount = 0;
  private bossPhaseHadMistake = false;
  private bossDir: 1 | -1 = -1;
  private bossNextAttackAt = 0;
  private bossTelegraphing = false;
  private bossNextHopAt = 0;

  // Input
  private keyState = { left: false, right: false, jump: false };
  private keyJumpBufferedUntil = 0;
  private lastGroundedAt = 0;
  private keydownHandler?: (ev: KeyboardEvent) => void;
  private keyupHandler?: (ev: KeyboardEvent) => void;
  private blurHandler?: () => void;
  private visibilityHandler?: () => void;

  // Gameplay & Pedagogy state
  private score = 0;
  private coins = 0;
  private lives = 3;
  private streak = 0;
  private stomps = 0;
  private gatesCleared = 0;
  private firstTryGates = 0;
  private totalEncounters = 4;
  private consecutiveMisses = 0;
  private missedRecaps: string[] = [];
  private weakMasteredInStage = 0;
  private checkpointX = 72;
  private powerUp = false;
  private invulnerableUntil = 0;
  private victoryTriggered = false;
  private animClock = 0;
  private lastSnapshotPush = 0;
  private currentHintText: string | null = null;
  private hintExpiresAt = 0;
  private lastHelpNonce = 0;
  private lastAutoAidKey: string | null = null;
  private manualAidDismissedForKey: string | null = null;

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
  private visualAid!: VisualAidPanel;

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
    this.torches = [];
    this.ambientMotes = [];
    this.playerShadow = undefined;
    this.bossShadow = undefined;
    this.bossQuestions = [];
    this.bossBlocks = [];
    this.bossBridgePlanks = [];
    this.bossSprite = undefined;
    this.kapakAxe = undefined;
    this.fireballGroup = undefined;
    this.flagPennant = undefined;
    this.flagZone = undefined;
    this.bossActive = false;
    this.bossDefeated = false;
    this.bossTransitioning = false;
    this.bossMaxHp = this.layout.bossArena?.bossHp ?? 0;
    this.bossHp = this.bossMaxHp;
    this.bossPhaseIndex = 0;
    this.bossPhaseWrongCount = 0;
    this.bossPhaseHadMistake = false;
    this.bossDir = -1;
    this.bossNextAttackAt = 0;
    this.bossTelegraphing = false;
    this.bossNextHopAt = 0;

    this.score = 0;
    this.coins = 0;
    this.lives = 3;
    this.streak = 0;
    this.stomps = 0;
    this.gatesCleared = 0;
    this.firstTryGates = 0;
    this.totalEncounters = this.layout.gates.length + this.bossMaxHp;
    this.consecutiveMisses = 0;
    this.missedRecaps = [];
    this.weakMasteredInStage = 0;
    this.checkpointX = this.layout.spawnX;
    this.powerUp = false;
    this.invulnerableUntil = 0;
    this.victoryTriggered = false;
    this.animClock = 0;
    this.lastSnapshotPush = 0;
    this.currentHintText = null;
    this.hintExpiresAt = 0;
    this.lastHelpNonce = this.ctrl.helpRequestNonce;
    this.lastAutoAidKey = null;
    this.manualAidDismissedForKey = null;
    this.keyState = { left: false, right: false, jump: false };
    this.keyJumpBufferedUntil = 0;
    this.lastGroundedAt = -COYOTE_MS - 1;
    this.ctrl.clearVirtualControls();

    // World bounds & sky
    this.physics.world.setBounds(0, 0, this.layout.worldWidth, this.layout.worldHeight + 120);
    this.cameras.main.setBackgroundColor(this.worldDef.skyHex);
    this.cameras.main.setBounds(0, 0, this.layout.worldWidth, this.layout.worldHeight);

    this.buildBackgroundScenery();

    // Static solids group
    this.solids = this.physics.add.staticGroup();
    this.buildPlatformsAndPipes();
    const allQuestions = generateWorldQuestions(
      this.worldDef.id,
      this.ctrl.difficulty,
      Date.now(),
      this.ctrl.save.weakQuestions
    );
    this.buildMathGates(allQuestions.slice(0, this.layout.gates.length));
    if (this.layout.bossArena) {
      this.bossQuestions = allQuestions.slice(this.layout.gates.length);
      this.buildBossArena();
    } else {
      this.buildFlagpoleAndCastle();
    }
    this.buildMovingPlatforms();
    this.buildBounceClouds();
    this.buildCoins();
    this.buildEnemies();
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
    const reduced = prefersReducedMotion();

    // 1. Multi-stop smooth vertical sky gradient (pinned to camera)
    const sky = this.add.graphics().setScrollFactor(0).setDepth(-20);
    const stops =
      theme === 'castle'
        ? [0x120824, 0x2e1042, 0x7c2d12]
        : theme === 'underground'
          ? [0x090f24, 0x132248, 0x1e3a5f]
          : theme === 'sunset'
            ? [0x7c2d12, 0xea580c, 0xfde047]
            : [0x2563eb, 0x60a5fa, 0xfef9c3];
    const cTop = Phaser.Display.Color.ValueToColor(stops[0]!);
    const cMid = Phaser.Display.Color.ValueToColor(stops[1]!);
    const cBot = Phaser.Display.Color.ValueToColor(stops[2]!);
    const bands = 22;
    for (let i = 0; i < bands; i += 1) {
      const t = i / (bands - 1);
      const col =
        t < 0.58
          ? Phaser.Display.Color.Interpolate.ColorWithColor(
              cTop,
              cMid,
              100,
              Math.round((t / 0.58) * 100)
            )
          : Phaser.Display.Color.Interpolate.ColorWithColor(
              cMid,
              cBot,
              100,
              Math.round(((t - 0.58) / 0.42) * 100)
            );
      sky.fillStyle(Phaser.Display.Color.GetColor(col.r, col.g, col.b), 1);
      sky.fillRect(0, (i * GAME_H) / bands, GAME_W + 4, Math.ceil(GAME_H / bands) + 1);
    }

    if (theme === 'castle') {
      // Distant volcanic citadel ridges
      const ridges = this.add.graphics().setScrollFactor(0.12).setDepth(-15);
      ridges.fillStyle(0x1f0d33, 0.9);
      for (let i = 0; i < 8; i += 1) {
        const rx = i * 180;
        ridges.fillTriangle(rx - 40, this.layout.groundY, rx + 65, 118 + (i % 2) * 28, rx + 170, this.layout.groundY);
      }

      // Warm lava horizon glow
      const glow = this.add.graphics().setScrollFactor(0.15).setDepth(-12);
      glow.fillStyle(0x9a3412, 0.36);
      glow.fillRect(0, 224, 960, 136);
      glow.fillStyle(0xf97316, 0.2);
      glow.fillRect(0, 268, 960, 92);

      // Gothic fortress pillars & backlit arches
      const pillars = this.add.graphics().setScrollFactor(0.32).setDepth(-8);
      for (let i = 0; i < 12; i += 1) {
        const px = 40 + i * 160;
        pillars.fillStyle(0x2e1a4d, 0.92);
        pillars.fillRect(px, 28, 38, 286);
        pillars.fillStyle(0x4c287a, 0.72);
        pillars.fillRect(px + 4, 28, 7, 286);
        pillars.fillStyle(0x160a2b, 0.85);
        pillars.fillRect(px + 30, 28, 8, 286);
        // Gothic arch window with warm ember rim
        pillars.fillStyle(0x0f0820, 0.88);
        pillars.fillRoundedRect(px + 72, 108, 34, 56, 16);
        pillars.fillStyle(0xf97316, 0.18);
        pillars.fillRoundedRect(px + 75, 112, 28, 48, 14);
      }

      // Wall torches in world space with soft radial warmth halos
      if (this.layout.torches) {
        for (const t of this.layout.torches) {
          const halo = this.add.graphics().setDepth(1);
          halo.fillStyle(0xf97316, 0.12);
          halo.fillCircle(t.x, t.y - 6, 30);
          halo.fillStyle(0xfef08a, 0.14);
          halo.fillCircle(t.x, t.y - 6, 16);
          const img = this.add.image(t.x, t.y, 'torch_1').setDepth(2);
          this.torches.push(img);
        }
      }

      // Glowing animated lava zones
      if (this.layout.lavaZones) {
        for (const lz of this.layout.lavaZones) {
          for (let lx = lz.x; lx < lz.x + lz.width; lx += TILE_SIZE) {
            this.add.image(lx + TILE_SIZE / 2, this.layout.groundY + 24, 'lava_tile').setDepth(2);
            this.add.image(lx + TILE_SIZE / 2, this.layout.groundY + 52, 'lava_tile').setDepth(2);
          }
        }
      }

      // Rising warm castle embers (gated by prefersReducedMotion)
      if (!reduced) {
        for (let i = 0; i < 12; i += 1) {
          const bx = (i * 43 + 20) % GAME_W;
          const by = 80 + ((i * 61) % 210);
          const ember = this.add
            .image(bx, by, 'ambient_ember')
            .setScrollFactor(0)
            .setDepth(-4)
            .setScale(0.65 + (i % 3) * 0.28)
            .setAlpha(0.55);
          this.ambientMotes.push({
            img: ember,
            baseX: bx,
            baseY: by,
            phase: i * 0.9,
            speed: 16 + (i % 4) * 5,
            rise: true,
          });
        }
      }
      return;
    }

    if (theme === 'underground') {
      // Distant cavern rock arches & stalactites
      const stal = this.add.graphics().setScrollFactor(0.18).setDepth(-14);
      stal.fillStyle(0x0c1936, 0.85);
      for (let i = 0; i < 14; i += 1) {
        const sx = i * 95;
        const sh = 28 + (i % 3) * 18;
        stal.fillTriangle(sx, 0, sx + 22, sh, sx + 46, 0);
      }
      // Twinkling cavern crystals / stars
      const g = this.add.graphics().setScrollFactor(0.14).setDepth(-12);
      for (let i = 0; i < 42; i += 1) {
        const sx = (i * 89 + 27) % 1000;
        const sy = 36 + ((i * 53) % 210);
        g.fillStyle(i % 2 === 0 ? 0x38bdf8 : 0xfef08a, 0.55);
        g.fillCircle(sx, sy, i % 3 === 0 ? 2 : 1.3);
      }
      if (!reduced) {
        for (let i = 0; i < 10; i += 1) {
          const bx = (i * 52 + 18) % GAME_W;
          const by = 64 + ((i * 47) % 190);
          const mote = this.add
            .image(bx, by, 'ambient_sparkle')
            .setScrollFactor(0)
            .setDepth(-4)
            .setTint(i % 2 === 0 ? 0x7dd3fc : 0xfef08a)
            .setScale(0.55 + (i % 2) * 0.25)
            .setAlpha(0.5);
          this.ambientMotes.push({
            img: mote,
            baseX: bx,
            baseY: by,
            phase: i * 1.2,
            speed: 1.5,
            rise: false,
          });
        }
      }
    } else {
      // Glowing sunlit halo orb (golden afternoon sun for sunny, dramatic orb for sunset)
      const sun = this.add.graphics().setScrollFactor(0.06).setDepth(-16);
      if (theme === 'sunset') {
        sun.fillStyle(0xfef08a, 0.22);
        sun.fillCircle(372, 96, 84);
        sun.fillStyle(0xfde047, 0.35);
        sun.fillCircle(372, 96, 54);
        sun.fillStyle(0xfffbeb, 0.92);
        sun.fillCircle(372, 96, 34);
      } else {
        sun.fillStyle(0xfef08a, 0.16);
        sun.fillCircle(398, 72, 74);
        sun.fillStyle(0xfef9c3, 0.28);
        sun.fillCircle(398, 72, 46);
        sun.fillStyle(0xffffff, 0.65);
        sun.fillCircle(398, 72, 24);
      }

      // Distant sunlit mountain ridges (parallax 0.14)
      const mt = this.add.graphics().setScrollFactor(0.14).setDepth(-12);
      const mtColor = theme === 'sunset' ? 0x9a3412 : 0x60a5fa;
      const mtCap = theme === 'sunset' ? 0xfde047 : 0xfef9c3;
      mt.fillStyle(mtColor, 0.45);
      for (let i = 0; i < 12; i += 1) {
        const mx = i * 165 - 30;
        const mh = 132 + (i % 3) * 26;
        mt.fillTriangle(mx, this.layout.groundY + 12, mx + 92, mh, mx + 188, this.layout.groundY + 12);
        mt.fillStyle(mtCap, 0.22);
        mt.fillTriangle(mx + 92, mh, mx + 124, mh + 28, mx + 72, mh + 28);
        mt.fillStyle(mtColor, 0.45);
      }

      // Multi-puff shaded parallax clouds (0.24)
      for (let i = 0; i < 11; i += 1) {
        const cx = 64 + i * 230;
        const cy = 48 + (i % 3) * 28;
        const cloud = this.add
          .image(cx, cy, 'cloud_bg')
          .setScrollFactor(0.24)
          .setDepth(-10)
          .setScale(0.75 + (i % 3) * 0.16)
          .setAlpha(0.88);
        if (theme === 'sunset') cloud.setTint(0xfed7aa);
      }

      if (!reduced) {
        for (let i = 0; i < 8; i += 1) {
          const bx = (i * 64 + 26) % GAME_W;
          const by = 78 + ((i * 53) % 165);
          const sp = this.add
            .image(bx, by, 'ambient_sparkle')
            .setScrollFactor(0)
            .setDepth(-4)
            .setScale(0.55 + (i % 2) * 0.25)
            .setAlpha(0.45);
          this.ambientMotes.push({
            img: sp,
            baseX: bx,
            baseY: by,
            phase: i * 1.15,
            speed: 1.3 + (i % 3) * 0.35,
            rise: false,
          });
        }
      }
    }

    // Two-tone rolling parallax hills (0.38)
    const hillG = this.add.graphics().setScrollFactor(0.38).setDepth(-6);
    const hillRim = theme === 'sunny' ? 0x4ade80 : theme === 'sunset' ? 0xfb923c : 0x38bdf8;
    for (let i = 0; i < 12; i += 1) {
      const hx = 60 + i * 210;
      const radius = 56 + (i % 3) * 18;
      hillG.fillStyle(hillInt, 0.9);
      hillG.fillCircle(hx, this.layout.groundY + 18, radius);
      hillG.fillStyle(hillRim, 0.22);
      hillG.fillCircle(hx - 8, this.layout.groundY + 8, radius * 0.72);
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

  private buildMathGates(questions: MarioQuestion[]): void {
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
        wrongCount: 0,
      });
    });
  }

  private buildBossArena(): void {
    const arena = this.layout.bossArena;
    if (!arena) return;

    // Collapsible Mario 1-4 Bridge Planks suspended over the lava moat
    for (let i = 0; i < arena.bridgeTiles; i += 1) {
      const px = arena.bridgeStartX + i * TILE_SIZE + TILE_SIZE / 2;
      const py = this.layout.groundY + 9;
      const plank = this.solids.create(px, py, 'tile_bridge') as Phaser.Physics.Arcade.Image;
      plank.setDepth(6);
      plank.refreshBody();
      this.bossBridgePlanks.push(plank);
    }

    // Golden Bridge Axe waiting on the far-right stone pedestal
    this.kapakAxe = this.add.image(arena.axeX, this.layout.groundY - 26, 'kapak_axe').setDepth(14);
    this.tweens.add({
      targets: this.kapakAxe,
      y: this.layout.groundY - 32,
      duration: 640,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // 3 Boss ? Cannon Blocks (values refreshed per Boss Phase)
    const firstQ = this.bossQuestions[0];
    arena.blockXs.forEach((bx, cIdx) => {
      const choiceIndex = cIdx as 0 | 1 | 2;
      const val = firstQ ? firstQ.choices[choiceIndex] : 0;

      const sprite = this.solids.create(
        bx,
        arena.blockY,
        'block_q_active'
      ) as Phaser.Physics.Arcade.Image;
      sprite.setData('isBossBlock', true);
      sprite.setData('choiceIndex', choiceIndex);
      sprite.refreshBody();

      const label = this.add
        .text(bx, arena.blockY, String(val), {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: val >= 100 ? '13px' : '15px',
          fontStyle: 'bold',
          color: '#451A03',
          stroke: '#FEF9C3',
          strokeThickness: 2,
        })
        .setOrigin(0.5)
        .setDepth(12);

      this.bossBlocks.push({
        gateIndex: -1,
        choiceIndex,
        value: val,
        sprite,
        label,
        baseY: arena.blockY,
        state: 'active',
        bonkCooldownUntil: 0,
      });
    });

    // Fireball pool for Raja Angka's slow telegraphed orbs
    this.fireballGroup = this.physics.add.group({ allowGravity: false });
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
    this.playerShadow = this.add
      .image(this.layout.spawnX, this.layout.groundY - 1, 'shadow_ellipse')
      .setScale(0.6, 0.68)
      .setAlpha(0.75)
      .setDepth(15);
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

    // Visual Helper 💡 HUD toggle button (enlarged hit targets cleanly above math banner)
    const helpBtn = this.add
      .rectangle(GAME_W - 96, 18, 34, 30, 0xb45309, 0.95)
      .setStrokeStyle(1.5, 0xfef08a)
      .setScrollFactor(0)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(GAME_W - 96, 18, '💡', { fontSize: '13px' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(102);
    helpBtn.on('pointerdown', () => {
      this.handleManualVisualHelpToggle();
    });

    // Mute button
    const muteBtn = this.add
      .rectangle(GAME_W - 58, 18, 34, 30, 0x334155, 0.9)
      .setStrokeStyle(1, 0x94a3b8)
      .setScrollFactor(0)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });
    this.hudMuteTxt = this.add
      .text(GAME_W - 58, 18, this.ctrl.muted ? '🔇' : '🔊', { fontSize: '13px' })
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
      .rectangle(GAME_W - 20, 18, 34, 30, 0x334155, 0.9)
      .setStrokeStyle(1, 0x94a3b8)
      .setScrollFactor(0)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(GAME_W - 20, 18, '🏠', { fontSize: '13px' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(102);
    homeBtn.on('pointerdown', () => {
      marioSfx.tap(this.ctrl.muted);
      this.scene.start('TitleScene');
    });

    // Active Math Equation Banner (y=51, cleanly above Visual Aid & ? blocks)
    this.mathBannerBox = this.add.container(GAME_W / 2, 51).setScrollFactor(0).setDepth(95);
    this.mathBannerBg = this.add
      .rectangle(0, 0, 372, 30, 0xfffbeb, 0.96)
      .setStrokeStyle(3, 0xd97706);
    this.mathBannerTxt = this.add
      .text(0, 0, '', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#1E293B',
      })
      .setOrigin(0.5);
    this.mathBannerBox.add([this.mathBannerBg, this.mathBannerTxt]);
    this.mathBannerBox.setVisible(false);

    // Concrete-Pictorial-Abstract (CPA) Visual Math Scaffolding Panel (y=70..134)
    this.visualAid = new VisualAidPanel(this, GAME_W / 2, 102);

    // Compact fallback text hint banner (used only if Visual Aid is not visible)
    this.hintBannerBox = this.add.container(GAME_W / 2, 84).setScrollFactor(0).setDepth(93);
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
    // Player vs solids (also catches upward head-bonk on Gate & Boss ? blocks)
    this.physics.add.collider(this.player, this.solids, (_playerObj, solidObj) => {
      const solid = solidObj as Phaser.Physics.Arcade.Image;
      const isBossBlock = Boolean(solid.getData('isBossBlock'));
      const gateIdx = solid.getData('gateIndex') as number | undefined;
      const choiceIdx = solid.getData('choiceIndex') as (0 | 1 | 2) | undefined;
      if (choiceIdx === undefined || (!isBossBlock && gateIdx === undefined)) return;

      const body = this.player.body as Phaser.Physics.Arcade.Body;
      // Head bonk from underneath (player collided upwards with block bottom)
      if (body.blocked.up || body.touching.up || this.player.y > solid.y + 10) {
        if (isBossBlock) {
          this.handleBossBlockHit(choiceIdx);
        } else if (gateIdx !== undefined) {
          this.handleQuestionBlockHit(gateIdx, choiceIdx);
        }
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

    // Boss Fireball overlap (World 1-4)
    if (this.fireballGroup) {
      this.physics.add.overlap(this.player, this.fireballGroup, (_p, fbObj) => {
        const fb = fbObj as Phaser.Physics.Arcade.Image;
        if (!fb.active || this.victoryTriggered) return;
        fb.destroy();
        this.applyGentlePlayerHurt(fb.x);
      });
    }

    // Flagpole victory zone (Worlds 1-1..1-3)
    if (this.flagZone) {
      this.physics.add.overlap(this.player, this.flagZone, () => {
        if (!this.victoryTriggered) {
          this.triggerFlagpoleVictory();
        }
      });
    }
  }

  private setupKeyboard(): void {
    const clearHeldInputs = () => {
      this.keyState.left = false;
      this.keyState.right = false;
      this.keyState.jump = false;
      this.keyJumpBufferedUntil = 0;
      this.ctrl.clearVirtualControls();
    };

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
      } else if ((ev.key === 'h' || ev.key === 'H') && !ev.repeat) {
        this.handleManualVisualHelpToggle();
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

    this.blurHandler = clearHeldInputs;
    this.visibilityHandler = () => {
      if (document.hidden) clearHeldInputs();
    };

    window.addEventListener('keydown', this.keydownHandler);
    window.addEventListener('keyup', this.keyupHandler);
    window.addEventListener('blur', this.blurHandler);
    document.addEventListener('visibilitychange', this.visibilityHandler);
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
    if (this.blurHandler) {
      window.removeEventListener('blur', this.blurHandler);
      this.blurHandler = undefined;
    }
    if (this.visibilityHandler) {
      document.removeEventListener('visibilitychange', this.visibilityHandler);
      this.visibilityHandler = undefined;
    }
    this.ctrl.clearVirtualControls();
  }

  private getCurrentActiveQuestion(): { key: string; question: MarioQuestion } | null {
    if (this.bossActive && !this.bossDefeated) {
      const q = this.bossQuestions[this.bossPhaseIndex];
      return q ? { key: `boss-${this.bossPhaseIndex}`, question: q } : null;
    }
    const nextGate = this.getCurrentActiveGate();
    if (nextGate && this.player.x >= nextGate.def.triggerX - 180) {
      return { key: `gate-${nextGate.def.index}`, question: nextGate.question };
    }
    return null;
  }

  private handleManualVisualHelpToggle(): void {
    const active = this.getCurrentActiveQuestion();
    if (!active) return;

    if (this.visualAid.isVisible) {
      this.visualAid.hide();
      this.manualAidDismissedForKey = active.key;
      marioSfx.tap(this.ctrl.muted);
    } else {
      const aid = buildVisualAid(active.question, this.ctrl.lang);
      this.visualAid.show(aid, 0x38bdf8);
      this.manualAidDismissedForKey = null;
      this.hintBannerBox.setVisible(false);
      marioSfx.hintSparkle(this.ctrl.muted);
      this.ctrl.announce(aid.caption);
    }
    this.publishState('visual_aid_toggled', true);
  }

  private recordMistakeForPedagogy(q: MarioQuestion): void {
    this.consecutiveMisses += 1;
    this.ctrl.recordMissedQuestion(q.op, q.a, q.b, q.answer);
    const aid = buildVisualAid(q, this.ctrl.lang);
    if (!this.missedRecaps.includes(aid.formulaRecap) && this.missedRecaps.length < 2) {
      this.missedRecaps.push(aid.formulaRecap);
    }
    // Adaptive gentle step-down if child misses 2 in a row
    if (this.consecutiveMisses >= 2) {
      this.applyAdaptiveGentleStepDown();
    }
  }

  private applyAdaptiveGentleStepDown(): void {
    // Gently simplify the next untouched gate or boss phase so weak learners rebuild confidence
    if (this.bossActive && this.bossPhaseIndex + 1 < this.bossQuestions.length) {
      const nextIdx = this.bossPhaseIndex + 1;
      const oldQ = this.bossQuestions[nextIdx];
      if (oldQ) {
        this.bossQuestions[nextIdx] = generateGentleQuestion(oldQ.op, nextIdx + 20);
      }
      return;
    }
    const nextUntouched = this.gates.find((g) => !g.solved && g.wrongCount === 0 && g !== this.getCurrentActiveGate());
    if (nextUntouched) {
      const gentle = generateGentleQuestion(nextUntouched.question.op, nextUntouched.def.index + 30);
      nextUntouched.question = gentle;
      nextUntouched.blocks.forEach((b, idx) => {
        const val = gentle.choices[idx as 0 | 1 | 2];
        b.value = val;
        b.label.setText(String(val));
      });
    }
  }

  private highlightCorrectBlockScaffold(
    blocks: QuestionBlockRuntime[],
    correctIndex: 0 | 1 | 2
  ): void {
    const target = blocks[correctIndex];
    if (!target || target.state === 'correct' || target.state === 'hinted') return;
    target.state = 'hinted';
    target.sprite.setTexture('block_q_hint');
    target.label.setColor('#064E3B');
    const isBm = this.ctrl.lang === 'bm';
    this.spawnFloatingText(
      target.sprite.x,
      target.sprite.y + 28,
      isBm ? '▲ CUBA INI!' : '▲ TRY THIS!',
      '#4ADE80'
    );
  }

  private handleQuestionBlockHit(gateIndex: number, choiceIndex: 0 | 1 | 2): void {
    const gate = this.gates[gateIndex];
    if (!gate || gate.solved) return;

    const block = gate.blocks[choiceIndex];
    if (!block) return;

    const now = this.animClock;
    if (now < block.bonkCooldownUntil) return;
    block.bonkCooldownUntil = now + 350;

    // Classic Mario upward bump tween
    if (!prefersReducedMotion()) {
      this.tweens.add({
        targets: [block.sprite, block.label],
        y: block.baseY - 10,
        duration: 85,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }

    const isCorrect = choiceIndex === gate.question.correctIndex;
    const isBm = this.ctrl.lang === 'bm';

    if (isCorrect) {
      gate.solved = true;
      this.gatesCleared += 1;
      if (!gate.hadMistake) {
        this.firstTryGates += 1;
      }
      this.streak += 1;
      this.consecutiveMisses = 0;
      this.checkpointX = gate.def.checkpointX;

      let points = 150 + Math.min(this.streak - 1, 4) * 30;
      let bonusTag = this.streak >= 2 ? `  x${this.streak}!` : '';
      if (gate.question.isReview) {
        const mastered = this.ctrl.markQuestionMastered(
          gate.question.op,
          gate.question.a,
          gate.question.b
        );
        if (mastered) {
          this.weakMasteredInStage += 1;
          points += 100;
          bonusTag = isBm ? '  DAH FAHAM! 🌟' : '  MASTERED! 🌟';
        }
      }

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
        `+${points}${bonusTag}`,
        '#86EFAC'
      );

      // Clear active hint & Visual Aid cleanly
      this.currentHintText = null;
      this.hintBannerBox.setVisible(false);
      this.visualAid.hide();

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
        .setText(
          isBm
            ? `✓ BETUL! ${gate.question.prompt.replace('?', String(gate.question.answer))}`
            : `✓ CORRECT! ${gate.question.prompt.replace('?', String(gate.question.answer))}`
        )
        .setColor('#FFFFFF');

      this.ctrl.announce(
        isBm
          ? `Betul! ${gate.question.answer}. Pintu dibuka!`
          : `Correct! ${gate.question.answer}. Gate opened!`
      );
      this.refreshHud();
      this.publishState('gate_cleared', true);
    } else {
      // Friendly KSSR wrong block: 0 score penalty, dim block, open Pictorial Visual Aid!
      gate.hadMistake = true;
      gate.wrongCount += 1;
      this.streak = 0;
      block.state = 'wrong';
      block.sprite.setTexture('block_q_wrong');
      block.label.setColor('#1E293B');

      marioSfx.blockWrong(this.ctrl.muted);
      if (!prefersReducedMotion()) {
        this.cameras.main.shake(90, 0.003);
      }

      this.recordMistakeForPedagogy(gate.question);

      const aidModel = buildVisualAid(gate.question, this.ctrl.lang);
      this.visualAid.show(aidModel, 0xfacc15);
      this.manualAidDismissedForKey = null;

      const hintStr = isBm ? gate.question.hintBm : gate.question.hintEn;
      this.currentHintText = hintStr;
      this.hintExpiresAt = now + 9000;
      this.hintBannerBox.setVisible(false);

      // On 2nd wrong bonk on same gate, softly illuminate the correct block so child never feels stuck!
      if (gate.wrongCount >= 2) {
        this.highlightCorrectBlockScaffold(gate.blocks, gate.question.correctIndex);
      }

      this.spawnFloatingText(
        block.sprite.x,
        block.sprite.y - 24,
        isBm ? 'Tengok gambar! 💡' : 'See diagram! 💡',
        '#FDE68A'
      );
      this.ctrl.announce(aidModel.caption);
      this.publishState('block_wrong_hint', true);
    }
  }

  private activateBossFight(): void {
    const arena = this.layout.bossArena;
    if (!arena || this.bossActive) return;

    this.bossActive = true;
    this.bossDefeated = false;
    this.bossTransitioning = false;
    this.bossPhaseIndex = 0;
    this.bossPhaseWrongCount = 0;
    this.bossPhaseHadMistake = false;
    this.checkpointX = arena.leftWallX + 44;

    // Smoothly frame the entire Boss Throne Arena inside the 480px viewport
    this.cameras.main.stopFollow();
    this.cameras.main.pan(arena.cameraLockX + GAME_W / 2, GAME_H / 2, 340, 'Sine.easeOut');

    // Spawn Raja Angka + grounded soft contact shadow!
    this.bossShadow = this.add
      .image(arena.bossSpawnX, this.layout.groundY - 1, 'shadow_ellipse')
      .setScale(1.15, 0.85)
      .setAlpha(0.82)
      .setDepth(14);
    this.bossSprite = this.physics.add.sprite(arena.bossSpawnX, this.layout.groundY - 26, 'boss_1');
    this.bossSprite.setDepth(18);
    this.bossSprite.setSize(38, 40);
    this.bossSprite.setOffset(5, 4);
    this.physics.add.collider(this.bossSprite, this.solids);

    marioSfx.bossRoar(this.ctrl.muted);
    if (!prefersReducedMotion()) {
      this.cameras.main.shake(170, 0.006);
    }

    const now = this.animClock;
    this.bossNextAttackAt = now + 2800;
    this.bossNextHopAt = now + 1800;
    this.loadBossPhaseBlocks(0);

    const isBm = this.ctrl.lang === 'bm';
    this.spawnFloatingText(
      arena.bossSpawnX,
      this.layout.groundY - 62,
      isBm ? '👑 RAJA ANGKA!' : '👑 KING NUMBER!',
      '#FACC15'
    );
    this.ctrl.announce(
      isBm
        ? 'Raja Angka muncul! Tanduk bongkah ? yang betul untuk menembak Bintang!'
        : 'King Number appears! Bonk the right ? block to fire a Star Blast!'
    );
    this.publishState('boss_start', true);
  }

  private loadBossPhaseBlocks(phaseIdx: number): void {
    const q = this.bossQuestions[phaseIdx];
    if (!q) return;

    this.bossPhaseWrongCount = 0;
    this.bossPhaseHadMistake = false;
    this.lastAutoAidKey = null;
    this.manualAidDismissedForKey = null;

    this.bossBlocks.forEach((b, idx) => {
      const val = q.choices[idx as 0 | 1 | 2];
      b.value = val;
      b.state = 'active';
      b.sprite.setTexture('block_q_active');
      b.label.setText(String(val));
      b.label.setFontSize(val >= 100 ? '13px' : '15px');
      b.label.setColor('#451A03');
      this.tweens.add({
        targets: [b.sprite, b.label],
        scaleX: 1.12,
        scaleY: 1.12,
        duration: 130,
        yoyo: true,
      });
    });

    if (this.ctrl.guidedMode) {
      const aid = buildVisualAid(q, this.ctrl.lang);
      this.visualAid.show(aid, 0x38bdf8);
      this.lastAutoAidKey = `boss-${phaseIdx}`;
    } else {
      this.visualAid.hide();
    }
  }

  private handleBossBlockHit(choiceIndex: 0 | 1 | 2): void {
    if (!this.bossActive || this.bossDefeated || this.bossTransitioning) return;
    const q = this.bossQuestions[this.bossPhaseIndex];
    const block = this.bossBlocks[choiceIndex];
    if (!q || !block) return;

    const now = this.animClock;
    if (now < block.bonkCooldownUntil) return;
    block.bonkCooldownUntil = now + 350;

    if (!prefersReducedMotion()) {
      this.tweens.add({
        targets: [block.sprite, block.label],
        y: block.baseY - 10,
        duration: 85,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }

    const isBm = this.ctrl.lang === 'bm';
    if (choiceIndex === q.correctIndex) {
      this.bossTransitioning = true;
      this.gatesCleared += 1;
      if (!this.bossPhaseHadMistake) {
        this.firstTryGates += 1;
      }
      this.streak += 1;
      this.consecutiveMisses = 0;

      let points = 250 + Math.min(this.streak - 1, 4) * 30;
      let bonusTag = '';
      if (q.isReview) {
        const mastered = this.ctrl.markQuestionMastered(q.op, q.a, q.b);
        if (mastered) {
          this.weakMasteredInStage += 1;
          points += 100;
          bonusTag = isBm ? ' DAH FAHAM! 🌟' : ' MASTERED! 🌟';
        }
      }

      this.addScore(points);
      this.coins += 3;
      block.state = 'correct';
      block.sprite.setTexture('block_q_correct');
      block.label.setColor('#FFFFFF');
      this.currentHintText = null;
      this.visualAid.hide();

      marioSfx.blockCorrect(this.ctrl.muted);
      this.spawnSparkBurst(block.sprite.x, block.sprite.y - 16, 10);

      // Launch golden Bola Bintang (Star Blast) directly from ? block into Raja Angka!
      const blast = this.add.image(block.sprite.x, block.sprite.y - 18, 'star_blast').setDepth(32);
      const targetX = this.bossSprite?.x ?? 1812;
      const targetY = (this.bossSprite?.y ?? this.layout.groundY - 26) - 4;

      this.tweens.add({
        targets: blast,
        x: targetX,
        y: targetY,
        angle: 360,
        duration: 270,
        ease: 'Quad.easeIn',
        onComplete: () => {
          blast.destroy();
          this.bossHp = Math.max(0, this.bossHp - 1);
          marioSfx.bossHit(this.ctrl.muted);
          if (!prefersReducedMotion()) {
            this.cameras.main.shake(150, 0.007);
          }
          this.spawnSparkBurst(targetX, targetY, 16);

          if (this.bossSprite) {
            this.bossSprite.setTexture('boss_hurt');
            this.bossSprite.setVelocityY(-180);
          }

          this.spawnFloatingText(
            Math.min(targetX - 18, 1815),
            targetY - 30,
            `${isBm ? 'PADU!' : 'BOOM!'} ${q.prompt.replace('?', String(q.answer))}${bonusTag}`,
            '#FEF08A'
          );

          this.refreshHud();
          this.publishState('boss_hit', true);

          if (this.bossHp <= 0) {
            this.triggerBossVictory();
          } else {
            this.time.delayedCall(540, () => {
              if (this.victoryTriggered) return;
              this.bossPhaseIndex += 1;
              this.bossTransitioning = false;
              this.loadBossPhaseBlocks(this.bossPhaseIndex);
              this.publishState('boss_next_phase', true);
            });
          }
        },
      });
    } else {
      this.bossPhaseHadMistake = true;
      this.bossPhaseWrongCount += 1;
      this.streak = 0;
      block.state = 'wrong';
      block.sprite.setTexture('block_q_wrong');
      block.label.setColor('#1E293B');

      marioSfx.blockWrong(this.ctrl.muted);
      if (!prefersReducedMotion()) {
        this.cameras.main.shake(80, 0.003);
      }

      this.recordMistakeForPedagogy(q);
      const aidModel = buildVisualAid(q, this.ctrl.lang);
      this.visualAid.show(aidModel, 0xfacc15);
      this.manualAidDismissedForKey = null;

      const hintStr = isBm ? q.hintBm : q.hintEn;
      this.currentHintText = hintStr;
      this.hintExpiresAt = now + 9500;

      if (this.bossPhaseWrongCount >= 2) {
        this.highlightCorrectBlockScaffold(this.bossBlocks, q.correctIndex);
      }

      this.spawnFloatingText(
        block.sprite.x,
        block.sprite.y - 24,
        isBm ? 'Tengok gambar! 💡' : 'See diagram! 💡',
        '#FDE68A'
      );
      this.ctrl.announce(aidModel.caption);
      this.publishState('boss_wrong_hint', true);
    }
  }

  private triggerBossVictory(): void {
    const arena = this.layout.bossArena;
    if (!arena || this.victoryTriggered) return;

    this.victoryTriggered = true;
    this.bossDefeated = true;
    const isBm = this.ctrl.lang === 'bm';

    // Clear active fireballs safely
    this.fireballGroup?.clear(true, true);
    this.visualAid.hide();
    this.hintBannerBox.setVisible(false);

    marioSfx.bossDefeat(this.ctrl.muted);
    this.addScore(400 + this.lives * 50);
    this.refreshHud();

    this.mathBannerBg.setFillStyle(0x16a34a, 0.96).setStrokeStyle(3, 0xfef08a);
    this.mathBannerTxt
      .setText(isBm ? '👑 RAJA ANGKA TEWAS! SYABAS JUARA!' : '👑 KING NUMBER DEFEATED! CHAMPION!')
      .setColor('#FFFFFF');
    this.mathBannerBox.setVisible(true);

    // Classic Mario 1-4 Finale: Super Star strikes the Golden Kapak Jambatan & collapses the bridge under Raja Angka!
    if (this.kapakAxe) {
      this.spawnSparkBurst(this.kapakAxe.x, this.kapakAxe.y, 16);
      this.tweens.add({
        targets: this.kapakAxe,
        angle: -360,
        scale: 1.4,
        alpha: 0,
        duration: 420,
      });
    }

    // Drop bridge planks under Raja Angka (right half of bridge: x >= 1728), keeping Kira's left bridge solid!
    const bossPlanks = this.bossBridgePlanks.filter((p) => p.x >= 1728);
    bossPlanks.forEach((plank, idx) => {
      this.time.delayedCall(idx * 55, () => {
        plank.disableBody(true, false);
        this.tweens.add({
          targets: plank,
          y: GAME_H + 40,
          angle: idx % 2 === 0 ? 40 : -40,
          alpha: 0,
          duration: 360,
          ease: 'Quad.easeIn',
        });
      });
    });

    if (this.bossSprite) {
      const bBody = this.bossSprite.body as Phaser.Physics.Arcade.Body;
      bBody.enable = false;
      this.bossSprite.setTexture('boss_hurt');
      if (this.bossShadow) {
        this.tweens.add({ targets: this.bossShadow, alpha: 0, duration: 280 });
      }
      this.spawnFloatingText(
        this.bossSprite.x - 16,
        this.bossSprite.y - 34,
        isBm ? 'ALAMAK! HEBATNYA!' : 'WHOA! SO SMART!',
        '#FDE68A'
      );
      this.tweens.add({
        targets: this.bossSprite,
        y: GAME_H + 54,
        angle: 340,
        duration: 760,
        delay: 140,
        ease: 'Quad.easeIn',
      });
    }

    // Drop gleaming Golden Trophy Star + Castle Fireworks!
    const trophy = this.add.image(arena.cameraLockX + GAME_W / 2, 130, 'trophy_star').setDepth(35).setScale(0.3);
    this.tweens.add({
      targets: trophy,
      y: this.layout.groundY - 46,
      scale: 1.35,
      duration: 580,
      delay: 260,
      ease: 'Back.easeOut',
    });

    this.time.delayedCall(450, () => {
      this.spawnSparkBurst(arena.cameraLockX + 140, 120, 14);
      this.spawnSparkBurst(arena.cameraLockX + 340, 110, 14);
    });

    this.time.delayedCall(1280, () => {
      const stars = calculateStageStars(this.firstTryGates, this.totalEncounters, this.lives);
      this.ctrl.recordStageClear({
        worldId: this.worldDef.id,
        worldCode: this.worldDef.code,
        score: this.score,
        coins: this.coins,
        stomps: this.stomps,
        firstTryGates: this.firstTryGates,
        totalGates: this.totalEncounters,
        livesRemaining: this.lives,
        stars,
        unlockedNextWorldId: null,
        bossDefeated: true,
        missedRecaps: [...this.missedRecaps],
        weakMasteredInStage: this.weakMasteredInStage,
      });
      this.scene.start('ResultScene');
    });

    this.publishState('boss_defeated', true);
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
    this.applyGentlePlayerHurt(enemy.sprite.x);
  }

  private applyGentlePlayerHurt(sourceX: number): void {
    const now = this.animClock;
    if (now < this.invulnerableUntil || this.victoryTriggered) return;
    this.invulnerableUntil = now + 1500;

    marioSfx.hurt(this.ctrl.muted);
    if (!prefersReducedMotion()) {
      this.cameras.main.shake(120, 0.005);
    }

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
      const pushDir = this.player.x < sourceX ? -1 : 1;
      this.player.setVelocity(pushDir * 140, -240);

      if (this.lives <= 0) {
        // Gentle checkpoint recovery (kid-friendly, never resets Boss HP!)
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
    this.visualAid.hide();

    this.spawnFloatingText(this.layout.flagX, this.player.y - 24, `+${heightBonus}`, '#FEF08A');

    // Slide hero + flag down pole
    if (this.flagPennant) {
      this.tweens.add({
        targets: this.flagPennant,
        y: this.layout.groundY - 34,
        duration: 620,
        ease: 'Sine.easeInOut',
      });
    }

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
              this.totalEncounters,
              this.lives
            );
            this.ctrl.recordStageClear({
              worldId: this.worldDef.id,
              worldCode: this.worldDef.code,
              score: this.score,
              coins: this.coins,
              stomps: this.stomps,
              firstTryGates: this.firstTryGates,
              totalGates: this.totalEncounters,
              livesRemaining: this.lives,
              stars,
              unlockedNextWorldId: null,
              missedRecaps: [...this.missedRecaps],
              weakMasteredInStage: this.weakMasteredInStage,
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
    const tints = [0xfef08a, 0x38bdf8, 0x4ade80, 0xfb7185, 0xffffff];
    for (let i = 0; i < count; i += 1) {
      const tex = i % 2 === 0 ? 'px_spark' : 'ambient_sparkle';
      const p = this.add
        .image(x, y, tex)
        .setDepth(35)
        .setTint(tints[i % tints.length]!);
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const dist = 20 + Math.random() * 28;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 12,
        angle: i % 2 === 0 ? 180 : -180,
        alpha: 0,
        scale: 0.25,
        duration: 380 + Math.random() * 160,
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
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(55);

    this.tweens.add({
      targets: txt,
      y: y - 24,
      duration: 720,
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

  private updateMathBanner(): void {
    if (this.victoryTriggered) return;
    const isBm = this.ctrl.lang === 'bm';

    // Boss Arena Banner (World 1-4)
    if (this.bossActive && !this.bossDefeated) {
      const q = this.bossQuestions[this.bossPhaseIndex];
      if (q) {
        const hearts = '♥'.repeat(this.bossHp) + '♡'.repeat(Math.max(0, this.bossMaxHp - this.bossHp));
        const reviewTag = q.isReview ? '★ ' : '';
        this.mathBannerBg.setFillStyle(0x450a0a, 0.96).setStrokeStyle(3, 0xfacc15);
        this.mathBannerTxt
          .setText(`👑 ${isBm ? 'RAJA ANGKA' : 'BOSS'} ${hearts}  •  ${reviewTag}${q.prompt}`)
          .setColor('#FEF9C3');
        this.mathBannerBox.setVisible(true);

        const aidKey = `boss-${this.bossPhaseIndex}`;
        if (
          this.ctrl.guidedMode &&
          !this.bossTransitioning &&
          !this.visualAid.isVisible &&
          this.lastAutoAidKey !== aidKey &&
          this.manualAidDismissedForKey !== aidKey
        ) {
          this.visualAid.show(buildVisualAid(q, this.ctrl.lang), 0x38bdf8);
          this.lastAutoAidKey = aidKey;
        }
      }
      return;
    }

    const nextGate = this.getCurrentActiveGate();
    if (!nextGate) {
      this.visualAid.hide();
      if (this.layout.bossArena) {
        this.mathBannerBg.setFillStyle(0x991b1b, 0.95).setStrokeStyle(3, 0xfacc15);
        this.mathBannerTxt
          .setText(isBm ? '⚔ MARA KE JAMBATAN RAJA ANGKA!' : '⚔ ADVANCE TO KING NUMBER BRIDGE!')
          .setColor('#FEF9C3');
        this.mathBannerBox.setVisible(true);
      } else {
        this.mathBannerBg.setFillStyle(0x16a34a, 0.94).setStrokeStyle(3, 0xfef08a);
        this.mathBannerTxt
          .setText(isBm ? '🏁 LARI KE TIANG BENDERA!' : '🏁 RACE TO THE FLAGPOLE!')
          .setColor('#FFFFFF');
        this.mathBannerBox.setVisible(true);
      }
      return;
    }

    const nearGate = this.player.x >= nextGate.def.triggerX - 180;
    if (nearGate) {
      const reviewTag = nextGate.question.isReview
        ? isBm
          ? '★ ULANGKAJI: '
          : '★ REVIEW: '
        : `${isBm ? 'TANDUK' : 'BONK'} ? :  `;
      this.mathBannerBg.setFillStyle(0xfffbeb, 0.96).setStrokeStyle(3, 0xd97706);
      this.mathBannerTxt
        .setText(`${reviewTag}${nextGate.question.prompt}`)
        .setColor('#1E293B');
      this.mathBannerBox.setVisible(true);

      const aidKey = `gate-${nextGate.def.index}`;
      if (
        this.ctrl.guidedMode &&
        !this.visualAid.isVisible &&
        this.lastAutoAidKey !== aidKey &&
        this.manualAidDismissedForKey !== aidKey
      ) {
        this.visualAid.show(buildVisualAid(nextGate.question, this.ctrl.lang), 0x38bdf8);
        this.lastAutoAidKey = aidKey;
      }
    } else {
      this.mathBannerBox.setVisible(false);
      this.visualAid.hide();
    }

    if (this.currentHintText && this.animClock > this.hintExpiresAt) {
      this.currentHintText = null;
      this.hintBannerBox.setVisible(false);
    }
  }

  private publishState(lastEvent: string, force = false): void {
    const now = performance.now();
    if (!force && now - this.lastSnapshotPush < 75) return;
    this.lastSnapshotPush = now;

    const activeGate = this.getCurrentActiveGate();
    const activeBossQ =
      this.bossActive && !this.bossDefeated ? this.bossQuestions[this.bossPhaseIndex] ?? null : null;
    const activeQ = activeBossQ ?? activeGate?.question ?? null;
    const body = this.player?.body as Phaser.Physics.Arcade.Body | undefined;

    this.ctrl.updateSnapshot({
      scene: 'PlayScene',
      worldId: this.worldDef.id,
      score: this.score,
      coins: this.coins,
      lives: this.lives,
      streak: this.streak,
      stomps: this.stomps,
      gateIndex: activeGate ? activeGate.def.index : this.gates.length + this.bossPhaseIndex,
      gatesCleared: this.gatesCleared,
      totalGates: this.totalEncounters,
      activePrompt: activeQ ? activeQ.prompt : null,
      activeAnswer: activeQ ? activeQ.answer : null,
      activeChoices: activeQ ? [...activeQ.choices] : null,
      activeHint: this.currentHintText,
      playerX: Math.round(this.player?.x ?? 0),
      playerY: Math.round(this.player?.y ?? 0),
      onGround: Boolean(body?.blocked.down || body?.touching.down),
      powerUp: this.powerUp,
      finished: this.victoryTriggered,
      visualAidVisible: this.visualAid?.isVisible ?? false,
      visualAidKind: this.visualAid?.currentKind ?? null,
      bossActive: this.bossActive,
      bossHp: this.bossHp,
      bossMaxHp: this.bossMaxHp,
      bossDefeated: this.bossDefeated,
      lastEvent,
    });
  }

  private updateBossArena(now: number): void {
    const arena = this.layout.bossArena;
    if (!arena) return;

    if (!this.bossActive && this.player.x >= arena.triggerX) {
      this.activateBossFight();
    }

    if (!this.bossActive) return;

    // Keep Kira comfortably inside the Boss Arena bridge zone
    if (this.player.x < arena.leftWallX + 12) {
      this.player.x = arena.leftWallX + 12;
    }
    if (!this.bossDefeated && this.player.x > arena.rightLimitX) {
      this.player.x = arena.rightLimitX;
    }

    if (this.bossDefeated || !this.bossSprite) return;

    // Patrol & playful mini-hop for Raja Angka
    if (this.bossSprite.x <= arena.bossMinX) this.bossDir = 1;
    if (this.bossSprite.x >= arena.bossMaxX) this.bossDir = -1;
    this.bossSprite.setVelocityX(this.bossDir * 44);

    const bBody = this.bossSprite.body as Phaser.Physics.Arcade.Body;
    if ((bBody.blocked.down || bBody.touching.down) && now >= this.bossNextHopAt) {
      this.bossSprite.setVelocityY(-215);
      this.bossNextHopAt = now + 2300;
    }

    if (!this.bossTransitioning) {
      const bTex = Math.floor(this.animClock / 260) % 2 === 0 ? 'boss_1' : 'boss_2';
      this.bossSprite.setTexture(bTex);
    }

    // Telegraphed slow Fireball attack (gentle 3.5s cadence for kids!)
    if (!this.bossTransitioning && now >= this.bossNextAttackAt - 600 && !this.bossTelegraphing) {
      this.bossTelegraphing = true;
      this.bossSprite.setTint(0xfacc15);
    }
    if (!this.bossTransitioning && now >= this.bossNextAttackAt) {
      this.bossTelegraphing = false;
      this.bossSprite.clearTint();
      this.bossNextAttackAt = now + 3500;
      if (this.fireballGroup) {
        const fb = this.fireballGroup.create(
          this.bossSprite.x - 24,
          this.layout.groundY - 14,
          'boss_fireball'
        ) as Phaser.Physics.Arcade.Image;
        (fb.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        fb.setVelocityX(-112);
        fb.setDepth(22);
        marioSfx.fireball(this.ctrl.muted);
      }
    }

    // Cleanup off-screen fireballs
    this.fireballGroup?.children.each((child) => {
      const fb = child as Phaser.Physics.Arcade.Image;
      if (fb.active) {
        fb.angle -= 6;
        if (fb.x < arena.cameraLockX - 24) {
          fb.destroy();
        }
      }
      return true;
    });
  }

  update(_time: number, delta: number): void {
    if (this.victoryTriggered) return;

    const clampedDelta = Math.min(50, Math.max(0, delta));
    const dt = clampedDelta / 1000;
    this.animClock += clampedDelta;
    const now = performance.now();
    const sceneNow = this.animClock;

    // 0. Check React external 💡 BANTU button requests
    if (this.ctrl.helpRequestNonce !== this.lastHelpNonce) {
      this.lastHelpNonce = this.ctrl.helpRequestNonce;
      this.handleManualVisualHelpToggle();
    }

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
      this.lastGroundedAt = sceneNow;
    }

    const canCoyoteJump = sceneNow - this.lastGroundedAt <= COYOTE_MS;
    const jumpBuffered =
      now <= this.keyJumpBufferedUntil || now <= this.ctrl.virtualInput.jumpBufferedUntil;

    if (canCoyoteJump && jumpBuffered) {
      const jumpVel = this.powerUp ? POWERUP_JUMP_VELOCITY : JUMP_VELOCITY;
      this.player.setVelocityY(jumpVel);
      this.lastGroundedAt = -COYOTE_MS - 1;
      this.keyJumpBufferedUntil = 0;
      this.ctrl.virtualInput.jumpBufferedUntil = 0;
      marioSfx.jump(this.ctrl.muted);

      // Subtle squash & stretch feel
      if (!prefersReducedMotion()) {
        this.tweens.add({
          targets: this.player,
          scaleX: 0.88,
          scaleY: 1.14,
          duration: 95,
          yoyo: true,
        });
      }
    }

    // 3. Forgiving underside head-bonk detector (Gate & Boss ? blocks)
    if (body.velocity.y < -40) {
      let bonked = false;
      for (const gate of this.gates) {
        if (gate.solved) continue;
        for (const block of gate.blocks) {
          const dx = Math.abs(this.player.x - block.sprite.x);
          const headY = this.player.y - 13;
          const blockBottom = block.baseY + 18;
          if (dx <= 20 && headY <= blockBottom + 6 && headY >= block.baseY - 6) {
            this.handleQuestionBlockHit(gate.def.index, block.choiceIndex);
            this.player.setVelocityY(40);
            bonked = true;
            break;
          }
        }
        if (bonked) break;
      }

      if (!bonked && this.bossActive && !this.bossDefeated && !this.bossTransitioning) {
        for (const block of this.bossBlocks) {
          const dx = Math.abs(this.player.x - block.sprite.x);
          const headY = this.player.y - 13;
          const blockBottom = block.baseY + 18;
          if (dx <= 20 && headY <= blockBottom + 6 && headY >= block.baseY - 6) {
            this.handleBossBlockHit(block.choiceIndex);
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

    if (sceneNow < this.invulnerableUntil) {
      this.player.setAlpha(
        prefersReducedMotion() ? 0.65 : Math.floor(this.animClock / 80) % 2 === 0 ? 0.35 : 1
      );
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
    if (this.bossActive && !this.bossDefeated) {
      for (const b of this.bossBlocks) {
        if (b.state === 'active') b.sprite.setTexture(qTex);
      }
    }

    if (this.torches.length > 0) {
      const tTex = Math.floor(this.animClock / 190) % 2 === 0 ? 'torch_1' : 'torch_2';
      for (const t of this.torches) {
        t.setTexture(tTex);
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

    // Grounded soft contact shadows scaling smoothly with jump height
    if (this.playerShadow) {
      const heightAbove = Math.max(0, this.layout.groundY - 14 - this.player.y);
      const factor = Math.max(0.28, 1 - heightAbove / 150);
      this.playerShadow.setPosition(this.player.x, this.layout.groundY - 1);
      this.playerShadow.setScale(0.6 * factor, 0.68 * factor);
      this.playerShadow.setAlpha(0.75 * factor);
      this.playerShadow.setVisible(this.player.y <= this.layout.groundY + 8);
    }
    if (this.bossShadow && this.bossSprite && !this.bossDefeated) {
      const bHeight = Math.max(0, this.layout.groundY - 24 - this.bossSprite.y);
      const bFactor = Math.max(0.45, 1 - bHeight / 140);
      this.bossShadow.setPosition(this.bossSprite.x, this.layout.groundY - 1);
      this.bossShadow.setScale(1.15 * bFactor, 0.85 * bFactor);
      this.bossShadow.setAlpha(0.8 * bFactor);
    }

    // Ambient floating sparkles / rising embers (gated by prefersReducedMotion)
    if (this.ambientMotes.length > 0 && !prefersReducedMotion()) {
      const sec = this.animClock / 1000;
      for (const m of this.ambientMotes) {
        if (m.rise) {
          m.img.y -= dt * m.speed;
          m.img.x = m.baseX + Math.sin(sec * 2 + m.phase) * 8;
          if (m.img.y < 36) m.img.y = 300;
        } else {
          m.img.x = m.baseX + Math.sin(sec * m.speed + m.phase) * 9;
          m.img.setAlpha(0.22 + 0.48 * (0.5 + 0.5 * Math.sin(sec * m.speed * 1.4 + m.phase)));
        }
      }
    }

    this.updateBossArena(sceneNow);
    this.updateMathBanner();
    this.publishState('tick');
  }
}
