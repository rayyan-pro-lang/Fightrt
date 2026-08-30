import Phaser from 'phaser';
import { AccessoryType } from './customizationTypes';

export class AccessoryDrawer {
  /**
   * Draws an accessory onto a Phaser Graphics object centered on (0, 0) of the fighter's head.
   * @param g The Phaser Graphics object to draw onto.
   * @param type The type of accessory to render.
   * @param color The primary color of the accessory.
   * @param animTimer Animation timer for secondary dynamics (e.g. waving headband tails).
   * @param facingRight Whether the fighter is facing right.
   */
  public static drawAccessory(
    g: Phaser.GameObjects.Graphics,
    type: AccessoryType,
    color: number,
    animTimer: number = 0,
    facingRight: boolean = true
  ): void {
    if (type === 'none') {
      return;
    }

    const dir = facingRight ? 1 : -1;

    switch (type) {
      case 'headband': {
        // Main headband across forehead
        g.fillStyle(color, 1);
        g.fillRoundedRect(-23, -13, 46, 9, 3);
        g.lineStyle(1.5, 0xffffff, 0.4);
        g.strokeRoundedRect(-23, -13, 46, 9, 3);

        // Center emblem or accent dot
        g.fillStyle(0xffffff, 0.9);
        g.fillCircle(0, -8.5, 2.5);

        // Flowing ribbon tails trailing in the back
        const wave1 = Math.sin(animTimer * 5) * 4;
        const wave2 = Math.cos(animTimer * 4.5) * 6;

        g.fillStyle(color, 0.95);
        // Ribbon 1
        g.beginPath();
        g.moveTo(-22, -9);
        g.lineTo(-34 + wave1, -2 + wave1 * 0.5);
        g.lineTo(-44 + wave2, 8 + wave2);
        g.lineTo(-39 + wave2, 10 + wave2);
        g.lineTo(-30 + wave1, 0 + wave1 * 0.5);
        g.lineTo(-22, -5);
        g.closePath();
        g.fillPath();

        // Ribbon 2 (shorter)
        g.beginPath();
        g.moveTo(-21, -8);
        g.lineTo(-30 + wave2 * 0.7, 4 + wave1 * 0.6);
        g.lineTo(-36 + wave1 * 0.8, 16 + wave1);
        g.lineTo(-32 + wave1 * 0.8, 18 + wave1);
        g.lineTo(-26 + wave2 * 0.7, 6 + wave1 * 0.6);
        g.lineTo(-21, -4);
        g.closePath();
        g.fillPath();
        break;
      }

      case 'sunglasses': {
        // Sleek cyber shades / sunglasses
        // Frame outline / bridge
        g.fillStyle(0x0f172a, 1);
        g.fillRect(-18, -4, 36, 3);

        // Left lens
        g.fillStyle(color, 1);
        g.fillRoundedRect(-17, -3, 15, 11, 2);
        g.lineStyle(1.5, 0x0f172a, 1);
        g.strokeRoundedRect(-17, -3, 15, 11, 2);

        // Right lens
        g.fillStyle(color, 1);
        g.fillRoundedRect(2, -3, 15, 11, 2);
        g.lineStyle(1.5, 0x0f172a, 1);
        g.strokeRoundedRect(2, -3, 15, 11, 2);

        // Glossy reflection shine lines on lenses
        g.lineStyle(1.5, 0xffffff, 0.75);
        // Left lens shine
        g.beginPath();
        g.moveTo(-14, 0);
        g.lineTo(-8, 6);
        g.strokePath();

        // Right lens shine
        g.beginPath();
        g.moveTo(5, 0);
        g.lineTo(11, 6);
        g.strokePath();

        // Frame arms to ears
        g.lineStyle(2, 0x0f172a, 1);
        g.strokeLineShape(new Phaser.Geom.Line(-17, -2, -23, -4));
        g.strokeLineShape(new Phaser.Geom.Line(17, -2, 23, -4));
        break;
      }

      case 'cap': {
        // Baseball cap dome
        g.fillStyle(color, 1);
        g.beginPath();
        g.arc(0, -10, 23, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), false);
        g.closePath();
        g.fillPath();

        // Cap rim outline
        g.lineStyle(2, 0x0f172a, 0.5);
        g.strokeLineShape(new Phaser.Geom.Line(-22, -10, 22, -10));

        // Extended visor protruding in front
        g.fillStyle(color, 1);
        g.beginPath();
        g.moveTo(6, -10);
        g.lineTo(34, -4);
        g.lineTo(32, -1);
        g.lineTo(4, -7);
        g.closePath();
        g.fillPath();
        g.lineStyle(1.5, 0x0f172a, 0.6);
        g.strokePath();

        // Top button
        g.fillStyle(0xffffff, 0.95);
        g.fillCircle(0, -23, 3);
        break;
      }

      case 'crown': {
        // Golden Royal Crown
        const crownBaseY = -18;
        g.fillStyle(color || 0xf59e0b, 1);
        g.beginPath();
        g.moveTo(-18, crownBaseY);
        g.lineTo(-20, crownBaseY - 14); // Left peak
        g.lineTo(-10, crownBaseY - 6);  // Left valley
        g.lineTo(0, crownBaseY - 18);   // Center highest peak
        g.lineTo(10, crownBaseY - 6);   // Right valley
        g.lineTo(20, crownBaseY - 14);  // Right peak
        g.lineTo(18, crownBaseY);
        g.closePath();
        g.fillPath();

        // Crisp gold outline
        g.lineStyle(1.5, 0xffffff, 0.8);
        g.strokePath();

        // Crown base band
        g.fillStyle(0xd97706, 1);
        g.fillRect(-18, crownBaseY - 3, 36, 4);

        // Gemstones
        // Center Ruby
        g.fillStyle(0xef4444, 1);
        g.fillCircle(0, crownBaseY - 9, 3);
        // Left Sapphire
        g.fillStyle(0x3b82f6, 1);
        g.fillCircle(-12, crownBaseY - 6, 2.5);
        // Right Emerald
        g.fillStyle(0x10b981, 1);
        g.fillCircle(12, crownBaseY - 6, 2.5);
        break;
      }

      case 'eyepatch': {
        // Tactical Eye Patch
        // Strap around head
        g.lineStyle(2, 0x111827, 0.9);
        g.strokeLineShape(new Phaser.Geom.Line(-22, -14, 22, 6));

        // Eye patch shape over the front eye
        g.fillStyle(color || 0x111827, 1);
        g.fillRoundedRect(1, -5, 12, 12, 3);
        g.lineStyle(1.5, 0xffffff, 0.3);
        g.strokeRoundedRect(1, -5, 12, 12, 3);

        // Center metal skull or rivet
        g.fillStyle(0xe2e8f0, 1);
        g.fillCircle(7, 1, 2);
        break;
      }

      case 'ninja_mask': {
        // Shinobi Ninja lower-face mask
        g.fillStyle(color || 0x0f172a, 1);
        g.beginPath();
        g.moveTo(-22, 2);
        g.lineTo(-14, 20);
        g.lineTo(0, 23);
        g.lineTo(14, 20);
        g.lineTo(22, 2);
        g.lineTo(0, 5);
        g.closePath();
        g.fillPath();

        // Mask fabric folds and outline
        g.lineStyle(1.5, 0xffffff, 0.35);
        g.strokePath();

        g.lineStyle(1, 0xffffff, 0.2);
        g.strokeLineShape(new Phaser.Geom.Line(-12, 10, 0, 12));
        g.strokeLineShape(new Phaser.Geom.Line(0, 12, 12, 10));
        break;
      }
    }
  }
}
