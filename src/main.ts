import Phaser from 'phaser';
import { gameConfig } from './game/config';
import './styles/main.css';

// Guard against multiple instances during development
let gameInstance: Phaser.Game | null = null;

function initGame(): Phaser.Game {
  if (gameInstance) {
    gameInstance.destroy(true);
    gameInstance = null;
  }

  // Prevent browser window from scrolling when pressing Arrow keys, Space, etc.
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    const blockedKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
    if (blockedKeys.includes(e.code)) {
      e.preventDefault();
    }
  }, { passive: false });

  gameInstance = new Phaser.Game(gameConfig);
  return gameInstance;
}

// Start game when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initGame();
  });
} else {
  initGame();
}
