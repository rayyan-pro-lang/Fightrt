import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y } from '../game/constants';

export class StageRenderer {
  private scene: Phaser.Scene;
  private bgLayer: Phaser.GameObjects.Graphics;
  private gridLayer: Phaser.GameObjects.Graphics;
  private buildingsLayer: Phaser.GameObjects.Graphics;
  private floorLayer: Phaser.GameObjects.Graphics;
  private lightsLayer: Phaser.GameObjects.Graphics;
  private neonText1: Phaser.GameObjects.Text;
  private neonText2: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.bgLayer = scene.add.graphics();
    this.gridLayer = scene.add.graphics();
    this.buildingsLayer = scene.add.graphics();
    this.floorLayer = scene.add.graphics();
    this.lightsLayer = scene.add.graphics();

    this.bgLayer.setDepth(-10);
    this.gridLayer.setDepth(-9);
    this.buildingsLayer.setDepth(-5);
    this.floorLayer.setDepth(-2);
    this.lightsLayer.setDepth(-1);

    this.drawSky();
    this.drawGeometricGrid();
    this.drawSkyline();
    this.drawFloor();
    this.drawLightingAndDecorations();

    // Geometric Balance Neon Badges
    this.neonText1 = scene.add.text(180, 160, 'RAMI  •  ELECTRIC INDIGO', {
      fontFamily: 'Impact, sans-serif',
      fontSize: '20px',
      color: '#a29bfe',
      fontStyle: 'italic',
      stroke: '#0f0c29',
      strokeThickness: 3,
      shadow: { color: '#6c5ce7', blur: 15, fill: true },
    }).setDepth(-4).setAlpha(0.85);

    this.neonText2 = scene.add.text(GAME_WIDTH - 380, 160, 'YASSIN  •  MINT EMERALD', {
      fontFamily: 'Impact, sans-serif',
      fontSize: '20px',
      color: '#26de81',
      fontStyle: 'italic',
      stroke: '#0f0c29',
      strokeThickness: 3,
      shadow: { color: '#20bf6b', blur: 15, fill: true },
    }).setDepth(-4).setAlpha(0.85);

    // Subtle breathing pulse
    scene.tweens.add({
      targets: [this.neonText1, this.neonText2],
      alpha: { from: 0.6, to: 0.95 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
    });
  }

  private drawSky(): void {
    const g = this.bgLayer;
    g.clear();

    // Geometric Balance: linear-gradient(to bottom, #0f0c29, #302b63, #24243e)
    const bands = [
      { y: 0, h: 220, color: 0x0f0c29 }, // Deep midnight
      { y: 220, h: 240, color: 0x302b63 }, // Vibrant purple-indigo
      { y: 460, h: 260, color: 0x24243e }, // Geometric dusk
    ];

    bands.forEach((b) => {
      g.fillStyle(b.color, 1);
      g.fillRect(0, b.y, GAME_WIDTH, b.h);
    });

    // Central geometric aura halo
    g.fillStyle(0x6c5ce7, 0.08);
    g.fillCircle(GAME_WIDTH / 2, 280, 240);
  }

  private drawGeometricGrid(): void {
    const g = this.gridLayer;
    g.clear();

    // Subtle 30x30 dot grid overlay matching Geometric Balance theme
    g.fillStyle(0xffffff, 0.1);
    for (let x = 15; x < GAME_WIDTH; x += 30) {
      for (let y = 15; y < GROUND_Y - 20; y += 30) {
        g.fillCircle(x, y, 1.2);
      }
    }
  }

  private drawSkyline(): void {
    const g = this.buildingsLayer;
    g.clear();

    // Clean geometric silhouettes
    g.fillStyle(0x13122c, 0.9);
    const distantBuildings = [
      { x: 40, w: 100, h: 330 },
      { x: 160, w: 130, h: 270 },
      { x: 310, w: 90, h: 360 },
      { x: 420, w: 150, h: 290 },
      { x: 590, w: 110, h: 350 },
      { x: 720, w: 130, h: 280 },
      { x: 870, w: 100, h: 380 },
      { x: 990, w: 140, h: 300 },
      { x: 1150, w: 100, h: 340 },
    ];

    distantBuildings.forEach((b) => {
      g.fillRect(b.x, GROUND_Y - b.h, b.w, b.h);

      // Clean rectangular windows in warm mint/lavender
      g.fillStyle(0xa29bfe, 0.25);
      for (let wy = GROUND_Y - b.h + 24; wy < GROUND_Y - 30; wy += 32) {
        for (let wx = b.x + 14; wx < b.x + b.w - 18; wx += 22) {
          if ((wx + wy) % 5 !== 0) {
            g.fillRect(wx, wy, 10, 14);
          }
        }
      }
      g.fillStyle(0x13122c, 0.9);
    });
  }

  private drawFloor(): void {
    const g = this.floorLayer;
    g.clear();

    // Geometric Balance: Dark slate floor #2d3436 with top border #636e72
    const floorH = GAME_HEIGHT - GROUND_Y;

    // Floor base
    g.fillStyle(0x2d3436, 1);
    g.fillRect(0, GROUND_Y, GAME_WIDTH, floorH);

    // Top border #636e72 (4px)
    g.fillStyle(0x636e72, 1);
    g.fillRect(0, GROUND_Y, GAME_WIDTH, 4);

    // Geometric grid floor lines
    g.lineStyle(1, 0x3d4852, 0.7);
    for (let x = 0; x < GAME_WIDTH; x += 80) {
      g.strokeLineShape(new Phaser.Geom.Line(x, GROUND_Y + 4, x, GAME_HEIGHT));
    }
    g.strokeLineShape(new Phaser.Geom.Line(0, GROUND_Y + 30, GAME_WIDTH, GROUND_Y + 30));
  }

  private drawLightingAndDecorations(): void {
    const g = this.lightsLayer;
    g.clear();

    // Left spotlight beam (Indigo/Purple #6c5ce7)
    g.fillStyle(0x6c5ce7, 0.07);
    g.beginPath();
    g.moveTo(100, 0);
    g.lineTo(0, GROUND_Y);
    g.lineTo(400, GROUND_Y);
    g.closePath();
    g.fillPath();

    // Right spotlight beam (Mint/Emerald #26de81)
    g.fillStyle(0x26de81, 0.07);
    g.beginPath();
    g.moveTo(GAME_WIDTH - 100, 0);
    g.lineTo(GAME_WIDTH, GROUND_Y);
    g.lineTo(GAME_WIDTH - 400, GROUND_Y);
    g.closePath();
    g.fillPath();
  }

  public destroy(): void {
    this.bgLayer.destroy();
    this.gridLayer.destroy();
    this.buildingsLayer.destroy();
    this.floorLayer.destroy();
    this.lightsLayer.destroy();
    this.neonText1.destroy();
    this.neonText2.destroy();
  }
}
