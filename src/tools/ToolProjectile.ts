import Phaser from 'phaser';
import { FighterToolId } from '../customization/customizationTypes';
import { TOOL_DEFINITIONS, ToolDefinition } from './toolDefinitions';
import { ToolDrawer } from './ToolDrawer';
import { Fighter } from '../fighters/Fighter';

export class ToolProjectile extends Phaser.GameObjects.Container {
  public toolId: FighterToolId;
  public toolDef: ToolDefinition;
  public owner: Fighter;
  public direction: number; // +1 right, -1 left
  public velocityX: number;
  public velocityY: number;
  public lifetimeMs: number;
  public isDestroyed: boolean = false;

  private graphics: Phaser.GameObjects.Graphics;
  private lifeTimer: number = 0;
  private animTimer: number = 0;

  constructor(
    scene: Phaser.Scene,
    startX: number,
    startY: number,
    toolId: FighterToolId,
    owner: Fighter,
    direction: number
  ) {
    super(scene, startX, startY);
    this.toolId = toolId;
    this.toolDef = TOOL_DEFINITIONS[toolId];
    this.owner = owner;
    this.direction = direction;
    this.lifetimeMs = this.toolDef?.projectileLifetimeMs || 1500;

    const baseSpeed = this.toolDef?.projectileSpeed || 400;
    this.velocityX = baseSpeed * direction;
    this.velocityY = toolId === 'banana' ? 80 : 0; // Banana drops to floor

    this.graphics = scene.add.graphics();
    this.add(this.graphics);

    this.setDepth(150);
    scene.add.existing(this);

    this.drawProjectile();
  }

  private drawProjectile(): void {
    this.graphics.clear();

    switch (this.toolId) {
      case 'toy_blaster': {
        // Glowing bubble with inner light
        this.graphics.fillStyle(0x38bdf8, 0.7);
        this.graphics.fillCircle(0, 0, 16);
        this.graphics.fillStyle(0xf472b6, 0.6);
        this.graphics.fillCircle(-4, -4, 8);
        this.graphics.fillStyle(0xffffff, 0.9);
        this.graphics.fillCircle(-6, -6, 4);
        this.graphics.lineStyle(2, 0xffffff, 0.8);
        this.graphics.strokeCircle(0, 0, 16);
        break;
      }

      case 'slipper': {
        ToolDrawer.drawTool(this.graphics, 'slipper', 0.9, this.animTimer);
        break;
      }

      case 'banana': {
        ToolDrawer.drawTool(this.graphics, 'banana', 1.0, this.animTimer);
        break;
      }

      case 'barcode_scanner': {
        // Red laser scanner beam
        this.graphics.fillStyle(0xef4444, 0.85);
        this.graphics.fillRoundedRect(-20, -4, 40, 8, 3);
        this.graphics.fillStyle(0xffffff, 0.95);
        this.graphics.fillRoundedRect(-16, -2, 32, 4, 2);
        this.graphics.lineStyle(2, 0xfca5a5, 0.9);
        this.graphics.strokeRoundedRect(-20, -4, 40, 8, 3);
        break;
      }

      case 'receipt_book': {
        // Flying paper receipt sheets
        this.graphics.fillStyle(0xffffff, 0.95);
        this.graphics.fillRoundedRect(-14, -18, 28, 36, 2);
        this.graphics.fillStyle(0x94a3b8, 1);
        for (let i = 0; i < 4; i++) {
          this.graphics.fillRect(-10, -10 + i * 6, 20, 2);
        }
        this.graphics.fillStyle(0xef4444, 1);
        this.graphics.fillRect(-14, -18, 28, 5);
        break;
      }

      default: {
        ToolDrawer.drawTool(this.graphics, this.toolId, 0.8, this.animTimer);
        break;
      }
    }
  }

  public update(delta: number, opponent?: Fighter): void {
    if (this.isDestroyed) return;

    const dt = delta / 1000;
    this.lifeTimer += delta;
    this.animTimer += dt;

    this.x += this.velocityX * dt;
    this.y += this.velocityY * dt;

    // Projectile specific physics & animations
    if (this.toolId === 'slipper' || this.toolId === 'receipt_book') {
      this.rotation += 14 * this.direction * dt;
    } else if (this.toolId === 'banana') {
      // Banana arcs down to ground
      this.velocityY += 300 * dt;
      if (this.y >= 580) {
        this.y = 580;
        this.velocityY = 0;
        this.velocityX *= 0.85; // slide on ground
        this.rotation = 0;
      } else {
        this.rotation += 8 * this.direction * dt;
      }
    } else if (this.toolId === 'toy_blaster') {
      // Floating bubble bobbing
      this.y += Math.sin(this.lifeTimer * 0.01) * 0.6;
    }

    // Check lifetime or out of arena bounds
    if (this.lifeTimer >= this.lifetimeMs || this.x < -100 || this.x > 1380) {
      this.destroyProjectile();
      return;
    }

    // Check collision with opponent
    if (opponent && !opponent.isDead() && opponent.isVulnerable()) {
      const hurtbox = opponent.getHurtboxBounds();
      const radius = 24;
      const projBounds = new Phaser.Geom.Rectangle(this.x - radius, this.y - radius, radius * 2, radius * 2);

      if (Phaser.Geom.Intersects.RectangleToRectangle(projBounds, hurtbox)) {
        this.onHitOpponent(opponent);
      }
    }
  }

  private onHitOpponent(opponent: Fighter): void {
    if (this.isDestroyed) return;

    // Apply attack hit
    opponent.takeHit({
      damage: this.toolDef.damage,
      powerLevel: this.toolDef.powerLevel,
      knockback: {
        x: this.toolDef.knockback.x,
        y: this.toolDef.knockback.y,
      },
      launchPower: this.toolDef.launchPower,
      hitStunMs: this.toolDef.hitStunMs,
      soundType: this.toolDef.soundType,
      attackerX: this.owner.x,
    });

    // Create comic hit particle FX
    this.spawnHitFX();
    this.destroyProjectile();
  }

  private spawnHitFX(): void {
    const scene = this.scene;
    if (!scene) return;

    const fx = scene.add.graphics();
    fx.setDepth(180);

    // Stars / Sparks / Bubble pop
    const color = this.toolDef.accentColor;
    const startX = this.x;
    const startY = this.y;

    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 350,
      onUpdate: (tween) => {
        const p = tween.getValue();
        fx.clear();
        fx.fillStyle(color, 1 - p);

        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI * 2) / 6 + p * 2;
          const dist = 10 + p * 35;
          const px = startX + Math.cos(angle) * dist;
          const py = startY + Math.sin(angle) * dist;
          fx.fillCircle(px, py, (6 * (1 - p)));
        }
      },
      onComplete: () => {
        fx.destroy();
      },
    });
  }

  public destroyProjectile(): void {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.destroy();
  }
}
