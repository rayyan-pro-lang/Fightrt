import Phaser from 'phaser';
import { FighterState } from '../game/types';
import { GROUND_Y } from '../game/constants';

export interface BodyJoints {
  headX: number;
  headY: number;
  headAngleDeg: number;
  scaleModifier: number;
}

export class FighterBodyRenderer {
  /**
   * Renders the complete procedural 2D fighter body.
   * Total height is approximately 190-205 pixels.
   */
  public static renderBody(
    g: Phaser.GameObjects.Graphics,
    fx: Phaser.GameObjects.Graphics,
    state: FighterState,
    facingRight: boolean,
    themeColor: number,
    secondaryColor: number,
    accentColor: number,
    headColor: number,
    gloveColor: number,
    shoeColor: number,
    animTimer: number,
    isGrounded: boolean,
    currentAttackProgress: number = 0,
    bodyScale: number = 1.0
  ): BodyJoints {
    g.clear();
    fx.clear();

    const dir = facingRight ? 1 : -1;

    // Apply overall body scale if desired
    const s = bodyScale;

    // -------------------------------------------------------------
    // 1. CALCULATE ANIMATION OFFSETS & JOINT ANGLES
    // -------------------------------------------------------------
    let headX = 0;
    let headY = -175 * s;
    let headAngleDeg = 0;
    let scaleMod = 1.0;

    // Breathing pulse
    const idleBreath = state === 'idle' ? Math.sin(animTimer * 2.5) * 3 : 0;
    const walkStride = (state === 'walking_forward' || state === 'walking_backward') ? animTimer * 7 : 0;
    const walkBob = (state === 'walking_forward' || state === 'walking_backward') ? Math.abs(Math.sin(walkStride)) * 5 : 0;

    let torsoOffsetY = idleBreath - walkBob;
    let torsoLeanDeg = 0;
    let hipX = 0;
    let hipY = -100 * s + torsoOffsetY;

    // -------------------------------------------------------------
    // 2. SHADOW ON ARENA FLOOR
    // -------------------------------------------------------------
    // Ground drop shadow
    const shadowAlpha = isGrounded ? 0.45 : Math.max(0.15, 0.45 - Math.abs(torsoOffsetY) * 0.005);
    const shadowWidth = isGrounded ? 74 * s : (60 * s);
    const shadowHeight = isGrounded ? 16 * s : (12 * s);
    
    g.fillStyle(0x000000, shadowAlpha);
    g.fillEllipse(0, -2, shadowWidth, shadowHeight);

    // Inner dark shadow core
    g.fillStyle(0x000000, shadowAlpha * 0.6);
    g.fillEllipse(0, -2, shadowWidth * 0.6, shadowHeight * 0.6);

    // -------------------------------------------------------------
    // 3. STATE SPECIFIC ANATOMICAL POSES
    // -------------------------------------------------------------
    switch (state) {
      case 'knocked_down':
      case 'losing': {
        // Collapsed on ground
        headX = -70 * dir * s;
        headY = -18 * s;
        headAngleDeg = -85 * dir;
        scaleMod = 0.95;

        // Legs on floor
        g.fillStyle(secondaryColor, 1);
        g.fillRoundedRect(-30 * s, -14 * s, 65 * s, 16 * s, 6);
        // Boots
        g.fillStyle(shoeColor, 1);
        g.fillRoundedRect(32 * s, -16 * s, 22 * s, 16 * s, 4);

        // Fallen Torso
        g.fillStyle(themeColor, 1);
        g.fillRoundedRect(-60 * s, -24 * s, 48 * s, 26 * s, 6);
        // Belt
        g.fillStyle(accentColor, 1);
        g.fillRect(-35 * s, -24 * s, 8 * s, 26 * s);

        // Arms sprawled
        g.fillStyle(themeColor, 1);
        g.fillRoundedRect(-75 * s, -14 * s, 28 * s, 12 * s, 4);
        // Glove
        g.fillStyle(gloveColor, 1);
        g.fillCircle(-80 * s, -8 * s, 10 * s);

        // Dazed stars fx
        fx.fillStyle(0xfde047, 0.9);
        const starAngle = animTimer * 4;
        for (let i = 0; i < 3; i++) {
          const a = starAngle + (i * Math.PI * 2) / 3;
          const sx = headX + Math.cos(a) * 22;
          const sy = headY - 14 + Math.sin(a) * 8;
          fx.fillCircle(sx, sy, 3);
        }

        return { headX, headY, headAngleDeg, scaleModifier: scaleMod };
      }

      case 'hurt': {
        // Reeling back in pain
        torsoLeanDeg = -14 * dir;
        torsoOffsetY += 4;
        hipX = -12 * dir * s;
        headX = (-24 * dir * s);
        headY = (-170 * s) + torsoOffsetY;
        headAngleDeg = -18 * dir;

        // Hit vibration / shake fx
        const shakeX = (Math.random() - 0.5) * 6;
        headX += shakeX;

        // Back Leg (bracing)
        this.drawLeg(g, secondaryColor, shoeColor, -24 * dir * s, hipY, -30 * dir * s, -52 * s, -34 * dir * s, 0, 16 * s, s);
        // Front Leg (buckled)
        this.drawLeg(g, secondaryColor, shoeColor, 8 * dir * s, hipY, 2 * dir * s, -48 * s, -4 * dir * s, 0, 16 * s, s);

        // Torso
        this.drawTorso(g, themeColor, secondaryColor, accentColor, hipX, hipY, torsoLeanDeg, s);

        // Back Arm flailing
        this.drawArm(g, themeColor, gloveColor, headColor, -18 * dir * s, hipY - 45 * s, -38 * dir * s, hipY - 25 * s, -48 * dir * s, hipY - 5 * s, s);
        // Front Arm flailing
        this.drawArm(g, themeColor, gloveColor, headColor, 4 * dir * s, hipY - 45 * s, -14 * dir * s, hipY - 20 * s, -24 * dir * s, hipY + 5 * s, s);

        // Hit spark FX
        fx.lineStyle(2.5, 0xffffff, 0.8);
        fx.strokeCircle(hipX + 10 * dir, hipY - 25, 20);
        return { headX, headY, headAngleDeg, scaleModifier: scaleMod };
      }

      case 'crouching': {
        // Crouched / ducking low
        torsoOffsetY += 45 * s;
        hipY += 45 * s;
        headX = 8 * dir * s;
        headY = -130 * s;
        headAngleDeg = 6 * dir;

        // Deep bent back leg
        this.drawLeg(g, secondaryColor, shoeColor, -18 * dir * s, hipY, -34 * dir * s, hipY + 24 * s, -28 * dir * s, 0, 17 * s, s);
        // Deep bent front leg
        this.drawLeg(g, secondaryColor, shoeColor, 14 * dir * s, hipY, 28 * dir * s, hipY + 24 * s, 22 * dir * s, 0, 17 * s, s);

        // Compact Torso
        this.drawTorso(g, themeColor, secondaryColor, accentColor, 0, hipY, 10 * dir, s);

        // Guard arms tucked in
        this.drawArm(g, themeColor, gloveColor, headColor, -12 * dir * s, hipY - 38 * s, -4 * dir * s, hipY - 15 * s, 10 * dir * s, hipY - 25 * s, s);
        this.drawArm(g, themeColor, gloveColor, headColor, 8 * dir * s, hipY - 38 * s, 16 * dir * s, hipY - 18 * s, 22 * dir * s, hipY - 30 * s, s);

        return { headX, headY, headAngleDeg, scaleModifier: scaleMod };
      }

      case 'blocking': {
        // Braced defensive block
        torsoOffsetY += 8 * s;
        headX = -8 * dir * s;
        headY = -170 * s + torsoOffsetY;
        headAngleDeg = -6 * dir;

        // Braced legs
        this.drawLeg(g, secondaryColor, shoeColor, -18 * dir * s, hipY, -26 * dir * s, -52 * s, -28 * dir * s, 0, 17 * s, s);
        this.drawLeg(g, secondaryColor, shoeColor, 12 * dir * s, hipY, 18 * dir * s, -50 * s, 16 * dir * s, 0, 17 * s, s);

        // Torso
        this.drawTorso(g, themeColor, secondaryColor, accentColor, 0, hipY, -5 * dir, s);

        // Crossed Forearm Guard
        // Back Arm
        this.drawArm(g, themeColor, gloveColor, headColor, -8 * dir * s, hipY - 45 * s, 12 * dir * s, hipY - 35 * s, 10 * dir * s, hipY - 60 * s, s);
        // Front Arm crossed
        this.drawArm(g, themeColor, gloveColor, headColor, 8 * dir * s, hipY - 45 * s, 18 * dir * s, hipY - 30 * s, 16 * dir * s, hipY - 58 * s, s);

        // Blue defense shield aura
        fx.lineStyle(3, 0x60a5fa, 0.7);
        fx.strokeCircle(20 * dir * s, hipY - 45 * s, 34 * s);
        fx.fillStyle(0x3b82f6, 0.12);
        fx.fillCircle(20 * dir * s, hipY - 45 * s, 32 * s);

        return { headX, headY, headAngleDeg, scaleModifier: scaleMod };
      }

      case 'punching': {
        // High-energy forward punch lunge
        torsoOffsetY += 2;
        headX = 18 * dir * s;
        headY = -173 * s + torsoOffsetY;
        headAngleDeg = 4 * dir;

        // Rear support leg
        this.drawLeg(g, secondaryColor, shoeColor, -22 * dir * s, hipY, -34 * dir * s, -50 * s, -38 * dir * s, 0, 17 * s, s);
        // Forward lunge leg
        this.drawLeg(g, secondaryColor, shoeColor, 14 * dir * s, hipY, 26 * dir * s, -48 * s, 28 * dir * s, 0, 18 * s, s);

        // Torso lunged forward
        this.drawTorso(g, themeColor, secondaryColor, accentColor, 6 * dir * s, hipY, 14 * dir, s);

        // Back Arm (Retracted to waist guard)
        this.drawArm(g, themeColor, gloveColor, headColor, -12 * dir * s, hipY - 42 * s, -24 * dir * s, hipY - 24 * s, -14 * dir * s, hipY - 14 * s, s);

        // Front Arm (Fully Extended Straight Punch)
        const shoulderX = 14 * dir * s;
        const shoulderY = hipY - 44 * s;
        const elbowX = 42 * dir * s;
        const elbowY = hipY - 42 * s;
        const glovePunchX = 72 * dir * s;
        const glovePunchY = hipY - 40 * s;
        this.drawArm(g, themeColor, gloveColor, headColor, shoulderX, shoulderY, elbowX, elbowY, glovePunchX, glovePunchY, s);

        // Punch impact wind arcs & speed lines
        fx.lineStyle(3.5, 0xffffff, 0.85);
        fx.beginPath();
        fx.arc(glovePunchX, glovePunchY, 22 * s, -Math.PI / 3, Math.PI / 3, dir < 0);
        fx.strokePath();

        fx.lineStyle(2, accentColor, 0.7);
        fx.strokeLineShape(new Phaser.Geom.Line(shoulderX, shoulderY - 8, glovePunchX + 15 * dir * s, glovePunchY - 8));
        fx.strokeLineShape(new Phaser.Geom.Line(shoulderX, shoulderY + 8, glovePunchX + 15 * dir * s, glovePunchY + 8));

        return { headX, headY, headAngleDeg, scaleModifier: scaleMod };
      }

      case 'kicking': {
        // High martial arts kick
        torsoOffsetY += 2;
        headX = -12 * dir * s;
        headY = -173 * s + torsoOffsetY;
        headAngleDeg = -8 * dir;

        // Standing leg (firm on ground)
        this.drawLeg(g, secondaryColor, shoeColor, -12 * dir * s, hipY, -16 * dir * s, -52 * s, -14 * dir * s, 0, 18 * s, s);

        // Torso leaning back for kick balance
        this.drawTorso(g, themeColor, secondaryColor, accentColor, -6 * dir * s, hipY, -14 * dir, s);

        // Back Arm
        this.drawArm(g, themeColor, gloveColor, headColor, -18 * dir * s, hipY - 42 * s, -32 * dir * s, hipY - 24 * s, -28 * dir * s, hipY - 4 * s, s);

        // Extended Kick Leg
        const kickHipX = 10 * dir * s;
        const kickHipY = hipY - 8 * s;
        const kickKneeX = 44 * dir * s;
        const kickKneeY = hipY - 36 * s;
        const kickFootX = 80 * dir * s;
        const kickFootY = hipY - 48 * s;
        this.drawLeg(g, secondaryColor, shoeColor, kickHipX, kickHipY, kickKneeX, kickKneeY, kickFootX, kickFootY, 18 * s, s);

        // Front Arm (Guard posture)
        this.drawArm(g, themeColor, gloveColor, headColor, 4 * dir * s, hipY - 44 * s, 14 * dir * s, hipY - 26 * s, 12 * dir * s, hipY - 10 * s, s);

        // Kick whoosh arc & impact ring
        fx.lineStyle(4, accentColor, 0.9);
        fx.beginPath();
        fx.arc(kickFootX, kickFootY, 26 * s, -Math.PI / 2, Math.PI / 4, dir < 0);
        fx.strokePath();

        fx.lineStyle(2.5, 0xffffff, 0.9);
        fx.strokeCircle(kickFootX, kickFootY, 18 * s);

        return { headX, headY, headAngleDeg, scaleModifier: scaleMod };
      }

      case 'special': {
        // High power martial energy stance
        torsoOffsetY += 4;
        headX = 20 * dir * s;
        headY = -172 * s + torsoOffsetY;
        headAngleDeg = 8 * dir;

        // Wide power stance legs
        this.drawLeg(g, secondaryColor, shoeColor, -24 * dir * s, hipY, -36 * dir * s, -48 * s, -40 * dir * s, 0, 18 * s, s);
        this.drawLeg(g, secondaryColor, shoeColor, 16 * dir * s, hipY, 30 * dir * s, -46 * s, 32 * dir * s, 0, 18 * s, s);

        // Lunging Torso
        this.drawTorso(g, themeColor, secondaryColor, accentColor, 8 * dir * s, hipY, 16 * dir, s);

        // Dual Energy Attack Arms
        // Back Arm
        this.drawArm(g, themeColor, gloveColor, headColor, -4 * dir * s, hipY - 42 * s, 26 * dir * s, hipY - 32 * s, 54 * dir * s, hipY - 26 * s, s);
        // Front Arm
        const specGloveX = 76 * dir * s;
        const specGloveY = hipY - 40 * s;
        this.drawArm(g, themeColor, gloveColor, headColor, 16 * dir * s, hipY - 44 * s, 46 * dir * s, hipY - 38 * s, specGloveX, specGloveY, s);

        // Glowing Super Aura & Energy Orb
        const auraPulse = Math.sin(animTimer * 10) * 4;
        fx.fillStyle(accentColor, 0.35);
        fx.fillCircle(specGloveX, specGloveY, (30 + auraPulse) * s);

        fx.lineStyle(3.5, 0xffffff, 0.95);
        fx.strokeCircle(specGloveX, specGloveY, (32 + auraPulse) * s);

        // Energy lightning sparks
        for (let i = 0; i < 4; i++) {
          const spAngle = animTimer * 8 + (i * Math.PI) / 2;
          const spX1 = specGloveX + Math.cos(spAngle) * 15 * s;
          const spY1 = specGloveY + Math.sin(spAngle) * 15 * s;
          const spX2 = specGloveX + Math.cos(spAngle) * 38 * s;
          const spY2 = specGloveY + Math.sin(spAngle) * 38 * s;
          fx.lineStyle(2, 0xffffff, 0.85);
          fx.strokeLineShape(new Phaser.Geom.Line(spX1, spY1, spX2, spY2));
        }

        return { headX, headY, headAngleDeg, scaleModifier: scaleMod };
      }

      case 'jumping': {
        // Airborne aerodynamic pose
        headX = 0;
        headY = -178 * s;
        headAngleDeg = -4 * dir;

        // Tucked jumping legs
        this.drawLeg(g, secondaryColor, shoeColor, -14 * dir * s, hipY, -26 * dir * s, hipY + 36 * s, -18 * dir * s, hipY + 68 * s, 16 * s, s);
        this.drawLeg(g, secondaryColor, shoeColor, 12 * dir * s, hipY, 24 * dir * s, hipY + 32 * s, 16 * dir * s, hipY + 64 * s, 16 * s, s);

        // Torso
        this.drawTorso(g, themeColor, secondaryColor, accentColor, 0, hipY, 5 * dir, s);

        // Raised balancing arms
        this.drawArm(g, themeColor, gloveColor, headColor, -12 * dir * s, hipY - 45 * s, -28 * dir * s, hipY - 60 * s, -22 * dir * s, hipY - 80 * s, s);
        this.drawArm(g, themeColor, gloveColor, headColor, 12 * dir * s, hipY - 45 * s, 26 * dir * s, hipY - 60 * s, 20 * dir * s, hipY - 80 * s, s);

        return { headX, headY, headAngleDeg, scaleModifier: scaleMod };
      }

      case 'winning': {
        // Triumphant victory pose
        headX = 0;
        headY = -180 * s;
        headAngleDeg = 0;

        // Standing tall legs
        this.drawLeg(g, secondaryColor, shoeColor, -14 * s, hipY, -16 * s, -52 * s, -16 * s, 0, 17 * s, s);
        this.drawLeg(g, secondaryColor, shoeColor, 14 * s, hipY, 16 * s, -52 * s, 16 * s, 0, 17 * s, s);

        // Straight Proud Torso
        this.drawTorso(g, themeColor, secondaryColor, accentColor, 0, hipY, 0, s);

        // Both Arms raised high in victory!
        this.drawArm(g, themeColor, gloveColor, headColor, -14 * s, hipY - 46 * s, -26 * s, hipY - 72 * s, -24 * s, hipY - 96 * s, s);
        this.drawArm(g, themeColor, gloveColor, headColor, 14 * s, hipY - 46 * s, 26 * s, hipY - 72 * s, 24 * s, hipY - 96 * s, s);

        // Victory sparkles
        const vPulse = Math.sin(animTimer * 5);
        fx.fillStyle(0xfde047, 0.85);
        fx.fillCircle(-24 * s, hipY - 102 * s + vPulse * 3, 5 * s);
        fx.fillCircle(24 * s, hipY - 102 * s - vPulse * 3, 5 * s);

        return { headX, headY, headAngleDeg, scaleModifier: scaleMod };
      }

      case 'walking_forward':
      case 'walking_backward': {
        // Natural walking stride
        const isForward = state === 'walking_forward';
        const stridePhase = Math.sin(walkStride);
        const leg1Angle = stridePhase * 0.45;
        const leg2Angle = -stridePhase * 0.45;

        torsoLeanDeg = (isForward ? 6 : -4) * dir;
        headX = (isForward ? 6 : -4) * dir * s;
        headY = -174 * s + torsoOffsetY;
        headAngleDeg = (isForward ? 4 : -3) * dir;

        // Back Leg
        const bKneeX = -10 * dir * s - Math.sin(leg1Angle) * 25 * s;
        const bKneeY = -52 * s;
        const bFootX = -10 * dir * s - Math.sin(leg1Angle) * 50 * s;
        const bFootY = 0;
        this.drawLeg(g, secondaryColor, shoeColor, -10 * dir * s, hipY, bKneeX, bKneeY, bFootX, bFootY, 17 * s, s);

        // Torso
        this.drawTorso(g, themeColor, secondaryColor, accentColor, 0, hipY, torsoLeanDeg, s);

        // Back Arm swinging counter to front leg
        const bArmSwing = -stridePhase * 25 * s;
        this.drawArm(g, themeColor, gloveColor, headColor, -12 * dir * s, hipY - 45 * s, -18 * dir * s + bArmSwing * 0.5, hipY - 25 * s, -14 * dir * s + bArmSwing, hipY - 5 * s, s);

        // Front Leg
        const fKneeX = 10 * dir * s + Math.sin(leg1Angle) * 25 * s;
        const fKneeY = -52 * s;
        const fFootX = 10 * dir * s + Math.sin(leg1Angle) * 50 * s;
        const fFootY = 0;
        this.drawLeg(g, secondaryColor, shoeColor, 10 * dir * s, hipY, fKneeX, fKneeY, fFootX, fFootY, 17 * s, s);

        // Front Arm swinging counter
        const fArmSwing = stridePhase * 25 * s;
        this.drawArm(g, themeColor, gloveColor, headColor, 12 * dir * s, hipY - 45 * s, 18 * dir * s + fArmSwing * 0.5, hipY - 25 * s, 14 * dir * s + fArmSwing, hipY - 5 * s, s);

        return { headX, headY, headAngleDeg, scaleModifier: scaleMod };
      }

      case 'idle':
      default: {
        // Idle breathing stance
        headX = 0;
        headY = -175 * s + torsoOffsetY;
        headAngleDeg = 0;

        // Solid martial stance legs
        this.drawLeg(g, secondaryColor, shoeColor, -15 * dir * s, hipY, -18 * dir * s, -52 * s, -18 * dir * s, 0, 18 * s, s);
        this.drawLeg(g, secondaryColor, shoeColor, 15 * dir * s, hipY, 18 * dir * s, -52 * s, 18 * dir * s, 0, 18 * s, s);

        // Torso with rhythmic breathing
        this.drawTorso(g, themeColor, secondaryColor, accentColor, 0, hipY, 0, s);

        // Arms in balanced combat guard
        // Back Arm
        this.drawArm(g, themeColor, gloveColor, headColor, -12 * dir * s, hipY - 45 * s, -20 * dir * s, hipY - 25 * s + idleBreath, -8 * dir * s, hipY - 10 * s + idleBreath, s);
        // Front Arm (Guard hand up)
        this.drawArm(g, themeColor, gloveColor, headColor, 12 * dir * s, hipY - 45 * s, 22 * dir * s, hipY - 28 * s + idleBreath, 16 * dir * s, hipY - 14 * s + idleBreath, s);

        return { headX, headY, headAngleDeg, scaleModifier: scaleMod };
      }
    }
  }

  /**
   * Draws a complete leg: Thigh, Knee joint, Shin/Calf, Ankle wrap, and Combat Boot.
   */
  private static drawLeg(
    g: Phaser.GameObjects.Graphics,
    pantsColor: number,
    shoeColor: number,
    hipX: number,
    hipY: number,
    kneeX: number,
    kneeY: number,
    footX: number,
    footY: number,
    thickness: number,
    scale: number
  ): void {
    // Upper leg / Thigh
    g.lineStyle(thickness, pantsColor, 1);
    g.strokeLineShape(new Phaser.Geom.Line(hipX, hipY, kneeX, kneeY));

    // Knee cap joint
    g.fillStyle(pantsColor, 1);
    g.fillCircle(kneeX, kneeY, thickness * 0.55);

    // Lower leg / Shin & Calf
    g.lineStyle(thickness * 0.9, pantsColor, 1);
    g.strokeLineShape(new Phaser.Geom.Line(kneeX, kneeY, footX, footY - 10 * scale));

    // Combat Boot / Shoe
    // Ankle wrap
    g.fillStyle(0x1e293b, 1);
    g.fillRoundedRect(footX - 10 * scale, footY - 14 * scale, 20 * scale, 8 * scale, 2);

    // Boot Main Body
    g.fillStyle(shoeColor, 1);
    g.fillRoundedRect(footX - 12 * scale, footY - 12 * scale, 24 * scale, 12 * scale, 4);

    // Durable rubber sole on ground
    g.fillStyle(0x0f172a, 1);
    g.fillRect(footX - 13 * scale, footY - 4 * scale, 26 * scale, 4 * scale);

    // Boot toe cap highlight
    g.fillStyle(0xffffff, 0.25);
    g.fillRoundedRect(footX + 2 * scale, footY - 10 * scale, 8 * scale, 6 * scale, 2);
  }

  /**
   * Draws the Torso: Gi jacket, V-collar neckline, Chest contour, and Martial Arts Waist Belt.
   */
  private static drawTorso(
    g: Phaser.GameObjects.Graphics,
    themeColor: number,
    secondaryColor: number,
    accentColor: number,
    x: number,
    hipY: number,
    leanDeg: number,
    scale: number
  ): void {
    const torsoW = 46 * scale;
    const torsoH = 50 * scale;
    const torsoTopY = hipY - torsoH;

    // Gi Jacket / Chest
    g.fillStyle(themeColor, 1);
    g.fillRoundedRect(x - torsoW / 2, torsoTopY, torsoW, torsoH, 8);

    // Gi Lapel / V-Collar crossing
    g.fillStyle(secondaryColor, 0.9);
    g.beginPath();
    g.moveTo(x - 14 * scale, torsoTopY);
    g.lineTo(x + 4 * scale, torsoTopY + 28 * scale);
    g.lineTo(x - 2 * scale, torsoTopY + 28 * scale);
    g.lineTo(x - 18 * scale, torsoTopY);
    g.closePath();
    g.fillPath();

    g.beginPath();
    g.moveTo(x + 14 * scale, torsoTopY);
    g.lineTo(x - 4 * scale, torsoTopY + 28 * scale);
    g.lineTo(x + 2 * scale, torsoTopY + 28 * scale);
    g.lineTo(x + 18 * scale, torsoTopY);
    g.closePath();
    g.fillPath();

    // Muscle / Gi fold contour lines
    g.lineStyle(1.5, 0x000000, 0.25);
    g.strokeLineShape(new Phaser.Geom.Line(x - 14 * scale, torsoTopY + 16 * scale, x - 4 * scale, torsoTopY + 22 * scale));
    g.strokeLineShape(new Phaser.Geom.Line(x + 14 * scale, torsoTopY + 16 * scale, x + 4 * scale, torsoTopY + 22 * scale));

    // Martial Arts Belt across waist
    g.fillStyle(accentColor, 1);
    g.fillRect(x - torsoW / 2, hipY - 12 * scale, torsoW, 10 * scale);
    g.lineStyle(1.5, 0xffffff, 0.3);
    g.strokeRect(x - torsoW / 2, hipY - 12 * scale, torsoW, 10 * scale);

    // Belt center knot
    g.fillStyle(accentColor, 1);
    g.fillRoundedRect(x - 6 * scale, hipY - 14 * scale, 12 * scale, 14 * scale, 3);

    // Belt hanging ribbon tails
    g.fillStyle(accentColor, 0.95);
    g.beginPath();
    g.moveTo(x - 4 * scale, hipY - 2 * scale);
    g.lineTo(x - 8 * scale, hipY + 18 * scale);
    g.lineTo(x - 2 * scale, hipY + 18 * scale);
    g.lineTo(x, hipY - 2 * scale);
    g.closePath();
    g.fillPath();

    g.beginPath();
    g.moveTo(x, hipY - 2 * scale);
    g.lineTo(x + 2 * scale, hipY + 14 * scale);
    g.lineTo(x + 7 * scale, hipY + 14 * scale);
    g.lineTo(x + 4 * scale, hipY - 2 * scale);
    g.closePath();
    g.fillPath();

    // Neck joint connecting to head
    g.fillStyle(0xffdbac, 1);
    g.fillRoundedRect(x - 7 * scale, torsoTopY - 12 * scale, 14 * scale, 14 * scale, 3);
  }

  /**
   * Draws a complete arm: Shoulder, Upper Arm, Elbow, Forearm, Wrist wrap, and Combat Glove.
   */
  private static drawArm(
    g: Phaser.GameObjects.Graphics,
    giColor: number,
    gloveColor: number,
    skinColor: number,
    shoulderX: number,
    shoulderY: number,
    elbowX: number,
    elbowY: number,
    handX: number,
    handY: number,
    scale: number
  ): void {
    const armThickness = 14 * scale;

    // Shoulder cap
    g.fillStyle(giColor, 1);
    g.fillCircle(shoulderX, shoulderY, armThickness * 0.6);

    // Upper Arm
    g.lineStyle(armThickness, giColor, 1);
    g.strokeLineShape(new Phaser.Geom.Line(shoulderX, shoulderY, elbowX, elbowY));

    // Elbow joint
    g.fillStyle(giColor, 1);
    g.fillCircle(elbowX, elbowY, armThickness * 0.5);

    // Forearm (sleeved or bare forearm)
    g.lineStyle(armThickness * 0.85, giColor, 1);
    g.strokeLineShape(new Phaser.Geom.Line(elbowX, elbowY, handX, handY));

    // Wrist wrap / strap
    g.fillStyle(0x1e293b, 1);
    g.fillCircle(handX, handY, armThickness * 0.55);

    // Combat Glove (Padded boxing / karate knuckle glove)
    const gloveRadius = 11 * scale;
    g.fillStyle(gloveColor, 1);
    g.fillCircle(handX, handY, gloveRadius);

    // Glove knuckle pad highlight
    g.fillStyle(0xffffff, 0.4);
    g.fillCircle(handX - 2 * scale, handY - 3 * scale, gloveRadius * 0.45);

    // Glove outer rim stroke
    g.lineStyle(1.5, 0x0f172a, 0.8);
    g.strokeCircle(handX, handY, gloveRadius);
  }
}
