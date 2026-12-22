import Phaser from 'phaser';
import type { KiraCerdasController } from '../controller';
import {
  buildSessionResult,
  createSessionState,
  MODE_META,
  submitAnswer,
} from '../engine';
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
import type { SessionState } from '../types';
import {
  burstCelebration,
  drawVisualHintBoard,
  ensureProceduralTextures,
  gentleShake,
  spawnFloatingText,
} from '../vfx';

export class PlayScene extends Phaser.Scene {
  private ctrl!: KiraCerdasController;
  private session!: SessionState;
  private inputLocked = false;
  private hintVisible = false;
  private typedBuffer = '';

  // Persistent HUD elements
  private progressTxt!: Phaser.GameObjects.Text;
  private tierTxt!: Phaser.GameObjects.Text;
  private scoreTxt!: Phaser.GameObjects.Text;
  private progressFill!: Phaser.GameObjects.Graphics;
  private comboContainer!: Phaser.GameObjects.Container;
  private comboBg!: Phaser.GameObjects.Graphics;
  private comboTxt!: Phaser.GameObjects.Text;
  private retryPill!: Phaser.GameObjects.Container;

  // Question card
  private questionCard!: Phaser.GameObjects.Container;
  private modeTagTxt!: Phaser.GameObjects.Text;
  private equationTxt!: Phaser.GameObjects.Text;
  private typedSlotTxt!: Phaser.GameObjects.Text;

  // Middle zone: either idle coach bar OR visual hint board
  private hintContainer!: Phaser.GameObjects.Container;
  private coachBar!: Phaser.GameObjects.Container;
  private feedbackTxt!: Phaser.GameObjects.Text;

  // Dynamic input controls container (choices OR numpad)
  private controlsContainer!: Phaser.GameObjects.Container;
  private choiceButtons: { value: number; btn: TactileButton }[] = [];

  constructor() {
    super('PlayScene');
  }

  create(): void {
    this.ctrl = this.registry.get('controller') as KiraCerdasController;
    ensureProceduralTextures(this);
    drawBackdropPattern(this);

    this.inputLocked = false;
    this.hintVisible = false;
    this.typedBuffer = '';
    this.choiceButtons = [];

    this.session = createSessionState(
      this.ctrl.selectedMode,
      this.ctrl.selectedLevel,
      this.ctrl.save.weakQueue,
      10
    );
    this.ctrl.activeSession = this.session;

    const isBm = this.ctrl.lang === 'bm';

    // Top HUD Bar
    createTactileButton(this, {
      x: 34,
      y: 34,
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
        this.scene.start('SelectScene');
      },
    });

    const muteBtn = createMuteButton(
      this,
      GAME_W - 34,
      34,
      () => this.ctrl.muted,
      () => {
        this.ctrl.toggleMute();
        gameSfx.tap(this.ctrl.muted);
        this.publishState();
      }
    );

    // Center HUD pills: Progress + Tier + Score
    const hudBg = this.add.graphics();
    hudBg.fillStyle(PALETTE.cardWhite, 1);
    hudBg.fillRoundedRect(66, 12, GAME_W - 132, 44, 14);
    hudBg.lineStyle(1.5, PALETTE.cardBorder, 1);
    hudBg.strokeRoundedRect(66, 12, GAME_W - 132, 44, 14);

    this.progressTxt = this.add
      .text(106, 34, '1/10', {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: PALETTE.ink,
      })
      .setOrigin(0.5);

    this.tierTxt = this.add
      .text(195, 34, isBm ? 'Aras 1' : 'Tier 1', {
        fontFamily: FONT_BODY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#065534',
      })
      .setOrigin(0.5);

    this.scoreTxt = this.add
      .text(286, 34, '0', {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#B45309',
      })
      .setOrigin(0.5);

    // Progress Bar Track
    const barTrack = this.add.graphics();
    barTrack.fillStyle(PALETTE.cardBorder, 0.7);
    barTrack.fillRoundedRect(20, 68, GAME_W - 40, 10, 5);
    this.progressFill = this.add.graphics();

    // Combo Streak Badge & Retry Badge row (y=96)
    this.comboContainer = this.add.container(GAME_W / 2, 96).setVisible(false);
    this.comboBg = this.add.graphics();
    this.comboContainer.add(this.comboBg);
    this.comboTxt = this.add
      .text(0, 0, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#FFFFFF',
      })
      .setOrigin(0.5);
    this.comboContainer.add(this.comboTxt);

    this.retryPill = this.add.container(86, 96).setVisible(false);
    const retryBg = this.add.graphics();
    retryBg.fillStyle(PALETTE.purpleSoft, 1);
    retryBg.fillRoundedRect(-64, -12, 128, 24, 12);
    retryBg.lineStyle(1, PALETTE.purple, 0.6);
    retryBg.strokeRoundedRect(-64, -12, 128, 24, 12);
    this.retryPill.add(retryBg);
    this.retryPill.add(
      this.add
        .text(0, 0, isBm ? '↻ Ulang Latih' : '↻ Review', {
          fontFamily: FONT_BODY,
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#5B21B6',
        })
        .setOrigin(0.5)
    );

    // Main Question Card (y=118..252)
    this.questionCard = this.add.container(GAME_W / 2, 184);
    const qCardGfx = this.add.graphics();
    qCardGfx.fillStyle(0x0f291e, 0.08);
    qCardGfx.fillRoundedRect(-175, -62, 350, 132, 22);
    qCardGfx.fillStyle(PALETTE.cardWhite, 1);
    qCardGfx.fillRoundedRect(-175, -66, 350, 132, 22);
    qCardGfx.lineStyle(2, PALETTE.cardBorder, 1);
    qCardGfx.strokeRoundedRect(-175, -66, 350, 132, 22);
    this.questionCard.add(qCardGfx);

    this.modeTagTxt = this.add
      .text(0, -44, '', {
        fontFamily: FONT_BODY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#065534',
      })
      .setOrigin(0.5);
    this.questionCard.add(this.modeTagTxt);

    this.equationTxt = this.add
      .text(0, 2, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '40px',
        fontStyle: '800',
        color: PALETTE.ink,
      })
      .setOrigin(0.5);
    this.questionCard.add(this.equationTxt);

    this.typedSlotTxt = this.add
      .text(0, 44, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#0284C7',
      })
      .setOrigin(0.5);
    this.questionCard.add(this.typedSlotTxt);

    // Visual Hint Board (y=334, box 350x136) — shown on wrong answer or hint tap
    this.hintContainer = this.add.container(GAME_W / 2, 334).setVisible(false);

    // Coach / Mode-Toggle Bar (shown when hint is hidden)
    this.coachBar = this.add.container(GAME_W / 2, 334);
    this.buildCoachBar();

    // Controls container (y=414..668)
    this.controlsContainer = this.add.container(0, 0);

    // Render initial question
    this.renderCurrentQuestion();

    // Physical Keyboard & Numpad Support (Desktop / Chromebook)
    const onKeyDown = (ev: KeyboardEvent) => {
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

      if (this.ctrl.save.inputStyle === 'choices') {
        // 1-4 picks choice directly; typing other digits switches cleanly to numpad!
        const choiceIdx = Number(key) - 1;
        if (key >= '1' && key <= '4' && this.choiceButtons[choiceIdx]) {
          ev.preventDefault();
          const target = this.choiceButtons[choiceIdx]!;
          this.handleAnswerAttempt(target.value, target.btn);
          return;
        }
      }

      // Numpad / Digit typing (works directly in Numpad mode)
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
    };

    attachSceneKeydown(this, onKeyDown);
  }

  private buildCoachBar(): void {
    this.coachBar.removeAll(true);
    const isBm = this.ctrl.lang === 'bm';

    const bg = this.add.graphics();
    bg.fillStyle(PALETTE.softSurface, 1);
    bg.fillRoundedRect(-175, -56, 350, 112, 16);
    bg.lineStyle(1.5, PALETTE.cardBorder, 1);
    bg.strokeRoundedRect(-175, -56, 350, 112, 16);
    this.coachBar.add(bg);

    this.feedbackTxt = this.add
      .text(0, -28, isBm ? 'Pilih jawapan tepat atau guna Pad Nombor!' : 'Pick the right answer or use Numpad!', {
        fontFamily: FONT_BODY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: PALETTE.ink,
        align: 'center',
        wordWrap: { width: 324 },
      })
      .setOrigin(0.5);
    this.coachBar.add(this.feedbackTxt);

    // Proactive Visual Hint button (>=48px tall)
    const hintBtn = createTactileButton(this, {
      x: -86,
      y: 22,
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

    // Input Mode Toggle button (>=48px tall)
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
      y: 22,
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
    this.publishState();
  }

  private revealProactiveHint(): void {
    gameSfx.tap(this.ctrl.muted);
    this.hintVisible = true;
    this.coachBar.setVisible(false);
    this.hintContainer.setVisible(true);
    drawVisualHintBoard(
      this,
      this.hintContainer,
      this.session.currentQuestion.hint,
      350,
      132,
      this.ctrl.lang
    );
    this.publishState();
  }

  private renderCurrentQuestion(): void {
    const q = this.session.currentQuestion;
    const isBm = this.ctrl.lang === 'bm';
    const modeMeta = MODE_META[q.op];

    this.hintVisible = false;
    this.typedBuffer = '';
    this.hintContainer.setVisible(false);
    this.coachBar.setVisible(true);
    this.buildCoachBar();

    // Update HUD
    const qNum = Math.min(this.session.questionIndex + 1, this.session.totalQuestions);
    this.progressTxt.setText(`${qNum}/${this.session.totalQuestions}`);
    this.tierTxt.setText(isBm ? `Aras ${this.session.adaptiveTier}` : `Tier ${this.session.adaptiveTier}`);
    this.scoreTxt.setText(String(this.session.score));

    // Progress bar fill
    this.progressFill.clear();
    const fillRatio = Math.max(0.06, this.session.questionIndex / this.session.totalQuestions);
    this.progressFill.fillStyle(PALETTE.emerald, 1);
    this.progressFill.fillRoundedRect(20, 68, (GAME_W - 40) * fillRatio, 10, 5);

    // Retry badge
    this.retryPill.setVisible(q.isRetry);

    // Combo badge
    this.refreshComboBadge();

    // Question card text
    const sifirTag = q.sifirTable ? ` • Sifir ${q.sifirTable}` : '';
    this.modeTagTxt.setText(`${isBm ? modeMeta.labelBm : modeMeta.labelEn}${sifirTag}`);
    this.equationTxt.setText(q.prompt);
    this.refreshTypedSlot();

    // Gentle card entrance pop
    if (!prefersReducedMotion()) {
      this.questionCard.setScale(0.95);
      this.tweens.add({
        targets: this.questionCard,
        scale: 1,
        duration: 180,
        ease: 'Back.easeOut',
      });
    }

    this.rebuildControls();

    const roundLabel = `${qNum}/${this.session.totalQuestions}`;
    this.ctrl.callbacks.onScoreChange(this.session.score, roundLabel);
    this.publishState();
    this.ctrl.announce(q.prompt);
  }

  private refreshComboBadge(): void {
    if (this.session.streak >= 2) {
      this.comboContainer.setVisible(true);
      const isHigh = this.session.streak >= 5;
      this.comboBg.clear();
      this.comboBg.fillStyle(isHigh ? PALETTE.coral : PALETTE.amber, 1);
      this.comboBg.fillRoundedRect(-64, -12, 128, 24, 12);
      this.comboTxt.setText(`🔥 ${this.ctrl.lang === 'bm' ? 'KOMBO' : 'COMBO'} ×${this.session.streak}`);
      if (!prefersReducedMotion()) {
        this.comboContainer.setScale(1.18);
        this.tweens.add({
          targets: this.comboContainer,
          scale: 1,
          duration: 220,
          ease: 'Back.easeOut',
        });
      }
    } else {
      this.comboContainer.setVisible(false);
    }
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
      this.buildChoicesGrid();
    } else {
      this.buildNumpadGrid();
    }
  }

  private buildChoicesGrid(): void {
    const choices = this.session.currentQuestion.choices;
    const btnW = 166;
    const btnH = 86;
    const positions = [
      { x: GAME_W / 2 - 90, y: 468 },
      { x: GAME_W / 2 + 90, y: 468 },
      { x: GAME_W / 2 - 90, y: 568 },
      { x: GAME_W / 2 + 90, y: 568 },
    ];

    choices.forEach((val, idx) => {
      const pos = positions[idx]!;
      const btn = createTactileButton(this, {
        x: pos.x,
        y: pos.y,
        width: btnW,
        height: btnH,
        label: String(val),
        subLabel: `[${idx + 1}]`,
        fill: PALETTE.cardWhite,
        shadow: PALETTE.cardBorder,
        textColor: PALETTE.ink,
        fontSize: 30,
        radius: 18,
        onClick: () => {
          if (this.inputLocked) return;
          this.handleAnswerAttempt(val, btn);
        },
      });
      this.controlsContainer.add(btn.container);
      this.choiceButtons.push({ value: val, btn });
    });

    // Subtle bottom tip
    const isBm = this.ctrl.lang === 'bm';
    this.controlsContainer.add(
      this.add
        .text(
          GAME_W / 2,
          644,
          isBm ? 'Kekunci 1–4 pilih jawapan • Taip nombor untuk Pad Nombor' : 'Keys 1–4 pick choice • Type digits for Numpad',
          {
            fontFamily: FONT_BODY,
            fontSize: '11px',
            fontStyle: '600',
            color: PALETTE.mutedInk,
          }
        )
        .setOrigin(0.5)
    );
  }

  private buildNumpadGrid(): void {
    const isBm = this.ctrl.lang === 'bm';
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'];
    const btnW = 108;
    const btnH = 52;
    const gapX = 10;
    const gapY = 8;
    const startX = GAME_W / 2 - (btnW + gapX);
    const startY = 442;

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

  private handleAnswerAttempt(value: number, clickedBtn?: TactileButton): void {
    if (this.inputLocked) return;
    const isBm = this.ctrl.lang === 'bm';
    const currentQ = this.session.currentQuestion;
    const outcome = submitAnswer(this.session, value);

    if (outcome.correct) {
      this.inputLocked = true;
      if (clickedBtn) {
        clickedBtn.setColors(PALETTE.emerald, PALETTE.emeraldDark, '#FFFFFF');
      }
      this.scoreTxt.setText(String(this.session.score));
      this.refreshComboBadge();

      // Juice: sound + pixelfx burst + floating points
      if (outcome.leveledUp) {
        gameSfx.levelUp(this.ctrl.muted);
        spawnFloatingText(
          this,
          GAME_W / 2,
          104,
          isBm ? `NAIK ARAS ${this.session.adaptiveTier}! ⬆` : `TIER ${this.session.adaptiveTier} UP! ⬆`,
          '#0284C7',
          19
        );
      } else {
        gameSfx.correct(outcome.streak, this.ctrl.muted);
      }

      burstCelebration(
        this,
        GAME_W / 2,
        152,
        outcome.streak >= 3 ? 'combo' : 'normal'
      );
      spawnFloatingText(
        this,
        GAME_W / 2,
        122,
        `+${outcome.pointsEarned}${outcome.streak >= 3 ? `  🔥×${outcome.streak}` : ''}`,
        '#087246',
        22
      );

      this.ctrl.announce(
        isBm ? `Betul! Tambah ${outcome.pointsEarned} mata.` : `Correct! Plus ${outcome.pointsEarned} points.`
      );
      this.publishState();

      this.time.delayedCall(outcome.sessionFinished ? 550 : 420, () => {
        this.inputLocked = false;
        if (outcome.sessionFinished) {
          this.finishSession();
        } else {
          this.renderCurrentQuestion();
        }
      });
      return;
    }

    // Wrong answer: gentle response + show visual hint (never harsh!)
    gameSfx.gentleHint(this.ctrl.muted);
    gentleShake(this, 115, 0.004);
    this.refreshComboBadge();

    if (clickedBtn) {
      clickedBtn.setColors(PALETTE.coralSoft, PALETTE.coral, '#9F1239');
      clickedBtn.setEnabled(false);
    }
    this.typedBuffer = '';
    this.refreshTypedSlot();

    // Always show the visual hint diagram on mistake
    this.hintVisible = true;
    this.coachBar.setVisible(false);
    this.hintContainer.setVisible(true);
    drawVisualHintBoard(
      this,
      this.hintContainer,
      currentQ.hint,
      350,
      132,
      this.ctrl.lang
    );

    if (outcome.revealAndAdvance) {
      this.inputLocked = true;
      spawnFloatingText(
        this,
        GAME_W / 2,
        118,
        isBm ? `Jawapan: ${currentQ.answer} (Akan diulang)` : `Answer: ${currentQ.answer} (Will review)`,
        '#B45309',
        16
      );
      this.ctrl.announce(
        isBm
          ? `Jawapan tepat ialah ${currentQ.answer}. Soalan disimpan untuk ulangan.`
          : `The answer is ${currentQ.answer}. Saved for review.`
      );
      this.publishState();

      this.time.delayedCall(1250, () => {
        this.inputLocked = false;
        if (outcome.sessionFinished) {
          this.finishSession();
        } else {
          this.renderCurrentQuestion();
        }
      });
    } else {
      spawnFloatingText(
        this,
        GAME_W / 2,
        118,
        isBm ? 'Cuba lihat petunjuk! 💡' : 'Check the visual hint! 💡',
        '#B45309',
        16
      );
      this.ctrl.announce(
        isBm ? `Belum tepat. Lihat petunjuk: ${currentQ.hint.captionBm}` : `Try again. Hint: ${currentQ.hint.captionEn}`
      );
      this.publishState();
    }
  }

  private finishSession(): void {
    const result = buildSessionResult(this.session);
    this.ctrl.recordResult(result);
    this.ctrl.callbacks.onScoreChange(result.score, `${result.totalQuestions}/${result.totalQuestions}`);
    this.scene.start('ResultScene');
  }

  private publishState(): void {
    this.ctrl.publishSnapshot({
      scene: 'play',
      score: this.session.score,
      questionIndex: this.session.questionIndex,
      totalQuestions: this.session.totalQuestions,
      prompt: this.session.currentQuestion.prompt,
      answer: this.session.currentQuestion.answer,
      choices: this.session.currentQuestion.choices,
      streak: this.session.streak,
      adaptiveTier: this.session.adaptiveTier,
      hintVisible: this.hintVisible,
      inputLocked: this.inputLocked,
      isRetry: this.session.currentQuestion.isRetry,
      typedBuffer: this.typedBuffer,
    });
  }
}
