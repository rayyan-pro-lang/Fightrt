import { ImportedFighterImageConfig } from '../image-import/types';
import { IndexedDbStorage } from './indexedDbStorage';

export class FighterCustomizationStorage {
  public static async saveConfig(fighterId: 'rami' | 'yassin', config: ImportedFighterImageConfig): Promise<boolean> {
    return IndexedDbStorage.setItem<ImportedFighterImageConfig>(`fighter_${fighterId}`, config);
  }

  public static async loadConfig(fighterId: 'rami' | 'yassin'): Promise<ImportedFighterImageConfig | null> {
    try {
      const config = await IndexedDbStorage.getItem<ImportedFighterImageConfig>(`fighter_${fighterId}`);
      if (config && config.imageData) {
        return config;
      }
      return null;
    } catch {
      return null;
    }
  }

  public static async deleteConfig(fighterId: 'rami' | 'yassin'): Promise<boolean> {
    return IndexedDbStorage.deleteItem(`fighter_${fighterId}`);
  }

  public static async clearAll(): Promise<boolean> {
    return IndexedDbStorage.clearAll();
  }
}
