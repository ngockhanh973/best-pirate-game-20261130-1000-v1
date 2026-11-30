// Cannon: a broadside is a curve drawn on the water, not a straight line.
// The arc bends with the heel — a heeled ship throws her shot high and wide,
// so the visible arc in the game is the honest spread of the next volley.
import { CANNON } from './config.js';

export function makeGuns() {
  return { balls: [], reload: 0, fired: 0, hits: 0 };
}

// Where the next volley will actually go: an arc whose bend grows with heel.
export function aimArc(ship, heelDeg, targetX, targetY) {
  const bend = (heelDeg / 28) * 46;
  const mx = (ship.x + targetX) / 2;
  const my = (ship.y + targetY) / 2 - bend;
  const dx = targetX - ship.x;
  const dy = targetY - ship.y;
  const dist = Math.hypot(dx, dy);
  const spread = 26 + heelDeg * 2.2;
  return { mx, my, bend, dist, spread, inRange: dist <= CANNON.range };
}

export function fireBroadside(state, guns, target) {
  if (guns.reload > 0) return { ok: false, why: 'Reloading' };
  if (state.cargo.powder < 1) return { ok: false, why: 'No powder — buy powder at a port' };
  if (!target) return { ok: false, why: 'No enemy in range' };
  state.cargo.powder -= 1;
  guns.reload = state.reloadSecs;
  guns.fired += 1;
  const arc = aimArc(state.ship, state.heel, target.x, target.y);
  for (let i = 0; i < 3; i += 1) {
    const off = (i - 1) * arc.spread * 0.5;
    guns.balls.push({
      x: state.ship.x, y: state.ship.y, t: 0,
      tx: target.x + off, ty: target.y + off * 0.4,
      mx: arc.mx + off, my: arc.my, life: 0.9, hit: false,
    });
  }
  return { ok: true, arc };
}

export function ballsStep(guns, dt, enemies, onHit) {
  for (const b of guns.balls) {
    b.t += dt / b.life;
    if (b.t >= 1) {
      b.done = true;
      for (const e of enemies) {
        if (!e.sunk && Math.hypot(e.x - b.tx, e.y - b.ty) < 46) {
          e.hull -= CANNON.damage;
          guns.hits += 1;
          onHit(e);
        }
      }
    }
  }
  guns.balls = guns.balls.filter((b) => !b.done);
}

export function ballPos(b) {
  const t = Math.min(1, Math.max(0, b.t));
  const u = 1 - t;
  return {
    x: u * u * b.x + 2 * u * t * b.mx + t * t * b.tx,
    y: u * u * b.y + 2 * u * t * b.my + t * t * b.ty,
  };
}
