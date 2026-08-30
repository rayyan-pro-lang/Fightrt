import { FighterCustomization } from '../customization/customizationTypes';

export type FighterState =
  | 'idle'
  | 'walking_forward'
  | 'walking_backward'
  | 'jumping'
  | 'crouching'
  | 'crouchPunch'
  | 'crouchKick'
  | 'crouchBlock'
  | 'crouchHit'
  | 'launched'
  | 'blocking'
  | 'punching'
  | 'kicking'
  | 'special'
  | 'hurt'
  | 'knocked_down'
  | 'winning'
  | 'losing';

export type AttackType = 'punch' | 'kick' | 'special' | 'crouchPunch' | 'crouchKick' | 'tool';

export type AttackPower = 'light' | 'medium' | 'heavy' | 'special';

export interface AttackConfig {
  type: AttackType;
  name: string;
  arabicName: string;
  damage: number;
  powerLevel?: AttackPower;
  startupFrames: number;
  activeFrames: number;
  recoveryFrames: number;
  hitbox: {
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
  };
  knockback: {
    x: number;
    y: number;
  };
  launchPower?: number;
  knockdownChance?: number;
  cameraShake?: number;
  hitStopDuration?: number;
  hitStunMs: number;
  cooldownMs: number;
  soundType: 'punch' | 'kick' | 'special' | 'bonk' | 'clang' | 'whoosh' | 'laser' | 'paper' | 'slip';
}


export interface StateOffset {
  offsetX: number;
  offsetY: number;
  scale?: number;
  rotation?: number; // degrees
}

export interface FaceAttachmentConfig {
  baseOffsetX: number;
  baseOffsetY: number;
  scaleX: number;
  scaleY: number;
  baseRotation: number;
  stateOffsets: Partial<Record<FighterState, StateOffset>>;
}

export interface FighterDefinition {
  id: string;
  name: string;
  arabicName: string;
  subtitle: string;
  themeColor: number;
  secondaryColor: number;
  accentColor: number;
  headColor: number;
  gloveColor?: number;
  shoeColor?: number;
  speed: number;
  jumpVelocity: number;
  maxHealth: number;
  defenseBlockMultiplier: number;
  facePath: string;
  bodyPath?: string;
  // Independent face & body scaling/offset settings per character
  faceOffsetX: number;
  faceOffsetY: number;
  faceScale: number;
  faceRotation: number;
  bodyScale: number;
  faceConfig: FaceAttachmentConfig;
  attacks: Record<AttackType, AttackConfig>;
  customization?: FighterCustomization;
}

export interface PlayerControls {
  left: string;
  right: string;
  jump: string;
  crouch: string;
  punch: string;
  kick: string;
  special: string;
}

export interface HitEvent {
  attackerId: string;
  defenderId: string;
  attackType: AttackType;
  damage: number;
  blocked: boolean;
  knockbackX: number;
  knockbackY: number;
  hitPointX: number;
  hitPointY: number;
}

export interface RoundResult {
  roundNumber: number;
  winnerId: string | 'draw';
  p1Health: number;
  p2Health: number;
  timeRemaining: number;
}

export interface MatchResult {
  winnerId: string;
  p1Wins: number;
  p2Wins: number;
  rounds: RoundResult[];
}
