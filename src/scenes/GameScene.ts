import Phaser from 'phaser';
import { 
  GAME_WIDTH, GAME_HEIGHT, GRID_SIZE, GRID_COLS, GRID_ROWS, 
  UI_PANEL_WIDTH, COLORS, MAPS, MapConfig, TOWER_TYPES, TowerConfig,
  ENEMY_TYPES, GAME_SETTINGS, generateWave, WaveConfig 
} from '../config';
import { Tower } from '../entities/Tower';
import { Enemy } from '../entities/Enemy';
import { Projectile } from '../entities/Projectile';
import { SoundManager } from '../utils/SoundManager';

interface GameData {
  mapId: string;
  mapIndex?: number;
  carriedGold?: number;
  carriedLives?: number;
  carriedScore?: number;
}

export class GameScene extends Phaser.Scene {
  private map!: MapConfig;
  private mapIndex: number = 0;
  private gold: number = GAME_SETTINGS.startingGold;
  private lives: number = GAME_SETTINGS.startingLives;
  private currentWave: number = 0;
  private totalWavesCleared: number = 0;
  private score: number = 0;
  private selectedTower: string | null = null;
  private selectedPlacedTower: Tower | null = null;
  private hoverCell: { x: number; y: number } | null = null;
  private gameAreaWidth: number = GAME_WIDTH - UI_PANEL_WIDTH;
  private isPaused: boolean = false;
  private gameSpeed: number = 1;
  private grid: number[][] = [];
  private pathSet: Set<string> = new Set();
  private towers: Tower[] = [];
  private enemies: Enemy[] = [];
  private projectiles: Projectile[] = [];
  private enemiesRemaining: number = 0;
  private waveInProgress: boolean = false;
  
  // UI Elements
  private hudGold!: Phaser.GameObjects.Text;
  private hudLives!: Phaser.GameObjects.Text;
  private hudWave!: Phaser.GameObjects.Text;
  private hudScore!: Phaser.GameObjects.Text;
  private waveAnnouncement!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;
  private countdownText!: Phaser.GameObjects.Text;
  private towerButtons: Map<string, { container: Phaser.GameObjects.Container; bg: Phaser.GameObjects.Graphics }> = new Map();
  private rangeIndicator: Phaser.GameObjects.Graphics | null = null;
  private hoverHighlight: Phaser.GameObjects.Graphics | null = null;
  
  // Tower info popup (floating near tower)
  private towerPopup!: Phaser.GameObjects.Container;
  private towerPopupBg!: Phaser.GameObjects.Graphics;
  private towerPopupName!: Phaser.GameObjects.Text;
  private towerPopupStats!: Phaser.GameObjects.Text;
  private towerPopupUpgrade!: Phaser.GameObjects.Container;
  private towerPopupSell!: Phaser.GameObjects.Container;
  
  // Speed control
  private speedButtons: Map<number, Phaser.GameObjects.Container> = new Map();
  
  // Pause menu
  private pauseContainer!: Phaser.GameObjects.Container;

  // Countdown
  private countdownTimer: Phaser.Time.TimerEvent | null = null;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: GameData) {
    if (data.mapIndex !== undefined) {
      this.mapIndex = data.mapIndex;
      this.map = MAPS[this.mapIndex] || MAPS[0];
      // Carry over progress between maps
      this.gold = data.carriedGold ?? GAME_SETTINGS.startingGold;
      this.lives = data.carriedLives ?? GAME_SETTINGS.startingLives;
      this.score = data.carriedScore ?? 0;
    } else {
      const foundIndex = MAPS.findIndex(m => m.id === data.mapId);
      this.mapIndex = foundIndex >= 0 ? foundIndex : 0;
      this.map = MAPS[this.mapIndex];
      this.gold = GAME_SETTINGS.startingGold;
      this.lives = GAME_SETTINGS.startingLives;
      this.score = 0;
    }
  }

  create() {
    // Reset wave state (keep carried gold/lives/score from init)
    this.currentWave = 0;
    this.totalWavesCleared = 0;
    this.towers = [];
    this.enemies = [];
    this.projectiles = [];
    this.waveInProgress = false;

    // Init grid
    this.grid = Array.from({ length: GRID_COLS }, () => Array(GRID_ROWS).fill(0));
    this.pathSet.clear();
    this.map.path.forEach(p => {
      this.grid[p.x][p.y] = 1;
      this.pathSet.add(`${p.x},${p.y}`);
    });

    // Draw background
    this.drawBackground();

    // Draw path
    this.drawPath();

    // Forest decorations on empty cells
    this.drawDecorations();

    // Crystal at end
    this.drawCrystal();

    // Hover highlight
    this.hoverHighlight = this.add.graphics();

    // Range indicator
    this.rangeIndicator = this.add.graphics().setVisible(false);

    // UI Panel
    this.createUIPanel();

    // Tower info panel (hidden initially)
    this.createTowerInfoPanel();

    // Pause menu (hidden initially)
    this.createPauseMenu();

    // Input
    this.input.mouse?.disableContextMenu();
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.rightButtonDown()) this.onRightClick(p);
    });
    this.input.keyboard?.on('keydown-ESC', () => this.togglePause());
    this.input.keyboard?.on('keydown-SPACE', () => this.toggleSpeed());

    // Start first wave after delay
    this.time.delayedCall(2000, () => this.startNextWave());
  }

  private drawBackground() {
    const bg = this.add.graphics();
    const c = Phaser.Display.Color.IntegerToColor(this.map.theme.bgColor);

    // Rich multi-stop gradient
    for (let i = 0; i < GAME_HEIGHT; i += 1) {
      const t = i / GAME_HEIGHT;
      let r = c.red * (0.75 + t * 0.3);
      let g = c.green * (0.75 + t * 0.3);
      let b = c.blue * (0.75 + t * 0.3);
      if (t < 0.3) {
        r += (1 - t / 0.3) * 8;
        g += (1 - t / 0.3) * 6;
      }
      bg.fillStyle(Phaser.Display.Color.GetColor(r, g, b), 1);
      bg.fillRect(0, i, this.gameAreaWidth, 1);
    }

    // Subtle grid lines (barely visible)
    if (this.map.id === 'forest') {
      const gridGfx = this.add.graphics();
      gridGfx.lineStyle(1, 0x000000, 0.06);
      for (let x = 0; x <= this.gameAreaWidth; x += GRID_SIZE) {
        gridGfx.lineBetween(x, 0, x, GAME_HEIGHT);
      }
      for (let y = 0; y <= GAME_HEIGHT; y += GRID_SIZE) {
        gridGfx.lineBetween(0, y, this.gameAreaWidth, y);
      }
    }
  }

  private drawPath() {
    const pathGfx = this.add.graphics();
    const pathColor = this.map.theme.pathColor;
    const pc = Phaser.Display.Color.IntegerToColor(pathColor);

    // Path shadow (slightly offset)
    this.map.path.forEach(p => {
      pathGfx.fillStyle(0x000000, 0.15);
      pathGfx.fillRect(p.x * GRID_SIZE + 1, p.y * GRID_SIZE + 1, GRID_SIZE, GRID_SIZE);
    });

    // Path cells with smooth shading
    this.map.path.forEach((p, index) => {
      const x = p.x * GRID_SIZE;
      const y = p.y * GRID_SIZE;
      const t = index / this.map.path.length;
      const bright = 0.75 + t * 0.25;
      pathGfx.fillStyle(Phaser.Display.Color.GetColor(
        Math.floor(pc.red * bright),
        Math.floor(pc.green * bright),
        Math.floor(pc.blue * bright)
      ), 1);
      pathGfx.fillRect(x, y, GRID_SIZE, GRID_SIZE);

      // Subtle inner highlight on each cell
      pathGfx.lineStyle(1, 0xffffff, 0.03);
      pathGfx.strokeRect(x + 2, y + 2, GRID_SIZE - 4, GRID_SIZE - 4);
    });

    // Path center glow line
    pathGfx.lineStyle(3, this.map.theme.accentColor, 0.15);
    pathGfx.setBlendMode(Phaser.BlendModes.ADD);
    pathGfx.beginPath();
    const start = this.map.path[0];
    pathGfx.moveTo(start.x * GRID_SIZE + GRID_SIZE / 2, start.y * GRID_SIZE + GRID_SIZE / 2);
    for (let i = 1; i < this.map.path.length; i++) {
      pathGfx.lineTo(this.map.path[i].x * GRID_SIZE + GRID_SIZE / 2, this.map.path[i].y * GRID_SIZE + GRID_SIZE / 2);
    }
    pathGfx.strokePath();
    pathGfx.setBlendMode(Phaser.BlendModes.NORMAL);

    // Path border (thin, subtle)
    pathGfx.lineStyle(2, this.map.theme.accentColor, 0.2);
    pathGfx.beginPath();
    pathGfx.moveTo(start.x * GRID_SIZE + GRID_SIZE / 2, start.y * GRID_SIZE + GRID_SIZE / 2);
    for (let i = 1; i < this.map.path.length; i++) {
      pathGfx.lineTo(this.map.path[i].x * GRID_SIZE + GRID_SIZE / 2, this.map.path[i].y * GRID_SIZE + GRID_SIZE / 2);
    }
    pathGfx.strokePath();

    // Start marker
    const startX = start.x * GRID_SIZE + GRID_SIZE / 2;
    const startY = start.y * GRID_SIZE + GRID_SIZE / 2;
    pathGfx.fillStyle(0xff6b6b, 0.7);
    pathGfx.fillCircle(startX, startY, 8);
    pathGfx.fillStyle(0xffffff, 0.4);
    pathGfx.fillCircle(startX - 1, startY - 1, 3);
    pathGfx.lineStyle(1, 0xffffff, 0.3);
    pathGfx.strokeCircle(startX, startY, 10);
    
    this.add.text(startX, startY - 16, 'START', {
      fontFamily: 'Arial',
      fontSize: '7px',
      fontStyle: 'bold',
      color: '#ff6b6b',
    }).setOrigin(0.5);
  }

  private drawCrystal() {
    const last = this.map.path[this.map.path.length - 1];
    const x = last.x * GRID_SIZE + GRID_SIZE / 2;
    const y = last.y * GRID_SIZE + GRID_SIZE / 2;
    
    const container = this.add.container(x, y);

    // Glow
    const glow = this.add.graphics();
    glow.fillStyle(0x74b9ff, 0.3);
    glow.fillCircle(0, 0, 35);
    glow.setBlendMode(Phaser.BlendModes.ADD);
    container.add(glow);

    // Crystal
    const crystal = this.add.graphics();
    crystal.fillStyle(0x74b9ff, 1);
    crystal.fillTriangle(0, -22, -16, 18, 16, 18);
    crystal.fillStyle(0xffffff, 0.5);
    crystal.fillTriangle(0, -22, -7, 0, 7, 0);
    crystal.fillStyle(0x4a8bc2, 0.5);
    crystal.fillTriangle(-16, 18, 0, 0, 16, 18);
    container.add(crystal);

    // Animate
    this.tweens.add({
      targets: container,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.tweens.add({
      targets: glow,
      alpha: 0.4,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });
  }

  private drawDecorations() {
    if (this.map.id !== 'forest') return;

    this.drawForestFloor();
    this.drawEdgeTrees();
    this.drawMist();
    this.drawFireflies();
  }

  private drawForestFloor() {
    const g = this.add.graphics();

    // Smooth dark fill with subtle per-cell variation
    for (let x = 0; x < GRID_COLS; x++) {
      for (let y = 0; y < GRID_ROWS; y++) {
        if (this.pathSet.has(`${x},${y}`)) continue;
        const seed = (x * 7 + y * 13) % 37;
        const bright = 0.12 + (seed % 9) * 0.005;
        g.fillStyle(Phaser.Display.Color.GetColor(
          Math.floor(16 + bright * 30),
          Math.floor(30 + bright * 35),
          Math.floor(18 + bright * 20)
        ), 1);
        g.fillRect(x * GRID_SIZE, y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
      }
    }

    // Moss / leaf patches along path edge
    const edge = this.add.graphics();
    const visited = new Set<string>();
    for (const p of this.map.path) {
      for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nx = p.x + dx;
        const ny = p.y + dy;
        const key = `${nx},${ny}`;
        if (this.pathSet.has(key) || ny < 0 || ny >= GRID_ROWS || nx < 0 || nx >= GRID_COLS || visited.has(key)) continue;
        visited.add(key);
        const r = (nx * 7 + ny * 13) % 11;
        if (r < 3) {
          const ex = nx * GRID_SIZE + GRID_SIZE / 2;
          const ey = ny * GRID_SIZE + GRID_SIZE / 2;
          edge.fillStyle(Phaser.Display.Color.GetColor(18 + r * 4, 40 + r * 5, 12 + r * 3), 0.2 + r * 0.05);
          edge.fillCircle(ex, ey, 8 - r);
        }
      }
    }
  }

  private drawEdgeTrees() {
    // Top-down forest canopy clusters along map edges
    const g = this.add.graphics();

    for (let x = 1; x < GRID_COLS; x += 2) {
      if (this.pathSet.has(`${x},0`)) continue;
      this.drawCanopy(g, x * GRID_SIZE + GRID_SIZE / 2, -6, 28 + (x % 5) * 3);
    }
    for (let x = 0; x < GRID_COLS; x += 3) {
      if (this.pathSet.has(`${x},1`)) continue;
      this.drawCanopy(g, x * GRID_SIZE + GRID_SIZE / 2, 10, 22 + (x % 4) * 2);
    }

    for (let x = 1; x < GRID_COLS; x += 2) {
      if (this.pathSet.has(`${x},14`)) continue;
      this.drawCanopy(g, x * GRID_SIZE + GRID_SIZE / 2, 14 * GRID_SIZE + 10, 28 + (x % 5) * 3);
    }
    for (let x = 0; x < GRID_COLS; x += 3) {
      if (this.pathSet.has(`${x},13`)) continue;
      this.drawCanopy(g, x * GRID_SIZE + GRID_SIZE / 2, 13 * GRID_SIZE + GRID_SIZE / 2, 22 + (x % 4) * 2);
    }

    for (let y = 2; y < GRID_ROWS - 2; y += 2) {
      if (this.pathSet.has(`0,${y}`)) continue;
      this.drawCanopy(g, -6, y * GRID_SIZE + GRID_SIZE / 2, 24 + (y % 3) * 3);
    }
    for (let y = 2; y < GRID_ROWS - 2; y += 3) {
      if (this.pathSet.has(`1,${y}`)) continue;
      this.drawCanopy(g, 6, y * GRID_SIZE + GRID_SIZE / 2, 18 + (y % 4) * 2);
    }

    if (!this.pathSet.has(`14,2`)) this.drawCanopy(g, 13 * GRID_SIZE + GRID_SIZE / 2, 2 * GRID_SIZE + GRID_SIZE / 2, 20);
    if (!this.pathSet.has(`14,4`)) this.drawCanopy(g, this.gameAreaWidth + 6, 4 * GRID_SIZE + GRID_SIZE / 2, 26);
    if (!this.pathSet.has(`14,10`)) this.drawCanopy(g, 13 * GRID_SIZE + GRID_SIZE / 2, 10 * GRID_SIZE + GRID_SIZE / 2, 22);
    if (!this.pathSet.has(`14,12`)) this.drawCanopy(g, this.gameAreaWidth + 6, 12 * GRID_SIZE + GRID_SIZE / 2, 28);
  }

  private drawCanopy(g: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number) {
    const r1 = r * (0.7 + ((cx * 7 + cy * 13) % 17) / 60);

    // Deep shadow
    g.fillStyle(0x060f06, 0.65);
    g.fillCircle(cx + 3, cy + 3, r1 + 1);

    // Base dark green
    g.fillStyle(0x0d1f0d, 0.8);
    g.fillCircle(cx, cy, r1);

    // Mid green
    g.fillStyle(0x163a16, 0.7);
    g.fillCircle(cx - r1 * 0.15, cy - r1 * 0.1, r1 * 0.85);

    // Highlight
    g.fillStyle(0x1f4a1f, 0.55);
    g.fillCircle(cx - r1 * 0.35, cy - r1 * 0.3, r1 * 0.55);

    // Top light catch
    g.fillStyle(0x2a5f2a, 0.35);
    g.fillCircle(cx - r1 * 0.45, cy - r1 * 0.5, r1 * 0.3);

    // Small secondary clump offset
    const r2 = r * (0.3 + ((cx * 13 + cy * 7) % 11) / 30);
    g.fillStyle(0x122a12, 0.6);
    g.fillCircle(cx + r1 * 0.55, cy - r1 * 0.15, r2);
    g.fillStyle(0x1a3f1a, 0.4);
    g.fillCircle(cx + r1 * 0.5, cy - r1 * 0.25, r2 * 0.7);
  }

  private drawMist() {
    const g = this.add.graphics();
    for (let i = 0; i < 4; i++) {
      const mx = (i * 0.25 + 0.05) * this.gameAreaWidth;
      const my = 100 + i * 120 + ((i * 37) % 60);
      const mw = 120 + (i * 43) % 100;
      g.fillStyle(0x4ecdc4, 0.025);
      g.fillEllipse(mx, my, mw, 30);
    }

    // Animated fog wisps
    for (let i = 0; i < 3; i++) {
      const fog = this.add.graphics();
      const fx = ((i * 131) % this.gameAreaWidth);
      const fy = 80 + (i * 97) % 200;
      fog.fillStyle(0x88ccaa, 0.02);
      fog.fillEllipse(fx, fy, 160 + (i * 50), 25);

      this.tweens.add({
        targets: fog,
        x: 40,
        alpha: 0.01,
        duration: 6000 + i * 3000,
        yoyo: true,
        repeat: -1,
        delay: i * 2000,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private drawFireflies() {
    for (let i = 0; i < 10; i++) {
      const fx = ((i * 137 + 50) % this.gameAreaWidth);
      const fy = 50 + (i * 89) % (GAME_HEIGHT - 100);
      const gx = Math.floor(fx / GRID_SIZE);
      const gy = Math.floor(fy / GRID_SIZE);
      if (this.pathSet.has(`${gx},${gy}`)) continue;

      const dot = this.add.graphics();
      dot.fillStyle(0xffffcc, 0.7);
      dot.fillCircle(0, 0, 2);
      dot.setPosition(fx, fy);
      dot.setBlendMode(Phaser.BlendModes.ADD);

      this.tweens.add({
        targets: dot,
        y: fy - 10 - (i % 15),
        x: fx + ((i % 10) - 5) * 1.5,
        alpha: 0.05,
        scaleX: 0.4,
        scaleY: 0.4,
        duration: 2500 + (i % 7) * 300,
        yoyo: true,
        repeat: -1,
        delay: i * 400,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private createUIPanel() {
    const panelX = this.gameAreaWidth;

    // Panel background with gradient
    const panel = this.add.graphics();
    for (let i = 0; i < GAME_HEIGHT; i += 2) {
      const t = i / GAME_HEIGHT;
      const r = Math.floor(12 + t * 8);
      const g = Math.floor(12 + t * 6);
      const b = Math.floor(30 + t * 12);
      panel.fillStyle(Phaser.Display.Color.GetColor(r, g, b), 1);
      panel.fillRect(panelX, i, UI_PANEL_WIDTH, 2);
    }
    panel.lineStyle(1, this.map.theme.accentColor, 0.15);
    panel.lineBetween(panelX, 0, panelX, GAME_HEIGHT);

    // Map name + level info
    this.add.text(panelX + UI_PANEL_WIDTH / 2, 15, this.map.name, {
      fontFamily: 'Arial',
      fontSize: '11px',
      fontStyle: 'bold',
      color: this.map.theme.accentColor.toString(16).padStart(6, '0'),
    }).setOrigin(0.5);

    this.add.text(panelX + UI_PANEL_WIDTH / 2, 28, `Level ${this.mapIndex + 1}/${MAPS.length}`, {
      fontFamily: 'Arial',
      fontSize: '9px',
      color: '#8e99a4',
    }).setOrigin(0.5);

    // HUD section
    const hudBg = this.add.graphics();
    hudBg.fillStyle(0x000000, 0.3);
    hudBg.fillRoundedRect(panelX + 10, 40, UI_PANEL_WIDTH - 20, 75, 6);

    this.hudGold = this.add.text(panelX + 20, 45, `💰 ${this.gold}`, {
      fontFamily: 'Arial',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#ffd700',
    });

    this.hudLives = this.add.text(panelX + 20, 65, `❤️ ${this.lives}`, {
      fontFamily: 'Arial',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#ff4757',
    });

    this.hudWave = this.add.text(panelX + 20, 85, `🌊 ${this.currentWave}/${this.map.maxWaves}`, {
      fontFamily: 'Arial',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#4ecdc4',
    });

    this.hudScore = this.add.text(panelX + 20, 105, `⭐ ${this.score}`, {
      fontFamily: 'Arial',
      fontSize: '11px',
      color: '#ffeaa7',
    });

    // Speed control
    this.add.text(panelX + UI_PANEL_WIDTH / 2, 130, 'Speed', {
      fontFamily: 'Arial',
      fontSize: '10px',
      color: '#8e99a4',
    }).setOrigin(0.5);

    const speedY = 150;
    const speeds = [1, 2, 3];
    speeds.forEach((speed, index) => {
      const btnX = panelX + 50 + index * 50;
      const btn = this.createSpeedButton(btnX, speedY, speed);
      this.speedButtons.set(speed, btn);
    });

    // Tower section
    this.add.text(panelX + UI_PANEL_WIDTH / 2, 185, '─── TOWERS ───', {
      fontFamily: 'Arial',
      fontSize: '10px',
      color: '#4d5a6a',
    }).setOrigin(0.5);

    // Tower buttons
    let yOffset = 200;
    Object.entries(TOWER_TYPES).forEach(([key, cfg]) => {
      const btn = this.createTowerButton(panelX + 10, yOffset, key, cfg);
      this.towerButtons.set(key, btn);
      yOffset += 55;
    });

    // Next wave button
    const nextWaveBtnY = GAME_HEIGHT - 80;
    const nextWaveBtn = this.add.container(panelX + UI_PANEL_WIDTH / 2, nextWaveBtnY);

    const nextWaveBg = this.add.graphics();
    nextWaveBg.fillStyle(0x4ecdc4, 1);
    nextWaveBg.fillRoundedRect(-80, -18, 160, 36, 6);
    nextWaveBtn.add(nextWaveBg);

    const nextWaveText = this.add.text(0, 0, '⚔️ Next Wave', {
      fontFamily: 'Arial',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#1a1a2e',
    });
    nextWaveText.setOrigin(0.5);
    nextWaveBtn.add(nextWaveText);

    const nextWaveHit = this.add.zone(panelX + UI_PANEL_WIDTH / 2, nextWaveBtnY, 160, 36)
      .setInteractive({ useHandCursor: true });

    nextWaveHit.on('pointerdown', () => {
      if (this.countdownTimer) {
        this.cancelCountdown();
        this.startNextWave();
      } else if (!this.waveInProgress) {
        this.startNextWave();
      }
    });

    // Menu button
    const menuBtnY = GAME_HEIGHT - 40;
    const menuBtn = this.add.container(panelX + UI_PANEL_WIDTH / 2, menuBtnY);

    const menuBg = this.add.graphics();
    menuBg.fillStyle(0x3d4a5a, 1);
    menuBg.fillRoundedRect(-60, -14, 120, 28, 4);
    menuBtn.add(menuBg);

    const menuText = this.add.text(0, 0, '🏠 Menu (ESC)', {
      fontFamily: 'Arial',
      fontSize: '11px',
      color: '#ffffff',
    });
    menuText.setOrigin(0.5);
    menuBtn.add(menuText);

    const menuHit = this.add.zone(panelX + UI_PANEL_WIDTH / 2, menuBtnY, 120, 28)
      .setInteractive({ useHandCursor: true });

    menuHit.on('pointerdown', () => this.togglePause());

    // Wave announcement
    this.waveAnnouncement = this.add.text(this.gameAreaWidth / 2, -50, '', {
      fontFamily: 'Arial',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#4ecdc4',
      stroke: '#1a1a2e',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Message text
    this.messageText = this.add.text(this.gameAreaWidth / 2, GAME_HEIGHT / 2, '', {
      fontFamily: 'Arial',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ff4757',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.countdownText = this.add.text(this.gameAreaWidth / 2, GAME_HEIGHT / 2 + 35, '', {
      fontFamily: 'Arial',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#4ecdc4',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5).setVisible(false);
  }

  private createSpeedButton(x: number, y: number, speed: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const isActive = this.gameSpeed === speed;

    const bg = this.add.graphics();
    bg.fillStyle(isActive ? 0x4ecdc4 : 0x2d3a4a, 1);
    bg.fillRoundedRect(-20, -12, 40, 24, 4);
    container.add(bg);

    const text = this.add.text(0, 0, `${speed}x`, {
      fontFamily: 'Arial',
      fontSize: '11px',
      fontStyle: 'bold',
      color: isActive ? '#1a1a2e' : '#ffffff',
    });
    text.setOrigin(0.5);
    container.add(text);

    const hitArea = this.add.zone(x, y, 40, 24).setInteractive({ useHandCursor: true });

    hitArea.on('pointerdown', () => {
      this.gameSpeed = speed;
      this.updateSpeedButtons();
    });

    return container;
  }

  private updateSpeedButtons() {
    this.speedButtons.forEach((btn, speed) => {
      const bg = btn.list[0] as Phaser.GameObjects.Graphics;
      const text = btn.list[1] as Phaser.GameObjects.Text;
      const isActive = this.gameSpeed === speed;

      bg.clear();
      bg.fillStyle(isActive ? 0x4ecdc4 : 0x2d3a4a, 1);
      bg.fillRoundedRect(-20, -12, 40, 24, 4);
      text.setColor(isActive ? '#1a1a2e' : '#ffffff');
    });
  }

  private createTowerButton(x: number, y: number, type: string, cfg: TowerConfig) {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(0x2d3a4a, 1);
    bg.fillRoundedRect(0, 0, 180, 48, 6);
    container.add(bg);

    // Icon
    const iconText = this.add.text(24, 24, cfg.icon, {
      fontFamily: 'Arial',
      fontSize: '18px',
    });
    iconText.setOrigin(0.5);
    container.add(iconText);

    // Name
    const nameTxt = this.add.text(50, 12, cfg.name, {
      fontFamily: 'Arial',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ffffff',
    });
    container.add(nameTxt);

    // Cost
    const costTxt = this.add.text(50, 30, `💰 ${cfg.cost}`, {
      fontFamily: 'Arial',
      fontSize: '10px',
      color: '#ffd700',
    });
    container.add(costTxt);

    // Color indicator
    const colorIndicator = this.add.graphics();
    colorIndicator.fillStyle(cfg.color, 1);
    colorIndicator.fillRect(165, 8, 8, 32);
    container.add(colorIndicator);

    // Interactive zone
    const hit = this.add.zone(x + 90, y + 24, 180, 48).setInteractive({ useHandCursor: true });

    hit.on('pointerover', () => {
      if (this.gold >= cfg.cost) {
        bg.clear();
        bg.fillStyle(0x3d4a5a, 1);
        bg.fillRoundedRect(0, 0, 180, 48, 6);
      }
    });

    hit.on('pointerout', () => {
      if (this.selectedTower !== type) {
        bg.clear();
        bg.fillStyle(0x2d3a4a, 1);
        bg.fillRoundedRect(0, 0, 180, 48, 6);
      }
    });

    hit.on('pointerdown', () => {
      if (this.gold >= cfg.cost) {
        this.selectTower(type);
      } else {
        this.showMessage('Need more gold!');
      }
    });

    return { container, bg };
  }

  private createTowerInfoPanel() {
    this.towerPopup = this.add.container(0, 0);
    this.towerPopup.setVisible(false);
    this.towerPopup.setDepth(100);

    this.towerPopupBg = this.add.graphics();
    this.towerPopup.add(this.towerPopupBg);

    this.towerPopupName = this.add.text(0, 0, '', {
      fontFamily: 'Arial', fontSize: '12px', fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5, 0);
    this.towerPopup.add(this.towerPopupName);

    this.towerPopupStats = this.add.text(0, 0, '', {
      fontFamily: 'Arial', fontSize: '10px', color: '#8e99a4', lineSpacing: 4,
    }).setOrigin(0.5, 0);
    this.towerPopup.add(this.towerPopupStats);

    this.towerPopupUpgrade = this.add.container(0, 0);
    this.towerPopup.add(this.towerPopupUpgrade);

    this.towerPopupSell = this.add.container(0, 0);
    this.towerPopup.add(this.towerPopupSell);
  }

  private showTowerPopup(tower: Tower) {
    this.selectedPlacedTower = tower;
    this.selectedTower = null;
    this.deselectTower();
    tower.setHighlight(true);

    const cfg = tower.getConfig();
    const level = tower.getLevel();
    const tx = tower.getGridX() * GRID_SIZE + GRID_SIZE / 2;
    const ty = tower.getGridY() * GRID_SIZE + GRID_SIZE / 2;
    const popW = 170;
    const popH = 145;

    // Clamp popup position above tower
    let px = tx;
    let py = ty - popH - 10;
    if (py < 10) py = ty + GRID_SIZE + 10;
    if (px - popW / 2 < 5) px = popW / 2 + 5;
    if (px + popW / 2 > this.gameAreaWidth - 5) px = this.gameAreaWidth - popW / 2 - 5;

    this.towerPopup.setPosition(px, py);

    // Background
    this.towerPopupBg.clear();
    this.towerPopupBg.fillStyle(0x0f0f1e, 0.95);
    this.towerPopupBg.fillRoundedRect(-popW / 2, -10, popW, popH, 8);
    this.towerPopupBg.lineStyle(1, cfg.color, 0.4);
    this.towerPopupBg.strokeRoundedRect(-popW / 2, -10, popW, popH, 8);

    // Title
    const nameColor = '#' + cfg.color.toString(16).padStart(6, '0');
    this.towerPopupName.setText(`${cfg.icon} ${cfg.name} Lv.${level}`);
    this.towerPopupName.setPosition(0, 2);
    this.towerPopupName.setColor(nameColor);

    // Stats
    const dmg = tower.getDamage();
    const rng = tower.getRange();
    let st = `DMG: ${dmg}  RNG: ${rng}  SPD: ${(1000 / cfg.attackSpeed).toFixed(1)}/s`;
    if (cfg.splash) st += `  SPLASH: ${cfg.splash}`;
    if (cfg.slowEffect) st += `  SLOW: ${(cfg.slowEffect * 100).toFixed(0)}%`;
    if (cfg.chainCount) st += `  CHAIN: ${cfg.chainCount}`;
    if (cfg.critChance) st += `  CRIT: ${(cfg.critChance * 100).toFixed(0)}%`;
    this.towerPopupStats.setText(st);
    this.towerPopupStats.setPosition(0, 22);

    // Upgrade button
    const upgradeY = 68;
    const canUpgrade = level < 3;
    const hasGold = canUpgrade && this.gold >= cfg.upgradeCost[level - 1];
    this.buildPopupButton(this.towerPopupUpgrade, 0, upgradeY, 140, 26,
      canUpgrade ? `⬆️ Upgrade ${cfg.upgradeCost[level - 1]}g` : '⭐ MAX LEVEL',
      canUpgrade ? (hasGold ? 0x4ecdc4 : 0x555555) : 0x333333,
      hasGold,
      () => this.upgradeTower(tower)
    );

    // Sell button
    const sellVal = Math.floor(tower.getTotalCost() * GAME_SETTINGS.sellRefundRate);
    this.buildPopupButton(this.towerPopupSell, 0, upgradeY + 32, 140, 26,
      `💰 Sell ${sellVal}g`, 0xff6b6b, true,
      () => this.sellTower(tower)
    );

    // Close indicator
    this.towerPopup.setVisible(true);

    // Show range
    this.rangeIndicator?.clear();
    this.rangeIndicator?.lineStyle(2, cfg.color, 0.4);
    this.rangeIndicator?.strokeCircle(0, 0, rng);
    this.rangeIndicator?.fillStyle(cfg.color, 0.08);
    this.rangeIndicator?.fillCircle(0, 0, rng);
    this.rangeIndicator?.setPosition(tx, ty);
    this.rangeIndicator?.setVisible(true);

    // Popup entrance animation
    this.towerPopup.setScale(0.8);
    this.towerPopup.setAlpha(0);
    this.tweens.add({
      targets: this.towerPopup,
      scaleX: 1, scaleY: 1, alpha: 1,
      duration: 150, ease: 'Back.easeOut',
    });
  }

  private buildPopupButton(container: Phaser.GameObjects.Container, x: number, y: number, w: number, h: number, text: string, color: number, enabled: boolean, onClick: () => void) {
    container.removeAll(true);
    container.setPosition(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(color, enabled ? 1 : 0.5);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 5);
    container.add(bg);

    const txt = this.add.text(0, 0, text, {
      fontFamily: 'Arial', fontSize: '11px', fontStyle: 'bold',
      color: enabled ? '#1a1a2e' : '#888888',
    });
    txt.setOrigin(0.5);
    container.add(txt);

    const hit = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: enabled });
    hit.on('pointerover', () => { if (enabled) container.setScale(1.05); });
    hit.on('pointerout', () => { container.setScale(1); });
    if (enabled) {
      hit.on('pointerdown', () => { SoundManager.play('click'); onClick(); });
    }
    container.add(hit);
  }

  private createPauseMenu() {
    this.pauseContainer = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    this.pauseContainer.setVisible(false);

    // Overlay
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.7);
    overlay.fillRect(-GAME_WIDTH / 2, -GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT);
    this.pauseContainer.add(overlay);

    // Menu background
    const menuBg = this.add.graphics();
    menuBg.fillStyle(0x2d3a4a, 0.95);
    menuBg.fillRoundedRect(-150, -150, 300, 300, 12);
    this.pauseContainer.add(menuBg);

    // Title
    const title = this.add.text(0, -120, '⏸️ PAUSED', {
      fontFamily: 'Arial',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffffff',
    });
    title.setOrigin(0.5);
    this.pauseContainer.add(title);

    // Buttons
    const buttons = [
      { text: '▶️ Resume', y: -50, action: () => this.togglePause() },
      { text: '🔄 Restart', y: 10, action: () => this.restartGame() },
      { text: '🏠 Main Menu', y: 70, action: () => this.goToMenu() },
    ];

    buttons.forEach(btn => {
      const btnContainer = this.add.container(0, btn.y);

      const btnBg = this.add.graphics();
      btnBg.fillStyle(0x4ecdc4, 1);
      btnBg.fillRoundedRect(-100, -20, 200, 40, 8);
      btnContainer.add(btnBg);

      const btnText = this.add.text(0, 0, btn.text, {
        fontFamily: 'Arial',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#1a1a2e',
      });
      btnText.setOrigin(0.5);
      btnContainer.add(btnText);

      const hitArea = this.add.zone(0, btn.y, 200, 40).setInteractive({ useHandCursor: true });

      hitArea.on('pointerover', () => {
        btnContainer.setScale(1.05);
      });

      hitArea.on('pointerout', () => {
        btnContainer.setScale(1);
      });

      hitArea.on('pointerdown', btn.action);

      this.pauseContainer.add(btnContainer);
    });
  }

  private selectTower(type: string) {
    this.selectedTower = type;
    this.selectedPlacedTower = null;
    this.hideTowerInfo();

    this.towerButtons.forEach((btn, key) => {
      btn.bg.clear();
      if (key === type) {
        btn.bg.fillStyle(0x4ecdc4, 1);
      } else {
        btn.bg.fillStyle(0x2d3a4a, 1);
      }
      btn.bg.fillRoundedRect(0, 0, 180, 48, 6);
    });

    const cfg = TOWER_TYPES[type];
    if (this.rangeIndicator) {
      this.rangeIndicator.clear();
      this.rangeIndicator.lineStyle(2, cfg.color, 0.5);
      this.rangeIndicator.strokeCircle(0, 0, cfg.range);
      this.rangeIndicator.fillStyle(cfg.color, 0.1);
      this.rangeIndicator.fillCircle(0, 0, cfg.range);
      this.rangeIndicator.setVisible(true);
    }
  }

  private deselectTower() {
    this.selectedTower = null;
    this.towerButtons.forEach(btn => {
      btn.bg.clear();
      btn.bg.fillStyle(0x2d3a4a, 1);
      btn.bg.fillRoundedRect(0, 0, 180, 48, 6);
    });
    this.rangeIndicator?.setVisible(false);
    this.hoverHighlight?.clear();
  }

  private showTowerInfo(tower: Tower) {
    this.showTowerPopup(tower);
  }

  private hideTowerInfo() {
    this.towerPopup.setVisible(false);
    if (this.selectedPlacedTower) {
      this.selectedPlacedTower.setHighlight(false);
    }
    this.selectedPlacedTower = null;
    this.rangeIndicator?.setVisible(false);
  }

  private upgradeTower(tower: Tower) {
    const config = tower.getConfig();
    const level = tower.getLevel();

    if (level >= 3) return;

    const cost = config.upgradeCost[level - 1];
    if (this.gold < cost) {
      this.showMessage('Need more gold!');
      return;
    }

    this.gold -= cost;
    SoundManager.play('gold');
    tower.upgrade();
    this.updateHUD();
    this.showTowerInfo(tower);
    this.showMessage(`Upgraded to level ${tower.getLevel()}!`);
  }

  private sellTower(tower: Tower) {
    const refund = Math.floor(tower.getTotalCost() * GAME_SETTINGS.sellRefundRate);
    this.gold += refund;
    this.updateHUD();

    // Remove tower
    const index = this.towers.indexOf(tower);
    if (index > -1) {
      this.towers.splice(index, 1);
    }

    // Clear grid
    this.grid[tower.getGridX()][tower.getGridY()] = 0;

    // Destroy tower
    tower.destroy();

    this.hideTowerInfo();
    this.showMessage(`Sold for ${refund}g!`);
  }

  private togglePause() {
    this.isPaused = !this.isPaused;
    this.pauseContainer.setVisible(this.isPaused);
  }

  private toggleSpeed() {
    const speeds = GAME_SETTINGS.speedOptions;
    const currentIndex = speeds.indexOf(this.gameSpeed);
    this.gameSpeed = speeds[(currentIndex + 1) % speeds.length];
    this.updateSpeedButtons();
  }

  private cancelCountdown() {
    if (this.countdownTimer) {
      this.countdownTimer.destroy();
      this.countdownTimer = null;
    }
    this.countdownText.setVisible(false).setColor('#4ecdc4');
  }

  private restartGame() {
    this.cancelCountdown();
    this.cameras.main.fade(300, 0, 0, 0, false, (_: Phaser.Cameras.Scene2D.Camera, progress: number) => {
      if (progress >= 1) {
        this.scene.restart({ mapId: this.map.id });
      }
    });
  }

  private goToMenu() {
    this.cancelCountdown();
    this.cameras.main.fade(300, 0, 0, 0, false, (_: Phaser.Cameras.Scene2D.Camera, progress: number) => {
      if (progress >= 1) {
        this.scene.start('MenuScene');
      }
    });
  }

  private onPointerMove(pointer: Phaser.Input.Pointer) {
    if (this.isPaused) return;

    const gx = Math.floor(pointer.x / GRID_SIZE);
    const gy = Math.floor(pointer.y / GRID_SIZE);

    if (gx >= 0 && gx < GRID_COLS && gy >= 0 && gy < GRID_ROWS && pointer.x < this.gameAreaWidth) {
      this.hoverCell = { x: gx, y: gy };

      if (this.selectedTower && this.rangeIndicator) {
        this.rangeIndicator.setPosition(gx * GRID_SIZE + GRID_SIZE / 2, gy * GRID_SIZE + GRID_SIZE / 2);
      }

      // Tower hover highlight
      if (!this.selectedTower) {
        const towerUnder = this.towers.find(t => t.getGridX() === gx && t.getGridY() === gy);
        if (towerUnder && towerUnder !== this.selectedPlacedTower) {
          towerUnder.setHighlight(true);
        }
        this.towers.forEach(t => {
          if (t !== towerUnder) t.setHighlight(false);
        });
      }

      // Update hover highlight
      if (this.selectedTower && this.hoverHighlight) {
        this.hoverHighlight.clear();
        const canPlace = this.grid[gx][gy] === 0;
        this.hoverHighlight.fillStyle(canPlace ? 0x4ecdc4 : 0xff4757, 0.3);
        this.hoverHighlight.fillRect(gx * GRID_SIZE, gy * GRID_SIZE, GRID_SIZE, GRID_SIZE);
        this.hoverHighlight.lineStyle(2, canPlace ? 0x4ecdc4 : 0xff4757, 0.8);
        this.hoverHighlight.strokeRect(gx * GRID_SIZE, gy * GRID_SIZE, GRID_SIZE, GRID_SIZE);
      }
    } else {
      this.hoverCell = null;
      this.hoverHighlight?.clear();
      this.towers.forEach(t => t.setHighlight(false));
    }
  }

  private onPointerDown(pointer: Phaser.Input.Pointer) {
    if (this.isPaused || pointer.rightButtonDown()) return;

    if (!this.selectedTower && this.hoverCell) {
      const tower = this.towers.find(t => 
        t.getGridX() === this.hoverCell!.x && t.getGridY() === this.hoverCell!.y
      );
      if (tower) {
        this.showTowerInfo(tower);
        return;
      }
      this.hideTowerInfo();
    }

    if (!this.selectedTower || !this.hoverCell) return;

    const { x, y } = this.hoverCell;
    if (this.grid[x][y] !== 0) return;

    const cfg = TOWER_TYPES[this.selectedTower];
    if (this.gold < cfg.cost) {
      this.showMessage('Need more gold!');
      return;
    }

    this.gold -= cfg.cost;
    this.updateHUD();

    const tower = new Tower(this, x, y, this.selectedTower, cfg);
    this.towers.push(tower);
    this.grid[x][y] = 2;

    this.deselectTower();
  }

  private onRightClick(_pointer: Phaser.Input.Pointer) {
    if (!this.hoverCell) return;
    const tower = this.towers.find(t =>
      t.getGridX() === this.hoverCell!.x && t.getGridY() === this.hoverCell!.y
    );
    if (tower && tower.getLevel() < 3) {
      this.upgradeTower(tower);
      SoundManager.play('click');
    }
  }

  private startNextWave() {
    if (this.waveInProgress) return;
    if (this.currentWave >= this.map.maxWaves) return;

    this.currentWave++;
    this.waveInProgress = true;
    this.updateHUD();
    SoundManager.play('wave');

    const waveConfig = generateWave(this.currentWave);

    // Show wave announcement
    let announcement = `⚔️ WAVE ${this.currentWave}`;
    if (waveConfig.isBossWave) {
      announcement += ' - BOSS!';
    }
    announcement += ' ⚔️';

    this.waveAnnouncement.setText(announcement);
    this.waveAnnouncement.setPosition(this.gameAreaWidth / 2, -50);
    this.waveAnnouncement.setAlpha(1);
    this.waveAnnouncement.setVisible(true);

    this.tweens.add({
      targets: this.waveAnnouncement,
      y: GAME_HEIGHT / 2 - 50,
      duration: 600,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: this.waveAnnouncement,
          alpha: 0,
          y: GAME_HEIGHT / 2 - 80,
          delay: 1200,
          duration: 500,
          onComplete: () => {
            this.waveAnnouncement.setVisible(false);
            this.waveAnnouncement.setAlpha(1);
          }
        });
      }
    });

    // Spawn enemies
    let totalDelay = 0;
    this.enemiesRemaining = 0;

    waveConfig.enemies.forEach(group => {
      for (let i = 0; i < group.count; i++) {
        const delay = totalDelay + i * group.delay;
        this.time.delayedCall(delay, () => {
          this.spawnEnemy(group.type);
        });
        this.enemiesRemaining++;
      }
      totalDelay += group.count * group.delay + 500;
    });
  }

  private onWaveComplete() {
    this.waveInProgress = false;
    this.totalWavesCleared++;
    SoundManager.play('wave');

    if (this.currentWave >= this.map.maxWaves) {
      this.completeMap();
    } else {
      this.showMessage('Wave Complete! +50g bonus');
      this.gold += 50;
      this.updateHUD();
      this.time.delayedCall(2200, () => this.startWaveCountdown());
    }
  }

  private startWaveCountdown() {
    if (this.currentWave >= this.map.maxWaves) return;

    let count = 3;
    this.countdownText.setText(`Next wave in ${count}...`).setVisible(true).setAlpha(1).setScale(1);

    this.tweens.add({
      targets: this.countdownText,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 200,
      yoyo: true,
    });

    this.countdownTimer = this.time.addEvent({
      delay: 1000,
      repeat: 3,
      callback: () => {
        count--;
        if (count > 0) {
          this.countdownText.setText(`Next wave in ${count}...`);
          this.tweens.add({
            targets: this.countdownText,
            scaleX: 1.15,
            scaleY: 1.15,
            duration: 200,
            yoyo: true,
          });
        } else if (count === 0) {
          this.countdownText.setText('GO!').setColor('#ffeaa7');
          this.tweens.add({
            targets: this.countdownText,
            scaleX: 1.4,
            scaleY: 1.4,
            alpha: 0,
            duration: 500,
            ease: 'Back.easeOut',
          });
        } else {
          this.countdownText.setVisible(false).setColor('#4ecdc4');
          this.countdownTimer = null;
          this.startNextWave();
        }
      },
    });
  }

  private spawnEnemy(type: string) {
    const cfg = ENEMY_TYPES[type];
    if (!cfg) return;
    const enemy = new Enemy(this, 0, 0, type, cfg, this.map.path);
    this.enemies.push(enemy);
  }

  private enemyKilled(reward: number) {
    this.gold += reward;
    this.score += reward;
    this.enemiesRemaining--;
    this.updateHUD();
    SoundManager.play('gold');

    if (this.enemiesRemaining <= 0 && this.enemies.length === 0) {
      this.onWaveComplete();
    }
  }

  private completeMap() {
    const isLastMap = this.mapIndex >= MAPS.length - 1;

    if (isLastMap) {
      // Victory! All maps completed
      this.time.delayedCall(1000, () => {
        this.scene.start('GameOverScene', {
          wave: this.totalWavesCleared,
          score: this.score,
          mapId: this.map.id,
          victory: true,
        });
      });
      return;
    }

    // Transition to next map
    const nextMap = MAPS[this.mapIndex + 1];
    this.showMessage(`Map Complete! Moving to ${nextMap.name}...`);

    // Bonus for completing map
    this.gold += 100;
    this.lives = Math.min(this.lives + 5, GAME_SETTINGS.startingLives + 10);
    this.updateHUD();

    this.cameras.main.fade(1500, 0, 0, 0, false, (_: Phaser.Cameras.Scene2D.Camera, progress: number) => {
      if (progress >= 1) {
        this.scene.restart({
          mapIndex: this.mapIndex + 1,
          carriedGold: this.gold,
          carriedLives: this.lives,
          carriedScore: this.score,
        });
      }
    });
  }

  private showMessage(text: string) {
    this.messageText.setText(text);
    this.messageText.setAlpha(1);
    this.messageText.setScale(1);

    this.tweens.add({
      targets: this.messageText,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 200,
      yoyo: true,
      onComplete: () => {
        this.tweens.add({
          targets: this.messageText,
          alpha: 0,
          delay: 1500,
          duration: 500
        });
      }
    });
  }

  private updateHUD() {
    this.hudGold?.setText(`💰 ${this.gold}`);
    this.hudLives?.setText(`❤️ ${this.lives}`);
    this.hudWave?.setText(`🌊 ${this.currentWave}/${this.map.maxWaves}`);
    this.hudScore?.setText(`⭐ ${this.score}`);

    this.towerButtons.forEach((btn, type) => {
      const cfg = TOWER_TYPES[type];
      btn.container.setAlpha(this.gold >= cfg.cost ? 1 : 0.4);
    });
  }

  update(time: number, delta: number) {
    if (this.isPaused) return;

    const adjustedDelta = delta * this.gameSpeed;

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(adjustedDelta);

      if (e.isDead()) {
        this.enemies.splice(i, 1);
        this.enemyKilled(e.getReward());
      } else if (e.hasReachedEnd()) {
        this.lives--;
        this.updateHUD();
        e.destroy();
        this.enemies.splice(i, 1);
        this.enemiesRemaining--;

        if (this.lives <= 0) {
          SoundManager.play('lose');
          this.scene.start('GameOverScene', { 
            wave: this.currentWave, 
            score: this.score,
            mapId: this.map.id 
          });
          return;
        }
      }
    }

    // Check wave completion (covers enemies reaching end when no towers kill them)
    if (this.waveInProgress && this.enemiesRemaining <= 0 && this.enemies.length === 0) {
      this.onWaveComplete();
    }

    // Update towers
    for (const tower of this.towers) {
      tower.update(time, this.enemies, p => this.projectiles.push(p));
    }

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.update(adjustedDelta);

      if (p.isDead()) {
        p.destroy();
        this.projectiles.splice(i, 1);
        continue;
      }

      const target = p.getTarget();
      if (target && !target.isDead()) {
        const dx = p.x - target.x;
        const dy = p.y - target.y;
        if (Math.sqrt(dx * dx + dy * dy) < 15) {
          p.hit();
          if (p.getSplash()) {
            this.handleSplash(p.x, p.y, p.getDamage(), p.getSplash()!);
          } else if (p.getChainCount()) {
            this.handleChain(target, p.getDamage(), p.getChainCount()!);
          } else {
            target.takeDamage(p.getDamage(), p.getSlowEffect());
          }
          p.destroy();
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  private handleSplash(x: number, y: number, damage: number, radius: number) {
    const gfx = this.add.graphics();
    gfx.fillStyle(COLORS.cannon, 0.4);
    gfx.fillCircle(x, y, radius);
    gfx.lineStyle(2, COLORS.cannon, 0.8);
    gfx.strokeCircle(x, y, radius);

    this.tweens.add({
      targets: gfx,
      alpha: 0,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 400,
      onComplete: () => gfx.destroy()
    });

    for (const e of this.enemies) {
      if (Math.sqrt((e.x - x) ** 2 + (e.y - y) ** 2) <= radius) {
        e.takeDamage(damage, false);
      }
    }
  }

  private handleChain(first: Enemy, damage: number, count: number) {
    const hit = [first];
    first.takeDamage(damage, false);
    first.showDamageNumber(damage);
    let curr = first;

    for (let i = 1; i < count; i++) {
      let closest: Enemy | undefined;
      let dist = 150;
      for (const e of this.enemies) {
        if (!hit.includes(e) && !e.isDead()) {
          const d = Math.sqrt((e.x - curr.x) ** 2 + (e.y - curr.y) ** 2);
          if (d < dist) { closest = e; dist = d; }
        }
      }
      if (closest) {
        this.drawLightning(curr.x, curr.y, closest.x, closest.y);
        hit.push(closest);
        closest.takeDamage(damage * 0.7, false);
        closest.showDamageNumber(damage * 0.7);
        curr = closest;
      }
    }
  }

  private drawLightning(x1: number, y1: number, x2: number, y2: number) {
    const gfx = this.add.graphics();
    gfx.lineStyle(3, COLORS.lightning, 1);
    const pts = [];
    for (let i = 0; i <= 5; i++) {
      const t = i / 5;
      pts.push({
        x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * 20,
        y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * 20
      });
    }
    gfx.beginPath();
    gfx.moveTo(pts[0].x, pts[0].y);
    pts.slice(1).forEach(p => gfx.lineTo(p.x, p.y));
    gfx.strokePath();

    gfx.setBlendMode(Phaser.BlendModes.ADD);

    this.tweens.add({
      targets: gfx,
      alpha: 0,
      duration: 300,
      onComplete: () => gfx.destroy()
    });
  }
}