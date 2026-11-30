// TIDEWRAKE bootstrap: canvas, loop, input wiring, and the two test hooks
// the skill asks for — render_game_to_text and advanceTime. A ?shot= query
// stages a screenshot scene instead of starting the title screen.
import { CANVAS } from './config.js';
import { freshState, step, startVoyage, leavePort } from './world.js';
import { render } from './render.js';
import { makeInput, keyDown, keyUp, buttonAt } from './input.js';
import { stageShot } from './shots.js';
import { buyCacao, buyPowder, sellAllCacao } from './cargo.js';
import { hireCrew, payWages } from './crew.js';
import { say } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let state = freshState(seed);
const input = makeInput();
let staged = null;

if (params.get('shot')) {
  staged = stageShot(params.get('shot'), state);
  state = staged.state;
}

function scaleCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS.width, window.innerHeight / CANVAS.height);
  canvas.style.width = Math.floor(CANVAS.width * scale) + 'px';
  canvas.style.height = Math.floor(CANVAS.height * scale) + 'px';
}
window.addEventListener('resize', scaleCanvas);
scaleCanvas();

const actions = {
  togglePause() {
    if (state.mode === 'play') { state.paused = !state.paused; }
  },
  confirm() {
    if (state.mode === 'title') startVoyage(state);
    else if (state.mode === 'port') leavePort(state);
    else if (state.mode === 'over' || state.mode === 'win') restart();
  },
  escape() {
    if (state.mode === 'port') leavePort(state);
  },
  pick(i) {
    if (state.mode !== 'port' || !state.port) return;
    const port = state.port;
    const res = i === 0 ? buyCacao(state, port, 12)
      : i === 1 ? buyPowder(state, port, 8)
      : hireCrew(state, port, 1);
    say(state, res.ok ? 'Done — check the hold' : res.why);
  },
};

function restart() {
  state = freshState(seed);
  staged = null;
  startVoyage(state);
}

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyS' && state.mode === 'port' && state.port) {
    const res = sellAllCacao(state, state.port);
    say(state, res.ok ? 'Sold for ' + res.gold + 'g' : res.why);
    return;
  }
  keyDown(input, e.code, state, actions);
});
window.addEventListener('keyup', (e) => keyUp(input, e.code));

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (CANVAS.width / rect.width);
  const y = (e.clientY - rect.top) * (CANVAS.height / rect.height);
  const id = buttonAt(input, x, y);
  if (!id) return;
  if (id === 'sail') startVoyage(state);
  else if (id === 'leave') leavePort(state);
  else if (id === 'sell' && state.port) {
    const res = sellAllCacao(state, state.port);
    say(state, res.ok ? 'Sold for ' + res.gold + 'g' : res.why);
  } else if (id === 'buy-cacao') actions.pick(0);
  else if (id === 'buy-powder') actions.pick(1);
  else if (id === 'buy-crew') actions.pick(2);
  else if (id === 'again') restart();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!staged) step(state, input, dt);
  else if (state.mode === 'play') state.clock += dt;
  render(ctx, state, input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Deterministic hooks for testing: a text snapshot of the state, and a way
// to push the simulation forward without waiting on the frame loop.
window.render_game_to_text = function renderGameToText() {
  return JSON.stringify({
    mode: state.mode, gold: state.gold, hull: state.hull, crew: state.crew,
    cargo: state.cargo, heel: Math.round(state.heel), kills: state.kills,
    ports: state.visited.length, profit: state.profit,
    wind: Math.round(state.wind.speed), ship: { x: Math.round(state.ship.x), y: Math.round(state.ship.y) },
    enemies: state.enemies.length, ledger: state.ledger.length,
  });
};
window.advanceTime = function advanceTime(ms) {
  const steps = Math.ceil(ms / 16);
  for (let i = 0; i < steps; i += 1) step(state, input, 0.016);
  render(ctx, state, input);
  return window.render_game_to_text();
};
window.__shotReady = true;
