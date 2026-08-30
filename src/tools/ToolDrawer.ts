import Phaser from 'phaser';
import { FighterToolId } from '../customization/customizationTypes';
import { TOOL_DEFINITIONS } from './toolDefinitions';

export class ToolDrawer {
  /**
   * Renders the specified tool relative to origin (0, 0) inside the given Graphics object.
   */
  public static drawTool(
    g: Phaser.GameObjects.Graphics,
    toolId: FighterToolId,
    scale: number = 1.0,
    animTime: number = 0
  ): void {
    const def = TOOL_DEFINITIONS[toolId];
    if (!def || toolId === 'none') {
      return;
    }

    g.save();

    switch (toolId) {
      case 'foam_sword': {
        // Handle
        g.fillStyle(0x334155, 1);
        g.fillRoundedRect(-4 * scale, 12 * scale, 8 * scale, 22 * scale, 2);
        // Pommel
        g.fillStyle(0xf59e0b, 1);
        g.fillCircle(0, 36 * scale, 5 * scale);
        // Crossguard
        g.fillStyle(0x0284c7, 1);
        g.fillRoundedRect(-18 * scale, 8 * scale, 36 * scale, 7 * scale, 3);
        // Foam Blade (Soft cyan rounded blade)
        g.fillStyle(0x38bdf8, 1);
        g.fillRoundedRect(-7 * scale, -50 * scale, 14 * scale, 58 * scale, 6);
        // Foam Highlights
        g.fillStyle(0xbae6fd, 0.9);
        g.fillRoundedRect(-4 * scale, -46 * scale, 4 * scale, 48 * scale, 3);
        // Soft tip
        g.fillStyle(0x7dd3fc, 1);
        g.fillCircle(0, -50 * scale, 7 * scale);
        break;
      }

      case 'toy_blaster': {
        // Handle / Grip
        g.fillStyle(0x475569, 1);
        g.fillRoundedRect(-4 * scale, 4 * scale, 9 * scale, 18 * scale, 2);
        // Gun Body
        g.fillStyle(0xa855f7, 1);
        g.fillRoundedRect(-8 * scale, -10 * scale, 32 * scale, 16 * scale, 5);
        // Bubble Chamber (glowing sphere)
        const pulse = Math.sin(animTime * 6) * 1.5 * scale;
        g.fillStyle(0x38bdf8, 0.85);
        g.fillCircle(4 * scale, -12 * scale, (8 * scale) + pulse);
        g.fillStyle(0xffffff, 0.8);
        g.fillCircle(2 * scale, -14 * scale, 3 * scale);
        // Nozzle ring
        g.fillStyle(0xfacc15, 1);
        g.fillRoundedRect(22 * scale, -8 * scale, 6 * scale, 12 * scale, 2);
        g.fillStyle(0xec4899, 1);
        g.fillCircle(28 * scale, -2 * scale, 4 * scale);
        break;
      }

      case 'rubber_hammer': {
        // Long wooden handle
        g.fillStyle(0xb45309, 1);
        g.fillRoundedRect(-4 * scale, -5 * scale, 8 * scale, 42 * scale, 2);
        // Grip wrapping
        g.fillStyle(0xfef08a, 1);
        g.fillRect(-4 * scale, 18 * scale, 8 * scale, 4 * scale);
        g.fillRect(-4 * scale, 26 * scale, 8 * scale, 4 * scale);
        // Gigantic Rubber Hammer Head
        g.fillStyle(0xef4444, 1);
        g.fillRoundedRect(-24 * scale, -32 * scale, 48 * scale, 28 * scale, 7);
        // Strike faces (yellow cartoon caps)
        g.fillStyle(0xfacc15, 1);
        g.fillRoundedRect(-27 * scale, -30 * scale, 6 * scale, 24 * scale, 3);
        g.fillRoundedRect(21 * scale, -30 * scale, 6 * scale, 24 * scale, 3);
        // Top cap
        g.fillStyle(0x991b1b, 1);
        g.fillCircle(0, -32 * scale, 6 * scale);
        break;
      }

      case 'frying_pan': {
        // Long handle
        g.fillStyle(0x1e293b, 1);
        g.fillRoundedRect(-4 * scale, 8 * scale, 8 * scale, 30 * scale, 3);
        g.fillStyle(0x94a3b8, 1);
        g.fillCircle(0, 34 * scale, 3 * scale);
        // Pan Base (Deep skillet)
        g.fillStyle(0x334155, 1);
        g.fillCircle(0, -14 * scale, 24 * scale);
        // Pan Inner Basin
        g.fillStyle(0x0f172a, 1);
        g.fillCircle(0, -14 * scale, 19 * scale);
        // Metallic sheen arc
        g.lineStyle(2 * scale, 0x94a3b8, 0.7);
        g.beginPath();
        g.arc(0, -14 * scale, 15 * scale, -Math.PI * 0.7, -Math.PI * 0.2);
        g.strokePath();
        break;
      }

      case 'banana': {
        // Banana Peel body
        g.fillStyle(0xeab308, 1);
        g.beginPath();
        g.arc(0, 0, 18 * scale, -Math.PI * 0.8, Math.PI * 0.2);
        g.lineTo(14 * scale, 10 * scale);
        g.closePath();
        g.fillPath();
        // Inner fruit cream
        g.fillStyle(0xfef08a, 1);
        g.fillCircle(2 * scale, -4 * scale, 10 * scale);
        // Green stem & brown tip
        g.fillStyle(0x65a30d, 1);
        g.fillCircle(-14 * scale, -10 * scale, 4 * scale);
        g.fillStyle(0x78350f, 1);
        g.fillCircle(14 * scale, 10 * scale, 3 * scale);
        break;
      }

      case 'slipper': {
        // Pink Sole
        g.fillStyle(0xec4899, 1);
        g.fillRoundedRect(-14 * scale, -22 * scale, 28 * scale, 44 * scale, 12);
        // Sole rim
        g.lineStyle(2 * scale, 0xdb2777, 1);
        g.strokeRoundedRect(-14 * scale, -22 * scale, 28 * scale, 44 * scale, 12);
        // Cyan V-strap
        g.lineStyle(4 * scale, 0x06b6d4, 1);
        g.beginPath();
        g.moveTo(-10 * scale, 2 * scale);
        g.lineTo(0, -12 * scale);
        g.lineTo(10 * scale, 2 * scale);
        g.strokePath();
        // Center toe anchor button
        g.fillStyle(0xfacc15, 1);
        g.fillCircle(0, -12 * scale, 3.5 * scale);
        break;
      }

      case 'broomstick': {
        // Long wooden shaft
        g.fillStyle(0x78350f, 1);
        g.fillRoundedRect(-3 * scale, -45 * scale, 6 * scale, 85 * scale, 2);
        // Bristles (golden straw)
        g.fillStyle(0xd97706, 1);
        g.beginPath();
        g.moveTo(-18 * scale, 40 * scale);
        g.lineTo(18 * scale, 40 * scale);
        g.lineTo(6 * scale, 10 * scale);
        g.lineTo(-6 * scale, 10 * scale);
        g.closePath();
        g.fillPath();
        // Red Binding ring
        g.fillStyle(0xdc2626, 1);
        g.fillRoundedRect(-8 * scale, 10 * scale, 16 * scale, 6 * scale, 2);
        break;
      }

      case 'calculator': {
        // Blue calculator casing
        g.fillStyle(0x0284c7, 1);
        g.fillRoundedRect(-18 * scale, -24 * scale, 36 * scale, 48 * scale, 6);
        // LCD Screen (green tinted with numbers)
        g.fillStyle(0x86efac, 1);
        g.fillRoundedRect(-14 * scale, -20 * scale, 28 * scale, 11 * scale, 2);
        // Screen text simulation
        g.fillStyle(0x14532d, 1);
        g.fillRect(-11 * scale, -16 * scale, 22 * scale, 4 * scale);
        // Keypad buttons
        g.fillStyle(0xf8fafc, 1);
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 3; col++) {
            g.fillRoundedRect(
              (-12 + col * 9) * scale,
              (-4 + row * 8) * scale,
              6 * scale,
              5 * scale,
              1
            );
          }
        }
        // Orange "=" button
        g.fillStyle(0xf97316, 1);
        g.fillRoundedRect(6 * scale, 12 * scale, 6 * scale, 5 * scale, 1);
        break;
      }

      case 'money_bag': {
        // Golden/green Money Sack
        g.fillStyle(0x16a34a, 1);
        g.fillCircle(0, 4 * scale, 20 * scale);
        // Tied neck
        g.fillStyle(0x15803d, 1);
        g.fillRoundedRect(-12 * scale, -18 * scale, 24 * scale, 10 * scale, 4);
        // Gold rope tie
        g.fillStyle(0xfacc15, 1);
        g.fillRoundedRect(-14 * scale, -14 * scale, 28 * scale, 4 * scale, 2);
        // Big Dollar Sign ($)
        g.fillStyle(0xfef08a, 1);
        g.fillCircle(0, 4 * scale, 10 * scale);
        g.fillStyle(0x15803d, 1);
        g.fillRoundedRect(-2 * scale, -2 * scale, 4 * scale, 12 * scale, 1);
        break;
      }

      case 'barcode_scanner': {
        // Gun Body
        g.fillStyle(0xdc2626, 1);
        g.fillRoundedRect(-10 * scale, -16 * scale, 30 * scale, 18 * scale, 4);
        // Handle
        g.fillStyle(0x1e293b, 1);
        g.fillRoundedRect(-6 * scale, 2 * scale, 10 * scale, 22 * scale, 3);
        // Scanner Glass Window (glows red)
        g.fillStyle(0xffffff, 1);
        g.fillRoundedRect(18 * scale, -14 * scale, 4 * scale, 14 * scale, 1);
        // Yellow Trigger
        g.fillStyle(0xfacc15, 1);
        g.fillRect(4 * scale, 4 * scale, 4 * scale, 6 * scale);
        break;
      }

      case 'receipt_book': {
        // Pad Clipboard / Cover
        g.fillStyle(0x334155, 1);
        g.fillRoundedRect(-16 * scale, -22 * scale, 32 * scale, 44 * scale, 4);
        // White papers
        g.fillStyle(0xf8fafc, 1);
        g.fillRoundedRect(-13 * scale, -19 * scale, 26 * scale, 38 * scale, 2);
        // Top red header banner
        g.fillStyle(0xef4444, 1);
        g.fillRect(-13 * scale, -19 * scale, 26 * scale, 6 * scale);
        // Blue lines
        g.fillStyle(0x94a3b8, 1);
        for (let i = 0; i < 4; i++) {
          g.fillRect(-10 * scale, (-8 + i * 6) * scale, 20 * scale, 2 * scale);
        }
        break;
      }
    }

    g.restore();
  }
}
