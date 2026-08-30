import { ImportedFighterImageConfig } from './types';
import { ImageCropper } from './ImageCropper';

export class ImageExporter {
  /**
   * Triggers a download of the configuration as a structured JSON file.
   */
  public static exportJsonFile(config: ImportedFighterImageConfig): void {
    const exportData = {
      fighterId: config.fighterId,
      displayName: config.displayName,
      imageMode: config.imageMode,
      imageFileName: config.metadata.originalFileName,
      transform: {
        scale: config.transform.scale,
        offsetX: config.transform.offsetX,
        offsetY: config.transform.offsetY,
        rotation: config.transform.rotation,
        opacity: config.transform.opacity,
        flipX: config.transform.flipX,
        flipY: config.transform.flipY,
        lockAspectRatio: config.transform.lockAspectRatio,
      },
      crop: {
        mode: config.crop.mode,
        x: config.crop.x,
        y: config.crop.y,
        scale: config.crop.scale,
      },
      showDefaultBody: config.showDefaultBody,
      metadata: {
        fileSize: config.metadata.fileSize,
        width: config.metadata.width,
        height: config.metadata.height,
      },
      exportedAt: new Date().toISOString(),
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.fighterId}-custom-config.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Generates a clean TypeScript definition string and copies it to clipboard.
   */
  public static async exportTypeScriptCode(config: ImportedFighterImageConfig): Promise<boolean> {
    const id = config.fighterId;
    const tsCode = `export const ${id}ImportedImageConfig = {
  mode: "${config.imageMode}",
  scale: ${config.transform.scale},
  offsetX: ${config.transform.offsetX},
  offsetY: ${config.transform.offsetY},
  rotation: ${config.transform.rotation},
  opacity: ${config.transform.opacity},
  flipX: ${config.transform.flipX},
  flipY: ${config.transform.flipY},
  cropMode: "${config.crop.mode}",
  showDefaultBody: ${config.showDefaultBody},
} as const;
`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(tsCode);
        return true;
      } else {
        // Fallback textarea copy
        const textarea = document.createElement('textarea');
        textarea.value = tsCode;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        return true;
      }
    } catch {
      return false;
    }
  }

  /**
   * Validates and imports configuration from a JSON string.
   */
  public static parseAndValidateJson(
    jsonStr: string,
    currentConfig: ImportedFighterImageConfig
  ): { success: boolean; config?: ImportedFighterImageConfig; errorMessage?: string } {
    try {
      const data = JSON.parse(jsonStr);

      if (!data || typeof data !== 'object') {
        return { success: false, errorMessage: 'ملف JSON غير صالح أو فارغ.' };
      }

      // Merge and sanitize transform
      const tf = data.transform || {};
      const crop = data.crop || {};

      const newConfig: ImportedFighterImageConfig = {
        ...currentConfig,
        imageMode: data.imageMode === 'full' ? 'full' : 'face',
        transform: {
          scale: typeof tf.scale === 'number' ? Math.max(0.25, Math.min(3.0, tf.scale)) : currentConfig.transform.scale,
          offsetX: typeof tf.offsetX === 'number' ? Math.max(-250, Math.min(250, tf.offsetX)) : currentConfig.transform.offsetX,
          offsetY: typeof tf.offsetY === 'number' ? Math.max(-250, Math.min(250, tf.offsetY)) : currentConfig.transform.offsetY,
          rotation: typeof tf.rotation === 'number' ? Math.max(-180, Math.min(180, tf.rotation)) : currentConfig.transform.rotation,
          opacity: typeof tf.opacity === 'number' ? Math.max(0, Math.min(1, tf.opacity)) : currentConfig.transform.opacity,
          flipX: Boolean(tf.flipX),
          flipY: Boolean(tf.flipY),
          lockAspectRatio: tf.lockAspectRatio !== false,
        },
        crop: {
          mode: ['circle', 'ellipse', 'none'].includes(crop.mode) ? crop.mode : currentConfig.crop.mode,
          x: typeof crop.x === 'number' ? crop.x : currentConfig.crop.x,
          y: typeof crop.y === 'number' ? crop.y : currentConfig.crop.y,
          scale: typeof crop.scale === 'number' ? crop.scale : currentConfig.crop.scale,
        },
        showDefaultBody: data.showDefaultBody !== undefined ? Boolean(data.showDefaultBody) : currentConfig.showDefaultBody,
        lastUpdated: Date.now(),
      };

      return { success: true, config: newConfig };
    } catch {
      return { success: false, errorMessage: 'صيغة JSON غير صحيحة أو تالفة.' };
    }
  }

  /**
   * Downloads the edited and transparent cropped PNG image.
   */
  public static async downloadEditedPng(config: ImportedFighterImageConfig): Promise<void> {
    const dataUrl = await ImageCropper.renderCroppedImage(config, 512);
    const a = document.createElement('a');
    a.href = dataUrl;
    const modeSuffix = config.imageMode === 'face' ? 'face' : 'fullbody';
    a.download = `${config.fighterId}-${modeSuffix}-edited.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
}
