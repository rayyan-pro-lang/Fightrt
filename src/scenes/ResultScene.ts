import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../game/constants';
import { MatchResult } from '../game/types';
import { SoundManager } from '../audio/SoundManager';
import { RAMI_DEFINITION, YASSIN_DEFINITION } from '../fighters/fighterDefinitions';
import { CustomizationManager } from '../customization/CustomizationManager';
import { ACCESSORY_DEFINITIONS } from '../customization/customizationPresets';

export class ResultScene extends Phaser.Scene {
  private matchSummary!: MatchResult;

  constructor() {
    super('ResultScene');
  }

  public init(data: { matchSummary: MatchResult }): void {
    this.matchSummary = data.matchSummary;
  }

  public create(): void {
    const width = GAME_WIDTH;
    const height = GAME_HEIGHT;

    const customManager = CustomizationManager.getInstance();
    const p1Custom = customManager.getP1Customization();
    const p2Custom = customManager.getP2Customization();

    const isP1Winner = this.matchSummary?.winnerId === 'p1';
    const winnerDef = isP1Winner ? RAMI_DEFINITION : YASSIN_DEFINITION;
    const winnerCustom = isP1Winner ? p1Custom : p2Custom;
    const winnerThemeColor = winnerCustom.themeColor;

    const winnerAcc = winnerCustom.accessoryType && winnerCustom.accessoryType !== 'none'
      ? ACCESSORY_DEFINITIONS.find(a => a.id === winnerCustom.accessoryType)
      : null;
    const winnerAccIcon = winnerAcc ? ` ${winnerAcc.icon}` : '';

    // Geometric Balance: Deep background gradient
    const bg = this.add.graphics();
    bg.fillStyle(0x0f0c29, 1);
    bg.fillRect(0, 0, width, 240);
    bg.fillStyle(0x302b63, 1);
    bg.fillRect(0, 240, width, 260);
    bg.fillStyle(0x24243e, 1);
    bg.fillRect(0, 500, width, 220);

    // Geometric dot matrix
    bg.fillStyle(0xffffff, 0.09);
    for (let x = 15; x < width; x += 30) {
      for (let y = 15; y < height; y += 30) {
        bg.fillCircle(x, y, 1.2);
      }
    }

    // Winner spotlight glow
    bg.fillStyle(winnerThemeColor, 0.18);
    bg.fillCircle(width / 2, 270, 220);

    // Title banner
    this.add.text(width / 2, 65, 'نهاية القتال • MATCH SUMMARY', {
      fontFamily: 'Cairo, monospace, sans-serif',
      fontSize: '20px',
      color: '#94a3b8',
      fontStyle: 'bold',
      letterSpacing: 2,
    }).setOrigin(0.5, 0.5);

    // Winner announcement in Impact font
    const winnerText = this.add.text(
      width / 2,
      125,
      `🏆 الفائز: ${winnerDef.name.toUpperCase()}${winnerAccIcon} (${winnerDef.arabicName})`,
      {
        fontFamily: 'Impact, Changa, Cairo, sans-serif',
        fontSize: '46px',
        color: '#ffffff',
        fontStyle: 'italic',
        stroke: '#0f0c29',
        strokeThickness: 5,
        shadow: { color: `#${winnerThemeColor.toString(16).padStart(6, '0')}`, blur: 24, fill: true },
      }
    ).setOrigin(0.5, 0.5);

    this.tweens.add({
      targets: winnerText,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 1200,
      yoyo: true,
      repeat: -1,
    });

    // Match Score summary card
    const card = this.add.container(width / 2, 325);
    const cardBg = this.add.graphics();
    cardBg.fillStyle(0x2d3436, 0.95);
    cardBg.fillRoundedRect(-220, -110, 440, 220, 8);
    cardBg.lineStyle(2, winnerThemeColor, 1);
    cardBg.strokeRoundedRect(-220, -110, 440, 220, 8);
    card.add(cardBg);

    // Score numbers
    const scoreText = this.add.text(
      0,
      -50,
      `${this.matchSummary.p1Wins}  -  ${this.matchSummary.p2Wins}`,
      {
        fontFamily: 'Impact, sans-serif',
        fontSize: '58px',
        color: '#ffffff',
        fontStyle: 'italic',
      }
    ).setOrigin(0.5, 0.5);
    card.add(scoreText);

    // Player labels below score
    const p1Acc = p1Custom.accessoryType && p1Custom.accessoryType !== 'none'
      ? ACCESSORY_DEFINITIONS.find(a => a.id === p1Custom.accessoryType)?.icon || ''
      : '';
    const p2Acc = p2Custom.accessoryType && p2Custom.accessoryType !== 'none'
      ? ACCESSORY_DEFINITIONS.find(a => a.id === p2Custom.accessoryType)?.icon || ''
      : '';

    const p1Label = this.add.text(-120, 10, `RAMI ${p1Acc} (P1)`, {
      fontFamily: 'Cairo, monospace, sans-serif',
      fontSize: '17px',
      color: `#${p1Custom.themeColor.toString(16).padStart(6, '0')}`,
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    card.add(p1Label);

    const p2Label = this.add.text(120, 10, `YASSIN ${p2Acc} (P2)`, {
      fontFamily: 'Cairo, monospace, sans-serif',
      fontSize: '17px',
      color: `#${p2Custom.themeColor.toString(16).padStart(6, '0')}`,
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    card.add(p2Label);

    // Rounds details text
    const roundsDesc = this.matchSummary.rounds
      .map((r) => `جولة ${r.roundNumber}: فاز ${r.winnerId === 'p1' ? 'رامي' : r.winnerId === 'p2' ? 'ياسين' : 'تعادل'}`)
      .join(' • ');

    const roundsText = this.add.text(0, 65, roundsDesc, {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '15px',
      color: '#cbd5e1',
    }).setOrigin(0.5, 0.5);
    card.add(roundsText);

    // Action Buttons (Rematch, Customize, and Menu)
    this.createActionButton(width / 2 - 200, 520, 'إعادة القتال ⚔️', 0x6c5ce7, () => {
      SoundManager.getInstance().playRoundStart();
      this.scene.start('FightScene');
    }, 180);

    this.createActionButton(width / 2, 520, 'تخصيص المقاتلين 🎨', 0x10b981, () => {
      SoundManager.getInstance().playMenuClick();
      this.scene.start('CustomizationScene');
    }, 190);

    this.createActionButton(width / 2 + 200, 520, 'القائمة الرئيسية 🏠', 0x2d3436, () => {
      SoundManager.getInstance().playMenuClick();
      this.scene.start('MenuScene');
    }, 180);
  }

  private createActionButton(
    x: number,
    y: number,
    text: string,
    color: number,
    onClick: () => void,
    btnWidth: number = 200
  ): void {
    const btn = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-btnWidth / 2, -24, btnWidth, 48, 6);
    bg.lineStyle(1, 0xffffff, 0.35);
    bg.strokeRoundedRect(-btnWidth / 2, -24, btnWidth, 48, 6);
    btn.add(bg);

    const label = this.add.text(0, 0, text, {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    btn.add(label);

    btn.setSize(btnWidth, 48);
    btn.setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => {
      btn.setScale(1.04);
    });

    btn.on('pointerout', () => {
      btn.setScale(1.0);
    });

    btn.on('pointerdown', () => {
      btn.setScale(0.97);
    });

    btn.on('pointerup', () => {
      onClick();
    });
  }
}

