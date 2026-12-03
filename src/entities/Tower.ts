import Phaser from 'phaser';
import { GRID_SIZE, TowerConfig } from '../config';
import { Enemy } from './Enemy';
import { Projectile } from './Projectile';
import { SoundManager } from '../utils/SoundManager';

export class Tower {
  private scene: Phaser.Scene;
  private gridX: number;
  private gridY: number;
  private type: string;
  private config: TowerConfig;
  private level: number = 1;
  private totalCost: number;

  private container: Phaser.GameObjects.Container;
  private turret: Phaser.GameObjects.Container | null = null;
  private lastAttackTime: number = 0;
  private currentDamage: number;
  private currentRange: number;
  private currentAngle: number = 0;

  constructor(scene: Phaser.Scene, gridX: number, gridY: number, type: string, config: TowerConfig) {
    this.scene = scene;
    this.gridX = gridX;
    this.gridY = gridY;
    this.type = type;
    this.config = config;
    this.totalCost = config.cost;
    this.currentDamage = config.damage;
    this.currentRange = config.range;

    const x = gridX * GRID_SIZE + GRID_SIZE / 2;
    const y = gridY * GRID_SIZE + GRID_SIZE / 2;

    this.container = scene.add.container(x, y);
    this.createVisuals();

    // Bounce in animation
    this.container.setScale(0);
    scene.tweens.add({
      targets: this.container,
      scaleX: 1,
      scaleY: 1,
      duration: 300,
      ease: 'Back.easeOut',
    });
  }

  private createVisuals() {
    this.container.removeAll(true);
    this.turret = null;

    const hs = GRID_SIZE / 2;

    // Shadow
    const shadow = this.scene.add.graphics();
    shadow.fillStyle(0x000000, 0.25);
    shadow.fillEllipse(1, 3, GRID_SIZE - 4, 14);
    this.container.add(shadow);

    // Outer base ring
    const outer = this.scene.add.graphics();
    outer.fillStyle(0x1e1e2e, 1);
    outer.fillRoundedRect(-hs + 2, -hs + 2, GRID_SIZE - 4, GRID_SIZE - 4, 6);
    outer.lineStyle(1.5, this.config.color, 0.5);
    outer.strokeRoundedRect(-hs + 2, -hs + 2, GRID_SIZE - 4, GRID_SIZE - 4, 6);
    this.container.add(outer);

    // Inner base glow
    const inner = this.scene.add.graphics();
    inner.fillStyle(this.config.color, 0.15);
    inner.fillCircle(0, 0, hs - 6);
    inner.lineStyle(1, this.config.color, 0.3);
    inner.strokeCircle(0, 0, hs - 6);
    this.container.add(inner);

    // Center hub
    const hub = this.scene.add.graphics();
    hub.fillStyle(0x2a2a3a, 1);
    hub.fillCircle(0, 0, 6);
    hub.fillStyle(this.config.color, 0.2);
    hub.fillCircle(0, 0, 4);
    this.container.add(hub);

    // Level indicator
    const lvlColor = this.level > 1 ? 0xffd700 : 0x555555;
    const lvlBg = this.scene.add.graphics();
    lvlBg.fillStyle(lvlColor, 1);
    lvlBg.fillCircle(-hs + 8, -hs + 8, 7);
    this.container.add(lvlBg);

    const levelText = this.scene.add.text(-hs + 8, -hs + 8, `${this.level}`, {
      fontFamily: 'Arial',
      fontSize: '8px',
      fontStyle: 'bold',
      color: this.level > 1 ? '#1a1a2e' : '#aaaaaa',
    });
    levelText.setOrigin(0.5);
    this.container.add(levelText);

    this.turret = this.scene.add.container(0, 0);
    this.container.add(this.turret);
    this.createTurretVisual();
  }

  private createTurretVisual() {
    if (!this.turret) return;
    this.turret.removeAll(true);

    switch (this.type) {
      case 'arrow':
        this.createArrowTurret();
        break;
      case 'cannon':
        this.createCannonTurret();
        break;
      case 'ice':
        this.createIceTurret();
        break;
      case 'lightning':
        this.createLightningTurret();
        break;
      case 'sniper':
        this.createSniperTurret();
        break;
    }
  }

  private createArrowTurret() {
    if (!this.turret) return;
    const g = this.scene.add.graphics();

    // Bow body (curved arc)
    g.lineStyle(3, 0x5a3520, 1);
    g.beginPath();
    g.arc(-3, 0, 10, -Math.PI / 3, Math.PI / 3, false);
    g.strokePath();

    // Bowstring
    g.lineStyle(1, 0xcccccc, 0.8);
    const bowStartX = -3 + Math.cos(-Math.PI / 3) * 10;
    const bowStartY = Math.sin(-Math.PI / 3) * 10;
    const bowEndX = -3 + Math.cos(Math.PI / 3) * 10;
    const bowEndY = Math.sin(Math.PI / 3) * 10;
    g.lineBetween(bowStartX, bowStartY, bowEndX, bowEndY);

    // Nocked arrow
    g.fillStyle(0x6b4226, 1);
    g.fillRect(-1, -1, 16, 2);
    // Arrow tip
    g.fillStyle(0xe8e8e8, 1);
    g.fillTriangle(16, 0, 8, -4, 8, 4);
    // Fletching
    g.fillStyle(this.config.color, 1);
    g.fillTriangle(-1, 0, -6, -4, -4, 0);
    g.fillTriangle(-1, 0, -6, 4, -4, 0);

    // Teal glow at arrow tip
    const glow = this.scene.add.graphics();
    glow.fillStyle(this.config.color, 0.3);
    glow.fillCircle(16, 0, 6);
    glow.setBlendMode(Phaser.BlendModes.ADD);
    this.turret.add(glow);

    this.turret.add(g);

    // Subtle idle animation
    this.scene.tweens.add({
      targets: g,
      y: -0.5,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createCannonTurret() {
    if (!this.turret) return;
    const g = this.scene.add.graphics();
    // Barrel (points right)
    g.fillStyle(0x333333, 1);
    g.fillRoundedRect(0, -5, 16, 10, 2);
    // Muzzle
    g.fillStyle(0x555555, 1);
    g.fillRect(14, -6, 4, 12);
    // Hub
    g.fillStyle(0x666666, 1);
    g.fillCircle(0, 0, 9);
    g.fillStyle(0x888888, 1);
    g.fillCircle(-2, -2, 4);
    this.turret.add(g);
  }

  private createIceTurret() {
    if (!this.turret) return;
    const g = this.scene.add.graphics();
    // Crystal orb
    g.fillStyle(0xffffff, 0.4);
    g.fillCircle(0, 0, 11);
    g.fillStyle(this.config.color, 0.8);
    g.fillCircle(0, 0, 8);
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(-2, -2, 3);
    // Spike pointing right
    g.fillStyle(this.config.color, 1);
    g.fillTriangle(8, 0, 16, -4, 16, 4);
    g.fillStyle(0xffffff, 0.5);
    g.fillTriangle(8, 0, 13, -2, 13, 2);
    this.turret.add(g);

    // Pulsing
    this.scene.tweens.add({
      targets: g,
      alpha: 0.7,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });
  }

  private createLightningTurret() {
    if (!this.turret) return;
    const g = this.scene.add.graphics();
    // Core orb
    g.fillStyle(this.config.color, 1);
    g.fillCircle(0, 0, 9);
    g.fillStyle(0xffffff, 0.7);
    g.fillCircle(-2, -2, 3);
    // Lightning rod pointing right
    g.fillStyle(this.config.color, 1);
    g.fillRect(8, -2, 8, 4);
    g.fillTriangle(16, 0, 12, -5, 12, 5);
    // Energy arcs
    g.lineStyle(1.5, 0xffffff, 0.9);
    g.beginPath();
    g.moveTo(-3, -4); g.lineTo(0, 0); g.lineTo(-3, 4);
    g.strokePath();
    this.turret.add(g);

    this.scene.tweens.add({
      targets: g,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 300,
      yoyo: true,
      repeat: -1,
    });
  }

  private createSniperTurret() {
    if (!this.turret) return;
    const g = this.scene.add.graphics();
    // Long barrel
    g.fillStyle(0x444444, 1);
    g.fillRoundedRect(0, -3, 20, 6, 2);
    // Scope
    g.fillStyle(this.config.color, 1);
    g.fillRect(4, -8, 6, 5);
    g.fillStyle(0xffffff, 0.7);
    g.fillCircle(7, -5, 2);
    // Muzzle
    g.fillStyle(0x666666, 1);
    g.fillRect(18, -4, 3, 8);
    // Hub
    g.fillStyle(0x666666, 1);
    g.fillCircle(0, 0, 8);
    this.turret.add(g);
  }

  upgrade() {
    if (this.level >= 3) return;

    this.level++;
    this.currentDamage = this.config.upgradeDamage[this.level - 2];
    this.currentRange = this.config.upgradeRange[this.level - 2];
    this.totalCost += this.config.upgradeCost[this.level - 2];

    this.createVisuals();

    // Upgrade effect - ring burst + particles
    const ring = this.scene.add.graphics();
    ring.lineStyle(3, 0xffd700, 1);
    ring.strokeCircle(0, 0, GRID_SIZE * 0.4);
    ring.setBlendMode(Phaser.BlendModes.ADD);
    this.container.add(ring);

    this.scene.tweens.add({
      targets: ring,
      scaleX: 2.5,
      scaleY: 2.5,
      alpha: 0,
      duration: 600,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    });

    // Spark particles
    for (let i = 0; i < 8; i++) {
      const s = this.scene.add.graphics();
      s.fillStyle(i % 2 === 0 ? 0xffd700 : 0xffffff, 1);
      s.fillCircle(0, 0, 2.5);
      s.setPosition(this.container.x, this.container.y);

      const a = (i / 8) * Math.PI * 2;
      const d = 30 + Math.random() * 20;
      this.scene.tweens.add({
        targets: s,
        x: this.container.x + Math.cos(a) * d,
        y: this.container.y + Math.sin(a) * d,
        alpha: 0,
        scaleX: 0.2,
        scaleY: 0.2,
        duration: 400 + Math.random() * 200,
        ease: 'Quad.easeOut',
        onComplete: () => s.destroy(),
      });
    }
  }

  private aimAt(x: number, y: number) {
    const dx = x - this.container.x;
    const dy = y - this.container.y;
    this.currentAngle = Math.atan2(dy, dx);
    if (this.turret) {
      this.turret.setRotation(this.currentAngle);
    }
  }

  update(time: number, enemies: Enemy[], onProjectile: (projectile: Projectile) => void) {
    // Find target (closest to end of path)
    let target: Enemy | null = null;
    let maxProgress = -1;

    for (const enemy of enemies) {
      if (enemy.isDead()) continue;
      const dx = enemy.x - this.container.x;
      const dy = enemy.y - this.container.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= this.currentRange && enemy.getProgress() > maxProgress) {
        target = enemy;
        maxProgress = enemy.getProgress();
      }
    }

    // Always aim at target if we have one (even if not firing yet)
    if (target) {
      this.aimAt(target.x, target.y);

      if (time - this.lastAttackTime >= this.config.attackSpeed) {
        this.fire(target, time, onProjectile);
      }
    }
  }

  private fire(target: Enemy, time: number, onProjectile: (p: Projectile) => void) {
    this.lastAttackTime = time;

    const isCrit = !!(this.config.critChance && Math.random() < this.config.critChance);
    let damage = this.currentDamage;
    if (isCrit) {
      damage *= this.config.critMultiplier || 2;
    }

    const muzzleDist = 14;
    const mx = this.container.x + Math.cos(this.currentAngle) * muzzleDist;
    const my = this.container.y + Math.sin(this.currentAngle) * muzzleDist;

    const projectile = new Projectile(
      this.scene,
      mx,
      my,
      target,
      { ...this.config, damage },
      this.type,
      isCrit
    );
    onProjectile(projectile);

    SoundManager.play(this.type);

    // Muzzle flash - arrow specific
    if (this.type === 'arrow') {
      const flash = this.scene.add.graphics();
      flash.fillStyle(0xffffcc, 0.7);
      flash.fillCircle(mx, my, 4);
      flash.setBlendMode(Phaser.BlendModes.ADD);
      this.scene.tweens.add({
        targets: flash,
        scaleX: 3,
        scaleY: 3,
        alpha: 0,
        duration: 120,
        onComplete: () => flash.destroy(),
      });

      // Bowstring snap line
      const snap = this.scene.add.graphics();
      snap.lineStyle(1.5, 0xffffff, 0.5);
      const snapAngle = this.currentAngle + Math.PI;
      const snapLen = 8;
      snap.lineBetween(
        mx + Math.cos(snapAngle - 0.3) * snapLen,
        my + Math.sin(snapAngle - 0.3) * snapLen,
        mx + Math.cos(snapAngle + 0.3) * snapLen,
        my + Math.sin(snapAngle + 0.3) * snapLen
      );
      this.scene.tweens.add({
        targets: snap,
        alpha: 0,
        duration: 100,
        onComplete: () => snap.destroy(),
      });
    } else {
      const flash = this.scene.add.graphics();
      flash.fillStyle(this.config.color, 0.9);
      flash.fillCircle(mx, my, 7);
      flash.setBlendMode(Phaser.BlendModes.ADD);
      this.scene.tweens.add({
        targets: flash,
        scaleX: 2,
        scaleY: 2,
        alpha: 0,
        duration: 150,
        onComplete: () => flash.destroy(),
      });
    }

  }

  private highlightGlow: Phaser.GameObjects.Graphics | null = null;

  setHighlight(show: boolean) {
    if (show && !this.highlightGlow) {
      this.highlightGlow = this.scene.add.graphics();
      this.highlightGlow.lineStyle(2, this.config.color, 0.6);
      this.highlightGlow.strokeRoundedRect(-GRID_SIZE / 2, -GRID_SIZE / 2, GRID_SIZE, GRID_SIZE, 5);
      this.highlightGlow.fillStyle(this.config.color, 0.1);
      this.highlightGlow.fillRoundedRect(-GRID_SIZE / 2, -GRID_SIZE / 2, GRID_SIZE, GRID_SIZE, 5);
      this.container.add(this.highlightGlow);
    } else if (!show && this.highlightGlow) {
      this.highlightGlow.destroy();
      this.highlightGlow = null;
    }
  }

  getGridX(): number { return this.gridX; }
  getGridY(): number { return this.gridY; }
  getConfig(): TowerConfig { return this.config; }
  getLevel(): number { return this.level; }
  getDamage(): number { return this.currentDamage; }
  getRange(): number { return this.currentRange; }
  getTotalCost(): number { return this.totalCost; }
  getPosition(): { x: number; y: number } { return { x: this.container.x, y: this.container.y }; }
  getAngle(): number { return this.currentAngle; }

  destroy() {
    this.container.destroy();
  }
}
