import Phaser from 'phaser';
import { FighterToolId } from '../customization/customizationTypes';
import { TOOL_DEFINITIONS, ToolDefinition } from './toolDefinitions';
import { ToolAttachment } from './ToolAttachment';
import { ToolProjectile } from './ToolProjectile';
import { Fighter } from '../fighters/Fighter';
import { SoundManager } from '../audio/SoundManager';
import { NameSanitizer } from '../combat/NameSanitizer';

export class FighterToolManager {
  private scene: Phaser.Scene;
  private fighter: Fighter;
  private toolId: FighterToolId = 'none';
  private toolDef: ToolDefinition;
  private attachment: ToolAttachment;
  private activeProjectiles: ToolProjectile[] = [];
  private cooldownTimer: number = 0;
  private customPhrase: string;

  constructor(scene: Phaser.Scene, fighter: Fighter, toolId: FighterToolId = 'none', customPhrase?: string) {
    this.scene = scene;
    this.fighter = fighter;
    this.toolId = toolId;
    this.toolDef = TOOL_DEFINITIONS[toolId] || TOOL_DEFINITIONS.none;
    this.customPhrase = NameSanitizer.sanitizePhrase(customPhrase, this.toolDef.defaultPhrase);

    this.attachment = new ToolAttachment(scene);
    this.attachment.setTool(this.toolId);
    fighter.add(this.attachment);
  }

  public setTool(toolId: FighterToolId): void {
    this.toolId = toolId;
    this.toolDef = TOOL_DEFINITIONS[toolId] || TOOL_DEFINITIONS.none;
    this.attachment.setTool(toolId);
  }

  public getToolId(): FighterToolId {
    return this.toolId;
  }

  public getToolDefinition(): ToolDefinition {
    return this.toolDef;
  }

  public setCustomPhrase(phrase: string): void {
    this.customPhrase = NameSanitizer.sanitizePhrase(phrase, this.toolDef.defaultPhrase);
  }

  public getCustomPhrase(): string {
    return this.customPhrase || this.toolDef.defaultPhrase;
  }

  public getAttachment(): ToolAttachment {
    return this.attachment;
  }

  public isReady(): boolean {
    return this.cooldownTimer <= 0;
  }

  public getCooldownPercent(): number {
    if (this.cooldownTimer <= 0) return 1.0;
    const maxCd = this.toolDef.cooldownMs;
    return Math.max(0, Math.min(1, 1 - (this.cooldownTimer / maxCd)));
  }

  /**
   * Executes the tool attack. Triggers phrase bubble, sound, projectile or melee swing.
   */
  public executeToolAttack(): boolean {
    if (!this.isReady()) {
      return false;
    }

    // Set cooldown
    this.cooldownTimer = this.toolDef.cooldownMs;

    // Show comic speech phrase bubble
    this.showSpeechBubble(this.getCustomPhrase());

    // Play tool sound
    SoundManager.getInstance().playSound(this.toolDef.soundType);

    // Trigger visual swing
    this.attachment.startAttackSwing(280);

    // If projectile tool, spawn projectile
    if (this.toolDef.isProjectile) {
      const dir = this.fighter.isFacingRight() ? 1 : -1;
      const spawnX = this.fighter.x + 35 * dir;
      const spawnY = this.fighter.y - 75;

      const projectile = new ToolProjectile(
        this.scene,
        spawnX,
        spawnY,
        this.toolId,
        this.fighter,
        dir
      );

      this.activeProjectiles.push(projectile);
    }

    return true;
  }

  public update(delta: number, opponent?: Fighter): void {
    if (this.cooldownTimer > 0) {
      this.cooldownTimer = Math.max(0, this.cooldownTimer - delta);
    }

    // Update active projectiles
    for (let i = this.activeProjectiles.length - 1; i >= 0; i--) {
      const proj = this.activeProjectiles[i];
      if (proj.isDestroyed) {
        this.activeProjectiles.splice(i, 1);
      } else {
        proj.update(delta, opponent);
      }
    }
  }

  /**
   * Displays a stylish comic speech bubble above the fighter.
   */
  public showSpeechBubble(text: string): void {
    if (!text || text.trim().length === 0) return;

    const bubble = this.scene.add.container(this.fighter.x, this.fighter.y - 180);
    bubble.setDepth(160);

    const isArabic = NameSanitizer.isRTL(text);
    const bubbleBg = this.scene.add.graphics();
    const bubbleText = this.scene.add.text(0, 0, text, {
      fontFamily: isArabic ? 'Changa, Cairo, sans-serif' : 'Impact, Cairo, sans-serif',
      fontSize: '18px',
      color: '#0f172a',
      fontStyle: 'bold',
      align: 'center',
    }).setOrigin(0.5, 0.5);

    const padX = 24;
    const padY = 14;
    const w = Math.max(90, bubbleText.width + padX * 2);
    const h = bubbleText.height + padY * 2;
    const halfW = w / 2;
    const halfH = h / 2;

    // Draw speech bubble with pointer tail
    bubbleBg.fillStyle(0xffffff, 0.96);
    bubbleBg.fillRoundedRect(-halfW, -halfH, w, h, 10);
    // Tail
    bubbleBg.beginPath();
    bubbleBg.moveTo(-8, halfH);
    bubbleBg.lineTo(0, halfH + 12);
    bubbleBg.lineTo(8, halfH);
    bubbleBg.closePath();
    bubbleBg.fillPath();

    bubbleBg.lineStyle(2.5, this.toolDef.themeColor, 1);
    bubbleBg.strokeRoundedRect(-halfW, -halfH, w, h, 10);

    bubble.add(bubbleBg);
    bubble.add(bubbleText);

    // Pop up animation with bounce then fade
    bubble.setScale(0.3);
    bubble.setAlpha(0);

    this.scene.tweens.add({
      targets: bubble,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      duration: 200,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: bubble,
          y: bubble.y - 30,
          alpha: 0,
          delay: 900,
          duration: 350,
          ease: 'Cubic.easeIn',
          onComplete: () => {
            bubble.destroy();
          },
        });
      },
    });
  }

  public clearProjectiles(): void {
    for (const proj of this.activeProjectiles) {
      proj.destroyProjectile();
    }
    this.activeProjectiles = [];
  }

  public destroy(): void {
    this.clearProjectiles();
    if (this.attachment) {
      this.attachment.destroy();
    }
  }
}
