import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 2;

    // Background
    const bg = this.add.graphics();
    bg.fillStyle(0x0a0a1a, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Loading text
    const loadingText = this.add.text(centerX, centerY, 'Loading...', {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '16px',
      color: '#4ecdc4',
    });
    loadingText.setOrigin(0.5);

    // Simple animation
    this.tweens.add({
      targets: loadingText,
      alpha: 0.3,
      duration: 500,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        this.scene.start('MenuScene');
      }
    });
  }
}