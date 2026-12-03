import Phaser from 'phaser';
import { GRID_SIZE, EnemyConfig } from '../config';

export class Enemy {
  private scene: Phaser.Scene;
  private type: string;
  private config: EnemyConfig;
  private path: { x: number; y: number }[];

  private container: Phaser.GameObjects.Container;
  private healthBar: Phaser.GameObjects.Graphics;
  private healthBarBg: Phaser.GameObjects.Graphics;

  private currentHealth: number;
  private maxHealth: number;
  private pathIndex: number = 0;
  private pathProgress: number = 0;

  private speed: number;
  private baseSpeed: number;
  private isSlowed: boolean = false;
  private slowEndTime: number = 0;
  private armor: number;

  private isDeadFlag: boolean = false;
  private hasReachedEndFlag: boolean = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    type: string,
    config: EnemyConfig,
    path: { x: number; y: number }[]
  ) {
    this.scene = scene;
    this.type = type;
    this.config = config;
    this.path = path;
    this.currentHealth = config.health;
    this.maxHealth = config.health;
    this.speed = config.speed;
    this.baseSpeed = config.speed;
    this.armor = config.armor || 0;

    // Start at first path point
    const startX = path[0].x * GRID_SIZE + GRID_SIZE / 2;
    const startY = path[0].y * GRID_SIZE + GRID_SIZE / 2;

    this.container = scene.add.container(startX, startY);
    this.createVisuals();

    // Health bar background
    this.healthBarBg = scene.add.graphics();
    this.healthBarBg.fillStyle(0x333333, 1);
    this.healthBarBg.fillRect(-18, -28, 36, 6);
    this.container.add(this.healthBarBg);

    // Health bar
    this.healthBar = scene.add.graphics();
    this.updateHealthBar();
    this.container.add(this.healthBar);

    // Spawn animation
    this.container.setScale(0);
    scene.tweens.add({
      targets: this.container,
      scaleX: config.scale || 1,
      scaleY: config.scale || 1,
      duration: 200,
      ease: 'Back.easeOut',
    });
  }

  private createVisuals() {
    const scale = this.config.scale || 1;

    switch (this.type) {
      case 'shadow':
        this.createShadowVisual(scale);
        break;
      case 'wisp':
        this.createWispVisual(scale);
        break;
      case 'golem':
        this.createGolemVisual(scale);
        break;
      case 'ghost':
        this.createGhostVisual(scale);
        break;
      case 'nightmare':
        this.createNightmareVisual(scale);
        break;
      case 'dragon':
        this.createDragonVisual(scale);
        break;
    }

    // Shadow beneath
    const shadow = this.scene.add.graphics();
    shadow.fillStyle(0x000000, 0.3);
    shadow.fillEllipse(0, 14 * scale, 22 * scale, 8 * scale);
    this.container.add(shadow);
  }

  private createShadowVisual(scale: number) {
    const body = this.scene.add.graphics();
    body.fillStyle(this.config.color, 1);
    body.fillCircle(0, 0, 12 * scale);

    // Inner dark
    body.fillStyle(0x333333, 1);
    body.fillCircle(0, 0, 6 * scale);

    // Eyes
    body.fillStyle(0xff4757, 1);
    body.fillCircle(-4 * scale, -2 * scale, 2 * scale);
    body.fillCircle(4 * scale, -2 * scale, 2 * scale);

    this.container.add(body);
  }

  private createWispVisual(scale: number) {
    const body = this.scene.add.graphics();
    body.fillStyle(this.config.color, 0.8);
    body.fillCircle(0, 0, 8 * scale);

    // Trail effect
    body.fillStyle(this.config.color, 0.4);
    body.fillCircle(-6 * scale, 0, 5 * scale);
    body.fillCircle(-10 * scale, 0, 3 * scale);

    this.container.add(body);

    // Blinking effect
    this.scene.tweens.add({
      targets: body,
      alpha: 0.5,
      duration: 200,
      yoyo: true,
      repeat: -1,
    });
  }

  private createGolemVisual(scale: number) {
    const body = this.scene.add.graphics();
    body.fillStyle(this.config.color, 1);

    // Rocky body shape
    body.fillRect(-10 * scale, -8 * scale, 20 * scale, 16 * scale);
    body.fillRect(-14 * scale, -4 * scale, 8 * scale, 8 * scale);
    body.fillRect(6 * scale, -4 * scale, 8 * scale, 8 * scale);

    // Cracks
    body.lineStyle(1, 0x666666, 1);
    body.lineBetween(-5 * scale, -8 * scale, 2 * scale, 0);
    body.lineBetween(3 * scale, 0, 8 * scale, 8 * scale);

    this.container.add(body);
  }

  private createGhostVisual(scale: number) {
    const body = this.scene.add.graphics();
    body.fillStyle(this.config.color, 0.6);
    body.fillCircle(0, -4 * scale, 10 * scale);
    body.fillRect(-10 * scale, -4 * scale, 20 * scale, 14 * scale);

    // Wavy bottom
    body.fillStyle(this.config.color, 0.6);
    for (let i = 0; i < 4; i++) {
      body.fillCircle((-7.5 + i * 5) * scale, 10 * scale, 3 * scale);
    }

    // Eyes
    body.fillStyle(0xffffff, 0.9);
    body.fillCircle(-4 * scale, -6 * scale, 3 * scale);
    body.fillCircle(4 * scale, -6 * scale, 3 * scale);
    body.fillStyle(0x000000, 1);
    body.fillCircle(-3 * scale, -6 * scale, 1.5 * scale);
    body.fillCircle(5 * scale, -6 * scale, 1.5 * scale);

    this.container.add(body);

    // Phasing effect
    this.scene.tweens.add({
      targets: body,
      alpha: 0.3,
      duration: 1000,
      yoyo: true,
      repeat: -1,
    });
  }

  private createNightmareVisual(scale: number) {
    const body = this.scene.add.graphics();
    body.fillStyle(this.config.color, 1);

    // Large menacing shape
    body.fillCircle(0, 0, 18 * scale);

    // Horns
    body.fillTriangle(-15 * scale, -10 * scale, -20 * scale, -25 * scale, -8 * scale, -15 * scale);
    body.fillTriangle(15 * scale, -10 * scale, 20 * scale, -25 * scale, 8 * scale, -15 * scale);

    // Glowing eyes
    body.fillStyle(0xff0000, 1);
    body.fillCircle(-6 * scale, -3 * scale, 4 * scale);
    body.fillCircle(6 * scale, -3 * scale, 4 * scale);
    body.fillStyle(0xffffff, 0.8);
    body.fillCircle(-6 * scale, -3 * scale, 2 * scale);
    body.fillCircle(6 * scale, -3 * scale, 2 * scale);

    this.container.add(body);

    // Pulsing glow
    const glow = this.scene.add.graphics();
    glow.fillStyle(this.config.color, 0.3);
    glow.fillCircle(0, 0, 25 * scale);
    glow.setBlendMode(Phaser.BlendModes.ADD);
    this.container.add(glow);

    this.scene.tweens.add({
      targets: glow,
      scaleX: 1.2,
      scaleY: 1.2,
      alpha: 0.5,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });
  }

  private createDragonVisual(scale: number) {
    const body = this.scene.add.graphics();
    body.fillStyle(this.config.color, 1);

    // Body
    body.fillEllipse(0, 0, 30 * scale, 20 * scale);

    // Wings
    body.fillTriangle(-15 * scale, -10 * scale, -30 * scale, -25 * scale, -5 * scale, -15 * scale);
    body.fillTriangle(15 * scale, -10 * scale, 30 * scale, -25 * scale, 5 * scale, -15 * scale);

    // Head
    body.fillCircle(20 * scale, 0, 10 * scale);

    // Horns
    body.fillTriangle(25 * scale, -8 * scale, 30 * scale, -18 * scale, 20 * scale, -12 * scale);
    body.fillTriangle(15 * scale, -8 * scale, 10 * scale, -18 * scale, 20 * scale, -12 * scale);

    // Eye
    body.fillStyle(0xffd700, 1);
    body.fillCircle(24 * scale, -2 * scale, 3 * scale);
    body.fillStyle(0x000000, 1);
    body.fillCircle(25 * scale, -2 * scale, 1.5 * scale);

    // Tail
    body.fillStyle(this.config.color, 1);
    body.fillTriangle(-15 * scale, 0, -25 * scale, 10 * scale, -20 * scale, -5 * scale);

    this.container.add(body);

    // Fire glow
    const glow = this.scene.add.graphics();
    glow.fillStyle(0xff4500, 0.3);
    glow.fillCircle(30 * scale, 0, 15 * scale);
    glow.setBlendMode(Phaser.BlendModes.ADD);
    this.container.add(glow);

    this.scene.tweens.add({
      targets: glow,
      alpha: 0.5,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    // Wing flap animation
    this.scene.tweens.add({
      targets: body,
      y: -3,
      duration: 400,
      yoyo: true,
      repeat: -1,
    });
  }

  update(delta: number) {
    if (this.isDeadFlag || this.hasReachedEndFlag) return;

    // Check slow effect
    if (this.isSlowed && this.scene.time.now > this.slowEndTime) {
      this.isSlowed = false;
      this.speed = this.baseSpeed;
    }

    // Regeneration for nightmare
    if (this.config.abilities?.includes('regen') && this.currentHealth < this.maxHealth) {
      this.currentHealth = Math.min(this.maxHealth, this.currentHealth + 0.1);
      this.updateHealthBar();
    }

    // Move along path
    const targetPoint = this.path[this.pathIndex + 1];
    if (!targetPoint) {
      this.hasReachedEndFlag = true;
      return;
    }

    const targetX = targetPoint.x * GRID_SIZE + GRID_SIZE / 2;
    const targetY = targetPoint.y * GRID_SIZE + GRID_SIZE / 2;

    const dx = targetX - this.container.x;
    const dy = targetY - this.container.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    const moveSpeed = (this.speed * delta) / 1000;

    if (dist <= moveSpeed) {
      this.container.x = targetX;
      this.container.y = targetY;
      this.pathIndex++;
      this.pathProgress = this.pathIndex / (this.path.length - 1);
    } else {
      this.container.x += (dx / dist) * moveSpeed;
      this.container.y += (dy / dist) * moveSpeed;
      this.pathProgress = (this.pathIndex + (1 - dist / GRID_SIZE)) / (this.path.length - 1);
    }
  }

  takeDamage(amount: number, slowEffect?: number | false | null) {
    // Apply armor
    const effectiveDamage = Math.max(1, amount - this.armor);
    this.currentHealth -= effectiveDamage;
    this.updateHealthBar();
    this.showDamageNumber(effectiveDamage);

    // Flash red
    const flash = this.scene.add.graphics();
    flash.fillStyle(0xff0000, 0.5);
    flash.fillCircle(0, 0, 15 * (this.config.scale || 1));
    this.container.add(flash);

    this.scene.tweens.add({
      targets: flash,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 200,
      onComplete: () => flash.destroy(),
    });

    // Apply slow if ice tower
    if (slowEffect && typeof slowEffect === 'number' && slowEffect < 1) {
      this.isSlowed = true;
      this.slowEndTime = this.scene.time.now + 2000;
      this.speed = this.baseSpeed * slowEffect;
    }

    if (this.currentHealth <= 0) {
      this.die();
    }
  }

  private updateHealthBar() {
    this.healthBar.clear();
    const healthPercent = Math.max(0, this.currentHealth / this.maxHealth);

    // Color based on health
    let color = 0x00ff00;
    if (healthPercent < 0.3) color = 0xff4757;
    else if (healthPercent < 0.6) color = 0xffd700;

    this.healthBar.fillStyle(color, 1);
    this.healthBar.fillRect(-18, -28, 36 * healthPercent, 6);
  }

  showDamageNumber(amount: number) {
    const text = this.scene.add.text(
      this.container.x + (Math.random() - 0.5) * 20,
      this.container.y - 25,
      `-${Math.floor(amount)}`,
      {
        fontFamily: 'Arial',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#ff4757',
        strokeThickness: 2,
      }
    );
    text.setOrigin(0.5);

    this.scene.tweens.add({
      targets: text,
      y: text.y - 30,
      alpha: 0,
      duration: 800,
      ease: 'Quad.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  private die() {
    this.isDeadFlag = true;

    // Death particles
    for (let i = 0; i < 8; i++) {
      const particle = this.scene.add.graphics();
      particle.fillStyle(this.config.color, 1);
      particle.fillCircle(0, 0, 4);
      particle.setPosition(this.container.x, this.container.y);

      const angle = (i / 8) * Math.PI * 2;
      this.scene.tweens.add({
        targets: particle,
        x: this.container.x + Math.cos(angle) * 30,
        y: this.container.y + Math.sin(angle) * 30,
        alpha: 0,
        duration: 400,
        onComplete: () => particle.destroy(),
      });
    }

    // Fade out
    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      scaleX: 0.5,
      scaleY: 0.5,
      duration: 300,
      onComplete: () => this.container.destroy(),
    });
  }

  get x(): number {
    return this.container.x;
  }

  get y(): number {
    return this.container.y;
  }

  isDead(): boolean {
    return this.isDeadFlag;
  }

  hasReachedEnd(): boolean {
    return this.hasReachedEndFlag;
  }

  getProgress(): number {
    return this.pathProgress;
  }

  getReward(): number {
    return this.config.reward;
  }

  destroy() {
    this.container.destroy();
  }
}