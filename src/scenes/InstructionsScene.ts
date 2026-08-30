import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../game/constants';
import { SoundManager } from '../audio/SoundManager';

export class InstructionsScene extends Phaser.Scene {
  constructor() {
    super('InstructionsScene');
  }

  public create(): void {
    const width = GAME_WIDTH;
    const height = GAME_HEIGHT;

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

    // Header Title
    this.add.text(width / 2, 55, 'تعليمات اللعبة وأزرار التحكم', {
      fontFamily: 'Changa, Cairo, sans-serif',
      fontSize: '38px',
      color: '#ffffff',
      fontStyle: 'bold',
      shadow: { color: '#6c5ce7', blur: 16, fill: true },
    }).setOrigin(0.5, 0.5);

    // P1 Box (Rami - Electric Indigo)
    this.createControlsPanel(
      width * 0.28,
      270,
      'اللاعب 1: رامي (P1) • ELECTRIC INDIGO',
      0x6c5ce7,
      [
        { key: 'A', action: 'تحرك لليسار' },
        { key: 'D', action: 'تحرك لليمين' },
        { key: 'W', action: 'قفز لأعلى' },
        { key: 'S', action: 'انحناء / دفاع (تقليل 70% ضرر)' },
        { key: 'F', action: 'لكمة سريعة (6 ضرر)' },
        { key: 'G', action: 'ركلة قوية (10 ضرر)' },
        { key: 'H', action: 'ضربة خاصة خارقة (15 ضرر)' },
      ]
    );

    // P2 Box (Yassin - Mint Emerald)
    this.createControlsPanel(
      width * 0.72,
      270,
      'اللاعب 2: ياسين (P2) • MINT EMERALD',
      0x26de81,
      [
        { key: '←', action: 'تحرك لليسار' },
        { key: '→', action: 'تحرك لليمين' },
        { key: '↑', action: 'قفز لأعلى' },
        { key: '↓', action: 'انحناء / دفاع (تقليل 70% ضرر)' },
        { key: 'J', action: 'لكمة سريعة (6 ضرر)' },
        { key: 'K', action: 'ركلة قوية (10 ضرر)' },
        { key: 'L', action: 'ضربة خاصة خارقة (15 ضرر)' },
      ]
    );

    // Combat notes bar
    const tipsBox = this.add.graphics();
    tipsBox.fillStyle(0x2d3436, 0.95);
    tipsBox.fillRoundedRect(width * 0.1, 480, width * 0.8, 90, 6);
    tipsBox.lineStyle(1, 0x636e72, 1);
    tipsBox.strokeRoundedRect(width * 0.1, 480, width * 0.8, 90, 6);

    this.add.text(
      width / 2,
      525,
      '💡 نصائح قتالية: نظام القتال أفضل من 3 جولات (Best of 3) • مدة كل جولة 99 ثانية • الدفاع بـ S أو ↓ يقلل الضرر بنسبة 70% • اضغط Escape للإيقاف المؤقت أثناء القتال',
      {
        fontFamily: 'Cairo, sans-serif',
        fontSize: '16px',
        color: '#e2e8f0',
        align: 'center',
      }
    ).setOrigin(0.5, 0.5);

    // Back to Menu Button (Electric Indigo)
    const backBtn = this.add.container(width / 2, 630);
    const btnBg = this.add.graphics();
    btnBg.fillStyle(0x6c5ce7, 1);
    btnBg.fillRoundedRect(-120, -24, 240, 48, 6);
    btnBg.lineStyle(1, 0xffffff, 0.4);
    btnBg.strokeRoundedRect(-120, -24, 240, 48, 6);
    backBtn.add(btnBg);

    const btnText = this.add.text(0, 0, 'العودة للقائمة الرئيسية ↩', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    backBtn.add(btnText);

    backBtn.setSize(240, 48);
    backBtn.setInteractive({ useHandCursor: true });
    backBtn.on('pointerup', () => {
      SoundManager.getInstance().playMenuClick();
      this.scene.start('MenuScene');
    });
  }

  private createControlsPanel(
    x: number,
    y: number,
    title: string,
    accentColor: number,
    items: { key: string; action: string }[]
  ): void {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(0x2d3436, 0.95);
    bg.fillRoundedRect(-240, -170, 480, 340, 8);
    bg.lineStyle(2, accentColor, 1);
    bg.strokeRoundedRect(-240, -170, 480, 340, 8);
    container.add(bg);

    // Title
    const t = this.add.text(0, -135, title, {
      fontFamily: 'Changa, Cairo, sans-serif',
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold italic',
    }).setOrigin(0.5, 0.5);
    container.add(t);

    // Controls list
    items.forEach((item, idx) => {
      const rowY = -90 + idx * 32;

      // Key pill
      const keyBg = this.add.graphics();
      keyBg.fillStyle(0x1a1a2e, 1);
      keyBg.fillRoundedRect(-210, rowY - 12, 45, 24, 4);
      keyBg.lineStyle(1, 0xffffff, 0.25);
      keyBg.strokeRoundedRect(-210, rowY - 12, 45, 24, 4);
      container.add(keyBg);

      const keyText = this.add.text(-187, rowY, item.key, {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#f8fafc',
        fontStyle: 'bold',
      }).setOrigin(0.5, 0.5);
      container.add(keyText);

      // Action label
      const actionText = this.add.text(-145, rowY - 10, item.action, {
        fontFamily: 'Cairo, sans-serif',
        fontSize: '16px',
        color: '#cbd5e1',
      });
      container.add(actionText);
    });
  }
}
