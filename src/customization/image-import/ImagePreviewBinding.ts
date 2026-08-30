import Phaser from 'phaser';
import { ImportedFighterImageConfig } from './types';
import { FighterImageImporter } from './FighterImageImporter';

export class ImagePreviewBinding {
  private scene: Phaser.Scene;
  private previewZone: Phaser.GameObjects.Zone;
  private selectionGfx: Phaser.GameObjects.Graphics;
  private fighterId: 'rami' | 'yassin';
  private onConfigUpdated: (config: ImportedFighterImageConfig) => void;

  private isDragging: boolean = false;
  private dragStartX: number = 0;
  private dragStartY: number = 0;
  private origOffsetX: number = 0;
  private origOffsetY: number = 0;

  constructor(
    scene: Phaser.Scene,
    centerX: number,
    centerY: number,
    width: number,
    height: number,
    fighterId: 'rami' | 'yassin',
    onConfigUpdated: (config: ImportedFighterImageConfig) => void
  ) {
    this.scene = scene;
    this.fighterId = fighterId;
    this.onConfigUpdated = onConfigUpdated;

    // Interactive zone over the fighter preview area
    this.previewZone = scene.add.zone(centerX, centerY, width, height);
    this.previewZone.setInteractive({ useHandCursor: true });

    this.selectionGfx = scene.add.graphics();
    this.selectionGfx.setDepth(15);

    this.setupInteractions();
  }

  private setupInteractions(): void {
    // Pointer Down (Drag Start)
    this.previewZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const config = FighterImageImporter.getInstance().getConfig(this.fighterId);
      if (!config) return;

      this.isDragging = true;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.origOffsetX = config.transform.offsetX;
      this.origOffsetY = config.transform.offsetY;
    });

    // Pointer Move (Dragging)
    this.scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging) return;
      const config = FighterImageImporter.getInstance().getConfig(this.fighterId);
      if (!config) return;

      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;

      // Scale factor to feel natural in preview box
      config.transform.offsetX = Math.round(Math.max(-250, Math.min(250, this.origOffsetX + dx)));
      config.transform.offsetY = Math.round(Math.max(-250, Math.min(250, this.origOffsetY + dy)));

      FighterImageImporter.getInstance().setConfig(this.fighterId, config);
      this.onConfigUpdated(config);
    });

    // Pointer Up (Drag End)
    this.scene.input.on('pointerup', () => {
      if (this.isDragging) {
        this.isDragging = false;
      }
    });

    // Mouse Wheel (Zoom / Scale)
    this.previewZone.on('wheel', (pointer: Phaser.Input.Pointer, deltaX: number, deltaY: number) => {
      const config = FighterImageImporter.getInstance().getConfig(this.fighterId);
      if (!config) return;

      const zoomFactor = deltaY < 0 ? 0.05 : -0.05;
      const newScale = Math.max(0.25, Math.min(3.0, config.transform.scale + zoomFactor));
      config.transform.scale = Number(newScale.toFixed(2));

      FighterImageImporter.getInstance().setConfig(this.fighterId, config);
      this.onConfigUpdated(config);
    });
  }

  /**
   * Draws selection box with corner handles around the head or character.
   */
  public drawSelectionBox(headX: number, headY: number, size: number = 44): void {
    const config = FighterImageImporter.getInstance().getConfig(this.fighterId);
    this.selectionGfx.clear();

    if (!config) return;

    const scale = config.transform.scale;
    const boxSize = size * scale;
    const hx = headX + config.transform.offsetX * 0.72;
    const hy = headY + config.transform.offsetY * 0.72;

    const isP1 = this.fighterId === 'rami';
    const accentCol = isP1 ? 0xa855f7 : 0x22c55e;

    // Dashed/clean selection border
    this.selectionGfx.lineStyle(1.5, accentCol, 0.9);
    this.selectionGfx.strokeRoundedRect(hx - boxSize / 2, hy - boxSize / 2, boxSize, boxSize, 4);

    // 4 Corner handles
    this.selectionGfx.fillStyle(0xffffff, 1);
    this.selectionGfx.fillRect(hx - boxSize / 2 - 3, hy - boxSize / 2 - 3, 6, 6);
    this.selectionGfx.fillRect(hx + boxSize / 2 - 3, hy - boxSize / 2 - 3, 6, 6);
    this.selectionGfx.fillRect(hx - boxSize / 2 - 3, hy + boxSize / 2 - 3, 6, 6);
    this.selectionGfx.fillRect(hx + boxSize / 2 - 3, hy + boxSize / 2 - 3, 6, 6);
  }

  public clearSelection(): void {
    this.selectionGfx.clear();
  }

  public destroy(): void {
    this.previewZone.destroy();
    this.selectionGfx.destroy();
  }
}
