import { ImportedImageMetadata } from './types';

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export interface ValidationResult {
  valid: boolean;
  errorMessage?: string;
  metadata?: ImportedImageMetadata;
  dataUrl?: string;
}

export class ImageValidator {
  public static async validateFile(file: File): Promise<ValidationResult> {
    // 1. File existence check
    if (!file) {
      return { valid: false, errorMessage: 'لم يتم اختيار أي ملف.' };
    }

    // 2. Format / Mime Type validation
    const fileType = file.type.toLowerCase();
    const isAllowed = ALLOWED_MIME_TYPES.includes(fileType) ||
      file.name.match(/\.(png|jpe?g|webp)$/i);

    if (!isAllowed) {
      return {
        valid: false,
        errorMessage: 'صيغة الملف غير مدعومة! الرجاء اختيار صورة بصيغة PNG أو JPG أو JPEG أو WEBP فقط.',
      };
    }

    // 3. File size limit validation (10 MB max)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      return {
        valid: false,
        errorMessage: `حجم الصورة كبير جداً (${sizeMB} ميجابايت). الحد الأقصى المسموح به هو 10 ميجابايت.`,
      };
    }

    // 4. Read file content locally via FileReader
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error('فشل قراءة ملف الصورة.'));
        reader.readAsDataURL(file);
      });

      // 5. Verify image validity and decode dimensions
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('ملف الصورة تالف أو غير صالح للعرض.'));
        image.src = dataUrl;
      });

      if (img.naturalWidth === 0 || img.naturalHeight === 0) {
        return {
          valid: false,
          errorMessage: 'أبعاد الصورة غير صالحة (0x0).',
        };
      }

      return {
        valid: true,
        dataUrl,
        metadata: {
          originalFileName: file.name,
          mimeType: file.type || 'image/png',
          fileSize: file.size,
          width: img.naturalWidth,
          height: img.naturalHeight,
        },
      };
    } catch (err: any) {
      return {
        valid: false,
        errorMessage: err.message || 'حدث خطأ أثناء فحص الصورة وتحميلها.',
      };
    }
  }

  public static formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
