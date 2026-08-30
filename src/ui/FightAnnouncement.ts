import Phaser from 'phaser';

export class FightAnnouncement {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private bannerBg: Phaser.GameObjects.Graphics;
  private watermarkText: Phaser.GameObjects.Text;
  private mainText: Phaser.GameObjects.Text;
  private subText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const centerX = scene.cameras.main.width / 2;
    const centerY = scene.cameras.main.height / 2 - 30;

    this.container = scene.add.container(centerX, centerY);

    // Large background watermark text in Impact font (opacity 0.18)
    this.watermarkText = scene.add.text(0, -25, '', {
      fontFamily: 'Impact, Changa, sans-serif',
      fontSize: '110px',
      color: '#ffffff',
      fontStyle: 'italic',
      align: 'center',
    }).setOrigin(0.5, 0.5).setAlpha(0.18);
    this.container.add(this.watermarkText);

    this.bannerBg = scene.add.graphics();
    this.container.add(this.bannerBg);

    this.mainText = scene.add.text(0, 5, '', {
      fontFamily: 'Impact, Cairo, sans-serif',
      fontSize: '40px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#0f0c29',
      strokeThickness: 4,
    }).setOrigin(0.5, 0.5);
    this.container.add(this.mainText);

    this.subText = scene.add.text(0, 42, '', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '20px',
      color: '#fef08a',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    this.container.add(this.subText);

    this.container.setDepth(200);
    this.container.setAlpha(0);
    this.container.setScale(0.5);
  }

  public showAnnouncement(
    main: string,
    sub: string = '',
    durationMs: number = 1500,
    onComplete?: () => void
  ): void {
    this.mainText.setText(main);
    this.subText.setText(sub);
    this.watermarkText.setText(sub || main);

    // Draw Geometric Balance skewed red combat pill
    this.bannerBg.clear();

    const pillW = Math.max(340, main.length * 28 + 80);
    const pillH = 60;
    const halfW = pillW / 2;
    const halfH = pillH / 2;
    const skew = 16;

    // Red pill with geometric skew
    this.bannerBg.fillStyle(0xdc2626, 0.95);
    this.bannerBg.beginPath();
    this.bannerBg.moveTo(-halfW + skew, -halfH + 5);
    this.bannerBg.lineTo(halfW + skew, -halfH + 5);
    this.bannerBg.lineTo(halfW - skew, halfH + 5);
    this.bannerBg.lineTo(-halfW - skew, halfH + 5);
    this.bannerBg.closePath();
    this.bannerBg.fillPath();

    this.bannerBg.lineStyle(2, 0xffffff, 0.6);
    this.bannerBg.strokePath();

    this.scene.tweens.killTweensOf(this.container);

    this.container.setAlpha(0);
    this.container.setScale(0.4);

    // Pop in with smooth punch
    this.scene.tweens.add({
      targets: this.container,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 260,
      ease: 'Back.easeOut',
      onComplete: () => {
        // Hold then fade out
        this.scene.time.delayedCall(durationMs - 450, () => {
          this.scene.tweens.add({
            targets: this.container,
            alpha: 0,
            scaleX: 1.15,
            scaleY: 1.15,
            duration: 220,
            ease: 'Power2',
            onComplete: () => {
              if (onComplete) onComplete();
            },
          });
        });
      },
    });
  }

  public destroy(): void {
    this.container.destroy();
  }
}
