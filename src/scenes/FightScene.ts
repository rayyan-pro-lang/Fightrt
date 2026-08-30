import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y, P1_CONTROLS, P2_CONTROLS } from '../game/constants';
import { RAMI_DEFINITION, YASSIN_DEFINITION } from '../fighters/fighterDefinitions';
import { Fighter } from '../fighters/Fighter';
import { StageRenderer } from '../stages/StageRenderer';
import { HealthBar } from '../ui/HealthBar';
import { RoundTimer } from '../ui/RoundTimer';
import { FightAnnouncement } from '../ui/FightAnnouncement';
import { RoundManager } from '../combat/RoundManager';
import { HitboxSystem } from '../combat/HitboxSystem';
import { SoundManager } from '../audio/SoundManager';
import { CustomizationManager } from '../customization/CustomizationManager';
import { FighterCustomization } from '../customization/customizationTypes';
import { FighterImageImporter } from '../customization/image-import/FighterImageImporter';

export class FightScene extends Phaser.Scene {
  private stageRenderer!: StageRenderer;
  private p1!: Fighter;
  private p2!: Fighter;
  private p1HealthBar!: HealthBar;
  private p2HealthBar!: HealthBar;
  private roundTimer!: RoundTimer;
  private announcement!: FightAnnouncement;
  private roundManager!: RoundManager;
  private hitboxSystem!: HitboxSystem;

  private p1Custom?: FighterCustomization;
  private p2Custom?: FighterCustomization;

  // Keyboard keys map
  private keys: { [key: string]: Phaser.Input.Keyboard.Key } = {};

  // Flow flags
  private canFightersAct: boolean = false;
  private isRoundEnding: boolean = false;
  private isPaused: boolean = false;
  private pauseContainer: Phaser.GameObjects.Container | null = null;
  private hitStopTimer: number = 0;

  constructor() {
    super('FightScene');
  }

  public init(data?: { p1Custom?: FighterCustomization; p2Custom?: FighterCustomization }): void {
    const manager = CustomizationManager.getInstance();
    this.p1Custom = data?.p1Custom || manager.getP1Customization();
    this.p2Custom = data?.p2Custom || manager.getP2Customization();
  }

  public create(): void {
    const width = GAME_WIDTH;
    const height = GAME_HEIGHT;

    const manager = CustomizationManager.getInstance();
    if (!this.p1Custom) this.p1Custom = manager.getP1Customization();
    if (!this.p2Custom) this.p2Custom = manager.getP2Customization();

    this.roundManager = new RoundManager(2); // Best of 3
    this.hitboxSystem = new HitboxSystem();
    this.isRoundEnding = false;
    this.isPaused = false;
    this.hitStopTimer = 0;

    // Render Stage
    this.stageRenderer = new StageRenderer(this);

    // Setup Keyboard Keys
    this.setupKeys();

    // Spawn Fighters with Customization
    const p1StartX = width * 0.28;
    const p2StartX = width * 0.72;

    this.p1 = new Fighter(
      this,
      p1StartX,
      GROUND_Y,
      RAMI_DEFINITION,
      P1_CONTROLS,
      'p1',
      true,
      this.p1Custom
    );

    this.p2 = new Fighter(
      this,
      p2StartX,
      GROUND_Y,
      YASSIN_DEFINITION,
      P2_CONTROLS,
      'p2',
      false,
      this.p2Custom
    );

    this.p1.setOpponent(this.p2);
    this.p2.setOpponent(this.p1);

    // Setup HUD with custom styling
    const hudBarWidth = width * 0.38;
    const hudBarHeight = 24;

    this.p1HealthBar = new HealthBar(
      this,
      40,
      45,
      hudBarWidth,
      hudBarHeight,
      RAMI_DEFINITION,
      true,
      this.p1Custom
    );

    this.p2HealthBar = new HealthBar(
      this,
      width - 40 - hudBarWidth,
      45,
      hudBarWidth,
      hudBarHeight,
      YASSIN_DEFINITION,
      false,
      this.p2Custom
    );

    this.roundTimer = new RoundTimer(this, width / 2, 57);
    this.announcement = new FightAnnouncement(this);

    // Pause Key listener (Escape)
    const escKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    if (escKey) {
      escKey.on('down', () => {
        this.togglePause();
      });
    }

    // Top HUD buttons (Pause & Sound)
    this.createHeaderButtons(width);

    // Bottom Geometric Footer HUD
    this.createFooterControlsBar(width, height);

    // Ensure custom imported textures are synchronized in background
    FighterImageImporter.getInstance().syncTextureToScene(this, 'rami').then(() => {
      this.p1?.refreshCustomTexture();
    });
    FighterImageImporter.getInstance().syncTextureToScene(this, 'yassin').then(() => {
      this.p2?.refreshCustomTexture();
    });

    // Start First Round
    this.startRoundFlow();
  }

  private createFooterControlsBar(width: number, height: number): void {
    const footer = this.add.container(0, height - 34);
    footer.setDepth(90);

    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.65);
    bg.fillRect(0, 0, width, 34);
    bg.lineStyle(1, 0xffffff, 0.15);
    bg.strokeLineShape(new Phaser.Geom.Line(0, 0, width, 0));
    footer.add(bg);

    // P1 Info
    const p1Info = this.add.text(
      24,
      17,
      'P1 (RAMI):  [W,A,S,D] Move/Jump/Block  •  [F,G,H] Punch/Kick/Special',
      {
        fontFamily: 'monospace, Cairo, sans-serif',
        fontSize: '13px',
        color: '#a29bfe',
        fontStyle: 'bold',
      }
    ).setOrigin(0, 0.5);
    footer.add(p1Info);

    // P2 Info
    const p2Info = this.add.text(
      width - 24,
      17,
      'P2 (YASSIN):  [ARROWS] Move/Jump/Block  •  [J,K,L] Punch/Kick/Special',
      {
        fontFamily: 'monospace, Cairo, sans-serif',
        fontSize: '13px',
        color: '#26de81',
        fontStyle: 'bold',
      }
    ).setOrigin(1, 0.5);
    footer.add(p2Info);
  }

  private setupKeys(): void {
    const keyCodes = [
      'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyH',
      'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyJ', 'KeyK', 'KeyL',
    ];

    if (this.input.keyboard) {
      keyCodes.forEach((code) => {
        const phaserCode = this.mapCodeToPhaserKey(code);
        if (phaserCode) {
          this.keys[code] = this.input.keyboard!.addKey(phaserCode);
        }
      });
    }
  }

  private mapCodeToPhaserKey(code: string): number | null {
    const map: Record<string, number> = {
      KeyA: Phaser.Input.Keyboard.KeyCodes.A,
      KeyD: Phaser.Input.Keyboard.KeyCodes.D,
      KeyW: Phaser.Input.Keyboard.KeyCodes.W,
      KeyS: Phaser.Input.Keyboard.KeyCodes.S,
      KeyF: Phaser.Input.Keyboard.KeyCodes.F,
      KeyG: Phaser.Input.Keyboard.KeyCodes.G,
      KeyH: Phaser.Input.Keyboard.KeyCodes.H,
      ArrowLeft: Phaser.Input.Keyboard.KeyCodes.LEFT,
      ArrowRight: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      ArrowUp: Phaser.Input.Keyboard.KeyCodes.UP,
      ArrowDown: Phaser.Input.Keyboard.KeyCodes.DOWN,
      KeyJ: Phaser.Input.Keyboard.KeyCodes.J,
      KeyK: Phaser.Input.Keyboard.KeyCodes.K,
      KeyL: Phaser.Input.Keyboard.KeyCodes.L,
    };
    return map[code] || null;
  }

  public update(time: number, delta: number): void {
    if (!this.p1 || !this.p2 || !this.p1HealthBar || !this.p2HealthBar || !this.roundManager) return;
    if (this.isPaused) return;

    // Hit-stop freeze frame handling
    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= delta;
      return;
    }

    // Update fighters physics & animation
    this.p1.update(time, delta);
    this.p2.update(time, delta);

    // Pushbox separation to prevent fighters from passing through each other
    this.handlePushboxCollision();

    // Handle inputs
    this.p1.handleInput(this.keys, this.canFightersAct);
    this.p2.handleInput(this.keys, this.canFightersAct);

    // Combat Hitbox vs Hurtbox checks
    if (this.canFightersAct && !this.isRoundEnding) {
      this.checkCombatCollisions();
    }

    // Update HUD bars & timers
    this.p1HealthBar.update(delta);
    this.p2HealthBar.update(delta);

    if (this.canFightersAct && !this.isRoundEnding) {
      const timeUp = this.roundManager.tickTimer(delta / 1000);
      this.roundTimer.setTime(this.roundManager.getTimeRemaining());

      if (timeUp) {
        this.handleRoundEnd('time');
      } else if (this.p1.currentHealth <= 0 || this.p2.currentHealth <= 0) {
        this.handleRoundEnd('ko');
      }
    }
  }

  private handlePushboxCollision(): void {
    const minDistance = 55;
    const dx = this.p2.x - this.p1.x;

    if (Math.abs(dx) < minDistance) {
      const push = (minDistance - Math.abs(dx)) / 2;
      if (dx > 0) {
        this.p1.x = Math.max(40, this.p1.x - push);
        this.p2.x = Math.min(GAME_WIDTH - 40, this.p2.x + push);
      } else {
        this.p1.x = Math.min(GAME_WIDTH - 40, this.p1.x + push);
        this.p2.x = Math.max(40, this.p2.x - push);
      }
    }
  }

  private checkCombatCollisions(): void {
    // Check P1 attack -> P2 hurtbox
    const p1Attack = this.p1.getActiveAttackHitbox();
    if (p1Attack && !this.hitboxSystem.hasHitTarget(p1Attack.instanceId, 'p2')) {
      const p2Hurtbox = this.p2.getHurtbox();
      if (HitboxSystem.checkIntersection(p1Attack.rect, p2Hurtbox)) {
        this.hitboxSystem.recordHit(p1Attack.instanceId, 'p2');
        const hitPoint = HitboxSystem.calculateHitPoint(p1Attack.rect, p2Hurtbox);
        const hitEvent = this.p2.takeHit(p1Attack.attack, this.p1.facingRight, hitPoint.x, hitPoint.y);
        this.p2HealthBar.setHealth(this.p2.currentHealth);
        this.triggerHitEffects(hitEvent);
      }
    }

    // Check P2 attack -> P1 hurtbox
    const p2Attack = this.p2.getActiveAttackHitbox();
    if (p2Attack && !this.hitboxSystem.hasHitTarget(p2Attack.instanceId, 'p1')) {
      const p1Hurtbox = this.p1.getHurtbox();
      if (HitboxSystem.checkIntersection(p2Attack.rect, p1Hurtbox)) {
        this.hitboxSystem.recordHit(p2Attack.instanceId, 'p1');
        const hitPoint = HitboxSystem.calculateHitPoint(p2Attack.rect, p1Hurtbox);
        const hitEvent = this.p1.takeHit(p2Attack.attack, this.p2.facingRight, hitPoint.x, hitPoint.y);
        this.p1HealthBar.setHealth(this.p1.currentHealth);
        this.triggerHitEffects(hitEvent);
      }
    }
  }

  private triggerHitEffects(hit: {
    attackType: string;
    blocked: boolean;
    hitPointX: number;
    hitPointY: number;
  }): void {
    // Hit stop (freeze frame for punch/kick/special)
    this.hitStopTimer = hit.attackType === 'special' ? 100 : hit.attackType === 'kick' ? 70 : 45;

    // Camera Shake
    const intensity = hit.attackType === 'special' ? 0.015 : hit.attackType === 'kick' ? 0.008 : 0.004;
    this.cameras.main.shake(120, intensity);

    // Particle Sparks
    const sparkCount = hit.attackType === 'special' ? 18 : 8;
    for (let i = 0; i < sparkCount; i++) {
      const spark = this.add.image(hit.hitPointX, hit.hitPointY, 'hit_spark');
      spark.setDepth(150);
      const angle = Phaser.Math.Between(0, 360);
      const speed = Phaser.Math.Between(100, 300);
      const vx = Math.cos(Phaser.Math.DegToRad(angle)) * speed;
      const vy = Math.sin(Phaser.Math.DegToRad(angle)) * speed;

      this.tweens.add({
        targets: spark,
        x: hit.hitPointX + vx * 0.2,
        y: hit.hitPointY + vy * 0.2,
        alpha: 0,
        scale: { from: 1.5, to: 0.2 },
        duration: Phaser.Math.Between(180, 300),
        onComplete: () => {
          spark.destroy();
        },
      });
    }

    // Flash ring on hit point
    const flash = this.add.image(hit.hitPointX, hit.hitPointY, 'hit_flash');
    flash.setDepth(149);
    flash.setScale(hit.attackType === 'special' ? 1.5 : 1.0);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      scale: flash.scale * 1.8,
      duration: 150,
      onComplete: () => {
        flash.destroy();
      },
    });
  }

  private startRoundFlow(): void {
    this.canFightersAct = false;
    this.isRoundEnding = false;
    this.hitboxSystem.clear();

    const roundTitle = this.roundManager.getRoundAnnouncementText();
    SoundManager.getInstance().playRoundStart();

    this.announcement.showAnnouncement(roundTitle, '', 1400, () => {
      this.announcement.showAnnouncement('قاتل !', 'FIGHT!', 900, () => {
        this.canFightersAct = true;
        this.roundManager.startRound();
      });
    });
  }

  private handleRoundEnd(reason: 'ko' | 'time'): void {
    if (this.isRoundEnding) return;
    this.isRoundEnding = true;
    this.canFightersAct = false;
    this.roundManager.pauseTimer();

    const result = this.roundManager.endRound(this.p1.currentHealth, this.p2.currentHealth);

    // Update Round Wins tokens on HUD
    this.p1HealthBar.setWins(this.roundManager.getP1Wins());
    this.p2HealthBar.setWins(this.roundManager.getP2Wins());

    const mainBanner = reason === 'ko' ? 'ضربة قاضية !' : 'انتهى الوقت !';
    const subBanner = reason === 'ko' ? 'K.O.' : 'TIME UP!';

    this.announcement.showAnnouncement(mainBanner, subBanner, 1600, () => {
      let winnerName = 'تعادل في هذه الجولة!';
      if (result.winnerId === 'p1') {
        winnerName = 'فوز رامي بالجولة !';
        this.p1.stateMachine.forceState('winning');
        this.p2.stateMachine.forceState('losing');
      } else if (result.winnerId === 'p2') {
        winnerName = 'فوز ياسين بالجولة !';
        this.p2.stateMachine.forceState('winning');
        this.p1.stateMachine.forceState('losing');
      }

      this.announcement.showAnnouncement(winnerName, '', 1800, () => {
        if (this.roundManager.isMatchOver()) {
          // Finish match -> go to ResultScene
          SoundManager.getInstance().playVictory();
          this.scene.start('ResultScene', {
            matchSummary: this.roundManager.getMatchSummary(),
          });
        } else {
          // Prepare next round
          this.roundManager.advanceToNextRound();
          this.resetFightersForNextRound();
          this.startRoundFlow();
        }
      });
    });
  }

  private resetFightersForNextRound(): void {
    const width = GAME_WIDTH;
    this.p1.resetForNewRound(width * 0.28, GROUND_Y, true);
    this.p2.resetForNewRound(width * 0.72, GROUND_Y, false);
    this.p1HealthBar.reset(this.p1.definition.maxHealth);
    this.p2HealthBar.reset(this.p2.definition.maxHealth);
    this.roundTimer.setTime(this.roundManager.getTimeRemaining());
  }

  public togglePause(): void {
    if (this.isRoundEnding) return;
    this.isPaused = !this.isPaused;

    if (this.isPaused) {
      this.showPauseMenu();
    } else {
      this.hidePauseMenu();
    }
  }

  private showPauseMenu(): void {
    if (this.pauseContainer) {
      this.pauseContainer.destroy();
    }

    const width = GAME_WIDTH;
    const height = GAME_HEIGHT;

    this.pauseContainer = this.add.container(width / 2, height / 2);
    this.pauseContainer.setDepth(300);

    const dimBg = this.add.graphics();
    dimBg.fillStyle(0x000000, 0.75);
    dimBg.fillRect(-width / 2, -height / 2, width, height);
    this.pauseContainer.add(dimBg);

    const box = this.add.graphics();
    box.fillStyle(0x2d3436, 0.98);
    box.fillRoundedRect(-180, -180, 360, 360, 10);
    box.lineStyle(2, 0x6c5ce7, 1);
    box.strokeRoundedRect(-180, -180, 360, 360, 10);
    this.pauseContainer.add(box);

    const title = this.add.text(0, -135, 'إيقاف مؤقت  ⏸️', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '28px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    this.pauseContainer.add(title);

    // Resume Button
    this.createPauseButton(0, -75, 'استئناف القتال ▶️', 0x6c5ce7, () => {
      this.togglePause();
    });

    // Customization Button
    this.createPauseButton(0, -15, 'تخصيص المقاتلين 🎨', 0x10b981, () => {
      SoundManager.getInstance().playMenuClick();
      this.scene.start('CustomizationScene');
    });

    // Restart Button
    this.createPauseButton(0, 45, 'إعادة الجولة من البداية ↺', 0x26de81, () => {
      this.scene.restart();
    });

    // Main Menu Button
    this.createPauseButton(0, 105, 'القائمة الرئيسية 🏠', 0x1e293b, () => {
      this.scene.start('MenuScene');
    });
  }

  private createPauseButton(
    x: number,
    y: number,
    text: string,
    color: number,
    onClick: () => void
  ): void {
    if (!this.pauseContainer) return;

    const btn = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-120, -22, 240, 44, 6);
    bg.lineStyle(1, 0xffffff, 0.4);
    bg.strokeRoundedRect(-120, -22, 240, 44, 6);
    btn.add(bg);

    const label = this.add.text(0, 0, text, {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    btn.add(label);

    btn.setSize(240, 44);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerup', () => {
      SoundManager.getInstance().playMenuClick();
      onClick();
    });

    this.pauseContainer.add(btn);
  }

  private hidePauseMenu(): void {
    if (this.pauseContainer) {
      this.pauseContainer.destroy();
      this.pauseContainer = null;
    }
  }

  private createHeaderButtons(width: number): void {
    // Pause button in HUD
    const pauseBtn = this.add.container(width / 2, 105);
    const pBg = this.add.graphics();
    pBg.fillStyle(0x2d3436, 0.9);
    pBg.fillRoundedRect(-45, -14, 90, 28, 4);
    pBg.lineStyle(1, 0x636e72, 1);
    pBg.strokeRoundedRect(-45, -14, 90, 28, 4);
    pauseBtn.add(pBg);

    const pText = this.add.text(0, 0, 'إيقاف ⏸️', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '14px',
      color: '#cbd5e1',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    pauseBtn.add(pText);

    pauseBtn.setSize(90, 28);
    pauseBtn.setDepth(100);
    pauseBtn.setInteractive({ useHandCursor: true });
    pauseBtn.on('pointerup', () => {
      this.togglePause();
    });
  }

  public shutdown(): void {
    if (this.stageRenderer) {
      this.stageRenderer.destroy();
    }
    if (this.p1) this.p1.destroy();
    if (this.p2) this.p2.destroy();
    if (this.p1HealthBar) this.p1HealthBar.destroy();
    if (this.p2HealthBar) this.p2HealthBar.destroy();
    if (this.roundTimer) this.roundTimer.destroy();
    if (this.announcement) this.announcement.destroy();
    if (this.pauseContainer) this.pauseContainer.destroy();
  }
}
