import { describe, it, expect, beforeEach } from 'vitest';
import { DamageSystem } from '../src/combat/DamageSystem';
import { RoundManager } from '../src/combat/RoundManager';
import { HitboxSystem, Rect } from '../src/combat/HitboxSystem';
import { DEFAULT_COMBAT_VALUES } from '../src/game/constants';

describe('Friends Fighter - Combat & Match Rules Test Suite', () => {
  describe('DamageSystem Tests', () => {
    it('calculates unblocked damage accurately for punch, kick, and special', () => {
      const punchDmg = DamageSystem.calculateDamage(6, false);
      const kickDmg = DamageSystem.calculateDamage(10, false);
      const specialDmg = DamageSystem.calculateDamage(15, false);

      expect(punchDmg).toBe(6);
      expect(kickDmg).toBe(10);
      expect(specialDmg).toBe(15);
    });

    it('reduces damage by 70% during block (taking only 30% damage with minimum 1 chip)', () => {
      // 10 * 0.3 = 3
      const blockedKick = DamageSystem.calculateDamage(10, true, 0.3);
      expect(blockedKick).toBe(3);

      // 6 * 0.3 = 1.8 -> rounded to 2
      const blockedPunch = DamageSystem.calculateDamage(6, true, 0.3);
      expect(blockedPunch).toBe(2);

      // 15 * 0.3 = 4.5 -> rounded to 5
      const blockedSpecial = DamageSystem.calculateDamage(15, true, 0.3);
      expect(blockedSpecial).toBe(5);

      // Minimum chip damage is 1
      const blockedSmall = DamageSystem.calculateDamage(2, true, 0.3);
      expect(blockedSmall).toBeGreaterThanOrEqual(1);
    });

    it('prevents health from dropping below zero', () => {
      const currentHealth = 5;
      const heavyDamage = 15;
      const resultHealth = DamageSystem.applyDamage(currentHealth, heavyDamage);

      expect(resultHealth).toBe(0);
      expect(DamageSystem.isKO(resultHealth)).toBe(true);
    });

    it('determines round winner based on remaining health', () => {
      expect(DamageSystem.determineRoundWinner(80, 20)).toBe('p1');
      expect(DamageSystem.determineRoundWinner(10, 50)).toBe('p2');
      expect(DamageSystem.determineRoundWinner(40, 40)).toBe('draw');
    });

    it('determines match winner after winning 2 rounds (Best of 3)', () => {
      expect(DamageSystem.determineMatchWinner(2, 0, 2)).toBe('p1');
      expect(DamageSystem.determineMatchWinner(1, 2, 2)).toBe('p2');
      expect(DamageSystem.determineMatchWinner(1, 1, 2)).toBeNull();
      expect(DamageSystem.determineMatchWinner(0, 0, 2)).toBeNull();
    });
  });

  describe('RoundManager Tests', () => {
    let roundManager: RoundManager;

    beforeEach(() => {
      roundManager = new RoundManager(2);
    });

    it('initializes round 1 with 99 seconds and 0 wins', () => {
      expect(roundManager.getCurrentRound()).toBe(1);
      expect(roundManager.getTimeRemaining()).toBe(99);
      expect(roundManager.getP1Wins()).toBe(0);
      expect(roundManager.getP2Wins()).toBe(0);
      expect(roundManager.isMatchOver()).toBe(false);
    });

    it('advances timer countdown and detects timeout when reaching 0', () => {
      roundManager.startRound();
      // Tick 50 seconds
      const timeout1 = roundManager.tickTimer(50);
      expect(timeout1).toBe(false);
      expect(roundManager.getTimeRemaining()).toBe(49);

      // Tick remaining 50 seconds (exceeding total 99s)
      const timeout2 = roundManager.tickTimer(50);
      expect(timeout2).toBe(true);
      expect(roundManager.getTimeRemaining()).toBe(0);
    });

    it('records round results and advances rounds towards match victory', () => {
      roundManager.startRound();
      // Round 1: P1 wins
      const r1 = roundManager.endRound(75, 0);
      expect(r1.winnerId).toBe('p1');
      expect(roundManager.getP1Wins()).toBe(1);
      expect(roundManager.isMatchOver()).toBe(false);

      // Round 2: P2 wins
      roundManager.advanceToNextRound();
      expect(roundManager.getCurrentRound()).toBe(2);
      expect(roundManager.isFinalRound()).toBe(false);
      roundManager.startRound();
      const r2 = roundManager.endRound(0, 45);
      expect(r2.winnerId).toBe('p2');
      expect(roundManager.getP2Wins()).toBe(1);
      expect(roundManager.isFinalRound()).toBe(true);
      expect(roundManager.getRoundAnnouncementText()).toBe('الجولة الحاسمة');

      // Round 3 (Final): P1 wins match
      roundManager.advanceToNextRound();
      roundManager.startRound();
      const r3 = roundManager.endRound(50, 0);
      expect(r3.winnerId).toBe('p1');
      expect(roundManager.getP1Wins()).toBe(2);
      expect(roundManager.isMatchOver()).toBe(true);
      expect(roundManager.getMatchWinner()).toBe('p1');
    });
  });

  describe('HitboxSystem Tests', () => {
    let hitboxSystem: HitboxSystem;

    beforeEach(() => {
      hitboxSystem = new HitboxSystem();
    });

    it('prevents single attack instance from hitting the same defender more than once', () => {
      const attackInstanceId = 'p1_punch_12345';
      const defenderId = 'p2';

      expect(hitboxSystem.hasHitTarget(attackInstanceId, defenderId)).toBe(false);

      // First hit registration
      hitboxSystem.recordHit(attackInstanceId, defenderId);
      expect(hitboxSystem.hasHitTarget(attackInstanceId, defenderId)).toBe(true);

      // Second check during same attack swing must return true so it is ignored
      expect(hitboxSystem.hasHitTarget(attackInstanceId, defenderId)).toBe(true);
    });

    it('accurately detects AABB rectangle collision between hitbox and hurtbox', () => {
      const hitbox: Rect = { x: 100, y: 100, width: 50, height: 30 };
      const overlappingHurtbox: Rect = { x: 130, y: 110, width: 40, height: 60 };
      const distantHurtbox: Rect = { x: 300, y: 100, width: 40, height: 60 };

      expect(HitboxSystem.checkIntersection(hitbox, overlappingHurtbox)).toBe(true);
      expect(HitboxSystem.checkIntersection(hitbox, distantHurtbox)).toBe(false);
    });
  });
});
