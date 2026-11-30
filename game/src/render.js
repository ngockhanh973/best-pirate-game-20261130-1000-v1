// Render is the whole look of TIDEWRAKE: a sunset sky over a teal chart-sea,
// the heeled brig with her black flag, red-flagged raiders on the horizon,
// and the cannon arc bent across the swell. One identity runs through every
// screen — inked chart, parchment panels, sunset gold, deep teal.
import { CANVAS, PALETTE, FONTS, PORTS } from './config.js';
import { drawChart, drawCompassRose } from './chart.js';
import { ballastGauge } from './ballast.js';
import { windLabel } from './wind.js';
import { reloadSeconds, wageBill } from './crew.js';
import { aimArc, ballPos } from './cannon.js';
import { registerButtons } from './input.js';
import { bestCacaoSale, portBlurb } from './ports.js';

export const SCREENS = { TITLE: 'title', PLAY: 'play', PORT: 'port', OVER: 'over', WIN: 'win' };

function panel(ctx, x, y, w, h, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha === undefined ? 0.94 : alpha;
  ctx.fillStyle = PALETTE.parch;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(20, 35, 43, 0.35)';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 7);
  ctx.stroke();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, w, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 112);
  g.addColorStop(0, '#3a2b4d');
  g.addColorStop(0.55, '#8a4a3a');
  g.addColorStop(1, '#f2a33c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, 112);
  const sx = 700 + Math.sin(time * 0.05) * 12;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(sx, 70, 38, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.35)';
  ctx.beginPath(); ctx.arc(sx, 70, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(243, 230, 200, 0.16)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 260 + time * 6) % (w + 200)) - 100;
    ctx.beginPath(); ctx.ellipse(cx, 22 + (i % 3) * 22, 90, 11, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawSea(ctx, w, h, swell, time) {
  const g = ctx.createLinearGradient(0, 108, 0, h);
  g.addColorStop(0, '#2e8b7a');
  g.addColorStop(0.5, '#14655f');
  g.addColorStop(1, '#0e3a40');
  ctx.fillStyle = g;
  ctx.fillRect(0, 108, w, h - 108);
  ctx.strokeStyle = 'rgba(234, 243, 236, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row += 1) {
    const y = 168 + row * 92;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const lift = Math.sin(x * 0.008 + time * 0.9 + row * 1.7) * 7 + Math.sin(x * 0.02 - time * 1.4) * 3;
      if (x === 0) ctx.moveTo(x, y + lift); else ctx.lineTo(x, y + lift);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(242, 163, 60, 0.20)';
  ctx.fillRect(0, 106, w, 10);
}

// The player's brig, seen from above on the chart: a long hull, three cream
// sail bands across the beam (one per mast), a black flag at the stern. The
// silhouette is the tell — three sails, black flag, nobody else's.
function drawOwnShip(ctx, ship, heel, lift, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y + lift * 0.5);
  ctx.rotate((heel * Math.PI) / 180 * 0.55);
  ctx.rotate(ship.heading + Math.PI / 2);
  ctx.fillStyle = 'rgba(20, 35, 43, 0.30)';
  ctx.beginPath(); ctx.ellipse(6, 30, 46, 12, 0, 0, Math.PI * 2); ctx.fill();
  // Hull: pointed bow up, broad stern down.
  ctx.fillStyle = '#5d3a22';
  ctx.beginPath();
  ctx.moveTo(0, -62);
  ctx.quadraticCurveTo(28, -40, 30, -6);
  ctx.quadraticCurveTo(31, 34, 24, 52);
  ctx.lineTo(-24, 52);
  ctx.quadraticCurveTo(-31, 34, -30, -6);
  ctx.quadraticCurveTo(-28, -40, 0, -62);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4e2e';
  ctx.fillRect(-30, -6, 60, 10);
  // Three sails, one band per mast, billowing across the beam.
  ctx.fillStyle = '#f3e6c8';
  ctx.strokeStyle = '#8a6b45';
  ctx.lineWidth = 2;
  sailBand(ctx, 0, -44, 58, 20);
  sailBand(ctx, 0, -12, 66, 22);
  sailBand(ctx, 0, 22, 52, 18);
  ctx.fillStyle = '#14232b';
  ctx.beginPath(); ctx.arc(0, -44, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -12, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 22, 3, 0, Math.PI * 2); ctx.fill();
  // Black flag on the stern staff.
  ctx.strokeStyle = '#14232b';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 52); ctx.lineTo(0, 78); ctx.stroke();
  ctx.fillStyle = '#14232b';
  ctx.beginPath(); ctx.moveTo(0, 78); ctx.lineTo(34, 72); ctx.lineTo(0, 64); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Name stays horizontal so it reads at 300px.
  ctx.save();
  ctx.fillStyle = '#f2a33c';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BRINE MERIDIAN', ship.x, ship.y + 96);
  ctx.restore();
}

// A sail band: a cream rectangle bowed by the wind, with a yard line.
function sailBand(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - h / 2);
  ctx.quadraticCurveTo(x, y - h / 2 - 7, x + w / 2, y - h / 2);
  ctx.lineTo(x + w / 2, y + h / 2);
  ctx.quadraticCurveTo(x, y + h / 2 + 7, x - w / 2, y + h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
}

// Enemy: two sail bands, a red flag, a leaner hull — readable as hostile at 300px.
function drawEnemy(ctx, e, time) {
  ctx.save();
  ctx.translate(e.x, e.y + Math.sin(time * 1.1 + e.x) * 3);
  ctx.rotate(e.heading + Math.PI / 2);
  if (e.sunk) {
    ctx.globalAlpha = Math.max(0, 1 - e.burning / 6);
  }
  ctx.fillStyle = e.sunk ? '#4a4a4a' : '#6e2b20';
  ctx.beginPath();
  ctx.moveTo(0, -50);
  ctx.quadraticCurveTo(20, -32, 21, -4);
  ctx.quadraticCurveTo(22, 28, 16, 42);
  ctx.lineTo(-16, 42);
  ctx.quadraticCurveTo(-22, 28, -21, -4);
  ctx.quadraticCurveTo(-20, -32, 0, -50);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = e.sunk ? '#555555' : '#e8d9b0';
  ctx.strokeStyle = '#8a6b45';
  ctx.lineWidth = 2;
  sailBand(ctx, 0, -28, 52, 16);
  sailBand(ctx, 0, 2, 58, 18);
  ctx.strokeStyle = '#14232b';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 42); ctx.lineTo(0, 62); ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.moveTo(0, 62); ctx.lineTo(28, 56); ctx.lineTo(0, 50); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(e.name.toUpperCase(), e.x, e.y + 78);
  if (e.sunk) {
    ctx.fillStyle = '#f2a33c';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('BURNING', e.x, e.y - 66);
  } else {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(e.x - 26, e.y + 86, 52 * (e.hull / e.maxHull), 5);
    ctx.strokeStyle = '#f3e6c8';
    ctx.strokeRect(e.x - 26, e.y + 86, 52, 5);
  }
  ctx.restore();
}

function drawCannonArc(ctx, state) {
  const target = nearestVisible(state);
  if (!target) return;
  const arc = aimArc(state.ship, state.heel, target.x, target.y);
  ctx.save();
  ctx.strokeStyle = state.heel > 18 ? '#c0392b' : '#f2a33c';
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(state.ship.x, state.ship.y);
  ctx.quadraticCurveTo(arc.mx, arc.my, target.x, target.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#f2a33c';
  ctx.beginPath(); ctx.arc(target.x, target.y, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#14232b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(target.x, target.y, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#14232b';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const label = arc.inRange ? 'CANNON ARC — ' + Math.round(arc.dist) + 'yd' : 'OUT OF RANGE';
  const ly = Math.max(230, Math.min(660, arc.my - 14));
  const lx = Math.max(16, Math.min(1000, arc.mx - 90));
  ctx.fillStyle = 'rgba(243, 230, 200, 0.92)';
  const tw = ctx.measureText(label).width;
  ctx.fillRect(lx - 8, ly - 22, tw + 16, 30);
  ctx.fillStyle = '#14232b';
  ctx.fillText(label, lx, ly);
  ctx.restore();
}

function nearestVisible(state) {
  let best = null;
  let bestD = 1e9;
  for (const e of state.enemies) {
    if (e.sunk) continue;
    const d = Math.hypot(e.x - state.ship.x, e.y - state.ship.y);
    if (d < bestD) { bestD = d; best = e; }
  }
  return bestD < 560 ? best : null;
}

function drawBalls(ctx, guns) {
  ctx.save();
  ctx.fillStyle = '#14232b';
  for (const b of guns.balls) {
    const p = ballPos(b);
    ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(242, 163, 60, 0.8)';
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14232b';
  }
  ctx.restore();
}

function drawWake(ctx, ship, time) {
  ctx.save();
  ctx.strokeStyle = 'rgba(234, 243, 236, 0.5)';
  ctx.lineWidth = 3;
  const bx = ship.x - Math.cos(ship.heading) * 40;
  const by = ship.y - Math.sin(ship.heading) * 40;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.quadraticCurveTo(
    bx - Math.cos(ship.heading) * 50 + Math.sin(time * 2) * 8,
    by - Math.sin(ship.heading) * 50,
    bx - Math.cos(ship.heading) * 90, by - Math.sin(ship.heading) * 90,
  );
  ctx.stroke();
  ctx.restore();
}

// ---- HUD: six big facts, nothing else, while under sail ----
function drawHud(ctx, state, input) {
  const w = CANVAS.width;
  panel(ctx, 14, 14, 330, 118, 0.94);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('GOLD ' + state.gold + 'g', 30, 46);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('HULL ' + state.hull + '%', 30, 76);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(30, 84, 180 * (state.hull / state.maxHull), 10);
  ctx.strokeStyle = PALETTE.ink;
  ctx.strokeRect(30, 84, 180, 10);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('CREW ' + state.crew + '  ·  CACAO ' + state.cargo.cacao + '  ·  POWDER ' + state.cargo.powder, 30, 116);
  panel(ctx, w - 344, 14, 330, 118, 0.94);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('WIND ' + windLabel(state.wind), w - 328, 44);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Reload ' + state.reloadSecs.toFixed(1) + 's  ·  Kills ' + state.kills, w - 328, 72);
  ctx.fillText('Ports ' + state.visited.length + '/6  ·  Profit ' + state.profit + 'g', w - 328, 98);
  drawCompassRose(ctx, w - 70, 320, 26, state.wind.dir);
  const g = ballastGauge(state);
  panel(ctx, w / 2 - 260, 800 - 66, 520, 52, 0.94);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('BALLAST ' + g.weight + 't / ' + g.max + 't   HEEL ' + Math.round(state.heel) + '°', w / 2 - 244, 800 - 32);
  ctx.fillStyle = g.pct > 75 ? '#c0392b' : '#f2a33c';
  ctx.fillRect(w / 2 + 130, 800 - 52, 100 * (g.pct / 100), 12);
  ctx.strokeStyle = PALETTE.ink;
  ctx.strokeRect(w / 2 + 130, 800 - 52, 100, 12);
  if (state.message && state.messageTimer > 0) {
    ctx.fillStyle = 'rgba(20, 35, 43, 0.85)';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(state.message).width;
    ctx.fillRect(w / 2 - tw / 2 - 16, 150, tw + 32, 36);
    ctx.fillStyle = '#f3e6c8';
    ctx.fillText(state.message, w / 2, 176);
    ctx.textAlign = 'left';
  }
  if (state.paused) {
    ctx.fillStyle = 'rgba(20, 35, 43, 0.7)';
    ctx.fillRect(0, 0, w, 800);
    ctx.fillStyle = '#f3e6c8';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BECALMED — PAUSED', w / 2, 400);
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('Press P to sail on', w / 2, 440);
    ctx.textAlign = 'left';
  }
  registerButtons(input, []);
}

// ---- Title: the thesis frame ----
function drawTitle(ctx, state, input) {
  const w = CANVAS.width;
  ctx.fillStyle = 'rgba(20, 35, 43, 0.55)';
  ctx.fillRect(0, 0, w, 800);
  ctx.fillStyle = PALETTE.sunGold;
  ctx.font = 'bold 92px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDEWRAKE', w / 2, 300);
  ctx.fillStyle = PALETTE.parch;
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('trade is ballast', w / 2, 348);
  ctx.font = '21px system-ui, sans-serif';
  ctx.fillText('Captain Ilsa Karrow · the Brine Meridian · six ports, one tide', w / 2, 396);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.sunGold;
  ctx.fillText('ARROWS steer · SPACE fires · C dumps cargo · P pauses', w / 2, 452);
  ctx.fillStyle = PALETTE.parch;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to set sail — reach 5,000 gold to win the voyage', w / 2, 492);
  ctx.textAlign = 'left';
  registerButtons(input, [{ id: 'sail', x: w / 2 - 130, y: 520, w: 260, h: 56 }]);
  panel(ctx, w / 2 - 130, 520, 260, 56);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SET SAIL', w / 2, 557);
  ctx.textAlign = 'left';
}

// ---- Port: pick 1 of 3, each with its price and its cost in heel, speed, reload ----
function drawPort(ctx, state, input) {
  const w = CANVAS.width;
  const port = state.port;
  ctx.fillStyle = 'rgba(20, 35, 43, 0.62)';
  ctx.fillRect(0, 0, w, 800);
  // A second pass over the title band so the chart's own port labels do not
  // ghost through behind the port name.
  ctx.fillStyle = 'rgba(20, 35, 43, 0.35)';
  ctx.fillRect(0, 0, w, 220);
  ctx.fillStyle = PALETTE.parch;
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(port.name.toUpperCase(), w / 2, 120);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(portBlurb(port), w / 2, 152);
  ctx.fillStyle = PALETTE.sunGold;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('PICK 1 OF 3 — GOLD ' + state.gold + 'g', w / 2, 196);
  const cards = [
    { id: 'cacao', title: 'CACAO', big: '+12 crates', price: (12 * port.cacaoBuy) + 'g', trade: 'HEEL +13° · slow, fat profit', note: 'Buy ' + port.cacaoBuy + 'g · sell up to ' + bestCacaoSale().cacaoSell + 'g' },
    { id: 'powder', title: 'POWDER', big: '+8 kegs', price: (8 * port.powderBuy) + 'g', trade: 'HEEL +2° · feeds the guns', note: 'Ammo for 8 broadsides' },
    { id: 'crew', title: 'CREW', big: '+6 hands', price: (6 * 10 + port.crewWage) + 'g', trade: 'RELOAD −0.7s · wages 8g/hand', note: 'Faster guns, hungrier crew' },
  ];
  const btns = [];
  cards.forEach((c, i) => {
    const x = 110 + i * 380;
    const y = 230;
    panel(ctx, x, y, 340, 300);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(c.title, x + 170, y + 56);
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText(c.big, x + 170, y + 112);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(c.price, x + 170, y + 156);
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText(c.trade, x + 170, y + 196);
    ctx.fillText(c.note, x + 170, y + 226);
    ctx.fillStyle = '#8a6b45';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Press ' + (i + 1) + ' or click', x + 170, y + 266);
    btns.push({ id: 'buy-' + c.id, x, y, w: 340, h: 300 });
  });
  ctx.textAlign = 'left';
  const g = ballastGauge(state);
  panel(ctx, w / 2 - 300, 566, 600, 64);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BALLAST ' + g.weight + 't / ' + g.max + 't — HEEL NOW ' + Math.round(state.heel) + '°', w / 2, 592);
  ctx.font = '18px system-ui, sans-serif';
  const sellLine = state.cargo.cacao > 0
    ? 'Sell all cacao here for ' + (port.cacaoSell * state.cargo.cacao) + 'g  ·  S to sell · ENTER to sail on'
    : 'Hold empty of cacao — buy deep, sell far  ·  ENTER to sail on';
  ctx.fillText(sellLine, w / 2, 618);
  ctx.textAlign = 'left';
  btns.push({ id: 'sell', x: w / 2 - 300, y: 566, w: 600, h: 64 });
  btns.push({ id: 'leave', x: w / 2 - 130, y: 660, w: 260, h: 56 });
  panel(ctx, w / 2 - 130, 660, 260, 56);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SAIL ON', w / 2, 697);
  ctx.textAlign = 'left';
  registerButtons(input, btns);
}

// ---- Debrief: the tally, from the real ledger ----
function drawDebrief(ctx, state, input, won) {
  const w = CANVAS.width;
  ctx.fillStyle = 'rgba(20, 35, 43, 0.78)';
  ctx.fillRect(0, 0, w, 800);
  panel(ctx, 90, 60, 1100, 680, 0.97);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(won ? 'THE TALLY — VOYAGE WON' : 'THE TALLY — HULL BREACHED', w / 2, 140);
  if (!won) {
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(state.overReason || 'The sea took her.', w / 2, 176);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('Fix it next time: dump cargo to level the guns, hire 2 more hands.', w / 2, 206);
  } else {
    ctx.fillStyle = '#14655f';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('NEW BEST — ' + state.gold + ' gold banked on one tide', w / 2, 176);
  }
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('LEDGER', 140, 256);
  ctx.font = '19px system-ui, sans-serif';
  const rows = state.ledger.slice(-7);
  rows.forEach((r, i) => {
    const sign = r.gold >= 0 ? '+' : '−';
    ctx.fillText(r.text, 140, 288 + i * 28);
    ctx.fillText(sign + Math.abs(r.gold) + 'g', 880, 288 + i * 28);
  });
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('GOLD ' + state.gold + 'g   ·   KILLS ' + state.kills + '   ·   PORTS ' + state.visited.length + '/6   ·   DUMPED ' + state.dumped, 140, 496);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('Crew wages due: ' + wageBill(state) + 'g for ' + state.crew + ' hands', 140, 528);
  ctx.fillText('Best cacao price: ' + bestCacaoSale().name + ' at ' + bestCacaoSale().cacaoSell + 'g a crate', 140, 558);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('NEXT VOYAGE — PICK 1', 140, 606);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('1 · Load cacao deep at Blacktide, sell at Saltspire', 140, 638);
  ctx.fillText('2 · Hunt the Scarlet Brig with a full powder hold', 140, 666);
  ctx.fillText('3 · Hire 6 more hands and run the guns light', 140, 694);
  registerButtons(input, [{ id: 'again', x: w / 2 - 130, y: 716, w: 260, h: 0 }]);
  ctx.textAlign = 'left';
}

function drawBattleCallout(ctx, state) {
  if (state.hull > 45 || state.mode !== 'play') return;
  ctx.save();
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  const text = 'DUMP CARGO TO LEVEL GUNS — press C';
  const tw = ctx.measureText(text).width;
  ctx.fillRect(CANVAS.width / 2 - tw / 2 - 18, 700, tw + 36, 48);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillText(text, CANVAS.width / 2, 733);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function render(ctx, state, input) {
  const w = CANVAS.width;
  const h = CANVAS.height;
  const time = state.clock;
  drawSky(ctx, w, time);
  drawSea(ctx, w, h, state.swell, time);
  drawChart(ctx, w, h, state.route, time);
  for (const e of state.enemies) drawEnemy(ctx, e, time);
  drawOwnShip(ctx, state.ship, state.heel, state.swellLift, time);
  drawWake(ctx, state.ship, time);
  drawCannonArc(ctx, state);
  drawBalls(ctx, state.guns);
  if (state.mode === 'title') { drawTitle(ctx, state, input); return; }
  if (state.mode === 'port') { drawPort(ctx, state, input); return; }
  if (state.mode === 'over') { drawDebrief(ctx, state, input, false); return; }
  if (state.mode === 'win') { drawDebrief(ctx, state, input, true); return; }
  drawBattleCallout(ctx, state);
  drawHud(ctx, state, input);
}
