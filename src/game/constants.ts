import { PlayerControls } from './types';

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const GROUND_Y = 600;

export const DEFAULT_ROUND_TIME = 99;
export const ROUNDS_TO_WIN = 2; // Best of 3

export const DEFAULT_COMBAT_VALUES = {
  MAX_HEALTH: 100,
  PUNCH_DAMAGE: 6,
  KICK_DAMAGE: 10,
  SPECIAL_DAMAGE: 15,
  BLOCK_DAMAGE_REDUCTION: 0.70, // 70% reduction -> takes 30% damage
  INVULNERABILITY_AFTER_HIT_MS: 300,
  HIT_STOP_DURATION_MS: 60,
  KNOCKDOWN_RECOVERY_MS: 800,
  FIGHTER_WIDTH: 80,
  FIGHTER_HEIGHT: 195,
};

export const P1_CONTROLS: PlayerControls = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  crouch: 'KeyS',
  punch: 'KeyF',
  kick: 'KeyG',
  special: 'KeyH',
};

export const P2_CONTROLS: PlayerControls = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  crouch: 'ArrowDown',
  punch: 'KeyJ',
  kick: 'KeyK',
  special: 'KeyL',
};

export const UI_COLORS = {
  PRIMARY: 0x3b82f6,
  ACCENT: 0xf59e0b,
  DANGER: 0xef4444,
  SUCCESS: 0x10b981,
  DARK_BG: 0x0f172a,
  CARD_BG: 0x1e293b,
  BORDER: 0x334155,
  TEXT_MAIN: '#ffffff',
  TEXT_MUTED: '#94a3b8',
  P1_BLUE: 0x2563eb,
  P2_GREEN: 0x16a34a,
};
