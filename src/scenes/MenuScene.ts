import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';
import { SoundManager } from '../utils/SoundManager';

export class MenuScene extends Phaser.Scene {
  private particles: Phaser.GameObjects.Graphics[] = [];

  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 2;

    // Background gradient (simulated with rectangles)
    const bg = this.add.graphics();
    for (let i = 0; i < GAME_HEIGHT; i += 2) {
      const t = i / GAME_HEIGHT;
      const r = Math.floor(10 + t * 15);
      const g = Math.floor(10 + t * 10);
      const b = Math.floor(26 + t * 20);
      bg.fillStyle(Phaser.Display.Color.GetColor(r, g, b), 1);
      bg.fillRect(0, i, GAME_WIDTH, 2);
    }

    // Animated background particles
    this.createBackgroundParticles();

    // Grid pattern (subtle)
    const grid = this.add.graphics();
    grid.lineStyle(1, 0x2d3a4a, 0.15);
    for (let x = 0; x < GAME_WIDTH; x += 40) {
      grid.lineBetween(x, 0, x, GAME_HEIGHT);
    }
    for (let y = 0; y < GAME_HEIGHT; y += 40) {
      grid.lineBetween(0, y, GAME_WIDTH, y);
    }

    // Title glow (behind title)
    const titleGlow = this.add.graphics();
    titleGlow.fillStyle(0x4ecdc4, 0.1);
    titleGlow.fillEllipse(centerX, centerY - 130, 400, 100);
    titleGlow.setBlendMode(Phaser.BlendModes.ADD);

    // Title text
    const title = this.add.text(centerX, centerY - 130, 'CRYSTAL\nDEFENDERS', {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '48px',
      fontStyle: 'bold',
      color: '#ffffff',
      align: 'center',
      lineSpacing: 10,
      stroke: '#4ecdc4',
      strokeThickness: 2,
    });
    title.setOrigin(0.5);

    // Subtitle
    const subtitle = this.add.text(centerX, centerY - 50, '⚔️ Tower Defense ⚔️', {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '18px',
      color: '#a29bfe',
    });
    subtitle.setOrigin(0.5);

    // Crystal icon
    this.createCrystal(centerX, centerY + 10);

    // Start button
    const btnY = centerY + 100;
    const btnContainer = this.add.container(centerX, btnY);

    // Button shadow
    const btnShadow = this.add.graphics();
    btnShadow.fillStyle(0x000000, 0.3);
    btnShadow.fillRoundedRect(-105, -28, 210, 56, 12);
    btnContainer.add(btnShadow);

    // Button background
    const btnBg = this.add.graphics();
    btnBg.fillStyle(0x4ecdc4, 1);
    btnBg.fillRoundedRect(-100, -30, 200, 60, 10);
    btnContainer.add(btnBg);

    // Button highlight
    const btnHighlight = this.add.graphics();
    btnHighlight.fillStyle(0xffffff, 0.2);
    btnHighlight.fillRoundedRect(-95, -28, 190, 28, { tl: 8, tr: 8, bl: 0, br: 0 });
    btnContainer.add(btnHighlight);

    // Button text
    const btnText = this.add.text(0, 0, 'START GAME', {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#1a1a2e',
    });
    btnText.setOrigin(0.5);
    btnContainer.add(btnText);

    // Interactive zone
    const hitArea = this.add.zone(centerX, btnY, 200, 60).setInteractive({ useHandCursor: true });

    hitArea.on('pointerover', () => {
      btnContainer.setScale(1.05);
      btnBg.clear();
      btnBg.fillStyle(0x6dddd4, 1);
      btnBg.fillRoundedRect(-100, -30, 200, 60, 10);
    });

    hitArea.on('pointerout', () => {
      btnContainer.setScale(1);
      btnBg.clear();
      btnBg.fillStyle(0x4ecdc4, 1);
      btnBg.fillRoundedRect(-100, -30, 200, 60, 10);
    });

    hitArea.on('pointerdown', () => {
      SoundManager.play('click');
      this.cameras.main.fade(500, 0, 0, 0, false, (camera: Phaser.Cameras.Scene2D.Camera, progress: number) => {
        if (progress >= 1) {
          this.scene.start('MapSelectScene');
        }
      });
    });

    // Instructions
    const instructionsY = centerY + 180;
    this.createInstruction(centerX, instructionsY, '🎯 Click tower to select, then click grid to place');
    this.createInstruction(centerX, instructionsY + 30, '💰 Defeat enemies to earn gold');
    this.createInstruction(centerX, instructionsY + 60, '🛡️ Press ESC to pause the game');

    // Version
    this.add.text(GAME_WIDTH - 20, GAME_HEIGHT - 20, 'v1.0.0', {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '10px',
      color: '#4d5a6a',
    }).setOrigin(1, 1);

    // Animate title
    this.tweens.add({
      targets: title,
      scaleX: 1.02,
      scaleY: 1.02,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Animate subtitle
    this.tweens.add({
      targets: subtitle,
      alpha: 0.6,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Animate button
    this.tweens.add({
      targets: btnContainer,
      y: btnY + 3,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createBackgroundParticles() {
    for (let i = 0; i < 30; i++) {
      const particle = this.add.graphics();
      const x = Math.random() * GAME_WIDTH;
      const y = Math.random() * GAME_HEIGHT;
      const size = Math.random() * 3 + 1;
      
      particle.fillStyle(0x4ecdc4, Math.random() * 0.3 + 0.1);
      particle.fillCircle(0, 0, size);
      particle.setPosition(x, y);
      
      this.particles.push(particle);
      
      this.tweens.add({
        targets: particle,
        y: -20,
        x: x + (Math.random() - 0.5) * 100,
        alpha: 0,
        duration: Math.random() * 5000 + 3000,
        repeat: -1,
        delay: Math.random() * 3000,
        onRepeat: () => {
          particle.setPosition(Math.random() * GAME_WIDTH, GAME_HEIGHT + 20);
          particle.setAlpha(Math.random() * 0.3 + 0.1);
        }
      });
    }
  }

  private createCrystal(x: number, y: number) {
    const container = this.add.container(x, y);

    // Glow effect
    const glow = this.add.graphics();
    glow.fillStyle(0x74b9ff, 0.2);
    glow.fillCircle(0, 0, 40);
    glow.setBlendMode(Phaser.BlendModes.ADD);
    container.add(glow);

    // Crystal shape
    const crystal = this.add.graphics();
    // Main crystal
    crystal.fillStyle(0x74b9ff, 1);
    crystal.fillTriangle(0, -25, -18, 20, 18, 20);
    // Highlight
    crystal.fillStyle(0xffffff, 0.5);
    crystal.fillTriangle(0, -25, -8, 0, 8, 0);
    // Shadow
    crystal.fillStyle(0x4a8bc2, 0.5);
    crystal.fillTriangle(-18, 20, 0, 0, 18, 20);
    container.add(crystal);

    // Sparkles
    const sparkle1 = this.add.graphics();
    sparkle1.fillStyle(0xffffff, 0.8);
    sparkle1.fillCircle(10, -15, 3);
    container.add(sparkle1);

    const sparkle2 = this.add.graphics();
    sparkle2.fillStyle(0xffffff, 0.6);
    sparkle2.fillCircle(-12, 5, 2);
    container.add(sparkle2);

    // Animate crystal
    this.tweens.add({
      targets: container,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Animate glow
    this.tweens.add({
      targets: glow,
      alpha: 0.3,
      duration: 1000,
      yoyo: true,
      repeat: -1,
    });

    // Animate sparkles
    this.tweens.add({
      targets: [sparkle1, sparkle2],
      alpha: 0.2,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createInstruction(x: number, y: number, text: string) {
    const instruction = this.add.text(x, y, text, {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '13px',
      color: '#8e99a4',
    });
    instruction.setOrigin(0.5);
    return instruction;
  }
}