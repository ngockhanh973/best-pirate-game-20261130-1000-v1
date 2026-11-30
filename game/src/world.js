// The world holds one voyage: the ship, the wind, the sea, the enemies, the
// ledger. step() moves everything one frame; the screens (title, port, over,
// win) are just modes of this same state.
import { SHIP, PORTS } from './config.js';
import { makeRng, pick, between } from './random.js';
import { makeWind, windStep, windFactor } from './wind.js';
import { makeSwell, swellStep, swellHeightAt, swellSlopeAt } from './swell.js';
import { heelDegrees, loadSpeedFactor, dumpCargo } from './ballast.js';
import { reloadSeconds } from './crew.js';
import { makeGuns, fireBroadside, ballsStep } from './cannon.js';
import { makeEnemy, enemyStep } from './enemy.js';
import { portAt } from './ports.js';

export function freshState(seed) {
  const rng = makeRng(seed || 7);
  const home = PORTS[0];
  return {
    seed: seed || 7, rng,
    mode: 'title', clock: 0, paused: false,
    gold: SHIP.startGold, startGold: SHIP.startGold, profit: 0,
    hull: SHIP.maxHull, maxHull: SHIP.maxHull,
    crew: SHIP.startCrew, cargo: { cacao: SHIP.startCacao, powder: SHIP.startPowder },
    ship: { x: home.x + 90, y: home.y - 40, heading: -Math.PI / 2, speed: 0 },
    heel: 4, swellLift: 0, reloadSecs: reloadSeconds({ crew: SHIP.startCrew }),
    wind: makeWind(rng), swell: makeSwell(rng),
    guns: makeGuns(), enemies: [], spawnTimer: 6,
    port: null, route: [{ x: home.x, y: home.y }], routeTimer: 0,
    ledger: [{ kind: 'start', text: 'Left Copperlaw Reach with ' + SHIP.startCacao + ' cacao', gold: 0 }],
    kills: 0, dumped: 0, lostGold: 2400, visited: ['Copperlaw Reach'],
    message: '', messageTimer: 0, shipHitFlash: 0,
    best: 0, overReason: '', heelHistory: [], windHistory: [],
  };
}

export function nearestEnemy(state) {
  let best = null;
  let bestD = 1e9;
  for (const e of state.enemies) {
    if (e.sunk) continue;
    const d = Math.hypot(e.x - state.ship.x, e.y - state.ship.y);
    if (d < bestD) { bestD = d; best = e; }
  }
  return bestD < 420 ? best : null;
}

export function say(state, text) {
  state.message = text;
  state.messageTimer = 4;
}

export function step(state, input, dt) {
  if (state.paused || state.mode === 'title') return;
  if (state.mode === 'port' || state.mode === 'over' || state.mode === 'win') {
    state.clock += dt;
    return;
  }
  state.clock += dt;
  const rng = state.rng;
  windStep(state.wind, dt, rng, state.clock);
  swellStep(state.swell, dt);
  state.reloadSecs = reloadSeconds(state);
  if (state.guns.reload > 0) state.guns.reload -= dt;
  if (state.messageTimer > 0) state.messageTimer -= dt;
  if (state.shipHitFlash > 0) state.shipHitFlash -= dt * 2;

  const ship = state.ship;
  const turn = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  ship.heading += turn * 1.9 * dt;
  const drive = (input.up ? 1 : 0) + (input.down ? -0.55 : 0);
  // Wind lives in compass space (0 = north, clockwise); the helm works in
  // canvas angles, so the wind the sails feel is the toward-direction.
  const wf = windFactor(ship.heading, state.wind.dir + Math.PI / 2);
  const target = drive * SHIP.baseSpeed * (0.35 + wf * 0.75) * loadSpeedFactor(state) * (state.wind.speed / 13);
  ship.speed += (target - ship.speed) * Math.min(1, dt * 1.6);
  ship.x += Math.cos(ship.heading) * ship.speed * dt;
  ship.y += Math.sin(ship.heading) * ship.speed * dt;
  ship.x = Math.max(56, Math.min(1224, ship.x));
  ship.y = Math.max(120, Math.min(744, ship.y));

  const slope = swellSlopeAt(state.swell, ship.x, ship.y, ship.heading);
  state.heel = heelDegrees(state, slope);
  state.swellLift = swellHeightAt(state.swell, ship.x, ship.y);
  if (Math.floor(state.clock * 2) !== Math.floor((state.clock - dt) * 2)) {
    state.heelHistory.push(Math.round(state.heel));
    state.windHistory.push(Math.round(state.wind.speed));
    if (state.heelHistory.length > 48) { state.heelHistory.shift(); state.windHistory.shift(); }
  }
  state.routeTimer += dt;
  if (state.routeTimer > 1.2) {
    state.routeTimer = 0;
    const last = state.route[state.route.length - 1];
    if (Math.hypot(last.x - ship.x, last.y - ship.y) > 46) state.route.push({ x: Math.round(ship.x), y: Math.round(ship.y) });
  }

  if (input.fire) {
    input.fire = false;
    const res = fireBroadside(state, state.guns, nearestEnemy(state));
    if (!res.ok) say(state, res.why);
  }
  if (input.dump) {
    input.dump = false;
    const n = dumpCargo(state, 4);
    say(state, n > 0 ? 'Dumped ' + n + ' cacao — the guns level out' : 'Hold is empty — nothing to dump');
  }
  ballsStep(state.guns, dt, state.enemies, () => {});

  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0 && state.enemies.filter((e) => !e.sunk).length < 2) {
    state.spawnTimer = 14 + rng() * 10;
    const e = makeEnemy(rng);
    state.enemies.push(e);
    say(state, 'Sail on the horizon — a ' + e.name + '!');
  }
  for (const e of state.enemies) enemyStep(e, state, dt, rng);
  state.enemies = state.enemies.filter((e) => !e.sunk || e.burning < 6);

  const p = portAt(state, ship.x, ship.y);
  if (p && Math.abs(ship.speed) < 40) {
    state.mode = 'port';
    state.port = p;
    ship.speed = 0;
    if (!state.visited.includes(p.name)) state.visited.push(p.name);
    state.route.push({ x: p.x, y: p.y });
  }
  if (state.gold >= SHIP.victoryGold && state.mode === 'play') {
    state.mode = 'win';
    state.best = state.gold;
  }
  if (state.mode === 'over') {
    state.lostGold = Math.max(0, state.gold - 0);
  }
}

export function leavePort(state) {
  state.mode = 'play';
  state.port = null;
  state.ship.x = Math.max(70, Math.min(1210, state.ship.x + 90));
  say(state, 'Under way — mind the wind');
}

export function startVoyage(state) {
  state.mode = 'play';
  say(state, 'Under way from Copperlaw Reach');
}
