# Tower Defense Game - Specification

## Concept & Vision

A stylized pixel-art tower defense game with a mystical forest theme. Players defend an ancient crystal from waves of shadow creatures using elemental towers. The aesthetic combines dark, moody backgrounds with vibrant neon-like projectiles and effects. The game feels strategic yet accessible—quick rounds, satisfying feedback, and visible progression.

## Design Language

### Aesthetic Direction
Dark fantasy pixel art with glowing magical effects. Think "dark forest at night with magical fireflies and mystical energy". Grid-based gameplay with organic, hand-drawn feeling elements layered on top.

### Color Palette
- **Primary Background**: `#1a1a2e` (deep navy)
- **Secondary Background**: `#16213e` (dark blue)
- **Path Color**: `#2d3a4a` (muted slate)
- **Grass/Terrain**: `#1e3a2f` (dark forest green)
- **UI Panel**: `#0f0f23` (near black)
- **Gold/Currency**: `#ffd700` (bright gold)
- **Health**: `#ff4757` (vibrant red)
- **Tower Colors**:
  - Arrow Tower: `#4ecdc4` (teal)
  - Cannon Tower: `#ff6b6b` (coral red)
  - Ice Tower: `#74b9ff` (ice blue)
  - Lightning Tower: `#a29bfe` (electric purple)
- **Enemy Colors**:
  - Basic: `#95a5a6` (gray shadow)
  - Fast: `#e74c3c` (red tint)
  - Tank: `#8e44ad` (purple)
  - Boss: `#f39c12` (orange/gold)

### Typography
- **Primary Font**: "Press Start 2P" (Google Fonts) - for titles, UI labels
- **Secondary Font**: "Lato" (Google Fonts) - for readable body text
- **Font Sizes**: Title 24px, UI labels 12px, body 10px

### Spatial System
- Game canvas: 800x600 pixels
- Grid cell size: 40x40 pixels (20x15 grid)
- UI panel: right side, 200px width
- Consistent 8px/16px padding in UI elements

### Motion Philosophy
- Projectiles: fast, linear movement with trailing particles
- Tower placement: gentle bounce-in animation
- Enemy death: quick fade + particle burst
- UI interactions: subtle scale on hover (1.05x)
- Wave announcements: slide-in from top with bounce

### Visual Assets
- All graphics rendered programmatically (Phaser graphics/shapes)
- Particle systems for projectile trails, explosions, ice shards
- Glow effects using additive blending on sprites

## Layout & Structure

### Screen Flow
1. **Boot Scene**: Loading bar with logo
2. **Menu Scene**: Title, "Start Game" button, wave high score display
3. **Game Scene**: Main gameplay with HUD overlay
4. **GameOver Scene**: Stats display, "Play Again" button

### Game Scene Layout
```
+---------------------------+--------+
|                           |        |
|     GAME AREA             |  UI    |
|     (600x600)             | PANEL  |
|     - Grid placement      | (200)  |
|     - Enemies path        | - Gold |
|     - Towers              | - Wave |
|     - Projectiles         | - Lives|
|                           | - Tower|
|                           |  Select|
+---------------------------+--------+
```

### Path Design
S-shaped path from left edge to right edge (entrance to crystal):
- Entry point: left side, middle
- Path curves down, then up, then down again
- Exit point: right side (crystal location)

## Features & Interactions

### Core Mechanics

**Tower Placement**
- Click tower in UI panel to select
- Valid placement cells highlight green on hover
- Invalid cells (path, occupied, insufficient gold) highlight red
- Click to place, deducts gold, tower appears with bounce animation
- Right-click or ESC to cancel selection

**Tower Types**
1. **Arrow Tower** - Cost: 50g
   - Fast attack speed, single target
   - Range: 120px
   - Damage: 10
   - Attack speed: 0.5s

2. **Cannon Tower** - Cost: 100g
   - Slow attack, splash damage (50px radius)
   - Range: 100px
   - Damage: 25
   - Attack speed: 2s

3. **Ice Tower** - Cost: 75g
   - Slows enemies, single target
   - Range: 100px
   - Damage: 5
   - Attack speed: 1s
   - Slow effect: 50% for 2s

4. **Lightning Tower** - Cost: 150g
   - Chains to 3 enemies
   - Range: 150px
   - Damage: 15
   - Attack speed: 1.5s

**Enemy Types**
1. **Shadow** - 50 HP, speed 60, reward 10g
2. **Wisp** - 30 HP, speed 120, reward 15g (fast)
3. **Golem** - 150 HP, speed 40, reward 25g (tank)
4. **Nightmare** - 300 HP, speed 50, reward 100g (boss, every 5 waves)

**Wave System**
- Wave 1: 5 shadows
- Each wave: +2 enemies, increasing mix of types
- Every 5th wave: Boss + regular enemies
- 10 second delay between waves
- Auto-start if player is ready

**Economy**
- Starting gold: 200
- Enemy kills award gold
- Selling towers: 50% refund
- Interest: none (keep it simple)

**Lives & Losing**
- Starting lives: 20
- Each enemy reaching crystal: -1 life
- 0 lives = game over

### UI Interactions

**Tower Panel (right side)**
- 4 tower buttons with icon + cost
- Grayed out if can't afford
- Selected tower has glowing border
- Hover shows tower stats tooltip

**Top HUD**
- Gold counter with coin icon
- Wave counter (current/total or current)
- Lives counter with heart icon

**In-game**
- Selected tower range indicator (semi-transparent circle)
- Enemy health bars above each enemy
- Projectile trails
- Damage numbers (floating up, fade out)

### Edge Cases
- Clicking invalid placement: brief shake feedback, no placement
- No gold for any tower: UI shows "Need more gold!" message
- All enemies cleared before wave ends: auto-trigger next wave countdown
- Pausing: ESC key pauses, overlay appears with resume/quit options

## Component Inventory

### Tower Button
- States: default (dark bg), hover (lighter), selected (glow border), disabled (grayed, no hover effect)
- Icon: colored circle with tower symbol
- Cost: gold amount below icon

### Tower Entity (on grid)
- Base: colored square matching type
- Top: decorative element (cannon barrel, crystal, etc.)
- Range indicator: shown when selected/hovering (circle outline)

### Enemy Entity
- Shape: circle or rectangle depending on type
- Color: matches enemy type
- Health bar: above enemy, green to red gradient based on HP %
- Shadow beneath for grounding

### Projectile
- Shape: small circle with motion trail
- Color matches tower type
- Trail: fading copies behind

### HUD Elements
- Icon + text pairs for gold, lives, wave
- Semi-transparent dark background panels

### Wave Announcement
- Large text "WAVE X" slides in from top
- Bounces, then fades after 1.5s

## Technical Approach

### Stack
- **Phaser 3.70+** (latest stable)
- **TypeScript** for type safety
- **Vite** for fast dev server and bundling
- **No external asset files** - all graphics generated procedurally

### Architecture
```
src/
├── main.ts           # Game entry point
├── config.ts         # Game configuration constants
├── scenes/
│   ├── BootScene.ts
│   ├── MenuScene.ts
│   ├── GameScene.ts
│   └── GameOverScene.ts
├── entities/
│   ├── Tower.ts
│   ├── Enemy.ts
│   └── Projectile.ts
├── systems/
│   ├── GridManager.ts
│   ├── WaveManager.ts
│   └── EconomyManager.ts
├── ui/
│   ├── TowerPanel.ts
│   ├── HUD.ts
│   └── Tooltip.ts
└── utils/
    └── constants.ts
```

### Key Implementation Details

**Grid System**
- 2D array for grid state (empty, path, tower)
- Path cells defined as coordinate array
- Towers snap to grid center

**Enemy Pathfinding**
- Pre-defined path as array of waypoints
- Enemies follow waypoints with lerp movement
- Reached end = damage to crystal, remove enemy

**Targeting System**
- Towers scan for enemies in range
- "First" targeting (closest to exit) as default
- Re-target when current target dies or exits range

**Collision/Detection**
- Distance-based (no physics engine needed)
- Check each frame for projectile-enemy collisions
- Splash damage: enemies within radius of impact

### Build & Run
```bash
npm install
npm run dev    # Development server
npm run build  # Production build
```

Game runs in browser at `http://localhost:5173` (Vite default).