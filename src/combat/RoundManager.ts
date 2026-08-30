import { MatchResult, RoundResult } from '../game/types';
import { DEFAULT_ROUND_TIME, ROUNDS_TO_WIN } from '../game/constants';
import { DamageSystem } from './DamageSystem';

export class RoundManager {
  private currentRound: number = 1;
  private p1Wins: number = 0;
  private p2Wins: number = 0;
  private timeRemaining: number = DEFAULT_ROUND_TIME;
  private isTimerRunning: boolean = false;
  private roundHistory: RoundResult[] = [];
  private roundsToWin: number = ROUNDS_TO_WIN;

  constructor(roundsToWin: number = ROUNDS_TO_WIN) {
    this.roundsToWin = roundsToWin;
    this.resetMatch();
  }

  public resetMatch(): void {
    this.currentRound = 1;
    this.p1Wins = 0;
    this.p2Wins = 0;
    this.timeRemaining = DEFAULT_ROUND_TIME;
    this.isTimerRunning = false;
    this.roundHistory = [];
  }

  public startRound(): void {
    this.timeRemaining = DEFAULT_ROUND_TIME;
    this.isTimerRunning = true;
  }

  public pauseTimer(): void {
    this.isTimerRunning = false;
  }

  public resumeTimer(): void {
    this.isTimerRunning = true;
  }

  public tickTimer(deltaSeconds: number): boolean {
    if (!this.isTimerRunning) return false;
    this.timeRemaining = Math.max(0, this.timeRemaining - deltaSeconds);
    return this.timeRemaining <= 0;
  }

  public endRound(p1Health: number, p2Health: number): RoundResult {
    this.isTimerRunning = false;
    const winnerId = DamageSystem.determineRoundWinner(p1Health, p2Health);

    if (winnerId === 'p1') {
      this.p1Wins++;
    } else if (winnerId === 'p2') {
      this.p2Wins++;
    }

    const result: RoundResult = {
      roundNumber: this.currentRound,
      winnerId,
      p1Health,
      p2Health,
      timeRemaining: Math.ceil(this.timeRemaining),
    };

    this.roundHistory.push(result);
    return result;
  }

  public advanceToNextRound(): void {
    this.currentRound++;
    this.timeRemaining = DEFAULT_ROUND_TIME;
  }

  public isMatchOver(): boolean {
    return this.p1Wins >= this.roundsToWin || this.p2Wins >= this.roundsToWin;
  }

  public getMatchWinner(): 'p1' | 'p2' | null {
    return DamageSystem.determineMatchWinner(this.p1Wins, this.p2Wins, this.roundsToWin);
  }

  public getMatchSummary(): MatchResult {
    return {
      winnerId: this.getMatchWinner() || 'draw',
      p1Wins: this.p1Wins,
      p2Wins: this.p2Wins,
      rounds: [...this.roundHistory],
    };
  }

  public getCurrentRound(): number {
    return this.currentRound;
  }

  public getTimeRemaining(): number {
    return Math.ceil(this.timeRemaining);
  }

  public getP1Wins(): number {
    return this.p1Wins;
  }

  public getP2Wins(): number {
    return this.p2Wins;
  }

  public isFinalRound(): boolean {
    return this.p1Wins === 1 && this.p2Wins === 1;
  }

  public getRoundAnnouncementText(): string {
    if (this.isFinalRound()) {
      return 'الجولة الحاسمة';
    }
    if (this.currentRound === 1) {
      return 'الجولة الأولى';
    }
    if (this.currentRound === 2) {
      return 'الجولة الثانية';
    }
    return `الجولة ${this.currentRound}`;
  }
}
