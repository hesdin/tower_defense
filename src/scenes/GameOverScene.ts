import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, MAPS } from '../config';
import { SoundManager } from '../utils/SoundManager';

interface GameOverData {
  wave: number;
  score: number;
  mapId: string;
  victory?: boolean;
}

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data: GameOverData) {
    this.data.set('wave', data.wave || 1);
    this.data.set('score', data.score || 0);
    this.data.set('mapId', data.mapId || 'forest');
    this.data.set('victory', data.victory || false);
  }

  create() {
    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 2;
    const wave = this.data.get('wave') || 1;
    const score = this.data.get('score') || 0;
    const mapId = this.data.get('mapId') || 'forest';
    const isVictory = this.data.get('victory') || false;
    const map = MAPS.find(m => m.id === mapId) || MAPS[0];

    // Background gradient
    const bg = this.add.graphics();
    for (let i = 0; i < GAME_HEIGHT; i += 2) {
      const t = i / GAME_HEIGHT;
      const r = Math.floor(20 + t * 10);
      const g = Math.floor(10 + t * 5);
      const b = Math.floor(10 + t * 5);
      bg.fillStyle(Phaser.Display.Color.GetColor(r, g, b), 1);
      bg.fillRect(0, i, GAME_WIDTH, 2);
    }

    // Overlay
    bg.fillStyle(0x000000, 0.5);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Title - victory or game over
    const titleText = isVictory ? '🏆 VICTORY! 🏆' : '💀 GAME OVER 💀';
    const titleColor = isVictory ? '#ffd700' : '#ff4757';
    const subtitleText = isVictory ? 'You defended all maps!' : `Map: ${map.name}`;

    const gameOver = this.add.text(centerX, centerY - 150, titleText, {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '36px',
      fontStyle: 'bold',
      color: titleColor,
      stroke: '#1a1a2e',
      strokeThickness: 4,
    });
    gameOver.setOrigin(0.5);

    this.add.text(centerX, centerY - 105, subtitleText, {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#8e99a4',
    }).setOrigin(0.5);

    // Stats panel
    const panelBg = this.add.graphics();
    panelBg.fillStyle(0x2d3a4a, 0.9);
    panelBg.fillRoundedRect(centerX - 160, centerY - 80, 320, 180, 12);
    panelBg.lineStyle(2, 0x4ecdc4, 0.4);
    panelBg.strokeRoundedRect(centerX - 160, centerY - 80, 320, 180, 12);

    // Stats
    const statsY = centerY - 55;
    const stats = [
      { icon: '⚔️', label: isVictory ? 'Total Waves' : 'Waves Survived', value: `${wave}`, color: '#4ecdc4' },
      { icon: '⭐', label: 'Score', value: `${score}`, color: '#ffeaa7' },
      { icon: '🏆', label: 'Rank', value: this.getRank(wave), color: '#ffd700' },
    ];

    stats.forEach((stat, index) => {
      const y = statsY + index * 50;

      this.add.text(centerX - 120, y, `${stat.icon} ${stat.label}`, {
        fontFamily: 'Arial',
        fontSize: '13px',
        color: '#8e99a4',
      });

      const valueText = this.add.text(centerX + 120, y, stat.value, {
        fontFamily: 'Arial',
        fontSize: '18px',
        fontStyle: 'bold',
        color: stat.color,
      });
      valueText.setOrigin(1, 0);
    });

    // Buttons
    const btnY = centerY + 130;

    // Play Again button
    const playBtnContainer = this.add.container(centerX - 80, btnY);

    const playBtnBg = this.add.graphics();
    playBtnBg.fillStyle(0x4ecdc4, 1);
    playBtnBg.fillRoundedRect(-65, -20, 130, 40, 8);
    playBtnContainer.add(playBtnBg);

    const playBtnText = this.add.text(0, 0, '🔄 PLAY AGAIN', {
      fontFamily: 'Arial',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#1a1a2e',
    });
    playBtnText.setOrigin(0.5);
    playBtnContainer.add(playBtnText);

    const playHitArea = this.add.zone(centerX - 80, btnY, 130, 40).setInteractive({ useHandCursor: true });

    playHitArea.on('pointerover', () => {
      playBtnContainer.setScale(1.05);
    });

    playHitArea.on('pointerout', () => {
      playBtnContainer.setScale(1);
    });

    playHitArea.on('pointerdown', () => {
      SoundManager.play('click');
      this.cameras.main.fade(500, 0, 0, 0, false, (_: Phaser.Cameras.Scene2D.Camera, progress: number) => {
        if (progress >= 1) {
          this.scene.start('GameScene', { mapId });
        }
      });
    });

    // Main Menu button
    const menuBtnContainer = this.add.container(centerX + 80, btnY);

    const menuBtnBg = this.add.graphics();
    menuBtnBg.fillStyle(0x3d4a5a, 1);
    menuBtnBg.fillRoundedRect(-65, -20, 130, 40, 8);
    menuBtnContainer.add(menuBtnBg);

    const menuBtnText = this.add.text(0, 0, '🏠 MAIN MENU', {
      fontFamily: 'Arial',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#ffffff',
    });
    menuBtnText.setOrigin(0.5);
    menuBtnContainer.add(menuBtnText);

    const menuHitArea = this.add.zone(centerX + 80, btnY, 130, 40).setInteractive({ useHandCursor: true });

    menuHitArea.on('pointerover', () => {
      menuBtnContainer.setScale(1.05);
    });

    menuHitArea.on('pointerout', () => {
      menuBtnContainer.setScale(1);
    });

    menuHitArea.on('pointerdown', () => {
      SoundManager.play('click');
      this.cameras.main.fade(500, 0, 0, 0, false, (_: Phaser.Cameras.Scene2D.Camera, progress: number) => {
        if (progress >= 1) {
          this.scene.start('MenuScene');
        }
      });
    });

    // Select Map button
    const mapBtnContainer = this.add.container(centerX, btnY + 55);

    const mapBtnBg = this.add.graphics();
    mapBtnBg.fillStyle(0x2d3a4a, 1);
    mapBtnBg.fillRoundedRect(-80, -16, 160, 32, 6);
    mapBtnContainer.add(mapBtnBg);

    const mapBtnText = this.add.text(0, 0, '🗺️ SELECT MAP', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#8e99a4',
    });
    mapBtnText.setOrigin(0.5);
    mapBtnContainer.add(mapBtnText);

    const mapHitArea = this.add.zone(centerX, btnY + 55, 160, 32).setInteractive({ useHandCursor: true });

    mapHitArea.on('pointerover', () => {
      mapBtnContainer.setScale(1.05);
    });

    mapHitArea.on('pointerout', () => {
      mapBtnContainer.setScale(1);
    });

    mapHitArea.on('pointerdown', () => {
      SoundManager.play('click');
      this.cameras.main.fade(500, 0, 0, 0, false, (_: Phaser.Cameras.Scene2D.Camera, progress: number) => {
        if (progress >= 1) {
          this.scene.start('MapSelectScene');
        }
      });
    });

    // Animations
    this.tweens.add({
      targets: gameOver,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 1000,
      yoyo: true,
      repeat: -1,
    });

    if (isVictory) SoundManager.play('victory');

    // Particles
    this.createParticles();
  }

  private getRank(wave: number): string {
    if (wave >= 30) return '🏆 Legend';
    if (wave >= 20) return '💎 Master';
    if (wave >= 15) return '🥇 Expert';
    if (wave >= 10) return '🥈 Veteran';
    if (wave >= 5) return '🥉 Novice';
    return '🌱 Beginner';
  }

  private createParticles() {
    for (let i = 0; i < 20; i++) {
      const particle = this.add.graphics();
      particle.fillStyle(0xff4757, Math.random() * 0.3 + 0.1);
      particle.fillCircle(0, 0, Math.random() * 3 + 1);
      particle.setPosition(Math.random() * GAME_WIDTH, Math.random() * GAME_HEIGHT);

      this.tweens.add({
        targets: particle,
        y: -20,
        x: particle.x + (Math.random() - 0.5) * 100,
        alpha: 0,
        duration: Math.random() * 3000 + 2000,
        repeat: -1,
        delay: Math.random() * 2000,
        onRepeat: () => {
          particle.setPosition(Math.random() * GAME_WIDTH, GAME_HEIGHT + 20);
          particle.setAlpha(Math.random() * 0.3 + 0.1);
        }
      });
    }
  }
}