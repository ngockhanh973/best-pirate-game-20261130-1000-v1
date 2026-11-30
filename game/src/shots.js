// Shot staging: each screenshot is a real game state, built by the same rules
// the player meets, then painted by the same renderer. A seed makes the wind
// and the swell repeat, so the same shot always looks the same.
import { freshState, startVoyage } from './world.js';
import { makeEnemy } from './enemy.js';
import { reloadSeconds } from './crew.js';
import { PORTS } from './config.js';

function setSea(state, windDir, windSpeed, clock) {
  state.wind.dir = windDir;
  state.wind.speed = windSpeed;
  state.swell.clock = clock;
  state.clock = clock;
}

function addEnemy(state, x, y, kindIndex, hull) {
  const e = makeEnemy(state.rng, kindIndex);
  e.x = x; e.y = y; e.heading = Math.PI * 0.8;
  if (hull !== undefined) { e.hull = hull; e.maxHull = hull; }
  state.enemies.push(e);
  return e;
}

// The title frame: brig at anchor off Copperlaw, a red sail on the horizon.
export function stageStart(state) {
  setSea(state, -Math.PI * 0.75, 12, 6);
  state.ship.x = 560; state.ship.y = 650; state.ship.heading = -Math.PI / 2;
  state.heel = 5;
  addEnemy(state, 960, 210, 0);
  state.route = [{ x: 150, y: 640 }, { x: 300, y: 600 }, { x: 560, y: 650 }];
  return 'title';
}

// Mid-voyage thesis: laden, heeled, wind across the beam, arc on the water.
export function stagePlay(state) {
  startVoyage(state);
  state.message = '';
  state.messageTimer = 0;
  setSea(state, -Math.PI * 0.6, 15, 42);
  state.ship.x = 560; state.ship.y = 430; state.ship.heading = -0.5;
  state.cargo = { cacao: 10, powder: 6 };
  // Ledger reconciles: 600 start −420 buy +656 sell +320 prize = 1,156 gold;
  // profit counts the gains only: 656 + 320 = 976. Cargo: 10 bought −8 sold
  // +8 stripped from the prize = 10 in the hold.
  state.gold = 1156; state.profit = 976; state.hull = 78; state.kills = 1;
  state.crew = 18;
  state.reloadSecs = reloadSeconds(state);
  state.heel = 19;
  state.swellLift = 4;
  state.route = [
    { x: 150, y: 640 }, { x: 280, y: 580 }, { x: 400, y: 540 },
    { x: 470, y: 500 }, { x: 560, y: 430 },
  ];
  state.visited = ['Copperlaw Reach', 'Gullrest'];
  addEnemy(state, 920, 230, 1);
  state.ledger.push({ kind: 'buy', text: 'Bought 10 cacao at Copperlaw Reach', gold: -420 });
  state.ledger.push({ kind: 'sell', text: 'Sold 8 cacao at Gullrest', gold: 656 });
  state.ledger.push({ kind: 'loot', text: 'Took the Red Lugger — prize 320g', gold: 320 });
  state.ledger.push({ kind: 'loot', text: 'Stripped 8 cacao from her hold', gold: 0 });
  return 'play';
}

// At the dock: three choices, prices and tradeoffs on the table.
export function stageDecision(state) {
  state.mode = 'port';
  setSea(state, -Math.PI * 0.5, 11, 18);
  state.port = PORTS[1];
  state.ship.x = 270; state.ship.y = 690;
  // Ledger reconciles: 600 start −252 buy +492 sell +320 prize = 1,160 gold;
  // profit 492 + 320 = 812. Hold: 6 cacao bought, 6 sold — empty of cacao,
  // 4 powder left, 4t of ballast, so 12 fresh crates fit exactly to 40t.
  state.gold = 1160; state.profit = 812;
  state.cargo = { cacao: 0, powder: 4 }; state.crew = 12;
  state.reloadSecs = reloadSeconds(state);
  state.hull = 84; state.heel = 5;
  state.visited = ['Copperlaw Reach', 'Gullrest', 'Saltspire'];
  state.route = [{ x: 150, y: 640 }, { x: 400, y: 400 }, { x: 1120, y: 210 }];
  state.ledger.push({ kind: 'buy', text: 'Bought 6 cacao at Copperlaw Reach', gold: -252 });
  state.ledger.push({ kind: 'sell', text: 'Sold 6 cacao at Gullrest', gold: 492 });
  state.ledger.push({ kind: 'loot', text: 'Took the Red Lugger — prize 320g', gold: 320 });
  return 'port';
}

// The broadside gone wrong: hull 31%, the lugger burning, the callout live.
export function stageBattle(state) {
  startVoyage(state);
  state.message = '';
  state.messageTimer = 0;
  setSea(state, Math.PI * 0.7, 17, 58);
  state.ship.x = 560; state.ship.y = 440; state.ship.heading = -0.35;
  // Ledger reconciles: 600 start −630 buy +328 sell +320 prize −160 dump = 458.
  // Cargo: 15 bought −4 sold −4 dumped +4 stripped = 11 crates, 2 kegs = 35t.
  state.cargo = { cacao: 11, powder: 2 };
  state.gold = 458; state.profit = 648; state.hull = 31; state.kills = 1; state.crew = 14;
  state.reloadSecs = reloadSeconds(state);
  state.heel = 24; state.swellLift = 7;
  state.dumped = 4;
  state.visited = ['Copperlaw Reach', 'Gullrest'];
  const burning = addEnemy(state, 820, 330, 0, 70);
  burning.sunk = true; burning.burning = 1.2; burning.hull = 0;
  addEnemy(state, 960, 260, 1, 90);
  state.route = [
    { x: 150, y: 640 }, { x: 300, y: 560 }, { x: 420, y: 520 }, { x: 560, y: 440 },
  ];
  state.ledger.push({ kind: 'buy', text: 'Bought 15 cacao at Copperlaw Reach', gold: -630 });
  state.ledger.push({ kind: 'sell', text: 'Sold 4 cacao at Gullrest', gold: 328 });
  state.ledger.push({ kind: 'loot', text: 'Took the Red Lugger — prize 320g', gold: 320 });
  state.ledger.push({ kind: 'loot', text: 'Stripped 4 cacao from her hold', gold: 0 });
  state.ledger.push({ kind: 'dump', text: 'Dumped 4 cacao to level the guns', gold: -160 });
  return 'play';
}

// The tally after the hull gives out: real ledger, real losses, next choices.
export function stageEnd(state) {
  state.mode = 'over';
  setSea(state, -Math.PI * 0.8, 13, 74);
  // Ledger reconciles: 600 start −420 +656 +320 +430 +606 −120 −160 = 1,912.
  // The debrief shows the last 6 rows; the −420 buy is the 7th, off the page.
  state.gold = 1912; state.hull = 0; state.kills = 2; state.crew = 14;
  state.lostGold = 2400; state.dumped = 4;
  state.overReason = 'HULL BREACHED — 3 holes, 2,400 gold lost, wind was against you';
  state.visited = ['Copperlaw Reach', 'Gullrest', 'Saltspire', 'Blacktide Quay'];
  state.ledger.push({ kind: 'buy', text: 'Bought 10 cacao at Copperlaw Reach', gold: -420 });
  state.ledger.push({ kind: 'sell', text: 'Sold 8 cacao at Gullrest', gold: 656 });
  state.ledger.push({ kind: 'loot', text: 'Took the Red Lugger — prize 320g', gold: 320 });
  state.ledger.push({ kind: 'loot', text: 'Took the Crimson Sloop — prize 430g', gold: 430 });
  state.ledger.push({ kind: 'sell', text: 'Sold 6 cacao at Blacktide Quay', gold: 606 });
  state.ledger.push({ kind: 'hire', text: 'Hired 6 hands at Gullrest', gold: -120 });
  state.ledger.push({ kind: 'dump', text: 'Dumped 4 cacao to level the guns', gold: -160 });
  state.route = [
    { x: 150, y: 640 }, { x: 320, y: 520 }, { x: 640, y: 120 },
    { x: 900, y: 300 }, { x: 1150, y: 640 },
  ];
  return 'over';
}

export function stageShot(name, state) {
  const fresh = freshState(state.seed);
  const mode = name === 'play' ? stagePlay(fresh)
    : name === 'decision' ? stageDecision(fresh)
    : name === 'battle' ? stageBattle(fresh)
    : name === 'end' ? stageEnd(fresh)
    : stageStart(fresh);
  return { state: fresh, screen: mode };
}
