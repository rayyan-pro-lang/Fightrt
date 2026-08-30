import Phaser from 'phaser';
import { FighterToolId } from '../customization/customizationTypes';
import { TOOL_DEFINITIONS, ToolDefinition } from './toolDefinitions';
import { ToolDrawer } from './ToolDrawer';
import { FighterState } from '../game/types';

export class ToolAttachment extends Phaser.GameObjects.Container {
  private toolId: FighterToolId = 'none';
  private toolDef: ToolDefinition | null = null;
  private graphics: Phaser.GameObjects.Graphics;
  private swingProgress: number = 0;
  private isSwinging: boolean = false;
  private animTimer: number = 0;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    this.graphics = scene.add.graphics();
    this.add(this.graphics);
    this.setDepth(20);
  }

  public setTool(toolId: FighterToolId): void {
    this.toolId = toolId;
    this.toolDef = TOOL_DEFINITIONS[toolId] || null;
    this.redraw();
  }

  public getToolId(): FighterToolId {
    return this.toolId;
  }

  public startAttackSwing(durationMs: number = 280): void {
    if (this.toolId === 'none') return;
    this.isSwinging = true;
    this.swingProgress = 0;

    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: durationMs,
      ease: 'Cubic.easeOut',
      onUpdate: (tween) => {
        this.swingProgress = tween.getValue();
      },
      onComplete: () => {
        this.isSwinging = false;
        this.swingProgress = 0;
      },
    });
  }

  public updateAttachment(
    state: FighterState,
    handX: number,
    handY: number,
    facingRight: boolean,
    scale: number = 1.0,
    delta: number = 16
  ): void {
    if (!this.toolDef || this.toolId === 'none') {
      this.setVisible(false);
      return;
    }

    this.animTimer += delta / 1000;

    // Hide tool during knockdown or losing states
    if (state === 'knocked_down' || state === 'losing') {
      this.setVisible(false);
      return;
    }

    this.setVisible(true);

    const dir = facingRight ? 1 : -1;
    const offsets = this.toolDef.offsets;

    // Base position at hand joint
    let targetX = handX;
    let targetY = handY;
    let targetRotationDeg = offsets.rotation;

    // Adjust according to fighter state
    const isCrouched = state === 'crouching' || state === 'crouchPunch' || state === 'crouchKick' || state === 'crouchBlock' || state === 'crouchHit';
    const isAttacking = state === 'punching' || state === 'kicking' || state === 'special' || state === 'crouchPunch' || state === 'crouchKick';

    if (isAttacking && offsets.attackOffsetX !== undefined) {
      targetX += offsets.attackOffsetX * dir * scale;
      targetY += (offsets.attackOffsetY || 0) * scale;
      targetRotationDeg = offsets.attackRotation !== undefined ? offsets.attackRotation : targetRotationDeg;
    } else if (isCrouched && offsets.crouchOffsetX !== undefined) {
      targetX += offsets.crouchOffsetX * dir * scale;
      targetY += (offsets.crouchOffsetY || 0) * scale;
    } else {
      targetX += offsets.offsetX * dir * scale;
      targetY += offsets.offsetY * scale;
    }

    // Apply attack swing tween if active
    if (this.isSwinging) {
      const swingAngle = Math.sin(this.swingProgress * Math.PI) * 55;
      targetRotationDeg += swingAngle;
    }

    this.setPosition(targetX, targetY);
    this.setScale(dir * offsets.scale * scale, offsets.scale * scale);
    this.setAngle(targetRotationDeg * dir);

    this.redraw();
  }

  private redraw(): void {
    this.graphics.clear();
    if (!this.toolDef || this.toolId === 'none') return;
    ToolDrawer.drawTool(this.graphics, this.toolId, 1.0, this.animTimer);
  }

  public destroy(): void {
    this.graphics.destroy();
    super.destroy();
  }
}
