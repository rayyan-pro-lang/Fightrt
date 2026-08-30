import Phaser from 'phaser';
import { ImportedFighterImageConfig, DEFAULT_TRANSFORM, DEFAULT_CROP } from './types';
import { FighterCustomizationStorage } from '../storage/FighterCustomizationStorage';
import { ImageCropper } from './ImageCropper';

export class FighterImageImporter {
  private static instance: FighterImageImporter;

  private p1ImageConfig: ImportedFighterImageConfig | null = null;
  private p2ImageConfig: ImportedFighterImageConfig | null = null;
  private isInitialized: boolean = false;

  private constructor() {}

  public static getInstance(): FighterImageImporter {
    if (!FighterImageImporter.instance) {
      FighterImageImporter.instance = new FighterImageImporter();
    }
    return FighterImageImporter.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;
    try {
      this.p1ImageConfig = await FighterCustomizationStorage.loadConfig('rami');
      this.p2ImageConfig = await FighterCustomizationStorage.loadConfig('yassin');
    } catch {
      // Ignore if load fails
    }
    this.isInitialized = true;
  }

  public getConfig(fighterId: 'rami' | 'yassin'): ImportedFighterImageConfig | null {
    return fighterId === 'rami' ? this.p1ImageConfig : this.p2ImageConfig;
  }

  public async setConfig(fighterId: 'rami' | 'yassin', config: ImportedFighterImageConfig): Promise<void> {
    if (fighterId === 'rami') {
      this.p1ImageConfig = config;
    } else {
      this.p2ImageConfig = config;
    }
    await FighterCustomizationStorage.saveConfig(fighterId, config);
  }

  public async removeImage(fighterId: 'rami' | 'yassin'): Promise<void> {
    if (fighterId === 'rami') {
      this.p1ImageConfig = null;
    } else {
      this.p2ImageConfig = null;
    }
    await FighterCustomizationStorage.deleteConfig(fighterId);
  }

  public async clearAllImages(): Promise<void> {
    this.p1ImageConfig = null;
    this.p2ImageConfig = null;
    await FighterCustomizationStorage.clearAll();
  }

  /**
   * Registers or updates texture in Phaser scene for the given fighter.
   */
  public async syncTextureToScene(scene: Phaser.Scene, fighterId: 'rami' | 'yassin'): Promise<string | null> {
    const config = this.getConfig(fighterId);
    const textureKey = `custom_${fighterId}_${config?.imageMode || 'face'}`;

    if (!config || !config.imageData) {
      return null;
    }

    try {
      // Generate processed/cropped image for high quality rendering
      const croppedDataUrl = await ImageCropper.renderCroppedImage(config, 512);

      await new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            if (scene.textures.exists(textureKey)) {
              const tex = scene.textures.get(textureKey);
              if (tex && typeof (tex as any).setSource === 'function') {
                (tex as any).setSource(img);
              } else {
                scene.textures.remove(textureKey);
                scene.textures.addImage(textureKey, img);
              }
            } else {
              scene.textures.addImage(textureKey, img);
            }
            resolve();
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = (e) => reject(e);
        img.src = croppedDataUrl;
      });

      return textureKey;
    } catch {
      return null;
    }
  }

  public createDefaultConfig(
    fighterId: 'rami' | 'yassin',
    dataUrl: string,
    metadata: { originalFileName: string; mimeType: string; fileSize: number; width: number; height: number }
  ): ImportedFighterImageConfig {
    return {
      fighterId,
      displayName: fighterId === 'rami' ? 'رامي' : 'ياسين',
      imageMode: 'face',
      imageData: dataUrl,
      metadata,
      transform: { ...DEFAULT_TRANSFORM },
      crop: { ...DEFAULT_CROP },
      showDefaultBody: false,
      lastUpdated: Date.now(),
    };
  }
}
