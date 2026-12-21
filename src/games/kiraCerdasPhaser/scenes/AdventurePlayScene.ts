import Phaser from 'phaser';
import {
  ADVENTURE_TRAIL_STEPS,
  type AdventureBiomeMeta,
  type AdventureSessionState,
  buildAdventureResult,
  createAdventureSession,
  submitAdventureAnswer,
} from '../adventureEngine';
import type { KiraCerdasController } from '../controller';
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
  prefersReducedMotion,
  type TactileButton,
} from '../theme';
import {
  burstCelebration,
  drawVisualHintBoard,
  ensureProceduralTextures,
  gentleShake,
  spawnFloatingText,
} from '../vfx';

export class AdventurePlayScene extends Phaser.Scene {
  private ctrl!: KiraCerdasController;
  private adv!: AdventureSessionState;
  private inputLocked = false;
  private hintVisible = false;
  private shieldActivatedLast = false;
  private typedBuffer = '';

  // Top HUD
  private stagePillTxt!: Phaser.GameObjects.Text;
  private scoreTxt!: Phaser.GameObjects.Text;

  // 2D Side-Scroll World Stage
  private heroContainer!: Phaser.GameObjects.Container;
  private shieldAura!: Phaser.GameObjects.Graphics;
  private enemyContainer!: Phaser.GameObjects.Container;
  private bossHpTxt!: Phaser.GameObjects.Text;
  private stepDotsGfx!: Phaser.GameObjects.Graphics;

  // Question Card
  private questionCard!: Phaser.GameObjects.Container;
  private tagTxt!: Phaser.GameObjects.Text;
  private equationTxt!: Phaser.GameObjects.Text;
  private typedSlotTxt!: Phaser.GameObjects.Text;

  // Middle Coach / Visual Hint Zone
  private hintContainer!: Phaser.GameObjects.Container;
  private coachBar!: Phaser.GameObjects.Container;

  // Bottom Input Controls (Choices or Numpad)
  private controlsContainer!: Phaser.GameObjects.Container;
  private choiceButtons: { value: number; btn: TactileButton }[] = [];

  constructor() {
    super('AdventurePlayScene');
  }

  create(): void {
    this.ctrl = this.registry.get('controller') as KiraCerdasController;
    ensureProceduralTextures(this);
    drawBackdropPattern(this);

    this.inputLocked = false;
    this.hintVisible = false;
    this.shieldActivatedLast = false;
    this.typedBuffer = '';
    this.choiceButtons = [];

    this.adv = createAdventureSession(
      this.ctrl.selectedAdventureWorld,
      undefined,
      this.ctrl.save.weakQueue
    );
    this.ctrl.activeSession = this.adv.base;
    this.ctrl.selectedMode = this.adv.world.mode;

    const isBm = this.ctrl.lang === 'bm';
    const world = this.adv.world;

    // Top HUD
    createTactileButton(this, {
      x: 34,
      y: 30,
      width: 48,
      height: 48,
      label: '←',
      fill: PALETTE.cardWhite,
      shadow: PALETTE.cardBorder,
      textColor: PALETTE.ink,
      fontSize: 20,
      radius: 14,
      onClick: () => {
        gameSfx.tap(this.ctrl.muted);
        this.scene.start('AdventureMapScene');
      },
    });

    const muteBtn = createMuteButton(
      this,
      GAME_W - 34,
      30,
      () => this.ctrl.muted,
      () => {
        this.ctrl.toggleMute();
        gameSfx.tap(this.ctrl.muted);
        this.publishState();
      }
    );

    const hudBg = this.add.graphics();
    hudBg.fillStyle(PALETTE.cardWhite, 1);
    hudBg.fillRoundedRect(66, 8, GAME_W - 132, 44, 14);
    hudBg.lineStyle(1.5, PALETTE.cardBorder, 1);
    hudBg.strokeRoundedRect(66, 8, GAME_W - 132, 44, 14);

    this.stagePillTxt = this.add
      .text(146, 30, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: world.accentCss,
      })
      .setOrigin(0.5);

    this.scoreTxt = this.add
      .text(276, 30, '0', {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#B45309',
      })
      .setOrigin(0.5);

    // 2D Side-Scroll Adventure Stage (y=62..208)
    this.buildWorldViewport(world, isBm);

    // Question Card (y=218..314)
    this.questionCard = this.add.container(GAME_W / 2, 266);
    const qGfx = this.add.graphics();
    qGfx.fillStyle(0x0f291e, 0.08);
    qGfx.fillRoundedRect(-175, -44, 350, 92, 18);
    qGfx.fillStyle(PALETTE.cardWhite, 1);
    qGfx.fillRoundedRect(-175, -47, 350, 92, 18);
    qGfx.lineStyle(2, PALETTE.cardBorder, 1);
    qGfx.strokeRoundedRect(-175, -47, 350, 92, 18);
    this.questionCard.add(qGfx);

    this.tagTxt = this.add
      .text(0, -30, '', {
        fontFamily: FONT_BODY,
        fontSize: '11.5px',
        fontStyle: 'bold',
        color: world.accentCss,
      })
      .setOrigin(0.5);
    this.questionCard.add(this.tagTxt);

    this.equationTxt = this.add
      .text(0, 0, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '34px',
        fontStyle: '800',
        color: PALETTE.ink,
      })
      .setOrigin(0.5);
    this.questionCard.add(this.equationTxt);

    this.typedSlotTxt = this.add
      .text(0, 29, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#0284C7',
      })
      .setOrigin(0.5);
    this.questionCard.add(this.typedSlotTxt);

    // Middle Coach Bar / Visual Hint Board (y=368, box 350x100)
    this.hintContainer = this.add.container(GAME_W / 2, 372).setVisible(false);
    this.coachBar = this.add.container(GAME_W / 2, 372);
    this.buildCoachBar();

    // Bottom Controls (y=432..674)
    this.controlsContainer = this.add.container(0, 0);

    this.renderCurrentEncounter();

    // Synchronous Keyboard & Numpad Listener
    attachSceneKeydown(this, (ev: KeyboardEvent) => {
      if (this.inputLocked) return;
      const key = ev.key;

      if (key.toLowerCase() === 'm') {
        this.ctrl.toggleMute();
        muteBtn.updateLabel();
        this.publishState();
        return;
      }
      if (key.toLowerCase() === 'n') {
        this.toggleInputStyle();
        return;
      }
      if (key.toLowerCase() === 'h') {
        this.revealProactiveHint();
        return;
      }
      if (key === 'Escape') {
        this.scene.start('AdventureMapScene');
        return;
      }

      if (this.ctrl.save.inputStyle === 'choices') {
        const choiceIdx = Number(key) - 1;
        if (key >= '1' && key <= '4' && this.choiceButtons[choiceIdx]) {
          ev.preventDefault();
          const target = this.choiceButtons[choiceIdx]!;
          this.handleAnswerAttempt(target.value, target.btn);
          return;
        }
      }

      if (/^[0-9]$/.test(key)) {
        ev.preventDefault();
        if (this.ctrl.save.inputStyle !== 'numpad') {
          this.ctrl.setInputStyle('numpad');
          this.typedBuffer = '';
          this.buildCoachBar();
          this.rebuildControls();
        }
        if (this.typedBuffer.length < 4) {
          this.typedBuffer += key;
          gameSfx.tap(this.ctrl.muted);
          this.refreshTypedSlot();
        }
        return;
      }

      if (key === 'Backspace' && this.ctrl.save.inputStyle === 'numpad') {
        ev.preventDefault();
        this.typedBuffer = this.typedBuffer.slice(0, -1);
        gameSfx.tap(this.ctrl.muted);
        this.refreshTypedSlot();
        return;
      }

      if (key === 'Enter' && this.ctrl.save.inputStyle === 'numpad') {
        ev.preventDefault();
        this.submitNumpadBuffer();
      }
    });
  }

  private buildWorldViewport(world: AdventureBiomeMeta, isBm: boolean): void {
    const stageX = 18;
    const stageY = 62;
    const stageW = GAME_W - 36;
    const stageH = 146;

    const bg = this.add.graphics();
    // Sky backdrop
    bg.fillStyle(world.skyHex, 1);
    bg.fillRoundedRect(stageX, stageY, stageW, stageH, 18);

    // Distant sunlit sun + clouds
    bg.fillStyle(0xfef08a, 0.85);
    bg.fillCircle(stageX + stageW - 44, stageY + 30, 18);
    bg.fillStyle(0xffffff, 0.85);
    bg.fillRoundedRect(stageX + 34, stageY + 18, 54, 16, 8);
    bg.fillRoundedRect(stageX + 168, stageY + 26, 66, 15, 8);

    // Rolling hills
    bg.fillStyle(world.hillHex, 0.65);
    bg.fillCircle(stageX + 75, stageY + stageH - 18, 66);
    bg.fillCircle(stageX + 210, stageY + stageH - 12, 74);
    bg.fillCircle(stageX + 318, stageY + stageH - 22, 58);

    // Ground band
    bg.fillStyle(world.groundHex, 1);
    bg.fillRoundedRect(stageX, stageY + stageH - 36, stageW, 36, {
      tl: 0,
      tr: 0,
      bl: 18,
      br: 18,
    });

    // Border frame
    bg.lineStyle(2, world.accentHex, 0.45);
    bg.strokeRoundedRect(stageX, stageY, stageW, stageH, 18);

    // Stepping stone indicators along the ground
    this.stepDotsGfx = this.add.graphics();

    // Biome name banner top-left of viewport
    this.add
      .text(stageX + 14, stageY + 12, isBm ? world.nameBm : world.nameEn, {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: PALETTE.ink,
        backgroundColor: '#FFFFFFCC',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0, 0);

    // Boss HP readout top-right of viewport
    this.bossHpTxt = this.add
      .text(stageX + stageW - 12, stageY + 12, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#9F1239',
        backgroundColor: '#FFFFFFDD',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(1, 0);

    // Hero Kira-Bot sprite
    this.heroContainer = this.buildHeroSprite(62, stageY + stageH - 52);
    this.shieldAura = this.add.graphics().setVisible(false);
    this.shieldAura.lineStyle(3, 0x38bdf8, 0.95);
    this.shieldAura.fillStyle(0x38bdf8, 0.25);
    this.shieldAura.fillCircle(0, 0, 32);
    this.shieldAura.strokeCircle(0, 0, 32);
    this.heroContainer.add(this.shieldAura);

    // Enemy / Boss container on right side
    this.enemyContainer = this.add.container(314, stageY + stageH - 56);
    this.redrawEnemySprite();
  }

  private buildHeroSprite(x: number, y: number): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    // Shadow
    g.fillStyle(0x0f291e, 0.25);
    g.fillEllipse(0, 22, 34, 9);
    // Body
    g.fillStyle(PALETTE.emerald, 1);
    g.fillRoundedRect(-18, -18, 36, 34, 11);
    // Antenna
    g.lineStyle(3, PALETTE.amber, 1);
    g.lineBetween(0, -18, 0, -27);
    g.fillStyle(PALETTE.gold, 1);
    g.fillCircle(0, -29, 4);
    // Visor
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(-12, -10, 24, 14, 5);
    // Eyes
    g.fillStyle(PALETTE.inkHex, 1);
    g.fillCircle(-5, -3, 2.6);
    g.fillCircle(6, -3, 2.6);
    c.add(g);

    if (!prefersReducedMotion()) {
      this.tweens.add({
        targets: c,
        y: y - 4,
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
    return c;
  }

  private redrawEnemySprite(): void {
    this.enemyContainer.removeAll(true);
    const g = this.add.graphics();
    const world = this.adv.world;

    // Ground shadow
    g.fillStyle(0x0f291e, 0.25);
    g.fillEllipse(0, 26, 48, 11);

    if (!this.adv.inBossPhase) {
      // Cute Math Totem Obstacle during trail steps 1..4
      g.fillStyle(0xf59e0b, 1);
      g.fillRoundedRect(-18, -22, 36, 44, 10);
      g.lineStyle(2.5, 0x78350f, 1);
      g.strokeRoundedRect(-18, -22, 36, 44, 10);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(0, -2, 11);
      this.enemyContainer.add(g);
      this.enemyContainer.add(
        this.add
          .text(0, -2, '?', {
            fontFamily: FONT_DISPLAY,
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#78350F',
          })
          .setOrigin(0.5)
      );
      return;
    }

    // Procedural Biome Boss (big expressive character!)
    const bodyCol = world.accentHex;
    g.fillStyle(bodyCol, 1);
    g.fillRoundedRect(-28, -26, 56, 48, 16);
    g.lineStyle(3, world.accentDarkHex, 1);
    g.strokeRoundedRect(-28, -26, 56, 48, 16);

    // Crown / Horns
    g.fillStyle(PALETTE.gold, 1);
    g.fillTriangle(-16, -26, -8, -40, 0, -26);
    g.fillTriangle(0, -26, 8, -40, 16, -26);

    // Expressive eyes
    g.fillStyle(0xffffff, 1);
    g.fillCircle(-10, -8, 7);
    g.fillCircle(10, -8, 7);
    g.fillStyle(PALETTE.inkHex, 1);
    g.fillCircle(-11, -8, 3.5);
    g.fillCircle(9, -8, 3.5);

    // Playful grin
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(-12, 6, 24, 8, 4);
    this.enemyContainer.add(g);

    const isBm = this.ctrl.lang === 'bm';
    this.enemyContainer.add(
      this.add
        .text(0, -49, isBm ? world.bossNameBm : world.bossNameEn, {
          fontFamily: FONT_BODY,
          fontSize: '10.5px',
          fontStyle: 'bold',
          color: '#FFFFFF',
          backgroundColor: world.accentCss,
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5)
    );
  }

  private refreshTrailVisuals(): void {
    const stageY = 62;
    const stageH = 146;
    const isBm = this.ctrl.lang === 'bm';

    // Stepping stone progress dots on the ground
    this.stepDotsGfx.clear();
    for (let i = 0; i < ADVENTURE_TRAIL_STEPS; i++) {
      const x = 62 + i * 44;
      const y = stageY + stageH - 18;
      const cleared = i < this.adv.trailStep;
      this.stepDotsGfx.fillStyle(cleared ? PALETTE.gold : 0xffffff, cleared ? 1 : 0.65);
      this.stepDotsGfx.fillCircle(x, y, 7);
    }

    // Move Hero smoothly along trail
    const targetX = this.adv.inBossPhase
      ? 194
      : 62 + Math.min(this.adv.trailStep, ADVENTURE_TRAIL_STEPS - 1) * 44;
    if (prefersReducedMotion()) {
      this.heroContainer.setX(targetX);
    } else {
      this.tweens.add({
        targets: this.heroContainer,
        x: targetX,
        duration: 280,
        ease: 'Back.easeOut',
      });
    }

    // Boss HP pill
    if (this.adv.inBossPhase) {
      const hearts = `${'❤️'.repeat(this.adv.bossHp)}${'🤍'.repeat(this.adv.bossMaxHp - this.adv.bossHp)}`;
      this.bossHpTxt.setText(`BOSS ${hearts}`);
      this.stagePillTxt.setText(isBm ? '⚔️ LAWAN BOSS!' : '⚔️ BOSS FIGHT!');
    } else {
      const stepNum = Math.min(this.adv.trailStep + 1, ADVENTURE_TRAIL_STEPS);
      this.bossHpTxt.setText(
        isBm ? `Laluan ${stepNum}/${ADVENTURE_TRAIL_STEPS}` : `Trail ${stepNum}/${ADVENTURE_TRAIL_STEPS}`
      );
      this.stagePillTxt.setText(isBm ? this.adv.world.nameBm : this.adv.world.nameEn);
    }

    this.redrawEnemySprite();
  }

  private buildCoachBar(): void {
    this.coachBar.removeAll(true);
    const isBm = this.ctrl.lang === 'bm';

    const bg = this.add.graphics();
    bg.fillStyle(PALETTE.softSurface, 1);
    bg.fillRoundedRect(-175, -42, 350, 84, 15);
    bg.lineStyle(1.5, PALETTE.cardBorder, 1);
    bg.strokeRoundedRect(-175, -42, 350, 84, 15);
    this.coachBar.add(bg);

    this.coachBar.add(
      this.add
        .text(
          0,
          -24,
          this.adv.inBossPhase
            ? isBm
              ? '⚡ Jawab tepat untuk serang Penjaga Boss!'
              : '⚡ Answer right to strike the Biome Boss!'
            : isBm
              ? '🛡️ Salah? Perisai Ilmu lindungi kamu + petunjuk!'
              : '🛡️ Miss? Knowledge Shield protects you + hint!',
          {
            fontFamily: FONT_BODY,
            fontSize: '11.5px',
            fontStyle: 'bold',
            color: PALETTE.mutedInk,
            align: 'center',
          }
        )
        .setOrigin(0.5)
    );

    const hintBtn = createTactileButton(this, {
      x: -86,
      y: 12,
      width: 158,
      height: 48,
      label: isBm ? '💡 Petunjuk Visual' : '💡 Visual Hint',
      fill: PALETTE.amberSoft,
      shadow: PALETTE.amber,
      textColor: '#78350F',
      fontSize: 13,
      radius: 13,
      onClick: () => this.revealProactiveHint(),
    });
    this.coachBar.add(hintBtn.container);

    const toggleLabel =
      this.ctrl.save.inputStyle === 'choices'
        ? isBm
          ? '⌨️ Pad Nombor'
          : '⌨️ Numpad'
        : isBm
          ? '🔘 4 Pilihan'
          : '🔘 4 Choices';
    const toggleBtn = createTactileButton(this, {
      x: 86,
      y: 12,
      width: 158,
      height: 48,
      label: toggleLabel,
      fill: PALETTE.skySoft,
      shadow: PALETTE.sky,
      textColor: '#0369A1',
      fontSize: 13,
      radius: 13,
      onClick: () => this.toggleInputStyle(),
    });
    this.coachBar.add(toggleBtn.container);
  }

  private toggleInputStyle(): void {
    gameSfx.tap(this.ctrl.muted);
    const next = this.ctrl.save.inputStyle === 'choices' ? 'numpad' : 'choices';
    this.ctrl.setInputStyle(next);
    this.typedBuffer = '';
    this.buildCoachBar();
    this.rebuildControls();
    this.refreshTypedSlot();
  }

  private revealProactiveHint(): void {
    gameSfx.tap(this.ctrl.muted);
    this.hintVisible = true;
    this.coachBar.setVisible(false);
    this.hintContainer.setVisible(true);
    drawVisualHintBoard(
      this,
      this.hintContainer,
      this.adv.base.currentQuestion.hint,
      350,
      104,
      this.ctrl.lang
    );
    this.publishState();
  }

  private renderCurrentEncounter(): void {
    const q = this.adv.base.currentQuestion;
    const isBm = this.ctrl.lang === 'bm';

    this.hintVisible = false;
    this.typedBuffer = '';
    this.hintContainer.setVisible(false);
    this.coachBar.setVisible(true);
    this.buildCoachBar();
    this.refreshTrailVisuals();

    this.scoreTxt.setText(String(this.adv.base.score));

    const comboTag = this.adv.base.streak >= 2 ? ` • 🔥 ×${this.adv.base.streak}` : '';
    const phaseTag = this.adv.inBossPhase
      ? isBm
        ? `⚔️ Serangan Boss (${this.adv.bossHp} HP)`
        : `⚔️ Boss Strike (${this.adv.bossHp} HP)`
      : isBm
        ? `Halangan ${this.adv.trailStep + 1}/${ADVENTURE_TRAIL_STEPS}`
        : `Step ${this.adv.trailStep + 1}/${ADVENTURE_TRAIL_STEPS}`;
    this.tagTxt.setText(`${phaseTag}${comboTag}`);
    this.equationTxt.setText(q.prompt);
    this.refreshTypedSlot();
    this.rebuildControls();

    const roundLabel = `${this.adv.base.questionIndex + 1}/${this.adv.base.totalQuestions}`;
    this.ctrl.callbacks.onScoreChange(this.adv.base.score, roundLabel);
    this.publishState();
    this.ctrl.announce(q.prompt);
  }

  private refreshTypedSlot(): void {
    const isBm = this.ctrl.lang === 'bm';
    if (this.ctrl.save.inputStyle === 'numpad') {
      const display = this.typedBuffer.length > 0 ? this.typedBuffer : '___';
      this.typedSlotTxt.setText(isBm ? `Jawapan: ${display}` : `Answer: ${display}`);
      this.typedSlotTxt.setVisible(true);
    } else {
      this.typedSlotTxt.setVisible(false);
    }
    this.publishState();
  }

  private rebuildControls(): void {
    this.controlsContainer.removeAll(true);
    this.choiceButtons = [];

    if (this.ctrl.save.inputStyle === 'choices') {
      const choices = this.adv.base.currentQuestion.choices;
      const positions = [
        { x: GAME_W / 2 - 90, y: 478 },
        { x: GAME_W / 2 + 90, y: 478 },
        { x: GAME_W / 2 - 90, y: 576 },
        { x: GAME_W / 2 + 90, y: 576 },
      ];
      choices.forEach((val, idx) => {
        const pos = positions[idx]!;
        const btn = createTactileButton(this, {
          x: pos.x,
          y: pos.y,
          width: 166,
          height: 84,
          label: String(val),
          subLabel: `[${idx + 1}]`,
          fill: PALETTE.cardWhite,
          shadow: PALETTE.cardBorder,
          textColor: PALETTE.ink,
          fontSize: 28,
          radius: 18,
          onClick: () => {
            if (this.inputLocked) return;
            this.handleAnswerAttempt(val, btn);
          },
        });
        this.controlsContainer.add(btn.container);
        this.choiceButtons.push({ value: val, btn });
      });
      return;
    }

    const isBm = this.ctrl.lang === 'bm';
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'];
    const btnW = 108;
    const btnH = 50;
    const gapX = 10;
    const gapY = 8;
    const startX = GAME_W / 2 - (btnW + gapX);
    const startY = 456;

    keys.forEach((k, idx) => {
      const row = Math.floor(idx / 3);
      const col = idx % 3;
      const x = startX + col * (btnW + gapX);
      const y = startY + row * (btnH + gapY);
      const isSubmit = k === '✓';
      const isBack = k === '⌫';
      const btn = createTactileButton(this, {
        x,
        y,
        width: btnW,
        height: btnH,
        label: isSubmit ? (isBm ? 'SEMAK ✓' : 'CHECK ✓') : k,
        fill: isSubmit ? PALETTE.emerald : isBack ? PALETTE.amberSoft : PALETTE.cardWhite,
        shadow: isSubmit ? PALETTE.emeraldDark : isBack ? PALETTE.amber : PALETTE.cardBorder,
        textColor: isSubmit ? '#FFFFFF' : isBack ? '#78350F' : PALETTE.ink,
        fontSize: isSubmit ? 15 : 22,
        radius: 14,
        onClick: () => {
          if (this.inputLocked) return;
          if (isSubmit) {
            this.submitNumpadBuffer();
          } else if (isBack) {
            this.typedBuffer = this.typedBuffer.slice(0, -1);
            gameSfx.tap(this.ctrl.muted);
            this.refreshTypedSlot();
          } else if (this.typedBuffer.length < 4) {
            this.typedBuffer += k;
            gameSfx.tap(this.ctrl.muted);
            this.refreshTypedSlot();
          }
        },
      });
      this.controlsContainer.add(btn.container);
    });
  }

  private submitNumpadBuffer(): void {
    if (this.typedBuffer.trim().length === 0) return;
    const parsed = Number.parseInt(this.typedBuffer, 10);
    if (Number.isNaN(parsed)) return;
    this.handleAnswerAttempt(parsed);
  }

  private fireStarBolt(onImpact: () => void): void {
    const bolt = this.add.image(this.heroContainer.x + 18, this.heroContainer.y - 4, 'px_star').setScale(1.3).setDepth(45);
    if (prefersReducedMotion()) {
      bolt.destroy();
      onImpact();
      return;
    }
    this.tweens.add({
      targets: bolt,
      x: this.enemyContainer.x,
      y: this.enemyContainer.y,
      angle: 360,
      duration: 210,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        bolt.destroy();
        onImpact();
      },
    });
  }

  private handleAnswerAttempt(value: number, clickedBtn?: TactileButton): void {
    if (this.inputLocked) return;
    const isBm = this.ctrl.lang === 'bm';
    const currentQ = this.adv.base.currentQuestion;
    const outcome = submitAdventureAnswer(this.adv, value);

    if (outcome.correct) {
      this.inputLocked = true;
      this.shieldActivatedLast = false;
      if (clickedBtn) {
        clickedBtn.setColors(PALETTE.emerald, PALETTE.emeraldDark, '#FFFFFF');
      }
      this.scoreTxt.setText(String(this.adv.base.score));

      if (outcome.bossDefeated) {
        gameSfx.result(3, this.ctrl.muted);
      } else if (outcome.enteredBossPhase) {
        gameSfx.levelUp(this.ctrl.muted);
      } else {
        gameSfx.correct(outcome.streak, this.ctrl.muted);
      }

      // Fire animated star bolt from Kira-Bot to Obstacle / Boss!
      this.fireStarBolt(() => {
        burstCelebration(
          this,
          this.enemyContainer.x,
          this.enemyContainer.y,
          outcome.bossDefeated ? 'victory' : outcome.hitBoss ? 'combo' : 'normal'
        );
        if (outcome.hitBoss) {
          gentleShake(this, 100, 0.004);
        }
        spawnFloatingText(
          this,
          GAME_W / 2,
          112,
          outcome.bossDefeated
            ? isBm
              ? '🏆 BOSS DIKALAHKAN!'
              : '🏆 BOSS DEFEATED!'
            : outcome.enteredBossPhase
              ? isBm
                ? '⚔️ PENJAGA BOSS MUNCUL!'
                : '⚔️ BOSS APPEARS!'
              : `+${outcome.pointsEarned}${outcome.streak >= 3 ? ` 🔥×${outcome.streak}` : ''}`,
          '#065534',
          19
        );
      });

      this.publishState();

      this.time.delayedCall(outcome.sessionFinished ? 700 : 480, () => {
        this.inputLocked = false;
        if (outcome.sessionFinished) {
          this.finishAdventure();
        } else {
          this.renderCurrentEncounter();
        }
      });
      return;
    }

    // Wrong answer: activate friendly Perisai Ilmu (Knowledge Shield) + Visual Hint!
    this.shieldActivatedLast = true;
    gameSfx.gentleHint(this.ctrl.muted);
    gentleShake(this, 110, 0.004);

    // Flash cyan shield bubble on Kira-Bot
    this.shieldAura.setVisible(true).setAlpha(1);
    this.time.delayedCall(650, () => {
      if (this.shieldAura && this.shieldAura.scene) {
        this.shieldAura.setVisible(false);
      }
    });

    if (clickedBtn) {
      clickedBtn.setColors(PALETTE.coralSoft, PALETTE.coral, '#9F1239');
      clickedBtn.setEnabled(false);
    }
    this.typedBuffer = '';
    this.refreshTypedSlot();

    this.hintVisible = true;
    this.coachBar.setVisible(false);
    this.hintContainer.setVisible(true);
    drawVisualHintBoard(
      this,
      this.hintContainer,
      currentQ.hint,
      350,
      104,
      this.ctrl.lang
    );

    if (outcome.revealAndAdvance) {
      this.inputLocked = true;
      spawnFloatingText(
        this,
        GAME_W / 2,
        112,
        isBm ? `🛡️ Jawapan: ${currentQ.answer}` : `🛡️ Answer: ${currentQ.answer}`,
        '#92400E',
        16
      );
      this.publishState();
      this.time.delayedCall(1100, () => {
        this.inputLocked = false;
        if (outcome.sessionFinished) {
          this.finishAdventure();
        } else {
          this.renderCurrentEncounter();
        }
      });
    } else {
      spawnFloatingText(
        this,
        GAME_W / 2,
        112,
        isBm ? '🛡️ Perisai Ilmu aktif! Lihat petunjuk' : '🛡️ Shield active! Check visual hint',
        '#0369A1',
        15
      );
      this.publishState();
    }
  }

  private finishAdventure(): void {
    const result = buildAdventureResult(this.adv);
    this.ctrl.recordAdventureResult(this.adv.world.id, result);
    this.ctrl.callbacks.onScoreChange(
      result.score,
      `${result.totalQuestions}/${result.totalQuestions}`
    );
    this.scene.start('ResultScene');
  }

  private publishState(): void {
    this.ctrl.publishSnapshot({
      scene: 'adventure-play',
      mode: this.adv.world.mode,
      score: this.adv.base.score,
      questionIndex: this.adv.base.questionIndex,
      totalQuestions: this.adv.base.totalQuestions,
      prompt: this.adv.base.currentQuestion.prompt,
      answer: this.adv.base.currentQuestion.answer,
      choices: this.adv.base.currentQuestion.choices,
      streak: this.adv.base.streak,
      adaptiveTier: this.adv.base.adaptiveTier,
      hintVisible: this.hintVisible,
      inputLocked: this.inputLocked,
      isRetry: this.adv.base.currentQuestion.isRetry,
      typedBuffer: this.typedBuffer,
      adventureWorld: this.adv.world.id,
      trailStep: this.adv.trailStep,
      bossHp: this.adv.bossHp,
      inBossPhase: this.adv.inBossPhase,
      shieldActivated: this.shieldActivatedLast,
    });
  }
}
