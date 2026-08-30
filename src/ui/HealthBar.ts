import Phaser from 'phaser';
import { FighterDefinition } from '../game/types';
import { FighterCustomization } from '../customization/customizationTypes';
import { ACCESSORY_DEFINITIONS } from '../customization/customizationPresets';

export class HealthBar {
  private scene: Phaser.Scene;
  private x: number;
  private y: number;
  private width: number;
  private height: number;
  private isLeftAligned: boolean;
  private maxHealth: number;
  private currentHealth: number;
  private targetHealth: number;
  private trailHealth: number;
  private definition: FighterDefinition;
  private customization: FighterCustomization | null = null;

  private container: Phaser.GameObjects.Container;
  private bgGraphics: Phaser.GameObjects.Graphics;
  private barGraphics: Phaser.GameObjects.Graphics;
  private nameText: Phaser.GameObjects.Text;
  private percentText: Phaser.GameObjects.Text;
  private winTokens: Phaser.GameObjects.Arc[] = [];

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    definition: FighterDefinition,
    isLeftAligned: boolean = true,
    customization?: FighterCustomization
  ) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.isLeftAligned = isLeftAligned;
    this.definition = definition;
    this.customization = customization || definition.customization || null;
    this.maxHealth = definition.maxHealth;
    this.currentHealth = definition.maxHealth;
    this.targetHealth = definition.maxHealth;
    this.trailHealth = definition.maxHealth;

    this.container = scene.add.container(x, y);

    this.bgGraphics = scene.add.graphics();
    this.barGraphics = scene.add.graphics();
    this.container.add(this.bgGraphics);
    this.container.add(this.barGraphics);

    const themeColor = this.getThemeColor();
    const themeHex = `#${themeColor.toString(16).padStart(6, '0')}`;

    const accDef = this.customization?.accessoryType && this.customization.accessoryType !== 'none'
      ? ACCESSORY_DEFINITIONS.find(a => a.id === this.customization?.accessoryType)
      : null;
    const accIcon = accDef ? ` ${accDef.icon}` : '';

    // Header: Name & Percentage
    if (isLeftAligned) {
      // P1: Left side name, right side percent
      this.nameText = scene.add.text(0, -28, `${definition.name.toUpperCase()}${accIcon} • ${definition.arabicName}`, {
        fontFamily: 'Changa, Cairo, sans-serif',
        fontSize: '22px',
        color: themeHex,
        fontStyle: '900 italic',
      }).setOrigin(0, 0);

      this.percentText = scene.add.text(width, -24, '100%', {
        fontFamily: 'Cairo, sans-serif',
        fontSize: '16px',
        color: '#ffffff',
        fontStyle: 'bold',
      }).setOrigin(1, 0).setAlpha(0.8);
    } else {
      // P2: Left side percent, right side name
      this.percentText = scene.add.text(0, -24, '100%', {
        fontFamily: 'Cairo, sans-serif',
        fontSize: '16px',
        color: '#ffffff',
        fontStyle: 'bold',
      }).setOrigin(0, 0).setAlpha(0.8);

      this.nameText = scene.add.text(width, -28, `${definition.arabicName} • ${definition.name.toUpperCase()}${accIcon}`, {
        fontFamily: 'Changa, Cairo, sans-serif',
        fontSize: '22px',
        color: themeHex,
        fontStyle: '900 italic',
      }).setOrigin(1, 0);
    }

    this.container.add(this.nameText);
    this.container.add(this.percentText);

    // Win tokens (Round wins dots underneath bar)
    const tokenStartX = isLeftAligned ? 10 : width - 10;
    const tokenDir = isLeftAligned ? 1 : -1;
    for (let i = 0; i < 2; i++) {
      const token = scene.add.circle(tokenStartX + i * tokenDir * 24, height + 14, 8, 0x2d3436);
      token.setStrokeStyle(2, themeColor);
      this.winTokens.push(token);
      this.container.add(token);
    }

    this.drawBackground();
    this.drawBars();
    this.container.setDepth(100);
  }

  private getThemeColor(): number {
    return this.customization?.themeColor ?? this.definition.themeColor;
  }

  private drawBackground(): void {
    const g = this.bgGraphics;
    g.clear();
    const themeCol = this.getThemeColor();

    // Geometric Balance: solid dark container #2d3436 with crisp 2px colored border
    g.fillStyle(0x2d3436, 1);
    g.fillRoundedRect(0, 0, this.width, this.height, 4);
    g.lineStyle(2, themeCol, 1);
    g.strokeRoundedRect(0, 0, this.width, this.height, 4);

    // Inner trough
    g.fillStyle(0x1a1a2e, 0.95);
    g.fillRoundedRect(3, 3, this.width - 6, this.height - 6, 2);
  }

  private drawBars(): void {
    const g = this.barGraphics;
    g.clear();

    const usableWidth = this.width - 6;
    const usableHeight = this.height - 6;

    const trailPercent = Math.max(0, Math.min(1, this.trailHealth / this.maxHealth));
    const currentPercent = Math.max(0, Math.min(1, this.currentHealth / this.maxHealth));

    const trailW = usableWidth * trailPercent;
    const currentW = usableWidth * currentPercent;

    const trailX = this.isLeftAligned ? 3 : 3 + (usableWidth - trailW);
    const currentX = this.isLeftAligned ? 3 : 3 + (usableWidth - currentW);

    // Trailing red damage bar
    if (trailPercent > currentPercent) {
      g.fillStyle(0xef4444, 0.9);
      g.fillRoundedRect(trailX, 3, trailW, usableHeight, 2);
    }

    // Health color gradient: character theme color or critical red
    const baseColor = this.getThemeColor();
    const isCritical = currentPercent < 0.25;

    // Main health bar with vibrant fill
    if (currentW > 0) {
      g.fillStyle(isCritical ? 0xef4444 : baseColor, 1);
      g.fillRoundedRect(currentX, 3, currentW, usableHeight, 2);

      // High gloss geometric accent
      g.fillStyle(0xffffff, 0.35);
      g.fillRoundedRect(currentX, 3, currentW, usableHeight * 0.4, 2);
    }
  }

  public setHealth(health: number): void {
    this.targetHealth = Math.max(0, Math.min(this.maxHealth, health));
    this.currentHealth = this.targetHealth;
    const pct = Math.round((this.currentHealth / this.maxHealth) * 100);
    this.percentText.setText(`${pct}%`);
    this.drawBars();
  }

  public update(delta: number): void {
    // Smooth trailing damage bar decay
    if (this.trailHealth > this.currentHealth) {
      this.trailHealth = Math.max(this.currentHealth, this.trailHealth - (delta * 0.05));
      this.drawBars();
    }
  }

  public setWins(wins: number): void {
    const themeCol = this.getThemeColor();
    for (let i = 0; i < this.winTokens.length; i++) {
      if (i < wins) {
        this.winTokens[i].setFillStyle(themeCol, 1);
        this.winTokens[i].setStrokeStyle(2, 0xffffff);
      } else {
        this.winTokens[i].setFillStyle(0x2d3436, 1);
        this.winTokens[i].setStrokeStyle(2, themeCol);
      }
    }
  }

  public reset(maxHealth: number): void {
    this.maxHealth = maxHealth;
    this.currentHealth = maxHealth;
    this.targetHealth = maxHealth;
    this.trailHealth = maxHealth;
    this.percentText.setText('100%');
    this.drawBars();
  }

  public destroy(): void {
    this.container.destroy();
  }
}

