import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../game/constants';
import { RAMI_DEFINITION, YASSIN_DEFINITION } from '../fighters/fighterDefinitions';
import { FighterCustomization, AccessoryType } from '../customization/customizationTypes';
import { COLOR_PRESETS, ACCESSORY_DEFINITIONS, PALETTE_COLORS } from '../customization/customizationPresets';
import { CustomizationManager } from '../customization/CustomizationManager';
import { AccessoryDrawer } from '../customization/AccessoryDrawer';
import { FighterBodyRenderer } from '../fighters/FighterBodyRenderer';
import { FighterState } from '../game/types';
import { SoundManager } from '../audio/SoundManager';
import { ImageTransformControls } from '../customization/image-import/ImageTransformControls';
import { ImagePreviewBinding } from '../customization/image-import/ImagePreviewBinding';
import { FighterImageImporter } from '../customization/image-import/FighterImageImporter';
import { ImageCropper } from '../customization/image-import/ImageCropper';

type CustomTab = 'presets' | 'accessories' | 'parts' | 'image';

export class CustomizationScene extends Phaser.Scene {
  private p1Custom!: FighterCustomization;
  private p2Custom!: FighterCustomization;

  private p1Tab: CustomTab = 'presets';
  private p2Tab: CustomTab = 'presets';

  private p1Pose: 'idle' | 'punch' | 'kick' | 'win' = 'idle';
  private p2Pose: 'idle' | 'punch' | 'kick' | 'win' = 'idle';

  private p1PreviewContainer!: Phaser.GameObjects.Container;
  private p2PreviewContainer!: Phaser.GameObjects.Container;
  private p1BodyGfx!: Phaser.GameObjects.Graphics;
  private p2BodyGfx!: Phaser.GameObjects.Graphics;
  private p1AccGfx!: Phaser.GameObjects.Graphics;
  private p2AccGfx!: Phaser.GameObjects.Graphics;

  private p1FaceSprite: Phaser.GameObjects.Sprite | null = null;
  private p2FaceSprite: Phaser.GameObjects.Sprite | null = null;
  private p1FullBodySprite: Phaser.GameObjects.Sprite | null = null;
  private p2FullBodySprite: Phaser.GameObjects.Sprite | null = null;

  private p1ControlsContainer!: Phaser.GameObjects.Container;
  private p2ControlsContainer!: Phaser.GameObjects.Container;

  private p1ImageControls?: ImageTransformControls;
  private p2ImageControls?: ImageTransformControls;

  private p1PreviewBinding?: ImagePreviewBinding;
  private p2PreviewBinding?: ImagePreviewBinding;

  private p1CardBg!: Phaser.GameObjects.Graphics;
  private p2CardBg!: Phaser.GameObjects.Graphics;
  private p1PanelContainer!: Phaser.GameObjects.Container;
  private p2PanelContainer!: Phaser.GameObjects.Container;

  private notificationContainer: Phaser.GameObjects.Container | null = null;
  private animTimer: number = 0;

  constructor() {
    super('CustomizationScene');
  }

  public create(): void {
    const width = GAME_WIDTH;
    const height = GAME_HEIGHT;

    // Load active customizations from manager
    const manager = CustomizationManager.getInstance();
    this.p1Custom = manager.getP1Customization();
    this.p2Custom = manager.getP2Customization();

    this.animTimer = 0;

    // 1. Background Setup (Geometric Balance)
    const bg = this.add.graphics();
    bg.fillStyle(0x0f0c29, 1);
    bg.fillRect(0, 0, width, 240);
    bg.fillStyle(0x302b63, 1);
    bg.fillRect(0, 240, width, 260);
    bg.fillStyle(0x24243e, 1);
    bg.fillRect(0, 500, width, 220);

    // Dot matrix grid
    bg.fillStyle(0xffffff, 0.08);
    for (let x = 15; x < width; x += 30) {
      for (let y = 15; y < height; y += 30) {
        bg.fillCircle(x, y, 1.2);
      }
    }

    // Watermark
    this.add.text(width / 2, 70, 'CUSTOMIZATION', {
      fontFamily: 'Impact, sans-serif',
      fontSize: '76px',
      color: '#ffffff',
      fontStyle: 'italic',
      align: 'center',
    }).setOrigin(0.5, 0.5).setAlpha(0.08);

    // Header Title
    this.add.text(width / 2, 38, 'تخصيص واختيار المقاتلين • FIGHTER CUSTOMIZATION', {
      fontFamily: 'Changa, Cairo, sans-serif',
      fontSize: '26px',
      color: '#ffffff',
      fontStyle: 'bold',
      shadow: { color: '#6c5ce7', blur: 16, fill: true },
    }).setOrigin(0.5, 0.5);

    this.add.text(width / 2, 68, 'اختر الألوان والإكسسوارات أو استورد صورة الوجه أو الشخصية مباشرة من جهازك!', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '13px',
      color: '#94a3b8',
    }).setOrigin(0.5, 0.5);

    // 2. Setup Player 1 Box (Left)
    this.setupPlayerPanel('p1', width * 0.26, 355);

    // 3. Setup Player 2 Box (Right)
    this.setupPlayerPanel('p2', width * 0.74, 355);

    // 4. Setup Center Bottom Action Buttons
    this.setupCenterControls(width / 2, height - 50);

    // 5. Sound toggle and Clear All button in header
    this.setupSoundButton(width - 70, 35);
    this.setupClearAllImagesButton(110, 35);

    // Initialize Image Importer and sync textures
    FighterImageImporter.getInstance().initialize().then(() => {
      this.syncImportedTextures();
    });
  }

  private async syncImportedTextures(): Promise<void> {
    try {
      await FighterImageImporter.getInstance().syncTextureToScene(this, 'rami');
      await FighterImageImporter.getInstance().syncTextureToScene(this, 'yassin');
      this.updatePreviewSprites('p1');
      this.updatePreviewSprites('p2');
    } catch (e) {
      console.warn('Failed to sync imported textures:', e);
    }
  }

  public update(time: number, delta: number): void {
    if (!this.p1Custom || !this.p2Custom || !this.p1BodyGfx || !this.p2BodyGfx) return;
    this.animTimer += delta * 0.005;
    this.renderFighterPreview('p1');
    this.renderFighterPreview('p2');
  }

  private setupPlayerPanel(playerKey: 'p1' | 'p2', centerX: number, centerY: number): void {
    const isP1 = playerKey === 'p1';
    const def = isP1 ? RAMI_DEFINITION : YASSIN_DEFINITION;
    const custom = isP1 ? this.p1Custom : this.p2Custom;

    const panelContainer = this.add.container(centerX, centerY);
    if (isP1) {
      this.p1PanelContainer = panelContainer;
    } else {
      this.p2PanelContainer = panelContainer;
    }

    // Main Card background (slate with geometric border)
    const cardBg = this.add.graphics();
    cardBg.fillStyle(0x1e272e, 0.95);
    cardBg.fillRoundedRect(-290, -255, 580, 510, 8);
    cardBg.lineStyle(2, custom.themeColor, 1);
    cardBg.strokeRoundedRect(-290, -255, 580, 510, 8);
    panelContainer.add(cardBg);

    if (isP1) this.p1CardBg = cardBg;
    else this.p2CardBg = cardBg;

    // Player Badge & Character name
    const titleText = this.add.text(
      0,
      -228,
      isP1 ? 'اللاعب 1: رامي (RAMI)' : 'اللاعب 2: ياسين (YASSIN)',
      {
        fontFamily: 'Changa, Cairo, sans-serif',
        fontSize: '19px',
        color: '#ffffff',
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0.5);
    panelContainer.add(titleText);

    // Subtitle
    const subText = this.add.text(0, -206, def.subtitle, {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '12px',
      color: '#94a3b8',
    }).setOrigin(0.5, 0.5);
    panelContainer.add(subText);

    // Fighter Preview Stage Box
    const previewBoxBg = this.add.graphics();
    previewBoxBg.fillStyle(0x0f172a, 0.9);
    previewBoxBg.fillRoundedRect(-270, -185, 210, 225, 6);
    previewBoxBg.lineStyle(1, 0x475569, 0.8);
    previewBoxBg.strokeRoundedRect(-270, -185, 210, 225, 6);
    panelContainer.add(previewBoxBg);

    // Grid dots in preview
    previewBoxBg.fillStyle(0xffffff, 0.1);
    for (let px = -260; px < -70; px += 20) {
      for (let py = -175; py < 30; py += 20) {
        previewBoxBg.fillCircle(px, py, 1);
      }
    }

    // Preview Container for animated fighter
    const previewContainer = this.add.container(-165, 20);
    const bodyGfx = this.add.graphics();
    const accGfx = this.add.graphics();
    previewContainer.add(bodyGfx);
    previewContainer.add(accGfx);
    panelContainer.add(previewContainer);

    if (isP1) {
      this.p1PreviewContainer = previewContainer;
      this.p1BodyGfx = bodyGfx;
      this.p1AccGfx = accGfx;
    } else {
      this.p2PreviewContainer = previewContainer;
      this.p2BodyGfx = bodyGfx;
      this.p2AccGfx = accGfx;
    }

    // Preview Mouse/Touch Drag & Zoom Binding
    const previewBinding = new ImagePreviewBinding(
      this,
      centerX - 165,
      centerY - 72,
      210,
      225,
      isP1 ? 'rami' : 'yassin',
      () => {
        if (isP1 && this.p1ImageControls) {
          this.p1ImageControls.setConfig(FighterImageImporter.getInstance().getConfig('rami'));
        } else if (!isP1 && this.p2ImageControls) {
          this.p2ImageControls.setConfig(FighterImageImporter.getInstance().getConfig('yassin'));
        }
      }
    );

    if (isP1) this.p1PreviewBinding = previewBinding;
    else this.p2PreviewBinding = previewBinding;

    // Pose Test Buttons under preview
    const poseLabels: { label: string; pose: 'idle' | 'punch' | 'kick' | 'win' }[] = [
      { label: 'وقوف', pose: 'idle' },
      { label: '🥊 لكمة', pose: 'punch' },
      { label: '🥋 ركلة', pose: 'kick' },
      { label: '🏆 فوز', pose: 'win' },
    ];

    poseLabels.forEach((p, idx) => {
      const bx = -245 + idx * 53;
      const by = 58;
      const btn = this.createMiniButton(bx, by, p.label, () => {
        SoundManager.getInstance().playMenuClick();
        if (isP1) this.p1Pose = p.pose;
        else this.p2Pose = p.pose;
      }, 50, 24, 11);
      panelContainer.add(btn);
    });

    // Right side of panel: Tabs & Selectors
    const controlsContainer = this.add.container(65, -80);
    panelContainer.add(controlsContainer);

    if (isP1) {
      this.p1ControlsContainer = controlsContainer;
    } else {
      this.p2ControlsContainer = controlsContainer;
    }

    // Tab Buttons (Presets / Accessories / Fine-tune Parts / Import Image)
    this.createTabButtons(panelContainer, playerKey);

    // Render active tab content
    this.renderTabContent(playerKey);

    // Bottom Action Buttons for this player (Randomize / Reset)
    const randBtn = this.createMiniButton(-100, 222, '🎲 عشوائي', () => {
      SoundManager.getInstance().playMenuClick();
      const updated = CustomizationManager.getInstance().randomize(playerKey);
      if (isP1) this.p1Custom = updated;
      else this.p2Custom = updated;
      cardBg.clear();
      cardBg.fillStyle(0x1e272e, 0.95);
      cardBg.fillRoundedRect(-290, -255, 580, 510, 8);
      cardBg.lineStyle(2, updated.themeColor, 1);
      cardBg.strokeRoundedRect(-290, -255, 580, 510, 8);
      this.renderTabContent(playerKey);
    }, 120, 32, 13, 0x6c5ce7);
    panelContainer.add(randBtn);

    const resetBtn = this.createMiniButton(40, 222, '↺ استعادة الأصلي', () => {
      SoundManager.getInstance().playMenuClick();
      CustomizationManager.getInstance().resetToDefaults(playerKey);
      if (isP1) this.p1Custom = CustomizationManager.getInstance().getP1Customization();
      else this.p2Custom = CustomizationManager.getInstance().getP2Customization();
      const newCustom = isP1 ? this.p1Custom : this.p2Custom;
      cardBg.clear();
      cardBg.fillStyle(0x1e272e, 0.95);
      cardBg.fillRoundedRect(-290, -255, 580, 510, 8);
      cardBg.lineStyle(2, newCustom.themeColor, 1);
      cardBg.strokeRoundedRect(-290, -255, 580, 510, 8);
      this.renderTabContent(playerKey);
    }, 140, 32, 12, 0x2d3436);
    panelContainer.add(resetBtn);
  }

  private createTabButtons(panelContainer: Phaser.GameObjects.Container, playerKey: 'p1' | 'p2'): void {
    const isP1 = playerKey === 'p1';
    const tabs: { id: CustomTab; label: string }[] = [
      { id: 'presets', label: '🎨 ألوان' },
      { id: 'accessories', label: '👓 إكسسوار' },
      { id: 'parts', label: '⚙️ تفصيل' },
      { id: 'image', label: '📷 استيراد صورة' },
    ];

    const tabWidths = [68, 72, 68, 100];
    let startX = -45;

    tabs.forEach((tab, idx) => {
      const w = tabWidths[idx];
      const tx = startX + w / 2;
      startX += w + 6;
      const ty = -180;
      const currentTab = isP1 ? this.p1Tab : this.p2Tab;
      const isActive = currentTab === tab.id;

      const tabBtn = this.add.container(tx, ty);
      const bg = this.add.graphics();

      const drawTab = (active: boolean) => {
        bg.clear();
        bg.fillStyle(active ? (isP1 ? 0x9333ea : 0x16a34a) : 0x2d3436, 1);
        bg.fillRoundedRect(-w / 2, -13, w, 26, 4);
        bg.lineStyle(1, active ? 0xffffff : 0x4b5563, 0.8);
        bg.strokeRoundedRect(-w / 2, -13, w, 26, 4);
      };

      drawTab(isActive);
      tabBtn.add(bg);

      const label = this.add.text(0, 0, tab.label, {
        fontFamily: 'Cairo, sans-serif',
        fontSize: '11.5px',
        color: '#ffffff',
        fontStyle: 'bold',
      }).setOrigin(0.5, 0.5);
      tabBtn.add(label);

      tabBtn.setSize(w, 26);
      tabBtn.setInteractive({ useHandCursor: true });

      tabBtn.on('pointerup', () => {
        SoundManager.getInstance().playMenuClick();
        if (isP1) this.p1Tab = tab.id;
        else this.p2Tab = tab.id;
        this.renderTabContent(playerKey);
        this.refreshTabButtons(panelContainer, playerKey);
      });

      tabBtn.name = `tab_${tab.id}`;
      panelContainer.add(tabBtn);
    });
  }

  private refreshTabButtons(panelContainer: Phaser.GameObjects.Container, playerKey: 'p1' | 'p2'): void {
    const isP1 = playerKey === 'p1';
    const currentTab = isP1 ? this.p1Tab : this.p2Tab;
    const tabWidths: Record<string, number> = { presets: 68, accessories: 72, parts: 68, image: 100 };

    ['presets', 'accessories', 'parts', 'image'].forEach((tId) => {
      const tabObj = panelContainer.getByName(`tab_${tId}`) as Phaser.GameObjects.Container;
      if (tabObj) {
        const bg = tabObj.first as Phaser.GameObjects.Graphics;
        if (bg && bg.clear) {
          const isActive = currentTab === tId;
          const w = tabWidths[tId] || 75;
          bg.clear();
          bg.fillStyle(isActive ? (isP1 ? 0x9333ea : 0x16a34a) : 0x2d3436, 1);
          bg.fillRoundedRect(-w / 2, -13, w, 26, 4);
          bg.lineStyle(1, isActive ? 0xffffff : 0x4b5563, 0.8);
          bg.strokeRoundedRect(-w / 2, -13, w, 26, 4);
        }
      }
    });
  }

  private renderTabContent(playerKey: 'p1' | 'p2'): void {
    const isP1 = playerKey === 'p1';
    const container = isP1 ? this.p1ControlsContainer : this.p2ControlsContainer;
    const tab = isP1 ? this.p1Tab : this.p2Tab;
    const custom = isP1 ? this.p1Custom : this.p2Custom;

    container.removeAll(true);

    if (tab === 'presets') {
      // Color Presets Grid (3 columns x 3 rows)
      const title = this.add.text(0, -60, 'اختر حزمة ألوان متناسقة للمقاتل:', {
        fontFamily: 'Cairo, sans-serif',
        fontSize: '13px',
        color: '#cbd5e1',
      }).setOrigin(0.5, 0.5);
      container.add(title);

      COLOR_PRESETS.forEach((preset, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const bx = -95 + col * 95;
        const by = -25 + row * 62;

        const isSelected = custom.themeColor === preset.themeColor && custom.secondaryColor === preset.secondaryColor;

        const btn = this.add.container(bx, by);
        const bg = this.add.graphics();

        bg.fillStyle(isSelected ? 0x1e1e2f : 0x111827, 0.95);
        bg.fillRoundedRect(-44, -26, 88, 52, 6);
        bg.lineStyle(isSelected ? 2 : 1, isSelected ? 0xffffff : 0x374151, 1);
        bg.strokeRoundedRect(-44, -26, 88, 52, 6);

        // Color circles swatches
        bg.fillStyle(preset.themeColor, 1);
        bg.fillCircle(-22, -8, 9);
        bg.fillStyle(preset.secondaryColor, 1);
        bg.fillCircle(0, -8, 9);
        bg.fillStyle(preset.accentColor, 1);
        bg.fillCircle(22, -8, 9);

        // Preset name
        const nameText = this.add.text(0, 12, preset.arabicName, {
          fontFamily: 'Cairo, sans-serif',
          fontSize: '11px',
          color: isSelected ? '#ffffff' : '#9ca3af',
          fontStyle: isSelected ? 'bold' : 'normal',
        }).setOrigin(0.5, 0.5);

        btn.add(bg);
        btn.add(nameText);

        btn.setSize(88, 52);
        btn.setInteractive({ useHandCursor: true });

        btn.on('pointerup', () => {
          SoundManager.getInstance().playMenuClick();
          custom.themeColor = preset.themeColor;
          custom.secondaryColor = preset.secondaryColor;
          custom.accentColor = preset.accentColor;
          if (custom.accessoryType !== 'none') {
            custom.accessoryColor = preset.accessoryColor;
          }
          if (isP1) {
            CustomizationManager.getInstance().setP1Customization(custom);
          } else {
            CustomizationManager.getInstance().setP2Customization(custom);
          }
          this.renderTabContent(playerKey);
        });

        container.add(btn);
      });
    } else if (tab === 'accessories') {
      // Accessories Grid / List
      const title = this.add.text(0, -60, 'اختر إكسسوار المقاتل (قبعة، نظارة، عصبة، تاج...):', {
        fontFamily: 'Cairo, sans-serif',
        fontSize: '13px',
        color: '#cbd5e1',
      }).setOrigin(0.5, 0.5);
      container.add(title);

      ACCESSORY_DEFINITIONS.forEach((acc, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bx = -70 + col * 140;
        const by = -25 + row * 48;

        const isSelected = custom.accessoryType === acc.id;

        const btn = this.add.container(bx, by);
        const bg = this.add.graphics();

        bg.fillStyle(isSelected ? 0x6c5ce7 : 0x111827, isSelected ? 0.4 : 0.85);
        bg.fillRoundedRect(-65, -20, 130, 40, 6);
        bg.lineStyle(isSelected ? 2 : 1, isSelected ? 0xa29bfe : 0x374151, 1);
        bg.strokeRoundedRect(-65, -20, 130, 40, 6);

        const iconText = this.add.text(-45, 0, acc.icon, {
          fontSize: '20px',
        }).setOrigin(0.5, 0.5);

        const nameText = this.add.text(10, 0, acc.arabicName, {
          fontFamily: 'Cairo, sans-serif',
          fontSize: '12px',
          color: isSelected ? '#ffffff' : '#d1d5db',
          fontStyle: isSelected ? 'bold' : 'normal',
        }).setOrigin(0.5, 0.5);

        btn.add(bg);
        btn.add(iconText);
        btn.add(nameText);

        btn.setSize(130, 40);
        btn.setInteractive({ useHandCursor: true });

        btn.on('pointerup', () => {
          SoundManager.getInstance().playMenuClick();
          custom.accessoryType = acc.id;
          if (acc.defaultColor) {
            custom.accessoryColor = acc.defaultColor;
          }
          if (isP1) {
            CustomizationManager.getInstance().setP1Customization(custom);
          } else {
            CustomizationManager.getInstance().setP2Customization(custom);
          }
          this.renderTabContent(playerKey);
        });

        container.add(btn);
      });

      // Accessory Color Customizer if accessory selected
      if (custom.accessoryType !== 'none') {
        const accColTitle = this.add.text(0, 145, 'لون الإكسسوار:', {
          fontFamily: 'Cairo, sans-serif',
          fontSize: '12px',
          color: '#cbd5e1',
        }).setOrigin(0.5, 0.5);
        container.add(accColTitle);

        PALETTE_COLORS.slice(0, 8).forEach((colItem, cIdx) => {
          const cx = -105 + cIdx * 30;
          const cy = 175;
          const isCurrent = custom.accessoryColor === colItem.hex;
          const cBtn = this.add.circle(cx, cy, 11, colItem.hex);
          cBtn.setStrokeStyle(isCurrent ? 3 : 1, isCurrent ? 0xffffff : 0x1e293b);
          cBtn.setInteractive({ useHandCursor: true });
          cBtn.on('pointerup', () => {
            SoundManager.getInstance().playMenuClick();
            custom.accessoryColor = colItem.hex;
            if (isP1) CustomizationManager.getInstance().setP1Customization(custom);
            else CustomizationManager.getInstance().setP2Customization(custom);
            this.renderTabContent(playerKey);
          });
          container.add(cBtn);
        });
      }
    } else if (tab === 'parts') {
      // Individual Parts Color Fine Tuning
      const parts: { label: string; key: 'themeColor' | 'secondaryColor' | 'accentColor' }[] = [
        { label: 'رداء القتال (Gi / Shirt):', key: 'themeColor' },
        { label: 'البنطال (Pants / Trousers):', key: 'secondaryColor' },
        { label: 'الحزام والتوهج (Belt / Glow):', key: 'accentColor' },
      ];

      parts.forEach((part, pIdx) => {
        const py = -50 + pIdx * 75;

        const pLabel = this.add.text(-120, py, part.label, {
          fontFamily: 'Cairo, sans-serif',
          fontSize: '12px',
          color: '#cbd5e1',
          fontStyle: 'bold',
        }).setOrigin(0, 0.5);
        container.add(pLabel);

        PALETTE_COLORS.slice(0, 8).forEach((c, cIdx) => {
          const cx = -105 + cIdx * 30;
          const cy = py + 26;
          const isCurrent = custom[part.key] === c.hex;

          const dot = this.add.circle(cx, cy, 11, c.hex);
          dot.setStrokeStyle(isCurrent ? 3 : 1, isCurrent ? 0xffffff : 0x1e293b);
          dot.setInteractive({ useHandCursor: true });

          dot.on('pointerup', () => {
            SoundManager.getInstance().playMenuClick();
            custom[part.key] = c.hex;
            if (isP1) CustomizationManager.getInstance().setP1Customization(custom);
            else CustomizationManager.getInstance().setP2Customization(custom);
            this.renderTabContent(playerKey);
          });

          container.add(dot);
        });
      });
    } else if (tab === 'image') {
      // Image Import Tab
      const fighterId = isP1 ? 'rami' : 'yassin';
      const controls = new ImageTransformControls(this, container, fighterId, {
        onConfigChanged: async () => {
          await FighterImageImporter.getInstance().syncTextureToScene(this, fighterId);
          this.updatePreviewSprites(playerKey);
        },
        onImageRemoved: () => {
          this.updatePreviewSprites(playerKey);
        },
        onNotification: (msg, isError) => {
          this.showNotification(msg, isError);
        },
      });

      if (isP1) this.p1ImageControls = controls;
      else this.p2ImageControls = controls;

      controls.render();
    }
  }

  private updatePreviewSprites(playerKey: 'p1' | 'p2'): void {
    const isP1 = playerKey === 'p1';
    const fighterId = isP1 ? 'rami' : 'yassin';
    const config = FighterImageImporter.getInstance().getConfig(fighterId);
    const container = isP1 ? this.p1PreviewContainer : this.p2PreviewContainer;

    // Clear old sprites if needed
    if (isP1 && this.p1FaceSprite) {
      this.p1FaceSprite.destroy();
      this.p1FaceSprite = null;
    }
    if (isP1 && this.p1FullBodySprite) {
      this.p1FullBodySprite.destroy();
      this.p1FullBodySprite = null;
    }
    if (!isP1 && this.p2FaceSprite) {
      this.p2FaceSprite.destroy();
      this.p2FaceSprite = null;
    }
    if (!isP1 && this.p2FullBodySprite) {
      this.p2FullBodySprite.destroy();
      this.p2FullBodySprite = null;
    }

    if (!config || !config.imageData) return;

    const texKey = `custom_${fighterId}_${config.imageMode}`;
    if (this.textures.exists(texKey)) {
      if (config.imageMode === 'face') {
        const sprite = this.add.sprite(0, 0, texKey);
        sprite.setOrigin(0.5, 0.5);
        container.add(sprite);
        if (isP1) this.p1FaceSprite = sprite;
        else this.p2FaceSprite = sprite;
      } else {
        const sprite = this.add.sprite(0, 48, texKey);
        sprite.setOrigin(0.5, 1.0);
        container.add(sprite);
        if (isP1) this.p1FullBodySprite = sprite;
        else this.p2FullBodySprite = sprite;
      }
    }
  }

  private renderFighterPreview(playerKey: 'p1' | 'p2'): void {
    const isP1 = playerKey === 'p1';
    const def = isP1 ? RAMI_DEFINITION : YASSIN_DEFINITION;
    const custom = isP1 ? this.p1Custom : this.p2Custom;
    const pose = isP1 ? this.p1Pose : this.p2Pose;
    const g = isP1 ? this.p1BodyGfx : this.p2BodyGfx;
    const accGfx = isP1 ? this.p1AccGfx : this.p2AccGfx;
    const faceSprite = isP1 ? this.p1FaceSprite : this.p2FaceSprite;
    const fullSprite = isP1 ? this.p1FullBodySprite : this.p2FullBodySprite;
    const tab = isP1 ? this.p1Tab : this.p2Tab;

    if (!g || !accGfx) return;

    g.clear();
    accGfx.clear();

    const fighterId = isP1 ? 'rami' : 'yassin';
    const imgConfig = FighterImageImporter.getInstance().getConfig(fighterId);

    const themeCol = custom.themeColor;
    const secCol = custom.secondaryColor;
    const accentCol = custom.accentColor;
    const headCol = def.headColor;
    const gloveCol = def.gloveColor ?? accentCol;
    const shoeCol = def.shoeColor ?? 0x1e293b;

    let fState: FighterState = 'idle';
    if (pose === 'punch') fState = 'punching';
    else if (pose === 'kick') fState = 'kicking';
    else if (pose === 'win') fState = 'winning';

    const previewScale = 0.72;

    // Check if full body image is active
    if (imgConfig && imgConfig.imageMode === 'full') {
      if (fullSprite) {
        fullSprite.setVisible(true);
        const flipX = imgConfig.transform.flipX ? -1 : 1;
        const flipY = imgConfig.transform.flipY ? -1 : 1;
        const s = 0.68 * imgConfig.transform.scale * previewScale;

        let animBobY = 0;
        if (pose === 'idle') animBobY = Math.sin(this.animTimer * 3) * 2;
        else if (pose === 'win') animBobY = -Math.abs(Math.sin(this.animTimer * 5)) * 6;

        fullSprite.setPosition(imgConfig.transform.offsetX * previewScale, 48 + imgConfig.transform.offsetY * previewScale + animBobY);
        fullSprite.setScale(s * flipX, s * flipY);
        fullSprite.setRotation(Phaser.Math.DegToRad(imgConfig.transform.rotation));
        fullSprite.setAlpha(imgConfig.transform.opacity);
      }

      if (imgConfig.showDefaultBody) {
        FighterBodyRenderer.renderBody(
          g,
          accGfx,
          fState,
          true,
          themeCol,
          secCol,
          accentCol,
          headCol,
          gloveCol,
          shoeCol,
          this.animTimer,
          true,
          0,
          previewScale
        );
      }
      return;
    }

    // Default or Face Mode
    if (fullSprite) fullSprite.setVisible(false);

    const joints = FighterBodyRenderer.renderBody(
      g,
      accGfx,
      fState,
      true,
      themeCol,
      secCol,
      accentCol,
      headCol,
      gloveCol,
      shoeCol,
      this.animTimer,
      true,
      0,
      previewScale
    );

    // If imported face image exists and is ready
    if (imgConfig && imgConfig.imageMode === 'face' && faceSprite) {
      faceSprite.setVisible(true);
      const s = 0.58 * imgConfig.transform.scale * previewScale;
      const flipX = imgConfig.transform.flipX ? -1 : 1;
      const flipY = imgConfig.transform.flipY ? -1 : 1;

      faceSprite.setPosition(
        joints.headX + imgConfig.transform.offsetX * previewScale,
        joints.headY + imgConfig.transform.offsetY * previewScale
      );
      faceSprite.setScale(s * flipX, s * flipY);
      faceSprite.setRotation(Phaser.Math.DegToRad(joints.headAngleDeg + imgConfig.transform.rotation));
      faceSprite.setAlpha(imgConfig.transform.opacity);
    } else {
      if (faceSprite) faceSprite.setVisible(false);
      // Fallback head
      const headRadius = 22 * previewScale;
      g.fillStyle(headCol, 1);
      g.fillCircle(joints.headX, joints.headY, headRadius);
      g.lineStyle(2, 0x1e293b, 0.85);
      g.strokeCircle(joints.headX, joints.headY, headRadius);

      // Hair / Brow
      g.fillStyle(0x1e1e24, 0.95);
      g.fillEllipse(joints.headX, joints.headY - 12 * previewScale, 18 * previewScale, 9 * previewScale);

      // Eyes
      g.fillStyle(0x0f172a, 1);
      g.fillCircle(joints.headX - 6 * previewScale, joints.headY - 2 * previewScale, 2.5 * previewScale);
      g.fillCircle(joints.headX + 6 * previewScale, joints.headY - 2 * previewScale, 2.5 * previewScale);

      // Smile
      g.lineStyle(2, 0x334155, 1);
      g.beginPath();
      g.arc(joints.headX, joints.headY + 5 * previewScale, 7 * previewScale, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(160), false);
      g.strokePath();
    }

    // Render Accessory on top of head
    if (custom.accessoryType !== 'none') {
      accGfx.setPosition(joints.headX, joints.headY);
      accGfx.setScale(previewScale);
      AccessoryDrawer.drawAccessory(
        accGfx,
        custom.accessoryType,
        custom.accessoryColor,
        this.animTimer,
        true
      );
    }

    // Draw visual selection box if user is in 'image' tab
    if (tab === 'image') {
      const binding = isP1 ? this.p1PreviewBinding : this.p2PreviewBinding;
      const panel = isP1 ? this.p1PanelContainer : this.p2PanelContainer;
      if (binding && panel) {
        binding.drawSelectionBox(panel.x - 165 + joints.headX, panel.y + 20 + joints.headY, 52);
      }
    } else {
      const binding = isP1 ? this.p1PreviewBinding : this.p2PreviewBinding;
      if (binding) binding.clearSelection();
    }
  }

  private setupCenterControls(centerX: number, centerY: number): void {
    // Start Fight Button (Central Big Action Button)
    const fightBtn = this.createInteractiveButton(
      centerX,
      centerY,
      '⚔️ بدء المعركة! FIGHT',
      0x6c5ce7,
      0x4834d4,
      async () => {
        SoundManager.getInstance().playRoundStart();
        // Save current customization
        CustomizationManager.getInstance().setP1Customization(this.p1Custom);
        CustomizationManager.getInstance().setP2Customization(this.p2Custom);
        await this.syncImportedTextures();
        this.scene.start('FightScene', {
          p1Custom: this.p1Custom,
          p2Custom: this.p2Custom,
        });
      },
      260,
      50,
      '22px'
    );

    // Randomize All Button
    this.createInteractiveButton(
      centerX - 240,
      centerY,
      '🎲 عشوائي للجميع',
      0x2d3436,
      0x3d4852,
      () => {
        SoundManager.getInstance().playMenuClick();
        this.p1Custom = CustomizationManager.getInstance().randomize('p1');
        this.p2Custom = CustomizationManager.getInstance().randomize('p2');
        this.renderTabContent('p1');
        this.renderTabContent('p2');
      },
      180,
      44,
      '15px'
    );

    // Back to Menu Button
    this.createInteractiveButton(
      centerX + 240,
      centerY,
      'القائمة الرئيسية 🏠',
      0x2d3436,
      0x3d4852,
      () => {
        SoundManager.getInstance().playMenuClick();
        this.scene.start('MenuScene');
      },
      180,
      44,
      '15px'
    );
  }

  private createInteractiveButton(
    x: number,
    y: number,
    text: string,
    colorNormal: number,
    colorHover: number,
    onClick: () => void,
    btnWidth: number = 220,
    btnHeight: number = 46,
    fontSize: string = '20px'
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    const drawBg = (col: number) => {
      bg.clear();
      bg.fillStyle(col, 1);
      bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 6);
      bg.lineStyle(1, 0xffffff, 0.4);
      bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 6);
    };

    drawBg(colorNormal);
    container.add(bg);

    const label = this.add.text(0, 0, text, {
      fontFamily: 'Changa, Cairo, sans-serif',
      fontSize,
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    container.add(label);

    container.setSize(btnWidth, btnHeight);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => {
      drawBg(colorHover);
      container.setScale(1.04);
    });

    container.on('pointerout', () => {
      drawBg(colorNormal);
      container.setScale(1.0);
    });

    container.on('pointerdown', () => {
      container.setScale(0.97);
    });

    container.on('pointerup', () => {
      container.setScale(1.04);
      onClick();
    });

    return container;
  }

  private createMiniButton(
    x: number,
    y: number,
    text: string,
    onClick: () => void,
    w: number = 80,
    h: number = 28,
    fontSize: number = 12,
    baseColor: number = 0x2d3436
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();

    bg.fillStyle(baseColor, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 4);
    bg.lineStyle(1, 0xffffff, 0.3);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 4);
    container.add(bg);

    const label = this.add.text(0, 0, text, {
      fontFamily: 'Cairo, sans-serif',
      fontSize: `${fontSize}px`,
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    container.add(label);

    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => container.setScale(1.06));
    container.on('pointerout', () => container.setScale(1.0));
    container.on('pointerup', () => {
      container.setScale(1.0);
      onClick();
    });

    return container;
  }

  private setupSoundButton(x: number, y: number): void {
    const isMuted = SoundManager.getInstance().getIsMuted();
    const soundBtn = this.add.container(x, y);
    const soundBg = this.add.graphics();
    soundBg.fillStyle(0x2d3436, 0.9);
    soundBg.fillRoundedRect(-45, -16, 90, 32, 4);
    soundBg.lineStyle(1, 0x636e72, 1);
    soundBg.strokeRoundedRect(-45, -16, 90, 32, 4);
    soundBtn.add(soundBg);

    const soundText = this.add.text(0, 0, isMuted ? '🔇 كتم' : '🔊 صوت', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '13px',
      color: '#f8fafc',
    }).setOrigin(0.5, 0.5);
    soundBtn.add(soundText);

    soundBtn.setSize(90, 32);
    soundBtn.setInteractive({ useHandCursor: true });
    soundBtn.on('pointerup', () => {
      const muted = SoundManager.getInstance().toggleMute();
      soundText.setText(muted ? '🔇 كتم' : '🔊 صوت');
    });
  }

  private setupClearAllImagesButton(x: number, y: number): void {
    const clearBtn = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0x450a0a, 0.9);
    bg.fillRoundedRect(-75, -16, 150, 32, 4);
    bg.lineStyle(1, 0xef4444, 0.8);
    bg.strokeRoundedRect(-75, -16, 150, 32, 4);
    clearBtn.add(bg);

    const label = this.add.text(0, 0, '🗑️ مسح جميع الصور', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '12px',
      color: '#fca5a5',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    clearBtn.add(label);

    clearBtn.setSize(150, 32);
    clearBtn.setInteractive({ useHandCursor: true });

    clearBtn.on('pointerover', () => clearBtn.setScale(1.05));
    clearBtn.on('pointerout', () => clearBtn.setScale(1.0));
    clearBtn.on('pointerup', () => {
      this.showClearConfirmationModal();
    });
  }

  private showClearConfirmationModal(): void {
    SoundManager.getInstance().playPunch();
    const modal = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    modal.setDepth(100);

    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.7);
    overlay.fillRect(-GAME_WIDTH / 2, -GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT);
    modal.add(overlay);

    const box = this.add.graphics();
    box.fillStyle(0x1e293b, 1);
    box.fillRoundedRect(-200, -90, 400, 180, 10);
    box.lineStyle(2, 0xef4444, 1);
    box.strokeRoundedRect(-200, -90, 400, 180, 10);
    modal.add(box);

    const title = this.add.text(0, -50, '⚠️ تأكيد مسح جميع الصور المستوردة', {
      fontFamily: 'Changa, Cairo, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    modal.add(title);

    const desc = this.add.text(0, -15, 'هل أنت متأكد من مسح جميع صور رامي وياسين المخصصة؟\nسيتم استعادة المظهر الافتراضي للمقاتلين.', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '12px',
      color: '#cbd5e1',
      align: 'center',
    }).setOrigin(0.5, 0.5);
    modal.add(desc);

    // Confirm Button
    const confirmBtn = this.createButton(70, 40, 'نعم، مسح الكل 🗑️', async () => {
      await FighterImageImporter.getInstance().clearAllImages();
      this.updatePreviewSprites('p1');
      this.updatePreviewSprites('p2');
      if (this.p1ImageControls) this.p1ImageControls.setConfig(null);
      if (this.p2ImageControls) this.p2ImageControls.setConfig(null);
      this.showNotification('تم مسح جميع الصور المستوردة واستعادة الأشكال الافتراضية.');
      modal.destroy();
    }, 130, 32, 12, 0xef4444);
    modal.add(confirmBtn);

    // Cancel Button
    const cancelBtn = this.createButton(-70, 40, 'إلغاء ✕', () => {
      modal.destroy();
    }, 100, 32, 12, 0x475569);
    modal.add(cancelBtn);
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
    const btn = this.add.container(x, y);
    const bg = this.add.graphics();

    bg.fillStyle(baseColor, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 4);
    bg.lineStyle(1, 0xffffff, 0.25);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 4);
    btn.add(bg);

    const lbl = this.add.text(0, 0, text, {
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

  public showNotification(message: string, isError: boolean = false): void {
    if (this.notificationContainer) {
      this.notificationContainer.destroy();
      this.notificationContainer = null;
    }

    const notif = this.add.container(GAME_WIDTH / 2, 105);
    notif.setDepth(90);

    const bg = this.add.graphics();
    bg.fillStyle(isError ? 0x7f1d1d : 0x064e3b, 0.95);
    bg.fillRoundedRect(-220, -18, 440, 36, 6);
    bg.lineStyle(1, isError ? 0xf87171 : 0x34d399, 1);
    bg.strokeRoundedRect(-220, -18, 440, 36, 6);
    notif.add(bg);

    const label = this.add.text(0, 0, message, {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '13px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);
    notif.add(label);

    this.notificationContainer = notif;

    this.tweens.add({
      targets: notif,
      alpha: { from: 1, to: 0 },
      y: 95,
      delay: 2600,
      duration: 500,
      onComplete: () => {
        notif.destroy();
        if (this.notificationContainer === notif) {
          this.notificationContainer = null;
        }
      },
    });
  }
}

