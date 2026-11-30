// Ballast is the game's one big idea: cargo IS ballast. Every crate and keg
// below deck pulls the hull down on one side, so a laden brig heels over and
// her guns point at the sky instead of the enemy. Dump cargo and she rights
// herself — but the gold goes over the side with it.
import { CARGO, SHIP } from './config.js';

export function cargoWeight(state) {
  return state.cargo.cacao * CARGO.cacao.weight + state.cargo.powder * CARGO.powder.weight;
}

export function heelDegrees(state, swellSlope) {
  const load = cargoWeight(state) / SHIP.maxCargoWeight;
  const loadHeel = load * 16;
  const waveHeel = swellSlope * 9;
  const heel = loadHeel + waveHeel + 2;
  return Math.max(0, Math.min(28, heel));
}

export function ballastGauge(state) {
  const w = cargoWeight(state);
  return { weight: w, max: SHIP.maxCargoWeight, pct: Math.round((w / SHIP.maxCargoWeight) * 100) };
}

// Speed cost of a heavy hold: a full hold sails at barely half speed.
export function loadSpeedFactor(state) {
  return 1 - (cargoWeight(state) / SHIP.maxCargoWeight) * 0.45;
}

// Throw `crates` of cacao over the side. Returns what was actually dumped.
export function dumpCargo(state, crates) {
  const n = Math.min(crates, state.cargo.cacao);
  state.cargo.cacao -= n;
  state.dumped = (state.dumped || 0) + n;
  state.ledger.push({ kind: 'dump', text: 'Dumped ' + n + ' cacao to level the guns', gold: -n * 40 });
  return n;
}
