// The enemy: red-flagged raiders that close on the brig, fire when they are
// near, and burn when their hull gives out. They appear on the horizon first
// as a sail, so the player always sees the fight coming.
import { ENEMY } from './config.js';
import { pick, between } from './random.js';

export function makeEnemy(rng, kindIndex) {
  const kind = ENEMY.kinds[kindIndex !== undefined ? kindIndex : Math.floor(rng() * ENEMY.kinds.length)];
  const edge = Math.floor(rng() * 4);
  const x = edge === 0 ? between(rng, 200, 1080) : edge === 1 ? 60 : edge === 2 ? 1220 : between(rng, 200, 1080);
  const y = edge === 0 ? 130 : edge === 1 ? between(rng, 200, 600) : edge === 2 ? between(rng, 200, 600) : 700;
  return {
    name: kind.name, sails: kind.sails, hull: kind.hull, maxHull: kind.hull,
    speed: kind.speed, reward: kind.reward,
    x, y, heading: rng() * Math.PI * 2, fireTimer: between(rng, 2, 4),
    sunk: false, burning: 0, fled: false,
  };
}

export function enemyStep(e, state, dt, rng) {
  if (e.sunk) {
    e.burning += dt;
    return;
  }
  const dx = state.ship.x - e.x;
  const dy = state.ship.y - e.y;
  const dist = Math.hypot(dx, dy) || 1;
  const want = Math.atan2(dy, dx);
  let d = want - e.heading;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  e.heading += Math.max(-1.4 * dt, Math.min(1.4 * dt, d));
  const closing = dist > 260 ? 1 : dist < 170 ? -0.5 : 0.2;
  e.x += Math.cos(e.heading) * e.speed * closing * dt;
  e.y += Math.sin(e.heading) * e.speed * closing * dt;
  e.x = Math.max(40, Math.min(1240, e.x));
  e.y = Math.max(110, Math.min(740, e.y));
  e.fireTimer -= dt;
  if (e.fireTimer <= 0 && dist < 380) {
    e.fireTimer = 3.4 + rng() * 1.6;
    e.firing = true;
    const spread = 10 + state.heel * 0.4;
    state.hull -= Math.max(2, Math.round(9 - spread * 0.12));
    state.shipHitFlash = 1;
    if (state.hull <= 0) {
      state.hull = 0;
      state.mode = 'over';
      state.overReason = 'HULL BREACHED — 3 holes, ' + state.lostGold + ' gold lost, wind was against you';
    }
  } else {
    e.firing = false;
  }
  if (e.hull <= 0 && !e.sunk) {
    e.sunk = true;
    e.burning = 0;
    state.kills += 1;
    state.gold += e.reward;
    state.profit += e.reward;
    state.ledger.push({ kind: 'loot', text: 'Took the ' + e.name + ' — prize ' + e.reward + 'g', gold: e.reward });
    const bonus = 2 + Math.floor(rng() * 3);
    state.cargo.cacao += bonus;
    state.ledger.push({ kind: 'loot', text: 'Stripped ' + bonus + ' cacao from her hold', gold: 0 });
  }
}
