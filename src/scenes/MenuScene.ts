import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../game/constants';
import { SoundManager } from '../audio/SoundManager';
import { RAMI_DEFINITION, YASSIN_DEFINITION } from '../fighters/fighterDefinitions';
import { CustomizationManager } from '../customization/CustomizationManager';
import { ACCESSORY_DEFINITIONS } from '../customization/customizationPresets';

export class MenuScene extends Phaser.Scene {
  private soundBtnText!: Phaser.GameObjects.Text;

  constructor() {
    super('MenuScene');
  }

  public create(): void {
    const width = GAME_WIDTH;
    const height = GAME_HEIGHT;

    // Geometric Balance: Deep background gradient
    const bg = this.add.graphics();
    bg.fillStyle(0x0f0c29, 1);
    bg.fillRect(0, 0, width, 240);
    bg.fillStyle(0x302b63, 1);
    bg.fillRect(0, 240, width, 260);
    bg.fillStyle(0x24243e, 1);
    bg.fillRect(0, 500, width, 220);

    // Geometric dot matrix grid (30px spacing)
    bg.fillStyle(0xffffff, 0.09);
    for (let x = 15; x < width; x += 30) {
      for (let y = 15; y < height; y += 30) {
        bg.fillCircle(x, y, 1.2);
      }
    }

    // Dynamic geometric diagonal accents
    bg.fillStyle(0x6c5ce7, 0.12);
    bg.beginPath();
    bg.moveTo(0, 0);
    bg.lineTo(width * 0.45, 0);
    bg.lineTo(width * 0.25, height);
    bg.lineTo(0, height);
    bg.closePath();
    bg.fillPath();

    bg.fillStyle(0x26de81, 0.08);
    bg.beginPath();
    bg.moveTo(width, 0);
    bg.lineTo(width * 0.55, 0);
    bg.lineTo(width * 0.75, height);
    bg.lineTo(width, height);
    bg.closePath();
    bg.fillPath();

    // Large background watermark text in Impact font
    this.add.text(width / 2, 100, 'FRIENDS FIGHTER', {
      fontFamily: 'Impact, sans-serif',
      fontSize: '88px',
      color: '#ffffff',
      fontStyle: 'italic',
      align: 'center',
    }).setOrigin(0.5, 0.5).setAlpha(0.12);

    // Title text
    const title = this.add.text(width / 2, 100, 'FRIENDS FIGHTER', {
      fontFamily: 'Impact, Changa, sans-serif',
      fontSize: '66px',
      color: '#ffffff',
      fontStyle: 'italic',
      stroke: '#0f0c29',
      strokeThickness: 6,
      shadow: { color: '#6c5ce7', blur: 24, fill: true },
    }).setOrigin(0.5, 0.5);

    const subTitle = this.add.text(width / 2, 158, 'لعبة قتال الأصدقاء ثنائية الأبعاد • GEOMETRIC BALANCE', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '18px',
      color: '#cbd5e1',
      fontStyle: 'bold',
      letterSpacing: 2,
    }).setOrigin(0.5, 0.5);

    // Title subtle pulse
    this.tweens.add({
      targets: title,
      scaleX: 1.02,
      scaleY: 1.02,
      duration: 1600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Character showcase preview cards in Geometric Balance style with custom styles
    this.createCharacterCard(width * 0.28, 345, RAMI_DEFINITION, true);
    this.createCharacterCard(width * 0.72, 345, YASSIN_DEFINITION, false);

    // "VS" Badge in center
    const vsBg = this.add.circle(width / 2, 345, 36, 0x1a1a2e);
    vsBg.setStrokeStyle(3, 0xffffff);
    this.add.text(width / 2, 345, 'VS', {
      fontFamily: 'Impact, sans-serif',
      fontSize: '30px',
      color: '#ffffff',
      fontStyle: 'italic',
    }).setOrigin(0.5, 0.5);

    // Start Button (Electric Indigo #6c5ce7)
    this.createInteractiveButton(
      width / 2 - 135,
      505,
      'ابدأ القتال  ⚔️',
      0x6c5ce7,
      0x4834d4,
      () => {
        SoundManager.getInstance().playRoundStart();
        this.scene.start('FightScene');
      },
      250,
      52,
      '24px'
    );

    // Character Customization Button (Mint Emerald #26de81 / Cyber Violet #8b5cf6)
    this.createInteractiveButton(
      width / 2 + 135,
      505,
      'تخصيص المقاتلين  🎨',
      0x10b981,
      0x059669,
      () => {
        SoundManager.getInstance().playMenuClick();
        this.scene.start('CustomizationScene');
      },
      250,
      52,
      '22px'
    );

    // Instructions Button (Geometric Slate #2d3436)
    this.createInteractiveButton(
      width / 2,
      575,
      'تعليمات التحكم 🕹️',
      0x2d3436,
      0x3d4852,
      () => {
        SoundManager.getInstance().playMenuClick();
        this.scene.start('InstructionsScene');
      },
      220,
      42,
      '17px'
    );

    // Header Controls (Sound + Fullscreen)
    this.createTopControls(width, height);
  }

  private createCharacterCard(
    x: number,
    y: number,
    def: typeof RAMI_DEFINITION,
    isP1: boolean
  ): void {
    const card = this.add.container(x, y);

    const customManager = CustomizationManager.getInstance();
    const custom = isP1 ? customManager.getP1Customization() : customManager.getP2Customization();
    const currentThemeColor = custom.themeColor;

    const accDef = custom.accessoryType && custom.accessoryType !== 'none'
      ? ACCESSORY_DEFINITIONS.find(a => a.id === custom.accessoryType)
      : null;
    const accIcon = accDef ? ` ${accDef.icon}` : '';

    const bg = this.add.graphics();
    bg.fillStyle(0x2d3436, 0.95);
    bg.fillRoundedRect(-140, -110, 280, 220, 6);
    bg.lineStyle(2, currentThemeColor, 1);
    bg.strokeRoundedRect(-140, -110, 280, 220, 6);
    card.add(bg);

    // Player tag with accessory notice
    const pTag = this.add.text(
      0,
      -85,
      isP1 ? `اللاعب 1 (P1)${accIcon}` : `اللاعب 2 (P2)${accIcon}`,
      {
        fontFamily: 'Cairo, monospace, sans-serif',
        fontSize: '14px',
        color: `#${currentThemeColor.toString(16).padStart(6, '0')}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0.5);
    card.add(pTag);

    // Avatar preview circle
    const avatarCircle = this.add.circle(0, -25, 42, currentThemeColor, 0.3);
    avatarCircle.setStrokeStyle(2, currentThemeColor);
    card.add(avatarCircle);

    // Check if custom or default texture exists
    const customKey = `custom_${def.id}_face`;
    const defaultKey = `${def.id}_face`;
    const activeKey = this.textures.exists(customKey)
      ? customKey
      : (this.textures.exists(defaultKey) ? defaultKey : null);

    if (activeKey) {
      const face = this.add.image(0, -25, activeKey);
      face.setDisplaySize(72, 72);
      card.add(face);
    } else {
      // Fallback head circle
      const head = this.add.circle(0, -25, 30, def.headColor);
      head.setStrokeStyle(2, 0x1a1a2e);
      card.add(head);
    }

    // Fighter Name
    const name = this.add.text(0, 38, `${def.name.toUpperCase()}  |  ${def.arabicName}`, {
      fontFamily: 'Changa, Cairo, sans-serif',
      fontSize: '22px',
      color: '#ffffff',
      fontStyle: 'bold italic',
    }).setOrigin(0.5, 0.5);
    card.add(name);

    // Subtitle & customization hint
    const sub = this.add.text(0, 72, def.subtitle, {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '13px',
      color: '#94a3b8',
    }).setOrigin(0.5, 0.5);
    card.add(sub);

    // Click card to customize this fighter directly!
    card.setSize(280, 220);
    card.setInteractive({ useHandCursor: true });
    card.on('pointerup', () => {
      SoundManager.getInstance().playMenuClick();
      this.scene.start('CustomizationScene');
    });
  }

  private createInteractiveButton(
    x: number,
    y: number,
    text: string,
    colorNormal: number,
    colorHover: number,
    onClick: () => void,
    btnWidth: number = 200,
    btnHeight: number = 50,
    fontSize: string = '22px'
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    const drawBg = (col: number) => {
      bg.clear();
      bg.fillStyle(col, 1);
      bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 6);
      bg.lineStyle(1, 0xffffff, 0.35);
      bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 6);
    };

    drawBg(colorNormal);
    container.add(bg);

    const label = this.add.text(0, 0, text, {
      fontFamily: 'Cairo, sans-serif',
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

  private createTopControls(width: number, height: number): void {
    // Sound Button
    const isMuted = SoundManager.getInstance().getIsMuted();
    const soundBtn = this.add.container(width - 90, 40);
    const soundBg = this.add.graphics();
    soundBg.fillStyle(0x2d3436, 0.9);
    soundBg.fillRoundedRect(-50, -18, 100, 36, 4);
    soundBg.lineStyle(1, 0x636e72, 1);
    soundBg.strokeRoundedRect(-50, -18, 100, 36, 4);
    soundBtn.add(soundBg);

    this.soundBtnText = this.add.text(0, 0, isMuted ? 'الصوت: 🔇' : 'الصوت: 🔊', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '14px',
      color: '#f8fafc',
    }).setOrigin(0.5, 0.5);
    soundBtn.add(this.soundBtnText);

    soundBtn.setSize(100, 36);
    soundBtn.setInteractive({ useHandCursor: true });
    soundBtn.on('pointerup', () => {
      const muted = SoundManager.getInstance().toggleMute();
      this.soundBtnText.setText(muted ? 'الصوت: 🔇' : 'الصوت: 🔊');
      if (!muted) {
        SoundManager.getInstance().playMenuClick();
      }
    });

    // Fullscreen Button
    const fsBtn = this.add.container(width - 200, 40);
    const fsBg = this.add.graphics();
    fsBg.fillStyle(0x2d3436, 0.9);
    fsBg.fillRoundedRect(-50, -18, 100, 36, 4);
    fsBg.lineStyle(1, 0x636e72, 1);
    fsBg.strokeRoundedRect(-50, -18, 100, 36, 4);
    fsBtn.add(fsBg);

    const fsText = this.add.text(0, 0, 'ملء الشاشة ⛶', {
      fontFamily: 'Cairo, sans-serif',
      fontSize: '14px',
      color: '#f8fafc',
    }).setOrigin(0.5, 0.5);
    fsBtn.add(fsText);

    fsBtn.setSize(100, 36);
    fsBtn.setInteractive({ useHandCursor: true });
    fsBtn.on('pointerup', () => {
      if (this.scale.isFullscreen) {
        this.scale.stopFullscreen();
      } else {
        this.scale.startFullscreen();
      }
    });
  }
}
