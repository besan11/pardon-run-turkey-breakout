// PARDON RUN — config.js
// One job: every tunable number, every stage's identity, and the palette.
// Nothing here draws, moves, or sounds; it only declares what the game is.

export const VIEW = { w: 1280, h: 720, groundY: 600 };

export const PALETTE = {
  skyFarm: ['#ffd9a0', '#ffb36b', '#ff9a4d'],
  skyHen: ['#e8a56b', '#c97e4e', '#8a5a3b'],
  skyKitchen: ['#f7d9a8', '#e8b06a', '#c98a4e'],
  skyPantry: ['#d9b380', '#a67c52', '#6b4a2f'],
  skyForest: ['#1d2b4a', '#2c3e5e', '#16213a'],
  ground: '#7a4a21',
  grass: '#5d7a3a',
  gold: '#f4c542',
  orange: '#e8862e',
  brown: '#6b3a1a',
  cream: '#fff3d6',
  danger: '#c0392b',
};

// Five escapes, one turkey. Each stage has its own verb, its own hunter,
// its own goal — that variety is the game.
export const STAGES = [
  {
    id: 1, key: 'farmyard', name: 'FARMYARD DASH', verb: 'RUN',
    tag: 'Outrun the farmer — jump the fences, slide the gates',
    goal: 600, goalLabel: '600 m to the barn door',
    speed: 300, speedMax: 460, ramp: 0.35,
    sky: 'skyFarm', hazards: ['fence', 'haybale', 'gate', 'puddle'],
    pickups: ['corn', 'corn', 'feather'],
    farmerMode: 'chase', gapStart: 70, gapDrain: 4, // fair: corn buys time back
  },
  {
    id: 2, key: 'henhouse', name: 'HENHOUSE HIDE', verb: 'HIDE',
    tag: 'Sneak past the farmer — hide in the hay when his lamp turns',
    goal: 1, goalLabel: 'Reach the coop door unseen',
    speed: 230, speedMax: 230, ramp: 0,
    sky: 'skyHen', hazards: ['lantern', 'bucket'],
    pickups: ['corn', 'feather'],
    farmerMode: 'patrol', gapStart: 100, gapDrain: 0,
    arena: true,
  },
  {
    id: 3, key: 'kitchen', name: 'KITCHEN GAUNTLET', verb: 'DODGE',
    tag: 'Dodge the carving knives — mind the ovens, mind the cook',
    goal: 500, goalLabel: '500 m to the pantry door',
    speed: 320, speedMax: 500, ramp: 0.45,
    sky: 'skyKitchen', hazards: ['knife', 'oven', 'pot', 'cleaver'],
    pickups: ['corn', 'corn', 'feather', 'heart'],
    farmerMode: 'chase', gapStart: 70, gapDrain: 5, // kitchen presses harder than the farmyard
  },
  {
    id: 4, key: 'pantry', name: 'PANTRY SCRAMBLE', verb: 'COLLECT',
    tag: 'Find 5 corn keys before the cat finds you — 60 seconds',
    goal: 5, goalLabel: '5 corn keys to unlock the door',
    speed: 250, speedMax: 250, ramp: 0,
    sky: 'skyPantry', hazards: ['cat', 'crate', 'jar'],
    pickups: ['key', 'corn', 'feather'],
    farmerMode: 'cat', gapStart: 100, gapDrain: 0,
    arena: true, timer: 60,
  },
  {
    id: 5, key: 'forest', name: 'FOREST FREEDOM', verb: 'ESCAPE',
    tag: 'Final sprint — dodge the snares, face the farmer at the gate',
    goal: 700, goalLabel: '700 m to the pardon gate',
    speed: 360, speedMax: 560, ramp: 0.5,
    sky: 'skyForest', hazards: ['snare', 'log', 'net', 'branch'],
    pickups: ['corn', 'feather', 'heart'],
    farmerMode: 'corner', gapStart: 80, gapDrain: 6, // the finale is the hardest chase
  },
];

export const TURKEY = {
  x: 360, w: 74, h: 62, jumpV: 980, gravity: 2600,
  slideTime: 0.55, hideTime: 0.4, maxLives: 3, staminaMax: 100,
  sprintDrain: 26, staminaRegen: 18,
};

export const FARMER = {
  w: 92, h: 128, chaseSpeed: 330, lungeSpeed: 720,
  visionRange: 420, visionHalfAngle: 0.5, patrolSpeed: 110,
};

export const SCORE = {
  corn: 25, goldenCorn: 100, key: 150, meter: 2,
  stageBonus: 500, timeBonusPerSec: 10, lifeBonus: 250,
};

export const TUNING = {
  hitInvuln: 1.6, gapCornGain: 9, gapHitLoss: 16, gapNearMiss: 3,
  spawnMin: 0.85, spawnMax: 1.6, knifeFallSpeed: 520,
  ovenBlastPeriod: 2.4, catPounceRange: 150, finaleLunges: 3,
};
