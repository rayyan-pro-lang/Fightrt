import Phaser from 'phaser';
import { FIGHTER_DEFINITIONS } from '../fighters/fighterDefinitions';
import { FighterImageImporter } from '../customization/image-import/FighterImageImporter';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  public preload(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Loading UI
    const titleText = this.add.text(width / 2, height / 2 - 60, 'FRIENDS FIGHTER', {
      fontFamily: 'Changa, sans-serif',
      fontSize: '42px',
      color: '#f59e0b',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);

    const subText = this.add.text(width / 2, height / 2 - 10, 'جاري تجهيز ساحة القتال...', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '22px',
      color: '#94a3b8',
    }).setOrigin(0.5, 0.5);

    const progressBg = this.add.graphics();
    progressBg.fillStyle(0x1e293b, 1);
    progressBg.fillRoundedRect(width / 2 - 160, height / 2 + 30, 320, 16, 8);

    const progressBar = this.add.graphics();

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x3b82f6, 1);
      progressBar.fillRoundedRect(width / 2 - 156, height / 2 + 34, 312 * value, 8, 4);
    });

    // Try loading fighter face textures
    Object.values(FIGHTER_DEFINITIONS).forEach((fighter) => {
      if (fighter.facePath) {
        this.load.image(`${fighter.id}_face`, fighter.facePath);
      }
      if (fighter.bodyPath) {
        this.load.image(`${fighter.id}_body`, fighter.bodyPath);
      }
    });

    // Catch loader errors silently so missing face files don't stop the game!
    this.load.on('loaderror', (fileObj: Phaser.Loader.File) => {
      console.warn(`[FriendsFighter] Texture "${fileObj.key}" not found or failed to load. Will use procedural fallback.`);
    });
  }

  public create(): void {
    FighterImageImporter.getInstance().initialize().then(async () => {
      try {
        await FighterImageImporter.getInstance().syncTextureToScene(this, 'rami');
        await FighterImageImporter.getInstance().syncTextureToScene(this, 'yassin');
      } catch {
        // Safe ignore
      }
    });

    this.time.delayedCall(300, () => {
      this.scene.start('MenuScene');
    });
  }
}
