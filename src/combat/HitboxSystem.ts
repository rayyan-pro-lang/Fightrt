export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class HitboxSystem {
  // Keeps track of processed hits per attack instance to avoid multi-hitting on the same swing
  private hitTracker: Set<string> = new Set();

  public registerAttackInstance(attackInstanceId: string): void {
    // Clean up older keys if tracker grows
    if (this.hitTracker.size > 200) {
      this.hitTracker.clear();
    }
  }

  public hasHitTarget(attackInstanceId: string, defenderId: string): boolean {
    const key = `${attackInstanceId}->${defenderId}`;
    return this.hitTracker.has(key);
  }

  public recordHit(attackInstanceId: string, defenderId: string): void {
    const key = `${attackInstanceId}->${defenderId}`;
    this.hitTracker.add(key);
  }

  public clear(): void {
    this.hitTracker.clear();
  }

  /**
   * Checks AABB intersection between two rectangles.
   */
  public static checkIntersection(rectA: Rect, rectB: Rect): boolean {
    return (
      rectA.x < rectB.x + rectB.width &&
      rectA.x + rectA.width > rectB.x &&
      rectA.y < rectB.y + rectB.height &&
      rectA.y + rectA.height > rectB.y
    );
  }

  /**
   * Calculates hit center point for particle sparks.
   */
  public static calculateHitPoint(hitbox: Rect, hurtbox: Rect): { x: number; y: number } {
    const overlapX = Math.max(hitbox.x, hurtbox.x);
    const overlapRight = Math.min(hitbox.x + hitbox.width, hurtbox.x + hurtbox.width);
    const overlapY = Math.max(hitbox.y, hurtbox.y);
    const overlapBottom = Math.min(hitbox.y + hitbox.height, hurtbox.y + hurtbox.height);

    return {
      x: (overlapX + overlapRight) / 2,
      y: (overlapY + overlapBottom) / 2,
    };
  }
}
