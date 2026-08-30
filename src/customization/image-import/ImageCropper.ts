import { ImportedFighterImageConfig } from './types';

export class ImageCropper {
  /**
   * Renders the edited and cropped image onto an HTML5 canvas and returns a base64 PNG data URL.
   * This is used for generating textures and downloading the transparent edited face or full body.
   */
  public static async renderCroppedImage(config: ImportedFighterImageConfig, targetSize: number = 256): Promise<string> {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('فشل تحميل الصورة'));
      image.src = config.imageData;
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context not available');

    ctx.clearRect(0, 0, targetSize, targetSize);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const cx = targetSize / 2;
    const cy = targetSize / 2;

    ctx.save();

    // Apply clipping path if in face mode
    if (config.imageMode === 'face') {
      const cropRadius = (targetSize / 2) * 0.92 * (config.crop.scale || 1.0);
      const cropCenterX = cx + (config.crop.x || 0);
      const cropCenterY = cy + (config.crop.y || 0);

      if (config.crop.mode === 'circle') {
        ctx.beginPath();
        ctx.arc(cropCenterX, cropCenterY, cropRadius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
      } else if (config.crop.mode === 'ellipse') {
        ctx.beginPath();
        ctx.ellipse(cropCenterX, cropCenterY, cropRadius, cropRadius * 1.15, 0, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
      }
      // If cropMode === 'none', no clip is applied
    }

    // Apply opacity
    ctx.globalAlpha = Math.max(0, Math.min(1, config.transform.opacity));

    // Translate to center + user offset
    ctx.translate(cx + config.transform.offsetX, cy + config.transform.offsetY);

    // Apply rotation
    const rad = (config.transform.rotation * Math.PI) / 180;
    ctx.rotate(rad);

    // Apply flip & scale
    const scaleX = (config.transform.flipX ? -1 : 1) * config.transform.scale;
    const scaleY = (config.transform.flipY ? -1 : 1) * config.transform.scale;
    ctx.scale(scaleX, scaleY);

    // Draw the image centered
    const imgAspect = img.naturalWidth / img.naturalHeight;
    let drawW = targetSize;
    let drawH = targetSize;
    if (imgAspect > 1) {
      drawH = targetSize / imgAspect;
    } else {
      drawW = targetSize * imgAspect;
    }

    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);

    ctx.restore();

    return canvas.toDataURL('image/png');
  }
}
