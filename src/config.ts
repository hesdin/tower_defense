// Game dimensions
export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;
export const GRID_SIZE = 40;
export const GRID_COLS = 15;
export const GRID_ROWS = 15;
export const UI_PANEL_WIDTH = 200;

// Colors
export const COLORS = {
  background: 0x1a1a2e,
  secondaryBg: 0x16213e,
  path: 0x2d3a4a,
  grass: 0x1e3a2f,
  uiPanel: 0x0f0f23,
  gold: 0xffd700,
  health: 0xff4757,
  arrow: 0x4ecdc4,
  cannon: 0xff6b6b,
  ice: 0x74b9ff,
  lightning: 0xa29bfe,
  sniper: 0xffeaa7,
  shadow: 0x95a5a6,
  wisp: 0xe74c3c,
  golem: 0x8e44ad,
  nightmare: 0xf39c12,
  dragon: 0xff0000,
  ghost: 0x888888,
};

// Map definitions
export interface MapConfig {
  id: string;
  name: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  path: { x: number; y: number }[];
  theme: {
    bgColor: number;
    pathColor: number;
    accentColor: number;
  };
  maxWaves: number;
}

export const MAPS: MapConfig[] = [
  {
    id: 'forest',
    name: 'Enchanted Forest',
    description: 'A winding path through ancient trees',
    difficulty: 'Easy',
    path: [
      { x: 0, y: 7 },
      { x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }, { x: 4, y: 7 },
      { x: 4, y: 8 }, { x: 4, y: 9 }, { x: 4, y: 10 },
      { x: 5, y: 10 }, { x: 6, y: 10 }, { x: 7, y: 10 },
      { x: 7, y: 9 }, { x: 7, y: 8 }, { x: 7, y: 7 }, { x: 7, y: 6 }, { x: 7, y: 5 },
      { x: 8, y: 5 }, { x: 9, y: 5 }, { x: 10, y: 5 },
      { x: 10, y: 6 }, { x: 10, y: 7 }, { x: 10, y: 8 }, { x: 10, y: 9 },
      { x: 11, y: 9 }, { x: 12, y: 9 }, { x: 13, y: 9 },
      { x: 13, y: 8 }, { x: 13, y: 7 }, { x: 13, y: 6 },
      { x: 14, y: 6 },
    ],
    theme: {
      bgColor: 0x1e3a2f,
      pathColor: 0x2d3a4a,
      accentColor: 0x4ecdc4,
    },
    maxWaves: 8,
  },
  {
    id: 'volcano',
    name: 'Volcanic Peaks',
    description: 'Navigate through lava streams',
    difficulty: 'Medium',
    path: [
      { x: 7, y: 0 },
      { x: 7, y: 1 }, { x: 7, y: 2 }, { x: 7, y: 3 },
      { x: 6, y: 3 }, { x: 5, y: 3 }, { x: 4, y: 3 },
      { x: 4, y: 4 }, { x: 4, y: 5 }, { x: 4, y: 6 },
      { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 7, y: 6 }, { x: 8, y: 6 }, { x: 9, y: 6 },
      { x: 9, y: 7 }, { x: 9, y: 8 }, { x: 9, y: 9 },
      { x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }, { x: 5, y: 9 },
      { x: 5, y: 10 }, { x: 5, y: 11 }, { x: 5, y: 12 },
      { x: 6, y: 12 }, { x: 7, y: 12 }, { x: 8, y: 12 },
      { x: 8, y: 13 }, { x: 8, y: 14 },
    ],
    theme: {
      bgColor: 0x2d1a1a,
      pathColor: 0x4a3030,
      accentColor: 0xff6b6b,
    },
    maxWaves: 10,
  },
  {
    id: 'desert',
    name: 'Desert Oasis',
    description: 'A treacherous path through sand dunes',
    difficulty: 'Medium',
    path: [
      { x: 0, y: 2 },
      { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 3, y: 2 }, { x: 4, y: 2 },
      { x: 5, y: 2 }, { x: 6, y: 2 }, { x: 7, y: 2 }, { x: 8, y: 2 },
      { x: 9, y: 2 }, { x: 10, y: 2 }, { x: 11, y: 2 }, { x: 12, y: 2 },
      { x: 12, y: 3 }, { x: 12, y: 4 }, { x: 12, y: 5 }, { x: 12, y: 6 },
      { x: 11, y: 6 }, { x: 10, y: 6 }, { x: 9, y: 6 }, { x: 8, y: 6 },
      { x: 7, y: 6 }, { x: 6, y: 6 }, { x: 5, y: 6 }, { x: 4, y: 6 },
      { x: 4, y: 7 }, { x: 4, y: 8 }, { x: 4, y: 9 }, { x: 4, y: 10 },
      { x: 5, y: 10 }, { x: 6, y: 10 }, { x: 7, y: 10 }, { x: 8, y: 10 },
      { x: 9, y: 10 }, { x: 10, y: 10 }, { x: 11, y: 10 }, { x: 12, y: 10 },
      { x: 12, y: 11 }, { x: 12, y: 12 }, { x: 12, y: 13 }, { x: 12, y: 14 },
    ],
    theme: {
      bgColor: 0x2d2a1a,
      pathColor: 0x4a4530,
      accentColor: 0xffeaa7,
    },
    maxWaves: 10,
  },
  {
    id: 'ice',
    name: 'Frozen Tundra',
    description: 'An icy path through the frozen wasteland',
    difficulty: 'Hard',
    path: [
      { x: 0, y: 0 },
      { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 },
      { x: 4, y: 1 }, { x: 4, y: 2 }, { x: 4, y: 3 }, { x: 4, y: 4 },
      { x: 3, y: 4 }, { x: 2, y: 4 }, { x: 1, y: 4 },
      { x: 1, y: 5 }, { x: 1, y: 6 }, { x: 1, y: 7 },
      { x: 2, y: 7 }, { x: 3, y: 7 }, { x: 4, y: 7 }, { x: 5, y: 7 }, { x: 6, y: 7 },
      { x: 7, y: 7 }, { x: 8, y: 7 }, { x: 9, y: 7 }, { x: 10, y: 7 },
      { x: 10, y: 8 }, { x: 10, y: 9 }, { x: 10, y: 10 },
      { x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 },
      { x: 6, y: 11 }, { x: 6, y: 12 }, { x: 6, y: 13 }, { x: 6, y: 14 },
    ],
    theme: {
      bgColor: 0x1a2a3a,
      pathColor: 0x3a4a5a,
      accentColor: 0x74b9ff,
    },
    maxWaves: 12,
  },
  {
    id: 'dungeon',
    name: 'Dark Dungeon',
    description: 'A maze-like path through the depths',
    difficulty: 'Hard',
    path: [
      { x: 7, y: 0 },
      { x: 7, y: 1 }, { x: 7, y: 2 }, { x: 7, y: 3 },
      { x: 8, y: 3 }, { x: 9, y: 3 }, { x: 10, y: 3 }, { x: 11, y: 3 }, { x: 12, y: 3 },
      { x: 12, y: 4 }, { x: 12, y: 5 }, { x: 12, y: 6 }, { x: 12, y: 7 },
      { x: 11, y: 7 }, { x: 10, y: 7 }, { x: 9, y: 7 }, { x: 8, y: 7 },
      { x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 }, { x: 4, y: 7 }, { x: 3, y: 7 },
      { x: 3, y: 8 }, { x: 3, y: 9 }, { x: 3, y: 10 }, { x: 3, y: 11 },
      { x: 4, y: 11 }, { x: 5, y: 11 }, { x: 6, y: 11 }, { x: 7, y: 11 },
      { x: 8, y: 11 }, { x: 9, y: 11 }, { x: 10, y: 11 }, { x: 11, y: 11 },
      { x: 11, y: 12 }, { x: 11, y: 13 }, { x: 11, y: 14 },
    ],
    theme: {
      bgColor: 0x1a1a1a,
      pathColor: 0x2a2a2a,
      accentColor: 0xa29bfe,
    },
    maxWaves: 15,
  },
];

// Tower definitions with upgrade levels
export interface TowerConfig {
  name: string;
  description: string;
  icon: string;
  cost: number;
  damage: number;
  range: number;
  attackSpeed: number;
  color: number;
  splash?: number;
  slowEffect?: number;
  slowDuration?: number;
  chainCount?: number;
  critChance?: number;
  critMultiplier?: number;
  upgradeCost: number[];
  upgradeDamage: number[];
  upgradeRange: number[];
}

export const TOWER_TYPES: Record<string, TowerConfig> = {
  arrow: {
    name: 'Arrow Tower',
    description: 'Fast attack, single target',
    icon: '🏹',
    cost: 50,
    damage: 10,
    range: 120,
    attackSpeed: 500,
    color: COLORS.arrow,
    critChance: 0.1,
    critMultiplier: 2,
    upgradeCost: [75, 120, 200],
    upgradeDamage: [15, 22, 35],
    upgradeRange: [130, 145, 165],
  },
  cannon: {
    name: 'Cannon Tower',
    description: 'Slow attack, splash damage',
    icon: '💣',
    cost: 100,
    damage: 25,
    range: 100,
    attackSpeed: 2000,
    color: COLORS.cannon,
    splash: 50,
    upgradeCost: [150, 250, 400],
    upgradeDamage: [40, 60, 100],
    upgradeRange: [110, 120, 135],
  },
  ice: {
    name: 'Ice Tower',
    description: 'Slows enemies in range',
    icon: '❄️',
    cost: 75,
    damage: 5,
    range: 100,
    attackSpeed: 1000,
    color: COLORS.ice,
    slowEffect: 0.5,
    slowDuration: 2000,
    upgradeCost: [100, 175, 300],
    upgradeDamage: [8, 12, 20],
    upgradeRange: [110, 120, 135],
  },
  lightning: {
    name: 'Lightning Tower',
    description: 'Chains to multiple enemies',
    icon: '⚡',
    cost: 150,
    damage: 15,
    range: 150,
    attackSpeed: 1500,
    color: COLORS.lightning,
    chainCount: 3,
    upgradeCost: [200, 350, 550],
    upgradeDamage: [22, 32, 50],
    upgradeRange: [160, 175, 200],
  },
  sniper: {
    name: 'Sniper Tower',
    description: 'Long range, high damage, slow',
    icon: '🎯',
    cost: 200,
    damage: 50,
    range: 200,
    attackSpeed: 3000,
    color: COLORS.sniper,
    critChance: 0.25,
    critMultiplier: 3,
    upgradeCost: [300, 500, 800],
    upgradeDamage: [80, 120, 200],
    upgradeRange: [220, 250, 300],
  },
};

// Enemy definitions
export interface EnemyConfig {
  name: string;
  description: string;
  icon: string;
  health: number;
  speed: number;
  reward: number;
  color: number;
  scale?: number;
  armor?: number;
  abilities?: string[];
}

export const ENEMY_TYPES: Record<string, EnemyConfig> = {
  shadow: {
    name: 'Shadow',
    description: 'Basic enemy unit',
    icon: '👤',
    health: 50,
    speed: 60,
    reward: 10,
    color: COLORS.shadow,
  },
  wisp: {
    name: 'Wisp',
    description: 'Fast moving enemy',
    icon: '👻',
    health: 30,
    speed: 120,
    reward: 15,
    color: COLORS.wisp,
    abilities: ['fast'],
  },
  golem: {
    name: 'Golem',
    description: 'Heavy armored enemy',
    icon: '🗿',
    health: 200,
    speed: 40,
    reward: 25,
    color: COLORS.golem,
    scale: 1.3,
    armor: 5,
  },
  ghost: {
    name: 'Ghost',
    description: 'Can phase through defenses',
    icon: '💀',
    health: 80,
    speed: 80,
    reward: 20,
    color: COLORS.ghost,
    abilities: ['phasing'],
  },
  dragon: {
    name: 'Dragon',
    description: 'Flying boss enemy',
    icon: '🐉',
    health: 500,
    speed: 50,
    reward: 150,
    color: COLORS.dragon,
    scale: 1.8,
    armor: 10,
    abilities: ['flying', 'boss'],
  },
  nightmare: {
    name: 'Nightmare',
    description: 'Powerful boss enemy',
    icon: '👹',
    health: 400,
    speed: 55,
    reward: 100,
    color: COLORS.nightmare,
    scale: 1.6,
    armor: 8,
    abilities: ['boss', 'regen'],
  },
};

// Wave definitions
export interface WaveConfig {
  enemies: { type: string; count: number; delay: number }[];
  isBossWave: boolean;
  bonusGold: number;
}

export const generateWave = (waveNumber: number): WaveConfig => {
  const isBossWave = waveNumber % 5 === 0;
  const baseCount = Math.floor(3 + waveNumber * 1.5);
  const bonusGold = Math.floor(waveNumber * 5);

  const enemies: { type: string; count: number; delay: number }[] = [];

  // Always have shadows
  enemies.push({ type: 'shadow', count: baseCount, delay: 1000 });

  // Add wisps from wave 2
  if (waveNumber >= 2) {
    const wispCount = Math.floor(baseCount * 0.3);
    if (wispCount > 0) {
      enemies.push({ type: 'wisp', count: wispCount, delay: 800 });
    }
  }

  // Add golems from wave 4
  if (waveNumber >= 4) {
    const golemCount = Math.floor(baseCount * 0.2);
    if (golemCount > 0) {
      enemies.push({ type: 'golem', count: golemCount, delay: 1500 });
    }
  }

  // Add ghosts from wave 7
  if (waveNumber >= 7) {
    const ghostCount = Math.floor(baseCount * 0.15);
    if (ghostCount > 0) {
      enemies.push({ type: 'ghost', count: ghostCount, delay: 1200 });
    }
  }

  // Boss wave
  if (isBossWave) {
    const bossType = waveNumber >= 10 ? 'dragon' : 'nightmare';
    enemies.push({ type: bossType, count: 1, delay: 2000 });
  }

  return { enemies, isBossWave, bonusGold };
};

// Game settings
export const GAME_SETTINGS = {
  startingGold: 250,
  startingLives: 25,
  waveDelay: 15000,
  sellRefundRate: 0.6,
  speedOptions: [1, 2, 3],
};

// Game state
export interface GameState {
  selectedMap: string;
  currentWave: number;
  gold: number;
  lives: number;
  score: number;
  towersPlaced: number;
  enemiesKilled: number;
}