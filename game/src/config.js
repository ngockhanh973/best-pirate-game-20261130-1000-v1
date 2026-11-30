// TIDEWRAKE — the numbers that tune the whole voyage. One place, no magic
// literals scattered through the other systems: every file below reads from here.
export const CANVAS = { width: 1280, height: 800 };

export const PALETTE = {
  seaDeep: '#0e3a40',
  seaMid: '#14655f',
  seaLight: '#2e8b7a',
  sunGold: '#f2a33c',
  ember: '#c0392b',
  parch: '#f3e6c8',
  parchDark: '#e2cf9f',
  ink: '#14232b',
  foam: '#eaf3ec',
  rope: '#8a6b45',
};

export const FONTS = {
  display: 'Georgia, "Times New Roman", serif',
  body: 'system-ui, -apple-system, "Segoe UI", sans-serif',
};

export const SHIP = {
  name: 'Brine Meridian',
  captain: 'Ilsa Karrow',
  homePort: 'Copperlaw Reach',
  maxHull: 100,
  baseSpeed: 150,
  turnRate: 1.9,
  maxCargoWeight: 40,
  startGold: 600,
  startCrew: 12,
  startCacao: 4,
  startPowder: 6,
  victoryGold: 5000,
};

// Six rival ports around the chart. buy = what a crate/keg costs here, sell = what it fetches.
export const PORTS = [
  { id: 'copperlaw', name: 'Copperlaw Reach', x: 150, y: 640, cacaoBuy: 42, cacaoSell: 88, powderBuy: 26, crewWage: 60 },
  { id: 'saltspire', name: 'Saltspire', x: 1180, y: 180, cacaoBuy: 38, cacaoSell: 96, powderBuy: 24, crewWage: 55 },
  { id: 'gullrest', name: 'Gullrest', x: 640, y: 175, cacaoBuy: 48, cacaoSell: 82, powderBuy: 30, crewWage: 70 },
  { id: 'blacktide', name: 'Blacktide Quay', x: 1150, y: 640, cacaoBuy: 36, cacaoSell: 101, powderBuy: 22, crewWage: 65 },
  { id: 'marrow', name: 'Marrow Cay', x: 120, y: 170, cacaoBuy: 52, cacaoSell: 79, powderBuy: 28, crewWage: 50 },
  { id: 'wreckbell', name: 'Wreckbell Sound', x: 660, y: 650, cacaoBuy: 44, cacaoSell: 92, powderBuy: 27, crewWage: 62 },
];

export const CARGO = {
  cacao: { label: 'CACAO', unit: 'crates', weight: 3, heelPerUnit: 1.1 },
  powder: { label: 'POWDER', unit: 'kegs', weight: 1, heelPerUnit: 0.2 },
};

export const CREW = { hireBatch: 6, reloadBase: 3.4, reloadPerHand: 0.11, reloadFloor: 1.1, wagePerHand: 8 };

export const CANNON = { range: 460, ballSpeed: 520, damage: 26, enemyDamage: 9, reloadPenaltyHeel: 0.06 };

export const ENEMY = {
  kinds: [
    { name: 'Red Lugger', sails: 2, hull: 70, speed: 110, reward: 320 },
    { name: 'Crimson Sloop', sails: 2, hull: 90, speed: 125, reward: 430 },
    { name: 'Scarlet Brig', sails: 3, hull: 120, speed: 100, reward: 610 },
  ],
};

export const WIND = { minSpeed: 8, maxSpeed: 19, drift: 0.05, gustEvery: 9 };

export const SWELL = { height: 9, period: 2.6, speed: 0.55 };
