import Phaser from 'phaser';
import { ImportedFighterImageConfig } from './types';
import { ImageValidator } from './imageValidation';
import { FighterImageImporter } from './FighterImageImporter';
import { ImageExporter } from './imageExport';
import { SoundManager } from '../../audio/SoundManager';

export interface ImageControlsCallbacks {
  onConfigChanged: (config: ImportedFighterImageConfig) => void;
  onImageRemoved: () => void;
  onNotification: (message: string, isError?: boolean) => void;
}

export class ImageTransformControls {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private fighterId: 'rami' | 'yassin';
  private callbacks: ImageControlsCallbacks;
  private currentConfig: ImportedFighterImageConfig | null = null;
  private fileInputEl: HTMLInputElement | null = null;
  private jsonInputEl: HTMLInputElement | null = null;

  constructor(
    scene: Phaser.Scene,
    container: Phaser.GameObjects.Container,
    fighterId: 'rami' | 'yassin',
    callbacks: ImageControlsCallbacks
  ) {
    this.scene = scene;
    this.container = container;
    this.fighterId = fighterId;
    this.callbacks = callbacks;
    this.currentConfig = FighterImageImporter.getInstance().getConfig(fighterId);
    this.createHiddenFileInputs();
  }

  private createHiddenFileInputs(): void {
    // Hidden File input for images
    this.fileInputEl = document.createElement('input');
    this.fileInputEl.type = 'file';
    this.fileInputEl.accept = '.png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp';
    this.fileInputEl.style.display = 'none';
    document.body.appendChild(this.fileInputEl);

    this.fileInputEl.addEventListener('change', async (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files[0]) {
        const file = target.files[0];
        const result = await ImageValidator.validateFile(file);
        if (!result.valid || !result.dataUrl || !result.metadata) {
          this.callbacks.onNotification(result.errorMessage || 'ملف الصورة غير صالح.', true);
          SoundManager.getInstance().playPunch();
        } else {
          SoundManager.getInstance().playMenuClick();
          const newConfig = FighterImageImporter.getInstance().createDefaultConfig(
            this.fighterId,
            result.dataUrl,
            result.metadata
          );
          this.currentConfig = newConfig;
          await FighterImageImporter.getInstance().setConfig(this.fighterId, newConfig);
          this.callbacks.onConfigChanged(newConfig);
          this.callbacks.onNotification(`تم استيراد صورة ${file.name} بنجاح!`);
          this.render();
        }
        target.value = '';
      }
    });

    // Hidden File input for JSON configs
    this.jsonInputEl = document.createElement('input');
    this.jsonInputEl.type = 'file';
    this.jsonInputEl.accept = '.json,application/json';
    this.jsonInputEl.style.display = 'none';
    document.body.appendChild(this.jsonInputEl);

    this.jsonInputEl.addEventListener('change', async (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files[0]) {
        const file = target.files[0];
        try {
          const text = await file.text();
          if (!this.currentConfig) {
            this.callbacks.onNotification('يرجى اختيار صورة أولاً قبل استيراد الإعدادات.', true);
          } else {
            const res = ImageExporter.parseAndValidateJson(text, this.currentConfig);
            if (res.success && res.config) {
              this.currentConfig = res.config;
              await FighterImageImporter.getInstance().setConfig(this.fighterId, res.config);
              this.callbacks.onConfigChanged(res.config);
              this.callbacks.onNotification('تم استيراد وتطبيق إعدادات JSON بنجاح!');
              SoundManager.getInstance().playMenuClick();
              this.render();
            } else {
              this.callbacks.onNotification(res.errorMessage || 'ملف JSON غير صالح.', true);
            }
          }
        } catch {
          this.callbacks.onNotification('فشل قراءة ملف JSON.', true);
        }
        target.value = '';
      }
    });
  }

  public setConfig(config: ImportedFighterImageConfig | null): void {
    this.currentConfig = config;
    this.render();
  }

  public render(): void {
    this.container.removeAll(true);

    if (!this.currentConfig) {
      this.renderUploadPrompt();
    } else {
      this.renderControlsPanel();
    }
  }

  private renderUploadPrompt(): void {
    const isP1 = this.fighterId === 'rami';
    const accentCol = isP1 ? 0xa855f7 : 0x22c55e;

    // Prompt Card Box
    const box = this.scene.add.graphics();
    box.fillStyle(0x0f172a, 0.95);
    box.fillRoundedRect(-120, -75, 240, 240, 8);
    box.lineStyle(1.5, accentCol, 0.6);
    box.strokeRoundedRect(-120, -75, 240, 240, 8);
    this.container.add(box);

    // Title & Icon
    const icon = this.scene.add.text(0, -45, '📷', { fontSize: '32px' }).setOrigin(0.5, 0.5);
    this.container.add(icon);

    const title = this.scene.add.text(0, -12, 'استيراد صورة مخصصة', {
      fontFamily: 'Changa, Cairo, sans-serif',
      fontSize: '15px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    this.container.add(title);

    const sub = this.scene.add.text(0, 14, 'PNG, JPG, WEBP (حتى 10MB)\nتركيب وجه أو شخصية كاملة', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '11px',
      color: '#94a3b8',
      align: 'center',
    }).setOrigin(0.5, 0.5);
    this.container.add(sub);

    // Choose File Button
    const uploadBtn = this.createButton(0, 68, '📁 اختر صورة من الجهاز', () => {
      this.fileInputEl?.click();
    }, 180, 36, 13, accentCol);
    this.container.add(uploadBtn);

    // Privacy Text
    const privacy = this.scene.add.text(0, 125, '🔒 تتم معالجة الصورة وحفظها محليًا على جهازك فقط', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '9.5px',
      color: '#64748b',
    }).setOrigin(0.5, 0.5);
    this.container.add(privacy);
  }

  private renderControlsPanel(): void {
    if (!this.currentConfig) return;
    const config = this.currentConfig;
    const isP1 = this.fighterId === 'rami';
    const accentCol = isP1 ? 0xa855f7 : 0x22c55e;

    // 1. Header: Mode Switcher (Face only vs Full Character)
    const isFace = config.imageMode === 'face';

    const modeLabel = this.scene.add.text(-120, -78, 'نوع الاستيراد:', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '11px',
      color: '#cbd5e1',
      fontStyle: 'bold',
    }).setOrigin(0, 0.5);
    this.container.add(modeLabel);

    // Mode toggle buttons
    const faceBtn = this.createToggleButton(-40, -78, '👤 وجه المقاتل', isFace, () => {
      config.imageMode = 'face';
      this.saveAndNotify();
      this.render();
    }, 85, 24);
    this.container.add(faceBtn);

    const fullBtn = this.createToggleButton(55, -78, '🧍 شخصية كاملة', !isFace, () => {
      config.imageMode = 'full';
      this.saveAndNotify();
      this.render();
    }, 95, 24);
    this.container.add(fullBtn);

    // Metadata & Change Button Row
    const metaStr = `${config.metadata.originalFileName.slice(0, 16)} • ${config.metadata.width}×${config.metadata.height} • ${ImageValidator.formatFileSize(config.metadata.fileSize)}`;
    const metaText = this.scene.add.text(-120, -52, metaStr, {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '10px',
      color: '#38bdf8',
    }).setOrigin(0, 0.5);
    this.container.add(metaText);

    const changeBtn = this.createButton(90, -52, 'تغيير 🔄', () => {
      this.fileInputEl?.click();
    }, 55, 20, 10, 0x334155);
    this.container.add(changeBtn);

    // 2. Sliders List
    const slidersY = -28;
    const spacingY = 25;

    // Scale Slider (0.25 to 3.00)
    this.createSlider(-120, slidersY, 'الحجم (Scale):', config.transform.scale, 0.25, 3.0, 0.05, (val) => {
      config.transform.scale = Number(val.toFixed(2));
      this.saveAndNotify();
    });

    // Offset X (-250 to 250)
    this.createSlider(-120, slidersY + spacingY, 'موضع أفق X:', config.transform.offsetX, -250, 250, 1, (val) => {
      config.transform.offsetX = Math.round(val);
      this.saveAndNotify();
    });

    // Offset Y (-250 to 250)
    this.createSlider(-120, slidersY + spacingY * 2, 'موضع عمود Y:', config.transform.offsetY, -250, 250, 1, (val) => {
      config.transform.offsetY = Math.round(val);
      this.saveAndNotify();
    });

    // Rotation (-180 to 180)
    this.createSlider(-120, slidersY + spacingY * 3, 'الدوران (°):', config.transform.rotation, -180, 180, 5, (val) => {
      config.transform.rotation = Math.round(val);
      this.saveAndNotify();
    });

    // Opacity (0.0 to 1.0)
    this.createSlider(-120, slidersY + spacingY * 4, 'الشفافية:', config.transform.opacity, 0.0, 1.0, 0.05, (val) => {
      config.transform.opacity = Number(val.toFixed(2));
      this.saveAndNotify();
    });

    // 3. Toggles Row (Flip X, Flip Y, Crop / Body Mode)
    const togglesY = slidersY + spacingY * 5 + 4;

    const flipXBtn = this.createToggleButton(-90, togglesY, `انعكاس X: ${config.transform.flipX ? '✓' : '✗'}`, config.transform.flipX, () => {
      config.transform.flipX = !config.transform.flipX;
      this.saveAndNotify();
      this.render();
    }, 72, 22, 10);
    this.container.add(flipXBtn);

    const flipYBtn = this.createToggleButton(-12, togglesY, `انعكاس Y: ${config.transform.flipY ? '✓' : '✗'}`, config.transform.flipY, () => {
      config.transform.flipY = !config.transform.flipY;
      this.saveAndNotify();
      this.render();
    }, 72, 22, 10);
    this.container.add(flipYBtn);

    if (isFace) {
      // Crop Mode toggle
      const cropLabels: Record<string, string> = { circle: 'قص: دائري ⭕', ellipse: 'قص: بيضاوي 🥚', none: 'بدون قص ⬛' };
      const nextCrop: Record<string, 'circle' | 'ellipse' | 'none'> = { circle: 'ellipse', ellipse: 'none', none: 'circle' };
      const cropBtn = this.createToggleButton(68, togglesY, cropLabels[config.crop.mode] || 'قص', true, () => {
        config.crop.mode = nextCrop[config.crop.mode] || 'circle';
        this.saveAndNotify();
        this.render();
      }, 82, 22, 10);
      this.container.add(cropBtn);
    } else {
      // Show default body toggle
      const bodyBtn = this.createToggleButton(68, togglesY, `الجسم: ${config.showDefaultBody ? 'ظاهر' : 'مخفي'}`, config.showDefaultBody, () => {
        config.showDefaultBody = !config.showDefaultBody;
        this.saveAndNotify();
        this.render();
      }, 82, 22, 10);
      this.container.add(bodyBtn);
    }

    // 4. Quick Action Buttons Row (Auto Fit, Center, Reset, Remove)
    const actionsY = togglesY + 28;

    const autoFitBtn = this.createButton(-90, actionsY, '🎯 ملاءمة', () => {
      if (config.imageMode === 'face') {
        config.transform.scale = 1.0;
        config.transform.offsetX = 0;
        config.transform.offsetY = 0;
      } else {
        config.transform.scale = 0.9;
        config.transform.offsetX = 0;
        config.transform.offsetY = 0;
      }
      this.saveAndNotify();
      this.render();
    }, 55, 22, 10, 0x475569);
    this.container.add(autoFitBtn);

    const centerBtn = this.createButton(-30, actionsY, '🎯 توسيط', () => {
      config.transform.offsetX = 0;
      config.transform.offsetY = 0;
      this.saveAndNotify();
      this.render();
    }, 55, 22, 10, 0x475569);
    this.container.add(centerBtn);

    const resetBtn = this.createButton(30, actionsY, '↺ ضبط', () => {
      config.transform.scale = 1.0;
      config.transform.offsetX = 0;
      config.transform.offsetY = 0;
      config.transform.rotation = 0;
      config.transform.opacity = 1.0;
      config.transform.flipX = false;
      config.transform.flipY = false;
      this.saveAndNotify();
      this.render();
    }, 55, 22, 10, 0x334155);
    this.container.add(resetBtn);

    const removeBtn = this.createButton(90, actionsY, '🗑️ حذف', async () => {
      await FighterImageImporter.getInstance().removeImage(this.fighterId);
      this.currentConfig = null;
      this.callbacks.onImageRemoved();
      this.callbacks.onNotification('تم حذف الصورة المستوردة.');
      this.render();
    }, 55, 22, 10, 0xef4444);
    this.container.add(removeBtn);

    // 5. Bottom Tools: JSON Export, TS Code Copy, JSON Import, PNG Download
    const toolsY = actionsY + 28;

    const exportJsonBtn = this.createButton(-75, toolsY, '💾 تصدير JSON', () => {
      ImageExporter.exportJsonFile(config);
      this.callbacks.onNotification('تم تنزيل ملف الإعدادات JSON.');
    }, 90, 22, 10, 0x0284c7);
    this.container.add(exportJsonBtn);

    const copyTsBtn = this.createButton(25, toolsY, '📋 نسخ TypeScript', async () => {
      const ok = await ImageExporter.exportTypeScriptCode(config);
      if (ok) {
        this.callbacks.onNotification('تم نسخ إعدادات الشخصية ككود TypeScript');
        SoundManager.getInstance().playMenuClick();
      }
    }, 100, 22, 10, 0x6366f1);
    this.container.add(copyTsBtn);

    const importJsonBtn = this.createButton(95, toolsY, '📥 استيراد', () => {
      this.jsonInputEl?.click();
    }, 45, 22, 10, 0x0d9488);
    this.container.add(importJsonBtn);

    const downloadPngBtn = this.createButton(0, toolsY + 25, '⬇️ تنزيل الصورة المعدّلة (PNG شفاف)', async () => {
      await ImageExporter.downloadEditedPng(config);
      this.callbacks.onNotification('تم تنزيل الصورة المعدّلة بنجاح.');
    }, 240, 24, 11, accentCol);
    this.container.add(downloadPngBtn);
  }

  private createSlider(
    x: number,
    y: number,
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    onChange: (val: number) => void
  ): void {
    const rowContainer = this.scene.add.container(x, y);

    // Label
    const lbl = this.scene.add.text(0, 0, label, {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '11px',
      color: '#cbd5e1',
    }).setOrigin(0, 0.5);
    rowContainer.add(lbl);

    // Track Background
    const trackW = 100;
    const trackX = 130;
    const track = this.scene.add.graphics();
    track.fillStyle(0x334155, 1);
    track.fillRoundedRect(trackX - trackW / 2, -3, trackW, 6, 3);
    rowContainer.add(track);

    // Active fill
    const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
    const activeFill = this.scene.add.graphics();
    activeFill.fillStyle(0x38bdf8, 1);
    activeFill.fillRoundedRect(trackX - trackW / 2, -3, trackW * pct, 6, 3);
    rowContainer.add(activeFill);

    // Handle
    const handleX = trackX - trackW / 2 + trackW * pct;
    const handle = this.scene.add.circle(handleX, 0, 6, 0xffffff);
    handle.setStrokeStyle(1.5, 0x0284c7);
    rowContainer.add(handle);

    // Value Display Text
    const valText = this.scene.add.text(205, 0, `${value}`, {
      fontFamily: 'Cairo, monospace',
      fontSize: '11px',
      color: '#f8fafc',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    rowContainer.add(valText);

    // Minus & Plus fine-tuning buttons
    const minusBtn = this.createButton(trackX - trackW / 2 - 12, 0, '-', () => {
      const newVal = Math.max(min, value - step);
      onChange(newVal);
      this.render();
    }, 16, 16, 11, 0x1e293b);
    rowContainer.add(minusBtn);

    const plusBtn = this.createButton(trackX + trackW / 2 + 12, 0, '+', () => {
      const newVal = Math.min(max, value + step);
      onChange(newVal);
      this.render();
    }, 16, 16, 11, 0x1e293b);
    rowContainer.add(plusBtn);

    // Interactive slider track area
    const hitZone = this.scene.add.zone(trackX, 0, trackW + 20, 20);
    hitZone.setInteractive({ useHandCursor: true });

    let isDragging = false;
    hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      isDragging = true;
      const localX = pointer.x - this.container.x - x;
      const clampX = Math.max(trackX - trackW / 2, Math.min(trackX + trackW / 2, localX));
      const newPct = (clampX - (trackX - trackW / 2)) / trackW;
      const newVal = min + newPct * (max - min);
      onChange(newVal);
      this.render();
    });

    this.scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (isDragging) {
        const localX = pointer.x - this.container.x - x;
        const clampX = Math.max(trackX - trackW / 2, Math.min(trackX + trackW / 2, localX));
        const newPct = (clampX - (trackX - trackW / 2)) / trackW;
        const newVal = min + newPct * (max - min);
        onChange(newVal);
      }
    });

    this.scene.input.on('pointerup', () => {
      if (isDragging) {
        isDragging = false;
        this.render();
      }
    });

    this.container.add(rowContainer);
  }

  private createButton(
    x: number,
    y: number,
    text: string,
    onClick: () => void,
    w: number,
    h: number,
    fontSize: number = 11,
    baseColor: number = 0x2d3436
  ): Phaser.GameObjects.Container {
    const btn = this.scene.add.container(x, y);
    const bg = this.scene.add.graphics();

    bg.fillStyle(baseColor, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 4);
    bg.lineStyle(1, 0xffffff, 0.25);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 4);
    btn.add(bg);

    const lbl = this.scene.add.text(0, 0, text, {
      fontFamily: 'Cairo, sans-serif',
      fontSize: `${fontSize}px`,
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    btn.add(lbl);

    btn.setSize(w, h);
    btn.setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => btn.setScale(1.05));
    btn.on('pointerout', () => btn.setScale(1.0));
    btn.on('pointerup', () => {
      btn.setScale(1.0);
      SoundManager.getInstance().playMenuClick();
      onClick();
    });

    return btn;
  }

  private createToggleButton(
    x: number,
    y: number,
    text: string,
    active: boolean,
    onClick: () => void,
    w: number,
    h: number,
    fontSize: number = 11
  ): Phaser.GameObjects.Container {
    const btn = this.scene.add.container(x, y);
    const bg = this.scene.add.graphics();

    const isP1 = this.fighterId === 'rami';
    const activeColor = isP1 ? 0x9333ea : 0x16a34a;

    bg.fillStyle(active ? activeColor : 0x1e293b, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 4);
    bg.lineStyle(active ? 1.5 : 1, active ? 0xffffff : 0x475569, 0.9);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 4);
    btn.add(bg);

    const lbl = this.scene.add.text(0, 0, text, {
      fontFamily: 'Cairo, sans-serif',
      fontSize: `${fontSize}px`,
      color: active ? '#ffffff' : '#94a3b8',
      fontStyle: active ? 'bold' : 'normal',
    }).setOrigin(0.5, 0.5);
    btn.add(lbl);

    btn.setSize(w, h);
    btn.setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => btn.setScale(1.04));
    btn.on('pointerout', () => btn.setScale(1.0));
    btn.on('pointerup', () => {
      btn.setScale(1.0);
      SoundManager.getInstance().playMenuClick();
      onClick();
    });

    return btn;
  }

  private saveAndNotify(): void {
    if (!this.currentConfig) return;
    this.currentConfig.lastUpdated = Date.now();
    FighterImageImporter.getInstance().setConfig(this.fighterId, this.currentConfig);
    this.callbacks.onConfigChanged(this.currentConfig);
  }

  public destroy(): void {
    if (this.fileInputEl && this.fileInputEl.parentNode) {
      this.fileInputEl.parentNode.removeChild(this.fileInputEl);
    }
    if (this.jsonInputEl && this.jsonInputEl.parentNode) {
      this.jsonInputEl.parentNode.removeChild(this.jsonInputEl);
    }
  }
}
