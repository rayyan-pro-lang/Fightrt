export type ImageImportMode = 'face' | 'full';

export type CropMode = 'circle' | 'ellipse' | 'none';

export interface ImportedImageTransform {
  scale: number;        // Range: 0.25 to 3.00 (default: 1.0)
  offsetX: number;      // Range: -250 to 250 (default: 0)
  offsetY: number;      // Range: -250 to 250 (default: 0)
  rotation: number;     // Range: -180 to 180 deg (default: 0)
  opacity: number;      // Range: 0.0 to 1.0 (default: 1.0)
  flipX: boolean;       // default: false
  flipY: boolean;       // default: false
  lockAspectRatio: boolean; // default: true
}

export interface CropConfig {
  mode: CropMode;       // 'circle' | 'ellipse' | 'none'
  x: number;            // center X offset
  y: number;            // center Y offset
  scale: number;        // crop frame scale
}

export interface ImportedImageMetadata {
  originalFileName: string;
  mimeType: string;
  fileSize: number;     // in bytes
  width: number;
  height: number;
}

export interface ImportedFighterImageConfig {
  fighterId: 'rami' | 'yassin';
  displayName: string;
  imageMode: ImageImportMode;
  imageData: string;    // Base64 data URL
  metadata: ImportedImageMetadata;
  transform: ImportedImageTransform;
  crop: CropConfig;
  showDefaultBody: boolean; // Relevant when imageMode === 'full'
  lastUpdated: number;
}

export const DEFAULT_TRANSFORM: ImportedImageTransform = {
  scale: 1.0,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,
  opacity: 1.0,
  flipX: false,
  flipY: false,
  lockAspectRatio: true,
};

export const DEFAULT_CROP: CropConfig = {
  mode: 'circle',
  x: 0,
  y: 0,
  scale: 1.0,
};
