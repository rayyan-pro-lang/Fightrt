import { FighterState } from '../game/types';

export class FighterStateMachine {
  private currentState: FighterState = 'idle';
  private stateStartTime: number = 0;

  constructor(initialState: FighterState = 'idle') {
    this.currentState = initialState;
    this.stateStartTime = Date.now();
  }

  public getState(): FighterState {
    return this.currentState;
  }

  public getStateDuration(): number {
    return Date.now() - this.stateStartTime;
  }

  public canTransitionTo(nextState: FighterState): boolean {
    if (this.currentState === 'knocked_down' || this.currentState === 'losing' || this.currentState === 'winning') {
      // Terminal or locked states
      return nextState === 'idle'; // Allowed only on recovery/restart
    }

    if (this.currentState === 'hurt' || this.currentState === 'crouchHit' || this.currentState === 'launched') {
      return nextState === 'knocked_down' || nextState === 'idle' || nextState === 'crouching';
    }

    if (this.isAttacking()) {
      return (
        nextState === 'hurt' ||
        nextState === 'crouchHit' ||
        nextState === 'knocked_down' ||
        nextState === 'launched' ||
        nextState === 'idle' ||
        nextState === 'crouching'
      );
    }

    return true;
  }

  public transitionTo(nextState: FighterState): boolean {
    if (this.currentState === nextState) {
      return true;
    }

    if (!this.canTransitionTo(nextState)) {
      return false;
    }

    this.currentState = nextState;
    this.stateStartTime = Date.now();
    return true;
  }

  public forceState(nextState: FighterState): void {
    this.currentState = nextState;
    this.stateStartTime = Date.now();
  }

  public isAttacking(): boolean {
    return (
      this.currentState === 'punching' ||
      this.currentState === 'kicking' ||
      this.currentState === 'special' ||
      this.currentState === 'crouchPunch' ||
      this.currentState === 'crouchKick'
    );
  }

  public isCrouched(): boolean {
    return (
      this.currentState === 'crouching' ||
      this.currentState === 'crouchPunch' ||
      this.currentState === 'crouchKick' ||
      this.currentState === 'crouchBlock' ||
      this.currentState === 'crouchHit'
    );
  }

  public isGroundedState(): boolean {
    return (
      this.currentState === 'idle' ||
      this.currentState === 'walking_forward' ||
      this.currentState === 'walking_backward' ||
      this.currentState === 'crouching' ||
      this.currentState === 'crouchBlock' ||
      this.currentState === 'blocking'
    );
  }

  public isDefending(): boolean {
    return (
      this.currentState === 'blocking' ||
      this.currentState === 'crouchBlock'
    );
  }

  public canMove(): boolean {
    return (
      this.currentState === 'idle' ||
      this.currentState === 'walking_forward' ||
      this.currentState === 'walking_backward'
    );
  }

  public canAttack(): boolean {
    return (
      this.currentState === 'idle' ||
      this.currentState === 'walking_forward' ||
      this.currentState === 'walking_backward' ||
      this.currentState === 'jumping' ||
      this.currentState === 'crouching'
    );
  }
}

