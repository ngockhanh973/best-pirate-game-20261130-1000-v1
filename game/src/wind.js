// Wind is the first hand on the helm. It has a direction and a strength, it
// drifts and gusts, and sailing into it is slow while sailing with it is fast.
// The compass rose in the corner reads straight from this module.
import { WIND } from './config.js';

export const COMPASS_POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export function makeWind(rng) {
  return {
    dir: rng() * Math.PI * 2,
    speed: WIND.minSpeed + rng() * 6,
    gust: 0,
    timer: 0,
    history: [],
  };
}

export function windStep(wind, dt, rng, clock) {
  wind.timer += dt;
  wind.dir += (rng() - 0.5) * WIND.drift * dt;
  if (wind.timer > WIND.gustEvery) {
    wind.timer = 0;
    wind.gust = (rng() - 0.5) * 6;
  }
  wind.gust *= Math.max(0, 1 - dt * 0.4);
  wind.speed += (WIND.minSpeed + 5 + wind.gust - wind.speed) * dt * 0.15;
  if (wind.speed < WIND.minSpeed) wind.speed = WIND.minSpeed;
  if (wind.speed > WIND.maxSpeed) wind.speed = WIND.maxSpeed;
  if (clock !== undefined && Math.floor(clock) % 4 === 0 && wind.history.length < 60) {
    wind.history.push({ t: clock, speed: Math.round(wind.speed) });
  }
}

// 0 = dead into the wind (in irons), 1 = running before it. Tacking matters.
export function windFactor(heading, windDir) {
  let diff = Math.abs(heading - windDir);
  while (diff > Math.PI) diff = Math.PI * 2 - diff;
  const into = diff / Math.PI; // 0 with the wind, 1 straight into it
  if (into > 0.86) return 0.22;
  return 1 - into * 0.55;
}

export function windPointName(dir) {
  const idx = Math.round(((dir % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 4)) % 8;
  return COMPASS_POINTS[idx];
}

export function windLabel(wind) {
  return windPointName(wind.dir) + ' ' + Math.round(wind.speed) + 'kt';
}
