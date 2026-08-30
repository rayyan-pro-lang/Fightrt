import { DEFAULT_COMBAT_VALUES } from '../game/constants';

export class DamageSystem {
  /**
   * Calculates the actual damage received based on whether the defender is blocking.
   * If blocking, reduces damage by default 70% (i.e. takes 30% damage).
   */
  public static calculateDamage(
    baseDamage: number,
    isBlocking: boolean,
    blockMultiplier: number = 1 - DEFAULT_COMBAT_VALUES.BLOCK_DAMAGE_REDUCTION
  ): number {
    if (baseDamage <= 0) return 0;
    if (isBlocking) {
      const reduced = Math.round(baseDamage * blockMultiplier);
      return Math.max(1, reduced); // Minimum 1 chip damage when blocking
    }
    return Math.round(baseDamage);
  }

  /**
   * Applies damage to current health, ensuring health never drops below 0.
   */
  public static applyDamage(currentHealth: number, damage: number): number {
    const nextHealth = currentHealth - damage;
    return Math.max(0, nextHealth);
  }

  /**
   * Checks if fighter is knocked out (HP <= 0).
   */
  public static isKO(health: number): boolean {
    return health <= 0;
  }

  /**
   * Determines the round winner between two health values.
   */
  public static determineRoundWinner(
    p1Health: number,
    p2Health: number
  ): 'p1' | 'p2' | 'draw' {
    if (p1Health > p2Health) return 'p1';
    if (p2Health > p1Health) return 'p2';
    return 'draw';
  }

  /**
   * Determines if someone won the match (best of 3, default 2 wins).
   */
  public static determineMatchWinner(
    p1Wins: number,
    p2Wins: number,
    roundsToWin: number = 2
  ): 'p1' | 'p2' | null {
    if (p1Wins >= roundsToWin) return 'p1';
    if (p2Wins >= roundsToWin) return 'p2';
    return null;
  }
}
