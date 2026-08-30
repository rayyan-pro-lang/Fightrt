import { FighterDefinition } from '../game/types';
import { ATTACK_DEFINITIONS } from '../combat/AttackDefinition';
import { DEFAULT_COMBAT_VALUES } from '../game/constants';

export const RAMI_DEFINITION: FighterDefinition = {
  id: 'rami',
  name: 'Rami',
  arabicName: 'رامي',
  subtitle: 'المقاتل القوي (أسلوب ثقيل)',
  themeColor: 0x6c5ce7, // Electric Indigo (Geometric Balance)
  secondaryColor: 0x4834d4, // Deep Royal Indigo
  accentColor: 0xa29bfe, // Lavender Glow
  headColor: 0xffdbac, // Warm skin tone
  gloveColor: 0xef4444, // Red Boxing/Karate Gloves
  shoeColor: 0x1e293b, // Dark Combat Boots
  speed: 280,
  jumpVelocity: -580,
  maxHealth: DEFAULT_COMBAT_VALUES.MAX_HEALTH,
  defenseBlockMultiplier: 1 - DEFAULT_COMBAT_VALUES.BLOCK_DAMAGE_REDUCTION, // 0.3
  facePath: 'assets/fighters/rami/face.png',
  // Independent configuration per character
  faceOffsetX: 0,
  faceOffsetY: -175,
  faceScale: 0.92,
  faceRotation: 0,
  bodyScale: 1.0,
  faceConfig: {
    baseOffsetX: 0,
    baseOffsetY: -175,
    scaleX: 0.92,
    scaleY: 0.92,
    baseRotation: 0,
    stateOffsets: {
      idle: { offsetX: 0, offsetY: 0, rotation: 0 },
      walking_forward: { offsetX: 6, offsetY: 2, rotation: 4 },
      walking_backward: { offsetX: -4, offsetY: 2, rotation: -3 },
      jumping: { offsetX: 0, offsetY: -5, rotation: 0 },
      crouching: { offsetX: 10, offsetY: 45, rotation: 8 },
      blocking: { offsetX: -8, offsetY: 5, rotation: -6 },
      punching: { offsetX: 16, offsetY: 2, rotation: 4 },
      kicking: { offsetX: -10, offsetY: 2, rotation: -4 },
      special: { offsetX: 18, offsetY: 4, rotation: 8 },
      hurt: { offsetX: -22, offsetY: 8, rotation: -16 },
      knocked_down: { offsetX: -75, offsetY: 155, rotation: -85 },
      winning: { offsetX: 0, offsetY: -8, rotation: 0 },
      losing: { offsetX: -75, offsetY: 155, rotation: -85 },
    },
  },
  attacks: {
    punch: {
      ...ATTACK_DEFINITIONS.punch,
      damage: 7, // Heavy punch
      knockback: { x: 200, y: -70 },
      hitbox: {
        offsetX: 20,
        offsetY: -160,
        width: 80,
        height: 45,
      },
    },
    kick: {
      ...ATTACK_DEFINITIONS.kick,
      damage: 11,
      knockback: { x: 280, y: -110 },
      hitbox: {
        offsetX: 20,
        offsetY: -125,
        width: 90,
        height: 50,
      },
    },
    special: {
      ...ATTACK_DEFINITIONS.special,
      damage: 16,
      knockback: { x: 450, y: -240 },
      arabicName: 'قبضة الرعد الثقيلة',
      hitbox: {
        offsetX: 25,
        offsetY: -165,
        width: 100,
        height: 55,
      },
    },
  },
};

export const YASSIN_DEFINITION: FighterDefinition = {
  id: 'yassin',
  name: 'Yassin',
  arabicName: 'ياسين',
  subtitle: 'المقاتل السريع (أسلوب رشيق)',
  themeColor: 0x26de81, // Vivid Mint Green (Geometric Balance)
  secondaryColor: 0x218c74, // Deep Teal
  accentColor: 0xfed330, // Golden Yellow Accent
  headColor: 0xf1c27d, // Medium skin tone
  gloveColor: 0xfed330, // Golden Combat Gloves
  shoeColor: 0x2d3436, // Deep Slate Boots
  speed: 320, // Slightly faster
  jumpVelocity: -600,
  maxHealth: DEFAULT_COMBAT_VALUES.MAX_HEALTH,
  defenseBlockMultiplier: 1 - DEFAULT_COMBAT_VALUES.BLOCK_DAMAGE_REDUCTION, // 0.3
  facePath: 'assets/fighters/yassin/face.png',
  // Independent configuration per character
  faceOffsetX: 0,
  faceOffsetY: -175,
  faceScale: 0.92,
  faceRotation: 0,
  bodyScale: 1.0,
  faceConfig: {
    baseOffsetX: 0,
    baseOffsetY: -175,
    scaleX: 0.92,
    scaleY: 0.92,
    baseRotation: 0,
    stateOffsets: {
      idle: { offsetX: 0, offsetY: 0, rotation: 0 },
      walking_forward: { offsetX: 7, offsetY: 2, rotation: 5 },
      walking_backward: { offsetX: -5, offsetY: 2, rotation: -3 },
      jumping: { offsetX: 0, offsetY: -5, rotation: 0 },
      crouching: { offsetX: 10, offsetY: 45, rotation: 8 },
      blocking: { offsetX: -8, offsetY: 5, rotation: -6 },
      punching: { offsetX: 16, offsetY: 2, rotation: 4 },
      kicking: { offsetX: 18, offsetY: 2, rotation: 6 },
      special: { offsetX: 20, offsetY: 4, rotation: 10 },
      hurt: { offsetX: -22, offsetY: 8, rotation: -16 },
      knocked_down: { offsetX: -75, offsetY: 155, rotation: -85 },
      winning: { offsetX: 0, offsetY: -8, rotation: 0 },
      losing: { offsetX: -75, offsetY: 155, rotation: -85 },
    },
  },
  attacks: {
    punch: {
      ...ATTACK_DEFINITIONS.punch,
      damage: 6,
      startupFrames: 3, // Faster startup
      recoveryFrames: 6,
      hitbox: {
        offsetX: 20,
        offsetY: -160,
        width: 80,
        height: 45,
      },
    },
    kick: {
      ...ATTACK_DEFINITIONS.kick,
      damage: 10,
      startupFrames: 5,
      knockback: { x: 270, y: -100 },
      hitbox: {
        offsetX: 20,
        offsetY: -125,
        width: 90,
        height: 50,
      },
    },
    special: {
      ...ATTACK_DEFINITIONS.special,
      damage: 15,
      startupFrames: 8,
      arabicName: 'إعصار الرياح الخاطف',
      hitbox: {
        offsetX: 25,
        offsetY: -165,
        width: 100,
        height: 55,
      },
    },
  },
};

export const FIGHTER_DEFINITIONS: Record<string, FighterDefinition> = {
  rami: RAMI_DEFINITION,
  yassin: YASSIN_DEFINITION,
};
