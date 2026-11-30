// The chart is the sea's skin: a faint inked grid, a compass rose, the six
// ports as islands, and the sailed route drawn in ink. The game is played on
// a chart, so the chart is drawn first and everything sails on top of it.
import { PORTS } from './config.js';

export function drawChart(ctx, w, h, route, time) {
  ctx.save();
  ctx.strokeStyle = 'rgba(243, 230, 200, 0.10)';
  ctx.lineWidth = 1;
  for (let x = 80; x < w; x += 160) {
    ctx.beginPath(); ctx.moveTo(x, 90); ctx.lineTo(x, h - 10); ctx.stroke();
  }
  for (let y = 140; y < h; y += 140) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(243, 230, 200, 0.35)';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('CHART OF THE SIX PORTS — TIDEWRAKE', 16, 786);
  // Sailed route, inked.
  if (route && route.length > 1) {
    ctx.strokeStyle = 'rgba(242, 163, 60, 0.85)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(route[0].x, route[0].y);
    for (let i = 1; i < route.length; i += 1) ctx.lineTo(route[i].x, route[i].y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const p of PORTS) drawPortMark(ctx, p, time);
  ctx.restore();
}

export function drawPortMark(ctx, p, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = '#d9c48f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 20, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6b45';
  ctx.beginPath(); ctx.arc(-8, -4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, 5, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(243, 230, 200, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.arc(0, 0, 78 + Math.sin(time * 0.8) * 3, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(p.name.toUpperCase(), 0, 44);
  ctx.restore();
}

export function drawCompassRose(ctx, cx, cy, r, windDir) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(243, 230, 200, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('N', 0, -r - 10); ctx.fillText('S', 0, r + 10);
  ctx.fillText('E', r + 10, 0); ctx.fillText('W', -r - 10, 0);
  // windDir is compass space (0 = north, clockwise); the rose is drawn in
  // canvas angles, so the "wind from" needle sits at dir - 90 degrees.
  const a = windDir - Math.PI / 2;
  ctx.strokeStyle = '#f2a33c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(Math.cos(a) * -r * 0.8, Math.sin(a) * -r * 0.8);
  ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
  ctx.stroke();
  ctx.fillStyle = '#f2a33c';
  ctx.beginPath();
  ctx.arc(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
