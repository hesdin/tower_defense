import Phaser from 'phaser';
import { TowerConfig } from '../config';
import { Enemy } from './Enemy';
import { SoundManager } from '../utils/SoundManager';

export class Projectile {
  private scene: Phaser.Scene;
  private graphics: Phaser.GameObjects.Graphics;
  private target: Enemy;
  private config: TowerConfig;
  private towerType: string;
  private isCrit: boolean;

  private speed: number = 400;
  private isDeadFlag: boolean = false;
  private angle: number = 0;
  private trailTimer: number = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    target: Enemy,
    config: TowerConfig,
    towerType: string,
    isCrit: boolean = false
  ) {
    this.scene = scene;
    this.target = target;
    this.config = config;
    this.towerType = towerType;
    this.isCrit = isCrit;

    this.graphics = scene.add.graphics();
    this.graphics.x = x;
    this.graphics.y = y;

    switch (towerType) {
      case 'arrow': this.speed = 520; break;
      case 'cannon': this.speed = 300; break;
      case 'ice': this.speed = 350; break;
      case 'lightning': this.speed = 600; break;
      case 'sniper': this.speed = 800; break;
    }

    const dx = target.x - x;
    const dy = target.y - y;
    this.angle = Math.atan2(dy, dx);

    if (towerType === 'arrow' || towerType === 'ice') {
      this.graphics.setRotation(this.angle);
    }

    this.drawProjectile();
  }

  private drawProjectile() {
    this.graphics.clear();

    switch (this.towerType) {
      case 'arrow': {
        this.drawArrow();
        break;
      }
      case 'cannon': {
        this.graphics.fillStyle(0x333333, 1);
        this.graphics.fillCircle(0, 0, 6);
        this.graphics.fillStyle(0x555555, 1);
        this.graphics.fillCircle(-1, -1, 3);
        break;
      }
      case 'ice': {
        this.graphics.fillStyle(this.config.color, 0.9);
        this.graphics.fillTriangle(6, 0, -4, -5, -4, 5);
        this.graphics.fillStyle(0xffffff, 0.5);
        this.graphics.fillTriangle(6, 0, 0, -2, 0, 2);
        break;
      }
      case 'lightning': {
        this.graphics.fillStyle(this.config.color, 1);
        this.graphics.fillCircle(0, 0, 5);
        this.graphics.fillStyle(0xffffff, 0.8);
        this.graphics.fillCircle(0, 0, 2);
        break;
      }
      case 'sniper': {
        this.graphics.fillStyle(0xffeaa7, 1);
        this.graphics.fillCircle(0, 0, 4);
        this.graphics.fillStyle(0xffffff, 0.9);
        this.graphics.fillCircle(-1, -1, 2);
        break;
      }
    }
  }

  private drawArrow() {
    // Shaft
    this.graphics.fillStyle(0x6b4226, 1);
    this.graphics.fillRect(-8, -1, 16, 2);

    // Shaft highlight
    this.graphics.fillStyle(0x8b6b4a, 0.6);
    this.graphics.fillRect(-5, -0.5, 11, 1);

    // Arrow tip
    this.graphics.fillStyle(0xe8e8e8, 1);
    this.graphics.fillTriangle(10, 0, 2, -4, 2, 4);

    // Tip edge
    this.graphics.lineStyle(1, 0xffffff, 0.7);
    this.graphics.lineBetween(10, 0, 2, -4);
    this.graphics.lineBetween(10, 0, 2, 4);

    // Fletching - 3 feathers
    const fc = this.isCrit ? 0xffd700 : this.config.color;
    this.graphics.fillStyle(fc, 0.95);
    this.graphics.fillTriangle(-8, 0, -13, -5, -10, 0);
    this.graphics.fillTriangle(-8, 0, -13, 5, -10, 0);
    this.graphics.fillTriangle(-8, 0, -12, 0, -15, 0);

    // Crit spark
    if (this.isCrit) {
      this.graphics.fillStyle(0xffd700, 0.8);
      this.graphics.fillCircle(-5, 0, 2);
      this.graphics.fillStyle(0xffffff, 0.6);
      this.graphics.fillCircle(-5, 0, 1);
    }
  }

  private addTrail() {
    if (this.towerType === 'arrow') {
      const t = this.scene.add.graphics();
      t.fillStyle(this.config.color, 0.15);
      t.fillCircle(this.graphics.x, this.graphics.y, 1.5);
      this.scene.tweens.add({
        targets: t, alpha: 0, scale: 0.2,
        duration: 150,
        onComplete: () => t.destroy(),
      });
    } else {
      const t = this.scene.add.graphics();
      t.fillStyle(this.config.color, 0.2 + Math.random() * 0.15);
      t.fillCircle(this.graphics.x, this.graphics.y, this.towerType === 'cannon' ? 4 : 2.5);
      this.scene.tweens.add({
        targets: t, alpha: 0, scale: 0.3,
        duration: 180,
        onComplete: () => t.destroy(),
      });
    }
  }

  update(delta: number) {
    if (this.isDeadFlag) return;

    if (this.target.isDead()) { this.isDeadFlag = true; return; }

    const dx = this.target.x - this.graphics.x;
    const dy = this.target.y - this.graphics.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const moveSpeed = (this.speed * delta) / 1000;

    if (dist > 1) {
      this.angle = Math.atan2(dy, dx);
      this.graphics.setRotation(this.angle);
    }

    this.trailTimer += delta;
    const trailInterval = this.towerType === 'arrow' ? 40 : 80;
    if (this.trailTimer > trailInterval) {
      this.trailTimer = 0;
      this.addTrail();
    }

    if (dist <= moveSpeed + 10) {
      this.graphics.x = this.target.x;
      this.graphics.y = this.target.y;
    } else {
      this.graphics.x += (dx / dist) * moveSpeed;
      this.graphics.y += (dy / dist) * moveSpeed;
    }
  }

  hit() {
    const cx = this.graphics.x;
    const cy = this.graphics.y;
    const color = this.isCrit ? 0xffd700 : this.config.color;

    SoundManager.play(this.isCrit ? 'crit' : 'hit');

    // Small spark at impact point — no expansion, feels like shatter on the monster
    const spark = this.scene.add.graphics();
    spark.fillStyle(0xffffff, 0.7);
    spark.fillCircle(cx, cy, 3);
    spark.setBlendMode(Phaser.BlendModes.ADD);
    this.scene.tweens.add({
      targets: spark, alpha: 0,
      duration: 250, delay: 50,
      onComplete: () => spark.destroy(),
    });

    if (this.isCrit) {
      const critRing = this.scene.add.graphics();
      critRing.lineStyle(1.5, 0xffd700, 0.6);
      critRing.strokeCircle(cx, cy, 6);
      critRing.setBlendMode(Phaser.BlendModes.ADD);
      this.scene.tweens.add({
        targets: critRing, alpha: 0,
        duration: 400, delay: 50,
        onComplete: () => critRing.destroy(),
      });
    }
  }

  get x(): number { return this.graphics.x; }
  get y(): number { return this.graphics.y; }
  getTarget(): Enemy { return this.target; }
  getDamage(): number { return this.config.damage; }
  getSplash(): number | undefined { return this.config.splash; }
  getSlowEffect(): number | undefined { return this.config.slowEffect; }
  getChainCount(): number | undefined { return this.config.chainCount; }
  getTowerType(): string { return this.towerType; }
  isDead(): boolean { return this.isDeadFlag; }

  destroy() {
    this.graphics.destroy();
  }
}
