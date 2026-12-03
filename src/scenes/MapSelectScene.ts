import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, MAPS, MapConfig } from '../config';
import { SoundManager } from '../utils/SoundManager';

export class MapSelectScene extends Phaser.Scene {
  private selectedMap: MapConfig | null = null;
  private mapCards: Phaser.GameObjects.Container[] = [];

  constructor() {
    super({ key: 'MapSelectScene' });
  }

  create() {
    const centerX = GAME_WIDTH / 2;

    // Background
    const bg = this.add.graphics();
    for (let i = 0; i < GAME_HEIGHT; i += 2) {
      const t = i / GAME_HEIGHT;
      const r = Math.floor(10 + t * 10);
      const g = Math.floor(10 + t * 8);
      const b = Math.floor(26 + t * 15);
      bg.fillStyle(Phaser.Display.Color.GetColor(r, g, b), 1);
      bg.fillRect(0, i, GAME_WIDTH, 2);
    }

    // Title
    this.add.text(centerX, 40, '🗺️ SELECT MAP 🗺️', {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#4ecdc4',
      strokeThickness: 2,
    }).setOrigin(0.5);

    this.add.text(centerX, 75, 'Choose your battlefield', {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '14px',
      color: '#8e99a4',
    }).setOrigin(0.5);

    // Map cards - 2 columns layout
    const startY = 120;
    const cardWidth = 220;
    const cardHeight = 180;
    const gap = 20;
    const cols = 3;
    const startX = (GAME_WIDTH - (cols * (cardWidth + gap) - gap)) / 2;

    MAPS.forEach((map, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = startX + col * (cardWidth + gap) + cardWidth / 2;
      const y = startY + row * (cardHeight + gap) + cardHeight / 2;

      this.createMapCard(x, y, map, cardWidth, cardHeight);
    });

    // Back button
    const backBtnY = GAME_HEIGHT - 50;
    const backBtn = this.add.container(80, backBtnY);

    const backBtnBg = this.add.graphics();
    backBtnBg.fillStyle(0x3d4a5a, 1);
    backBtnBg.fillRoundedRect(-60, -18, 120, 36, 6);
    backBtn.add(backBtnBg);

    const backBtnText = this.add.text(0, 0, '← BACK', {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#ffffff',
    });
    backBtnText.setOrigin(0.5);
    backBtn.add(backBtnText);

    const backHitArea = this.add.zone(80, backBtnY, 120, 36).setInteractive({ useHandCursor: true });

    backHitArea.on('pointerover', () => {
      backBtn.setScale(1.05);
      backBtnBg.clear();
      backBtnBg.fillStyle(0x4d5a6a, 1);
      backBtnBg.fillRoundedRect(-60, -18, 120, 36, 6);
    });

    backHitArea.on('pointerout', () => {
      backBtn.setScale(1);
      backBtnBg.clear();
      backBtnBg.fillStyle(0x3d4a5a, 1);
      backBtnBg.fillRoundedRect(-60, -18, 120, 36, 6);
    });

    backHitArea.on('pointerdown', () => {
      SoundManager.play('click');
      this.cameras.main.fade(300, 0, 0, 0, false, (_: Phaser.Cameras.Scene2D.Camera, progress: number) => {
        if (progress >= 1) {
          this.scene.start('MenuScene');
        }
      });
    });

    // Start Game button (hidden initially)
    const startBtnY = GAME_HEIGHT - 50;
    const startBtn = this.add.container(GAME_WIDTH - 100, startBtnY);

    const startBtnBg = this.add.graphics();
    startBtnBg.fillStyle(0x4ecdc4, 1);
    startBtnBg.fillRoundedRect(-80, -18, 160, 36, 8);
    startBtn.add(startBtnBg);

    const startBtnText = this.add.text(0, 0, '⚔️ START', {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#1a1a2e',
    });
    startBtnText.setOrigin(0.5);
    startBtn.add(startBtnText);

    const startHitArea = this.add.zone(GAME_WIDTH - 100, startBtnY, 160, 36).setInteractive({ useHandCursor: true });
    startBtn.setVisible(false);
    startHitArea.disableInteractive();

    startHitArea.on('pointerover', () => {
      if (this.selectedMap) {
        startBtn.setScale(1.05);
        startBtnBg.clear();
        startBtnBg.fillStyle(0x6dddd4, 1);
        startBtnBg.fillRoundedRect(-80, -18, 160, 36, 8);
      }
    });

    startHitArea.on('pointerout', () => {
      startBtn.setScale(1);
      startBtnBg.clear();
      startBtnBg.fillStyle(0x4ecdc4, 1);
      startBtnBg.fillRoundedRect(-80, -18, 160, 36, 8);
    });

    startHitArea.on('pointerdown', () => {
      SoundManager.play('click');
      if (this.selectedMap) {
        const selectedIndex = MAPS.findIndex(m => m.id === this.selectedMap!.id);
        this.cameras.main.fade(500, 0, 0, 0, false, (_: Phaser.Cameras.Scene2D.Camera, progress: number) => {
          if (progress >= 1) {
            this.scene.start('GameScene', { mapIndex: selectedIndex });
          }
        });
      }
    });

    // Store reference for showing/hiding
    this.data.set('startBtn', startBtn);
    this.data.set('startHitArea', startHitArea);
  }

  private createMapCard(x: number, y: number, map: MapConfig, width: number, height: number) {
    const container = this.add.container(x, y);

    // Card background
    const cardBg = this.add.graphics();
    cardBg.fillStyle(0x2d3a4a, 0.9);
    cardBg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);
    cardBg.lineStyle(2, 0x3d4a5a, 1);
    cardBg.strokeRoundedRect(-width / 2, -height / 2, width, height, 10);
    container.add(cardBg);

    // Map preview (mini grid)
    const previewSize = 120;
    const previewX = -previewSize / 2;
    const previewY = -height / 2 + 15;

    const preview = this.add.graphics();
    preview.fillStyle(map.theme.bgColor, 1);
    preview.fillRoundedRect(previewX, previewY, previewSize, previewSize, 4);
    container.add(preview);

    // Draw mini path
    preview.lineStyle(3, map.theme.pathColor, 1);
    preview.beginPath();
    const scaleX = previewSize / (15 * 40);
    const scaleY = previewSize / (15 * 40);

    if (map.path.length > 0) {
      const startX = previewX + map.path[0].x * 40 * scaleX + 20 * scaleX;
      const startY = previewY + map.path[0].y * 40 * scaleY + 20 * scaleY;
      preview.moveTo(startX, startY);

      for (let i = 1; i < map.path.length; i++) {
        const px = previewX + map.path[i].x * 40 * scaleX + 20 * scaleX;
        const py = previewY + map.path[i].y * 40 * scaleY + 20 * scaleY;
        preview.lineTo(px, py);
      }
      preview.strokePath();

      // Start point
      preview.fillStyle(0xff6b6b, 1);
      preview.fillCircle(startX, startY, 4);

      // End point (crystal)
      const lastPoint = map.path[map.path.length - 1];
      const endX = previewX + lastPoint.x * 40 * scaleX + 20 * scaleX;
      const endY = previewY + lastPoint.y * 40 * scaleY + 20 * scaleY;
      preview.fillStyle(0x74b9ff, 1);
      preview.fillCircle(endX, endY, 5);
    }

    // Map name
    const nameText = this.add.text(0, previewY + previewSize + 12, map.name, {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#ffffff',
    });
    nameText.setOrigin(0.5);
    container.add(nameText);

    // Difficulty badge
    const difficultyColors: Record<string, number> = {
      Easy: 0x2ecc71,
      Medium: 0xf39c12,
      Hard: 0xe74c3c,
    };

    const badgeBg = this.add.graphics();
    const badgeColor = difficultyColors[map.difficulty] || 0x95a5a6;
    badgeBg.fillStyle(badgeColor, 0.8);
    badgeBg.fillRoundedRect(-25, previewY + previewSize + 30, 50, 18, 4);
    container.add(badgeBg);

    const badgeText = this.add.text(0, previewY + previewSize + 39, `${map.difficulty} • ${map.maxWaves}w`, {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#ffffff',
    });
    badgeText.setOrigin(0.5);
    container.add(badgeText);

    // Interactive zone
    const hitArea = this.add.zone(x, y, width, height).setInteractive({ useHandCursor: true });

    hitArea.on('pointerover', () => {
      container.setScale(1.03);
      cardBg.clear();
      cardBg.fillStyle(0x3d4a5a, 0.95);
      cardBg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);
      cardBg.lineStyle(2, map.theme.accentColor, 0.8);
      cardBg.strokeRoundedRect(-width / 2, -height / 2, width, height, 10);
    });

    hitArea.on('pointerout', () => {
      if (this.selectedMap?.id !== map.id) {
        container.setScale(1);
        cardBg.clear();
        cardBg.fillStyle(0x2d3a4a, 0.9);
        cardBg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);
        cardBg.lineStyle(2, 0x3d4a5a, 1);
        cardBg.strokeRoundedRect(-width / 2, -height / 2, width, height, 10);
      }
    });

    hitArea.on('pointerdown', () => {
      SoundManager.play('click');
      this.selectMap(map, container, cardBg, width, height);
    });

    this.mapCards.push(container);
  }

  private selectMap(map: MapConfig, container: Phaser.GameObjects.Container, cardBg: Phaser.GameObjects.Graphics, width: number, height: number) {
    this.selectedMap = map;

    // Update all cards visual
    this.mapCards.forEach(card => {
      card.setScale(1);
    });

    // Highlight selected
    container.setScale(1.03);
    cardBg.clear();
    cardBg.fillStyle(0x3d4a5a, 0.95);
    cardBg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);
    cardBg.lineStyle(3, map.theme.accentColor, 1);
    cardBg.strokeRoundedRect(-width / 2, -height / 2, width, height, 10);

    // Show start button
    const startBtn = this.data.get('startBtn') as Phaser.GameObjects.Container;
    const startHitArea = this.data.get('startHitArea') as Phaser.GameObjects.Zone;

    if (startBtn && startHitArea) {
      startBtn.setVisible(true);
      startHitArea.setInteractive({ useHandCursor: true });
    }
  }
}