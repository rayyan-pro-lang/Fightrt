import { AttackConfig, AttackPower } from '../game/types';
import { LaunchPowerMode } from '../customization/customizationTypes';

export interface KnockbackParams {
  attackerX: number;
  defenderX: number;
  attack: AttackConfig;
  isBlocking: boolean;
  launchPowerMode?: LaunchPowerMode;
  isDefenderAirborne?: boolean;
  defenderHealth?: number;
  maxHealth?: number;
}

export interface KnockbackResult {
  velocityX: number;
  velocityY: number;
  hitStunMs: number;
  isLaunched: boolean;
  knockdown: boolean;
  cameraShake: number;
  hitStopMs: number;
  comicSpinDeg: number;
  dustCount: number;
  starsCount: number;
}

export class KnockbackSystem {
  public static readonly MAX_VELOCITY_X = 650;
  public static readonly MAX_VELOCITY_Y = 550;
  public static readonly ARENA_MIN_X = 70;
  public static readonly ARENA_MAX_X = 1210;

  /**
   * Calculates knockback velocities, hitstun duration, launch status, and visual fx.
   */
  public static calculateKnockback(params: KnockbackParams): KnockbackResult {
    const {
      attackerX,
      defenderX,
      attack,
      isBlocking,
      launchPowerMode = 'normal',
      isDefenderAirborne = false,
      defenderHealth = 100,
      maxHealth = 100,
    } = params;

    // Direction: attacker on left pushes defender to the right (+1), else to left (-1)
    const direction = defenderX >= attackerX ? 1 : -1;

    // Multiplier from comic launch mode
    let modeMultiplier = 1.0;
    if (launchPowerMode === 'low') {
      modeMultiplier = 0.7;
    } else if (launchPowerMode === 'crazy') {
      modeMultiplier = 1.55;
    }

    const powerLevel: AttackPower = attack.powerLevel || (
      attack.damage <= 6 ? 'light' : attack.damage <= 11 ? 'medium' : 'heavy'
    );

    // If blocking: 60% knockback reduction, no high launch
    if (isBlocking) {
      const blockKnockbackX = Math.min(this.MAX_VELOCITY_X * 0.4, attack.knockback.x * 0.4 * modeMultiplier);
      return {
        velocityX: direction * blockKnockbackX,
        velocityY: 0,
        hitStunMs: Math.round(attack.hitStunMs * 0.4),
        isLaunched: false,
        knockdown: false,
        cameraShake: 0,
        hitStopMs: 25,
        comicSpinDeg: 0,
        dustCount: 1,
        starsCount: 0,
      };
    }

    // Health low bonus (small subtle comic increase if HP < 30%)
    const healthPercent = defenderHealth / Math.max(1, maxHealth);
    const lowHealthBoost = healthPercent < 0.3 ? 1.15 : 1.0;

    let baseKnockX = attack.knockback.x * modeMultiplier * lowHealthBoost;
    let baseKnockY = attack.knockback.y * modeMultiplier * lowHealthBoost;

    // If defender is already airborne, they launch further
    if (isDefenderAirborne) {
      baseKnockX *= 1.15;
      baseKnockY = Math.min(baseKnockY, -140);
    }

    let isLaunched = false;
    let knockdown = false;
    let comicSpinDeg = 0;
    let dustCount = 2;
    let starsCount = 0;

    switch (powerLevel) {
      case 'light':
        // Light: slight pushback, 0 launch, short hitstun
        baseKnockY = 0;
        starsCount = 0;
        break;

      case 'medium':
        // Medium: moderate pushback, slight hop, low trip chance
        const tripRoll = Math.random();
        if (attack.knockdownChance && tripRoll < attack.knockdownChance && healthPercent < 0.35) {
          knockdown = true;
          isLaunched = true;
          baseKnockY = Math.min(baseKnockY, -120);
          comicSpinDeg = -30 * direction;
        }
        starsCount = 1;
        break;

      case 'heavy':
      case 'special':
        // Heavy / Special: Launch arc, comic flip, dust on landing
        isLaunched = true;
        knockdown = true;
        comicSpinDeg = (powerLevel === 'special' ? -180 : -90) * direction;
        if (launchPowerMode === 'crazy') {
          comicSpinDeg *= 1.5;
        }
        dustCount = 6;
        starsCount = powerLevel === 'special' ? 4 : 2;
        break;
    }

    // Clamp velocities to safe limits
    const clampedVelocityX = Math.max(-this.MAX_VELOCITY_X, Math.min(this.MAX_VELOCITY_X, baseKnockX));
    const clampedVelocityY = Math.max(-this.MAX_VELOCITY_Y, Math.min(0, baseKnockY));

    return {
      velocityX: direction * clampedVelocityX,
      velocityY: clampedVelocityY,
      hitStunMs: attack.hitStunMs,
      isLaunched,
      knockdown,
      cameraShake: (attack.cameraShake || 0) * (launchPowerMode === 'crazy' ? 1.5 : 1.0),
      hitStopMs: attack.hitStopDuration || 40,
      comicSpinDeg,
      dustCount,
      starsCount: launchPowerMode === 'crazy' ? starsCount * 2 : starsCount,
    };
  }

  /**
   * Handles arena boundaries. Clamps position and produces comic wall recoil if hitting at speed.
   */
  public static handleWallCollision(
    currentX: number,
    velocityX: number,
    minX: number = this.ARENA_MIN_X,
    maxX: number = this.ARENA_MAX_X
  ): { x: number; velocityX: number; hitWall: boolean } {
    if (currentX <= minX) {
      const hitWall = velocityX < -50;
      // Bounce back slightly
      const bounceVx = hitWall ? Math.abs(velocityX) * 0.35 : 0;
      return { x: minX, velocityX: bounceVx, hitWall };
    }

    if (currentX >= maxX) {
      const hitWall = velocityX > 50;
      // Bounce back slightly
      const bounceVx = hitWall ? -Math.abs(velocityX) * 0.35 : 0;
      return { x: maxX, velocityX: bounceVx, hitWall };
    }

    return { x: currentX, velocityX, hitWall: false };
  }
}
