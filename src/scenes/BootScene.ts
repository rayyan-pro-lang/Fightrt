import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public create(): void {
    // Generate particle / spark textures
    this.createSparkTexture();
    this.createHitFlashTexture();

    this.scene.start('PreloadScene');
  }

  private createSparkTexture(): void {
    if (!this.textures.exists('hit_spark')) {
      const canvas = document.createElement('canvas');
      canvas.width = 16;
      canvas.height = 16;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(8, 8, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(8, 8, 4, 0, Math.PI * 2);
        ctx.fill();
        this.textures.addCanvas('hit_spark', canvas);
      }
    }
  }

  private createHitFlashTexture(): void {
    if (!this.textures.exists('hit_flash')) {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.4, 'rgba(250, 204, 21, 0.8)');
        grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        this.textures.addCanvas('hit_flash', canvas);
      }
    }
  }
}
