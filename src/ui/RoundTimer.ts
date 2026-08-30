import Phaser from 'phaser';

export class RoundTimer {
  private container: Phaser.GameObjects.Container;
  private timerText: Phaser.GameObjects.Text;
  private bgGraphics: Phaser.GameObjects.Graphics;
  private timePillText: Phaser.GameObjects.Text;
  private lastDisplayedSeconds: number = -1;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.container = scene.add.container(x, y);

    this.bgGraphics = scene.add.graphics();
    this.container.add(this.bgGraphics);

    // Geometric Balance: Circular central badge with white border and dark #1a1a2e fill
    const radius = 38;
    this.bgGraphics.fillStyle(0x1a1a2e, 0.95);
    this.bgGraphics.fillCircle(0, 0, radius);
    this.bgGraphics.lineStyle(4, 0xffffff, 1);
    this.bgGraphics.strokeCircle(0, 0, radius);

    // TIME label pill background
    this.bgGraphics.fillStyle(0xffffff, 1);
    this.bgGraphics.fillRect(-22, radius - 10, 44, 18);

    this.timerText = scene.add.text(0, -2, '99', {
      fontFamily: 'Impact, Changa, sans-serif',
      fontSize: '42px',
      color: '#ffffff',
      fontStyle: 'italic',
      align: 'center',
    }).setOrigin(0.5, 0.5);
    this.container.add(this.timerText);

    // "TIME" label
    this.timePillText = scene.add.text(0, radius - 1, 'TIME', {
      fontFamily: 'Impact, sans-serif',
      fontSize: '11px',
      color: '#0f0c29',
      fontStyle: 'bold',
      letterSpacing: 2,
    }).setOrigin(0.5, 0.5);
    this.container.add(this.timePillText);

    this.container.setDepth(100);
  }

  public setTime(seconds: number): void {
    const s = Math.max(0, Math.ceil(seconds));
    if (s !== this.lastDisplayedSeconds) {
      this.lastDisplayedSeconds = s;
      this.timerText.setText(s < 10 ? `0${s}` : `${s}`);

      if (s <= 10 && s > 0) {
        this.timerText.setColor('#ef4444');
      } else {
        this.timerText.setColor('#ffffff');
      }
    }
  }

  public setVisible(visible: boolean): void {
    this.container.setVisible(visible);
  }

  public destroy(): void {
    this.container.destroy();
  }
}
