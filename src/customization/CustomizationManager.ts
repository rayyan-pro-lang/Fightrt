import { FighterCustomization } from './customizationTypes';
import { COLOR_PRESETS, ACCESSORY_DEFINITIONS } from './customizationPresets';
import { RAMI_DEFINITION, YASSIN_DEFINITION } from '../fighters/fighterDefinitions';

export class CustomizationManager {
  private static instance: CustomizationManager;

  private p1Customization: FighterCustomization;
  private p2Customization: FighterCustomization;

  private constructor() {
    this.p1Customization = this.loadFromStorage('p1') || {
      fighterId: 'rami',
      themeColor: RAMI_DEFINITION.themeColor,
      secondaryColor: RAMI_DEFINITION.secondaryColor,
      accentColor: RAMI_DEFINITION.accentColor,
      accessoryType: 'headband',
      accessoryColor: 0xef4444,
      customName: RAMI_DEFINITION.name,
    };

    this.p2Customization = this.loadFromStorage('p2') || {
      fighterId: 'yassin',
      themeColor: YASSIN_DEFINITION.themeColor,
      secondaryColor: YASSIN_DEFINITION.secondaryColor,
      accentColor: YASSIN_DEFINITION.accentColor,
      accessoryType: 'sunglasses',
      accessoryColor: 0x1e293b,
      customName: YASSIN_DEFINITION.name,
    };
  }

  public static getInstance(): CustomizationManager {
    if (!CustomizationManager.instance) {
      CustomizationManager.instance = new CustomizationManager();
    }
    return CustomizationManager.instance;
  }

  public getP1Customization(): FighterCustomization {
    return { ...this.p1Customization };
  }

  public getP2Customization(): FighterCustomization {
    return { ...this.p2Customization };
  }

  public setP1Customization(custom: FighterCustomization): void {
    this.p1Customization = { ...custom };
    this.saveToStorage('p1', this.p1Customization);
  }

  public setP2Customization(custom: FighterCustomization): void {
    this.p2Customization = { ...custom };
    this.saveToStorage('p2', this.p2Customization);
  }

  public randomize(playerId: 'p1' | 'p2'): FighterCustomization {
    const randomPreset = COLOR_PRESETS[Math.floor(Math.random() * COLOR_PRESETS.length)];
    const randomAcc = ACCESSORY_DEFINITIONS[Math.floor(Math.random() * ACCESSORY_DEFINITIONS.length)];

    const updated: FighterCustomization = {
      fighterId: playerId === 'p1' ? 'rami' : 'yassin',
      themeColor: randomPreset.themeColor,
      secondaryColor: randomPreset.secondaryColor,
      accentColor: randomPreset.accentColor,
      accessoryType: randomAcc.id,
      accessoryColor: randomAcc.defaultColor || randomPreset.accessoryColor,
    };

    if (playerId === 'p1') {
      this.setP1Customization(updated);
    } else {
      this.setP2Customization(updated);
    }

    return updated;
  }

  public resetToDefaults(playerId?: 'p1' | 'p2'): void {
    if (!playerId || playerId === 'p1') {
      this.p1Customization = {
        fighterId: 'rami',
        themeColor: RAMI_DEFINITION.themeColor,
        secondaryColor: RAMI_DEFINITION.secondaryColor,
        accentColor: RAMI_DEFINITION.accentColor,
        accessoryType: 'none',
        accessoryColor: 0xef4444,
        customName: RAMI_DEFINITION.name,
      };
      this.saveToStorage('p1', this.p1Customization);
    }

    if (!playerId || playerId === 'p2') {
      this.p2Customization = {
        fighterId: 'yassin',
        themeColor: YASSIN_DEFINITION.themeColor,
        secondaryColor: YASSIN_DEFINITION.secondaryColor,
        accentColor: YASSIN_DEFINITION.accentColor,
        accessoryType: 'none',
        accessoryColor: 0x1e293b,
        customName: YASSIN_DEFINITION.name,
      };
      this.saveToStorage('p2', this.p2Customization);
    }
  }

  private saveToStorage(playerKey: 'p1' | 'p2', custom: FighterCustomization): void {
    try {
      localStorage.setItem(`ff_custom_${playerKey}`, JSON.stringify(custom));
    } catch {
      // Ignore if localStorage is disabled in iframe sandbox
    }
  }

  private loadFromStorage(playerKey: 'p1' | 'p2'): FighterCustomization | null {
    try {
      const saved = localStorage.getItem(`ff_custom_${playerKey}`);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignore
    }
    return null;
  }
}
