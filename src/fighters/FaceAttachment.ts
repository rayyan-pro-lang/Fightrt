import Phaser from 'phaser';
import { FaceAttachmentConfig, FighterState } from '../game/types';
import { AccessoryType } from '../customization/customizationTypes';
import { AccessoryDrawer } from '../customization/AccessoryDrawer';
import { FighterImageImporter } from '../customization/image-import/FighterImageImporter';

export class FaceAttachment {
  private scene: Phaser.Scene;
  private config: FaceAttachmentConfig;
  private faceContainer: Phaser.GameObjects.Container;
  private faceSprite: Phaser.GameObjects.Sprite | null = null;
  private maskGraphics: Phaser.GameObjects.Graphics;
  private maskShape: Phaser.Display.Masks.GeometryMask | null = null;
  private fallbackGraphics: Phaser.GameObjects.Graphics;
  private accessoryGraphics: Phaser.GameObjects.Graphics;
  private isUsingCustomTexture: boolean = false;
  private textureKey: string;
  private headColor: number;
  private accessoryType: AccessoryType = 'none';
  private accessoryColor: number = 0xef4444;
  private fighterId: 'rami' | 'yassin';

  constructor(
    scene: Phaser.Scene,
    textureKey: string,
    config: FaceAttachmentConfig,
    headColor: number = 0xffdbac,
    accessoryType: AccessoryType = 'none',
    accessoryColor: number = 0xef4444,
    fighterId: 'rami' | 'yassin' = 'rami'
  ) {
    this.scene = scene;
    this.textureKey = textureKey;
    this.config = config;
    this.headColor = headColor;
    this.accessoryType = accessoryType;
    this.accessoryColor = accessoryColor;
    this.fighterId = fighterId;

    // Face container grouping face sprite/graphics and accessories
    this.faceContainer = this.scene.add.container(0, 0);

    // Fallback face graphics
    this.fallbackGraphics = this.scene.add.graphics();
    this.faceContainer.add(this.fallbackGraphics);

    // Mask graphics for photo face
    this.maskGraphics = this.scene.make.graphics();

    this.initFaceVisuals();

    // Accessory Graphics (Layered directly above face)
    this.accessoryGraphics = this.scene.add.graphics();
    this.faceContainer.add(this.accessoryGraphics);
    this.drawAccessory();

    this.applyTransform('idle', true);
  }

  public initFaceVisuals(): void {
    const importedConfig = FighterImageImporter.getInstance().getConfig(this.fighterId);
    const customKey = `custom_${this.fighterId}_face`;

    const activeTextureKey = this.scene.textures.exists(customKey)
      ? customKey
      : (this.scene.textures.exists(this.textureKey) ? this.textureKey : null);

    if (this.faceSprite) {
      try {
        this.faceSprite.clearMask();
      } catch {
        // Safe ignore
      }
      this.faceSprite.destroy();
      this.faceSprite = null;
    }

    if (this.maskShape) {
      try {
        this.maskShape.destroy();
      } catch {
        // Safe ignore
      }
      this.maskShape = null;
    }

    if (activeTextureKey && (!importedConfig || importedConfig.imageMode === 'face')) {
      const texture = this.scene.textures.get(activeTextureKey);
      const frame = texture?.getSourceImage();

      this.faceSprite = this.scene.add.sprite(0, 0, activeTextureKey);
      this.faceSprite.setOrigin(0.5, 0.5);

      const targetSize = 54;
      const imgW = (frame && (frame as any).width) ? (frame as any).width : 100;
      const imgH = (frame && (frame as any).height) ? (frame as any).height : 100;
      const maxDim = Math.max(imgW, imgH);
      const baseScale = (targetSize / maxDim) * (this.config.scaleX || 1.0);

      this.faceSprite.setScale(baseScale);

      // Initialize mask graphics with default geometry before mask binding
      this.maskGraphics.clear();
      this.maskGraphics.fillStyle(0xffffff, 1);
      this.maskGraphics.fillCircle(0, 0, 25);

      // Create circular/oval geometry mask
      this.maskShape = this.maskGraphics.createGeometryMask();
      if (!importedConfig || importedConfig.crop.mode !== 'none') {
        this.faceSprite.setMask(this.maskShape);
      }

      this.faceContainer.add(this.faceSprite);
      this.isUsingCustomTexture = true;
      this.fallbackGraphics.setVisible(false);
    } else {
      this.isUsingCustomTexture = false;
      if (importedConfig && importedConfig.imageMode === 'full' && !importedConfig.showDefaultBody) {
        this.fallbackGraphics.setVisible(false);
      } else {
        this.fallbackGraphics.setVisible(true);
        this.drawFallbackFace(this.fallbackGraphics, 'idle');
      }
    }
  }

  public setAccessory(type: AccessoryType, color: number): void {
    this.accessoryType = type;
    this.accessoryColor = color;
    this.drawAccessory();
  }

  public drawAccessory(animTimer: number = 0, facingRight: boolean = true): void {
    this.accessoryGraphics.clear();
    if (this.accessoryType !== 'none') {
      AccessoryDrawer.drawAccessory(
        this.accessoryGraphics,
        this.accessoryType,
        this.accessoryColor,
        animTimer,
        facingRight
      );
    }
  }

  public drawFallbackFace(g: Phaser.GameObjects.Graphics, state: FighterState): void {
    g.clear();
    const headRadius = 25;

    // Head base skin tone circle
    g.fillStyle(this.headColor, 1);
    g.fillCircle(0, 0, headRadius);

    // Subtle jaw/shadow contour
    g.fillStyle(0x000000, 0.1);
    g.beginPath();
    g.arc(0, 0, headRadius, Phaser.Math.DegToRad(40), Phaser.Math.DegToRad(140), false);
    g.closePath();
    g.fillPath();

    // Clean head outline
    g.lineStyle(2, 0x1e293b, 0.85);
    g.strokeCircle(0, 0, headRadius);

    // Dynamic anime/martial-artist hair
    g.fillStyle(0x1e1e24, 1);
    g.beginPath();
    g.arc(0, -5, headRadius + 1, Phaser.Math.DegToRad(160), Phaser.Math.DegToRad(380), false);
    g.lineTo(headRadius - 2, -6);
    g.lineTo(12, -18);
    g.lineTo(4, -8);
    g.lineTo(-6, -19);
    g.lineTo(-14, -8);
    g.lineTo(-headRadius + 2, -6);
    g.closePath();
    g.fillPath();

    // Eyes and expression based on state
    if (state === 'knocked_down' || state === 'losing') {
      // Knockout X eyes
      g.lineStyle(2.5, 0x0f172a, 1);
      // Left eye X
      g.strokeLineShape(new Phaser.Geom.Line(-11, -3, -5, 3));
      g.strokeLineShape(new Phaser.Geom.Line(-5, -3, -11, 3));
      // Right eye X
      g.strokeLineShape(new Phaser.Geom.Line(5, -3, 11, 3));
      g.strokeLineShape(new Phaser.Geom.Line(11, -3, 5, 3));

      // Dazed wavy mouth
      g.beginPath();
      g.moveTo(-7, 10);
      g.lineTo(-2, 8);
      g.lineTo(3, 12);
      g.lineTo(7, 9);
      g.strokePath();
    } else if (state === 'hurt') {
      // Painful closed eyes
      g.lineStyle(2.5, 0x0f172a, 1);
      g.strokeLineShape(new Phaser.Geom.Line(-11, -1, -5, 2));
      g.strokeLineShape(new Phaser.Geom.Line(5, 2, 11, -1));

      // Open grimacing mouth
      g.fillStyle(0x881337, 1);
      g.fillRoundedRect(-6, 7, 12, 7, 2);
    } else {
      // Normal / Battle Eyes
      g.fillStyle(0xffffff, 1);
      g.fillEllipse(-8, -1, 6, 5);
      g.fillEllipse(8, -1, 6, 5);

      // Pupils
      g.fillStyle(0x0f172a, 1);
      g.fillCircle(-7, -1, 3);
      g.fillCircle(9, -1, 3);

      // Eye highlights
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(-8, -2, 1.2);
      g.fillCircle(8, -2, 1.2);

      // Eyebrows
      g.lineStyle(2.5, 0x1e1e24, 1);
      if (state === 'punching' || state === 'kicking' || state === 'special') {
        // Fierce angled combat brows
        g.strokeLineShape(new Phaser.Geom.Line(-12, -7, -4, -4));
        g.strokeLineShape(new Phaser.Geom.Line(4, -4, 12, -7));
      } else {
        // Confident slight arch
        g.strokeLineShape(new Phaser.Geom.Line(-12, -6, -4, -6));
        g.strokeLineShape(new Phaser.Geom.Line(4, -6, 12, -6));
      }

      // Nose
      g.lineStyle(1.5, 0x78350f, 0.7);
      g.strokeLineShape(new Phaser.Geom.Line(0, 1, 2, 4));

      // Mouth
      if (state === 'winning') {
        // Big confident smile
        g.fillStyle(0xffffff, 1);
        g.beginPath();
        g.arc(0, 7, 8, 0, Math.PI, false);
        g.closePath();
        g.fillPath();
        g.lineStyle(2, 0x0f172a, 1);
        g.strokePath();
      } else {
        // Martial smirk
        g.lineStyle(2, 0x0f172a, 1);
        g.beginPath();
        g.arc(0, 7, 7, Phaser.Math.DegToRad(15), Phaser.Math.DegToRad(165), false);
        g.strokePath();
      }
    }
  }

  public setVisible(visible: boolean): void {
    this.faceContainer.setVisible(visible);
  }

  public updatePosition(
    bodyX: number,
    bodyY: number,
    state: FighterState,
    facingRight: boolean,
    animTimer: number = 0,
    customHeadX?: number,
    customHeadY?: number,
    customHeadAngleDeg?: number
  ): void {
    const stateOffset = this.config.stateOffsets[state] || { offsetX: 0, offsetY: 0, rotation: 0 };
    const baseOffsetX = this.config.baseOffsetX;
    const baseOffsetY = this.config.baseOffsetY;

    let targetX: number;
    let targetY: number;
    let totalRotationDeg: number;

    const importedConfig = FighterImageImporter.getInstance().getConfig(this.fighterId);
    let customOffX = 0;
    let customOffY = 0;
    let customRot = 0;
    let customScale = 1.0;
    let customAlpha = 1.0;
    let customFlipX = 1;
    let customFlipY = 1;

    if (importedConfig && importedConfig.imageMode === 'face') {
      customOffX = importedConfig.transform.offsetX;
      customOffY = importedConfig.transform.offsetY;
      customRot = importedConfig.transform.rotation;
      customScale = importedConfig.transform.scale;
      customAlpha = importedConfig.transform.opacity;
      customFlipX = importedConfig.transform.flipX ? -1 : 1;
      customFlipY = importedConfig.transform.flipY ? -1 : 1;
    }

    if (customHeadX !== undefined && customHeadY !== undefined) {
      targetX = customHeadX + customOffX * (facingRight ? 1 : -1);
      targetY = customHeadY + customOffY;
      totalRotationDeg = (customHeadAngleDeg || 0) + (stateOffset.rotation || 0) * (facingRight ? 1 : -1) + customRot * (facingRight ? 1 : -1);
    } else {
      const netOffsetX = (baseOffsetX + (stateOffset.offsetX || 0) + customOffX) * (facingRight ? 1 : -1);
      const netOffsetY = baseOffsetY + (stateOffset.offsetY || 0) + customOffY;
      targetX = bodyX + netOffsetX;
      targetY = bodyY + netOffsetY;
      const stateRot = stateOffset.rotation || 0;
      totalRotationDeg = (this.config.baseRotation + stateRot + customRot) * (facingRight ? 1 : -1);
    }

    this.faceContainer.setPosition(targetX, targetY);

    // Scaling and horizontal flip
    const scaleModifier = (stateOffset.scale || 1.0) * customScale;
    const dirSign = (facingRight ? 1 : -1) * customFlipX;
    this.faceContainer.setScale(dirSign * scaleModifier, scaleModifier * customFlipY);
    this.faceContainer.setAlpha(customAlpha);

    // Rotation
    const rad = Phaser.Math.DegToRad(totalRotationDeg);
    this.faceContainer.setRotation(rad);

    // Synchronize mask position & geometry
    if (this.isUsingCustomTexture && this.maskGraphics) {
      this.maskGraphics.clear();
      if (!importedConfig || importedConfig.crop.mode === 'circle') {
        this.maskGraphics.fillStyle(0xffffff, 1);
        this.maskGraphics.fillCircle(targetX, targetY, 25 * scaleModifier);
      } else if (importedConfig && importedConfig.crop.mode === 'ellipse') {
        this.maskGraphics.fillStyle(0xffffff, 1);
        this.maskGraphics.fillEllipse(targetX, targetY, 25 * scaleModifier, 30 * scaleModifier);
      }
    } else if (!this.isUsingCustomTexture) {
      this.drawFallbackFace(this.fallbackGraphics, state);
    }

    // Redraw dynamic accessory animation (e.g. waving ribbons)
    if (this.accessoryType === 'headband') {
      this.drawAccessory(animTimer, facingRight);
    }
  }

  public applyTransform(state: FighterState, facingRight: boolean): void {
    this.updatePosition(0, 0, state, facingRight, 0);
  }

  public setDepth(depth: number): void {
    this.faceContainer.setDepth(depth);
  }

  public destroy(): void {
    if (this.maskShape) {
      this.maskShape.destroy();
    }
    if (this.maskGraphics) {
      this.maskGraphics.destroy();
    }
    if (this.faceContainer) {
      this.faceContainer.destroy();
    }
  }
}
