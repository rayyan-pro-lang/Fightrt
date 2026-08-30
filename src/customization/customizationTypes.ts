export type AccessoryType =
  | 'none'
  | 'headband'
  | 'sunglasses'
  | 'cap'
  | 'crown'
  | 'eyepatch'
  | 'ninja_mask';

export type FighterToolId =
  | 'none'
  | 'foam_sword'
  | 'toy_blaster'
  | 'rubber_hammer'
  | 'frying_pan'
  | 'banana'
  | 'slipper'
  | 'broomstick'
  | 'calculator'
  | 'money_bag'
  | 'barcode_scanner'
  | 'receipt_book';

export type LaunchPowerMode = 'low' | 'normal' | 'crazy';

export interface GameSettings {
  launchPowerMode: LaunchPowerMode;
  comicEffectsEnabled: boolean;
  specialPhrasesEnabled: boolean;
}

export interface AccessoryDefinition {
  id: AccessoryType;
  name: string;
  arabicName: string;
  icon: string;
  description: string;
  defaultColor?: number;
}

export interface ColorPreset {
  id: string;
  name: string;
  arabicName: string;
  themeColor: number;
  secondaryColor: number;
  accentColor: number;
  accessoryColor: number;
}

export interface FighterCustomization {
  fighterId: string;
  displayName?: string;
  specialPhrase?: string;
  selectedTool?: FighterToolId;
  themeColor: number;
  secondaryColor: number;
  accentColor: number;
  accessoryType: AccessoryType;
  accessoryColor: number;
  customName?: string;
  launchResistance?: number;
  crouch?: {
    bodyOffsetY: number;
    faceOffsetX: number;
    faceOffsetY: number;
    bodyScaleY: number;
  };
}

