import Phaser from 'phaser';
import {
  AttackConfig,
  AttackType,
  FighterDefinition,
  FighterState,
  HitEvent,
  PlayerControls,
} from '../game/types';
import { FighterCustomization } from '../customization/customizationTypes';
import { DEFAULT_COMBAT_VALUES, GROUND_Y } from '../game/constants';
import { FighterStateMachine } from './FighterStateMachine';
import { FaceAttachment } from './FaceAttachment';
import { FighterBodyRenderer, BodyJoints } from './FighterBodyRenderer';
import { DamageSystem } from '../combat/DamageSystem';
import { Rect } from '../combat/HitboxSystem';
import { SoundManager } from '../audio/SoundManager';
import { FighterImageImporter } from '../customization/image-import/FighterImageImporter';

export class Fighter extends Phaser.GameObjects.Container {
  public definition: FighterDefinition;
  public stateMachine: FighterStateMachine;
  public currentHealth: number;
  public facingRight: boolean = true;
  public isInvulnerable: boolean = false;
  public opponent: Fighter | null = null;
  public controls: PlayerControls;
  public playerId: 'p1' | 'p2';
  public customization: FighterCustomization | null = null;

  // Physics body
  public declare body: Phaser.Physics.Arcade.Body;

  // Visual parts
  private bodyGraphics: Phaser.GameObjects.Graphics;
  private attackFxGraphics: Phaser.GameObjects.Graphics;
  private faceAttachment: FaceAttachment;
  private fullBodySprite: Phaser.GameObjects.Sprite | null = null;

  // Attack execution state
  private currentAttack: AttackConfig | null = null;
  private currentAttackProgress: number = 0; // 0 to 1
  private attackStartTime: number = 0;
  private attackDurationMs: number = 0;
  private activeAttackInstanceId: string = '';
  private isAttackHitboxActive: boolean = false;
  private lastAttackTime: number = 0;

  // Hurt / Knockback / Hitstun state
  private hitStunEndTime: number = 0;
  private invulnerableUntilTime: number = 0;
  private isGrounded: boolean = true;

  // Visual animation timer
  private animTimer: number = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    definition: FighterDefinition,
    controls: PlayerControls,
    playerId: 'p1' | 'p2',
    initialFacingRight: boolean = true,
    customization?: FighterCustomization
  ) {
    super(scene, x, y);
    this.definition = definition;
    this.controls = controls;
    this.playerId = playerId;
    this.facingRight = initialFacingRight;
    this.currentHealth = definition.maxHealth;
    this.customization = customization || definition.customization || null;

    this.stateMachine = new FighterStateMachine('idle');

    // Add to scene & enable physics
    scene.add.existing(this);
    scene.physics.world.enable(this);

    // Setup body hitbox / pushbox
    const bodyWidth = DEFAULT_COMBAT_VALUES.FIGHTER_WIDTH;
    const bodyHeight = DEFAULT_COMBAT_VALUES.FIGHTER_HEIGHT;

    this.body.setSize(bodyWidth, bodyHeight);
    this.body.setOffset(-bodyWidth / 2, -bodyHeight);
    this.body.setCollideWorldBounds(true);
    this.body.setGravityY(1200);

    // Body visuals graphics
    this.bodyGraphics = scene.add.graphics();
    this.add(this.bodyGraphics);

    // Attack effects graphics (glows/slashes)
    this.attackFxGraphics = scene.add.graphics();
    this.add(this.attackFxGraphics);

    // Face Attachment with accessory
    const textureKey = `${this.definition.id}_face`;
    const accType = this.customization?.accessoryType || 'none';
    const accColor = this.customization?.accessoryColor || 0xef4444;

    this.faceAttachment = new FaceAttachment(
      scene,
      textureKey,
      definition.faceConfig,
      definition.headColor,
      accType,
      accColor,
      definition.id as 'rami' | 'yassin'
    );

    // Setup full body sprite if imported
    const importedConfig = FighterImageImporter.getInstance().getConfig(definition.id as 'rami' | 'yassin');
    const fullTextureKey = `custom_${definition.id}_full`;
    if (importedConfig && importedConfig.imageMode === 'full' && scene.textures.exists(fullTextureKey)) {
      this.fullBodySprite = scene.add.sprite(0, 0, fullTextureKey);
      this.fullBodySprite.setOrigin(0.5, 1.0); // Anchored on bottom center feet level
      this.add(this.fullBodySprite);
    }

    this.setDepth(10);
    this.faceAttachment.setDepth(11);
  }

  public setCustomization(custom: FighterCustomization): void {
    this.customization = custom;
    this.faceAttachment.setAccessory(custom.accessoryType, custom.accessoryColor);
  }

  public setOpponent(opponent: Fighter): void {
    this.opponent = opponent;
  }

  public refreshCustomTexture(): void {
    this.faceAttachment.initFaceVisuals();
    const importedConfig = FighterImageImporter.getInstance().getConfig(this.definition.id as 'rami' | 'yassin');
    const fullTextureKey = `custom_${this.definition.id}_full`;
    if (this.fullBodySprite) {
      this.fullBodySprite.destroy();
      this.fullBodySprite = null;
    }
    if (importedConfig && importedConfig.imageMode === 'full' && this.scene.textures.exists(fullTextureKey)) {
      this.fullBodySprite = this.scene.add.sprite(0, 0, fullTextureKey);
      this.fullBodySprite.setOrigin(0.5, 1.0);
      this.add(this.fullBodySprite);
    }
  }

  public update(time: number, delta: number): void {
    if (this.currentHealth <= 0 && this.stateMachine.getState() !== 'knocked_down' && this.stateMachine.getState() !== 'losing') {
      this.stateMachine.forceState('knocked_down');
    }

    this.animTimer += delta * 0.006;
    this.isGrounded = this.body.blocked.down || this.y >= GROUND_Y;

    // Check hitstun / recovery expiry
    const now = Date.now();
    if (this.stateMachine.getState() === 'hurt' && now >= this.hitStunEndTime) {
      if (this.currentHealth <= 0) {
        this.stateMachine.forceState('knocked_down');
      } else {
        this.stateMachine.forceState('idle');
      }
    }

    // Check invulnerability
    if (this.isInvulnerable && now >= this.invulnerableUntilTime) {
      this.isInvulnerable = false;
      this.setAlpha(1.0);
    } else if (this.isInvulnerable) {
      // Blinking effect
      this.setAlpha(Math.floor(now / 50) % 2 === 0 ? 0.3 : 0.9);
    }

    // Update auto-facing direction if not locked in attack/hurt
    if (
      this.opponent &&
      !this.stateMachine.isAttacking() &&
      this.stateMachine.getState() !== 'hurt' &&
      this.stateMachine.getState() !== 'knocked_down' &&
      this.stateMachine.getState() !== 'winning' &&
      this.stateMachine.getState() !== 'losing'
    ) {
      const shouldFaceRight = this.opponent.x >= this.x;
      if (this.facingRight !== shouldFaceRight) {
        this.facingRight = shouldFaceRight;
      }
    }

    // Update attack lifecycle
    if (this.stateMachine.isAttacking() && this.currentAttack) {
      const elapsed = now - this.attackStartTime;
      this.currentAttackProgress = Math.min(1.0, elapsed / this.attackDurationMs);

      const totalFrames =
        this.currentAttack.startupFrames +
        this.currentAttack.activeFrames +
        this.currentAttack.recoveryFrames;
      const msPerFrame = this.attackDurationMs / totalFrames;

      const startupMs = this.currentAttack.startupFrames * msPerFrame;
      const activeMs = startupMs + this.currentAttack.activeFrames * msPerFrame;

      if (elapsed >= startupMs && elapsed <= activeMs) {
        this.isAttackHitboxActive = true;
      } else {
        this.isAttackHitboxActive = false;
      }

      if (elapsed >= this.attackDurationMs) {
        this.isAttackHitboxActive = false;
        this.currentAttack = null;
        this.stateMachine.forceState('idle');
      }
    } else {
      this.isAttackHitboxActive = false;
    }

    // Render body graphics & sync face
    const joints = this.renderProceduralFighter();
    this.faceAttachment.updatePosition(
      this.x,
      this.y,
      this.stateMachine.getState(),
      this.facingRight,
      this.animTimer,
      this.x + joints.headX,
      this.y + joints.headY,
      joints.headAngleDeg
    );

    // Render & micro-animate full body sprite if active
    if (this.fullBodySprite) {
      const importedConfig = FighterImageImporter.getInstance().getConfig(this.definition.id as 'rami' | 'yassin');
      if (importedConfig && importedConfig.imageMode === 'full') {
        const state = this.stateMachine.getState();
        const dirSign = this.facingRight ? 1 : -1;
        const flipX = importedConfig.transform.flipX ? -1 : 1;
        const flipY = importedConfig.transform.flipY ? -1 : 1;
        const baseScale = 0.85 * importedConfig.transform.scale;

        let animOffX = 0;
        let animOffY = 0;
        let animRot = 0;
        let animScaleY = 1.0;

        if (state === 'idle') {
          animOffY = Math.sin(this.animTimer * 4) * 2;
        } else if (state === 'walking_forward' || state === 'walking_backward') {
          animRot = 3 * dirSign;
          animOffY = -Math.abs(Math.sin(this.animTimer * 8)) * 4;
        } else if (state === 'jumping') {
          animOffY = -8;
          animScaleY = 1.06;
        } else if (state === 'blocking') {
          animOffY = 12;
          animScaleY = 0.85;
        } else if (state === 'punching') {
          animOffX = 14 * dirSign;
        } else if (state === 'kicking') {
          animOffX = 10 * dirSign;
          animRot = -8 * dirSign;
        } else if (state === 'special') {
          animOffY = Math.sin(this.animTimer * 12) * 3;
          animScaleY = 1.04;
        } else if (state === 'hurt') {
          animOffX = -12 * dirSign;
          animRot = -10 * dirSign;
        } else if (state === 'knocked_down' || state === 'losing') {
          animRot = -90 * dirSign;
          animOffY = 25;
        } else if (state === 'winning') {
          animOffY = -Math.abs(Math.sin(this.animTimer * 6)) * 8;
        }

        const finalX = importedConfig.transform.offsetX * dirSign + animOffX;
        const finalY = importedConfig.transform.offsetY + animOffY;
        const finalRot = Phaser.Math.DegToRad(importedConfig.transform.rotation * dirSign + animRot);

        this.fullBodySprite.setPosition(finalX, finalY);
        this.fullBodySprite.setScale(dirSign * flipX * baseScale, baseScale * flipY * animScaleY);
        this.fullBodySprite.setRotation(finalRot);
        this.fullBodySprite.setAlpha(importedConfig.transform.opacity);
        this.fullBodySprite.setVisible(true);

        if (!importedConfig.showDefaultBody) {
          this.bodyGraphics.clear();
        }
      } else {
        this.fullBodySprite.setVisible(false);
      }
    }
  }

  public handleInput(
    keys: { [key: string]: Phaser.Input.Keyboard.Key },
    canAct: boolean
  ): void {
    if (!canAct) {
      if (this.stateMachine.canMove()) {
        this.body.setVelocityX(0);
      }
      return;
    }

    const state = this.stateMachine.getState();
    if (state === 'hurt' || state === 'knocked_down' || state === 'winning' || state === 'losing') {
      return;
    }

    // Attacking locks movement
    if (this.stateMachine.isAttacking()) {
      if (this.isGrounded) {
        this.body.setVelocityX(this.body.velocity.x * 0.85);
      }
      return;
    }

    const leftPressed = keys[this.controls.left]?.isDown || false;
    const rightPressed = keys[this.controls.right]?.isDown || false;
    const jumpPressed = keys[this.controls.jump]?.isDown || false;
    const crouchPressed = keys[this.controls.crouch]?.isDown || false;
    const punchJustDown = Phaser.Input.Keyboard.JustDown(keys[this.controls.punch]);
    const kickJustDown = Phaser.Input.Keyboard.JustDown(keys[this.controls.kick]);
    const specialJustDown = Phaser.Input.Keyboard.JustDown(keys[this.controls.special]);

    // Check Attacks first
    if (punchJustDown && this.stateMachine.canAttack()) {
      this.executeAttack('punch');
      return;
    }
    if (kickJustDown && this.stateMachine.canAttack()) {
      this.executeAttack('kick');
      return;
    }
    if (specialJustDown && this.stateMachine.canAttack()) {
      this.executeAttack('special');
      return;
    }

    // Jump
    if (jumpPressed && this.isGrounded) {
      this.body.setVelocityY(this.definition.jumpVelocity);
      this.stateMachine.transitionTo('jumping');
      SoundManager.getInstance().playWhoosh();
      return;
    }

    // In air
    if (!this.isGrounded) {
      this.stateMachine.transitionTo('jumping');
      if (leftPressed) {
        this.body.setVelocityX(-this.definition.speed * 0.8);
      } else if (rightPressed) {
        this.body.setVelocityX(this.definition.speed * 0.8);
      }
      return;
    }

    // Crouching / Blocking
    if (crouchPressed) {
      this.body.setVelocityX(0);
      this.stateMachine.transitionTo('blocking');
      return;
    }

    // Horizontal Movement
    if (leftPressed) {
      this.body.setVelocityX(-this.definition.speed);
      const isMovingBackward = this.facingRight;
      this.stateMachine.transitionTo(isMovingBackward ? 'walking_backward' : 'walking_forward');
    } else if (rightPressed) {
      this.body.setVelocityX(this.definition.speed);
      const isMovingBackward = !this.facingRight;
      this.stateMachine.transitionTo(isMovingBackward ? 'walking_backward' : 'walking_forward');
    } else {
      this.body.setVelocityX(0);
      this.stateMachine.transitionTo('idle');
    }
  }

  public executeAttack(type: AttackType): void {
    const now = Date.now();
    const attackConfig = this.definition.attacks[type];
    if (!attackConfig) return;

    if (now - this.lastAttackTime < attackConfig.cooldownMs * 0.6) {
      return; // Cooldown not ready
    }

    this.currentAttack = attackConfig;
    this.attackStartTime = now;
    this.lastAttackTime = now;
    this.activeAttackInstanceId = `${this.playerId}_${type}_${now}`;

    const totalFrames = attackConfig.startupFrames + attackConfig.activeFrames + attackConfig.recoveryFrames;
    this.attackDurationMs = Math.round((totalFrames / 60) * 1000);

    if (type === 'punch') {
      this.stateMachine.forceState('punching');
      SoundManager.getInstance().playWhoosh();
    } else if (type === 'kick') {
      this.stateMachine.forceState('kicking');
      SoundManager.getInstance().playWhoosh();
    } else {
      this.stateMachine.forceState('special');
      SoundManager.getInstance().playSpecial();
    }
  }

  public getActiveAttackHitbox(): { rect: Rect; attack: AttackConfig; instanceId: string } | null {
    if (!this.isAttackHitboxActive || !this.currentAttack) {
      return null;
    }

    const hb = this.currentAttack.hitbox;
    const directionSign = this.facingRight ? 1 : -1;

    const rect: Rect = {
      x: this.facingRight ? this.x + hb.offsetX : this.x - hb.offsetX - hb.width,
      y: this.y + hb.offsetY,
      width: hb.width,
      height: hb.height,
    };

    return {
      rect,
      attack: this.currentAttack,
      instanceId: this.activeAttackInstanceId,
    };
  }

  public getHurtbox(): Rect {
    const isCrouching = this.stateMachine.isDefending();
    const height = isCrouching ? DEFAULT_COMBAT_VALUES.FIGHTER_HEIGHT * 0.65 : DEFAULT_COMBAT_VALUES.FIGHTER_HEIGHT;
    const width = DEFAULT_COMBAT_VALUES.FIGHTER_WIDTH;

    return {
      x: this.x - width / 2,
      y: this.y - height,
      width,
      height,
    };
  }

  public takeHit(attack: AttackConfig, attackerFacingRight: boolean, hitPointX: number, hitPointY: number): HitEvent {
    const isDefending = this.stateMachine.isDefending();
    const damageDealt = DamageSystem.calculateDamage(
      attack.damage,
      isDefending,
      this.definition.defenseBlockMultiplier
    );

    this.currentHealth = DamageSystem.applyDamage(this.currentHealth, damageDealt);

    const now = Date.now();
    const isKo = DamageSystem.isKO(this.currentHealth);

    if (isDefending) {
      SoundManager.getInstance().playBlock();
      // Shorter hitstun on block
      this.hitStunEndTime = now + attack.hitStunMs * 0.4;
      const knockDir = attackerFacingRight ? 1 : -1;
      this.body.setVelocityX(knockDir * attack.knockback.x * 0.35);
    } else {
      if (attack.type === 'punch') {
        SoundManager.getInstance().playPunch();
      } else if (attack.type === 'kick') {
        SoundManager.getInstance().playKick();
      } else {
        SoundManager.getInstance().playSpecial();
      }

      this.isInvulnerable = true;
      this.invulnerableUntilTime = now + DEFAULT_COMBAT_VALUES.INVULNERABILITY_AFTER_HIT_MS;
      this.hitStunEndTime = now + attack.hitStunMs;

      // Knockback
      const knockDir = attackerFacingRight ? 1 : -1;
      this.body.setVelocityX(knockDir * attack.knockback.x);
      this.body.setVelocityY(attack.knockback.y);

      if (isKo) {
        this.stateMachine.forceState('knocked_down');
        SoundManager.getInstance().playKO();
      } else {
        this.stateMachine.forceState('hurt');
      }
    }

    return {
      attackerId: attackerFacingRight ? 'p1' : 'p2',
      defenderId: this.playerId,
      attackType: attack.type,
      damage: damageDealt,
      blocked: isDefending,
      knockbackX: attack.knockback.x,
      knockbackY: attack.knockback.y,
      hitPointX,
      hitPointY,
    };
  }

  public resetForNewRound(x: number, y: number, facingRight: boolean): void {
    this.setPosition(x, y);
    this.facingRight = facingRight;
    this.currentHealth = this.definition.maxHealth;
    this.isInvulnerable = false;
    this.isAttackHitboxActive = false;
    this.currentAttack = null;
    this.stateMachine.forceState('idle');
    this.setAlpha(1.0);
    this.body.setVelocity(0, 0);
  }

  private renderProceduralFighter(): BodyJoints {
    const state = this.stateMachine.getState();
    const themeCol = this.customization?.themeColor ?? this.definition.themeColor;
    const secCol = this.customization?.secondaryColor ?? this.definition.secondaryColor;
    const accentCol = this.customization?.accentColor ?? this.definition.accentColor;
    const gloveCol = this.definition.gloveColor ?? accentCol;
    const shoeCol = this.definition.shoeColor ?? 0x1e293b;
    const bScale = this.definition.bodyScale ?? 1.0;

    return FighterBodyRenderer.renderBody(
      this.bodyGraphics,
      this.attackFxGraphics,
      state,
      this.facingRight,
      themeCol,
      secCol,
      accentCol,
      this.definition.headColor,
      gloveCol,
      shoeCol,
      this.animTimer,
      this.isGrounded,
      this.currentAttackProgress,
      bScale
    );
  }

  public destroy(fromScene?: boolean): void {
    this.faceAttachment.destroy();
    super.destroy(fromScene);
  }
}
