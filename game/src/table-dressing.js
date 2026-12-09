// LANTERN MARKET table dressing. The playable pieces painted over the
// market street: stall targets on their counters, the three paper-lantern
// bumpers, the rollover lanes, the dragon spinner, the sky rail, and the
// three lock lanterns. Lit pieces glow; unlit pieces stay readable.
import { PALETTE as P } from './palette.js';
import { SKY_RAIL } from './walls.js';
import { SPINNER } from './spinner.js';

function target(ctx, t, label, accent) {
  ctx.save();
  if (t.lit) {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    ctx.fillStyle = accent;
  } else {
    ctx.fillStyle = '#5a2436';
  }
  ctx.beginPath();
  ctx.arc(t.x, t.y, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = t.lit ? P.cream : 'rgba(255,243,214,0.5)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = t.lit ? '#14060f' : P.cream;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, t.x, t.y + 5);
  ctx.restore();
}

function bumper(ctx, b, t) {
  ctx.save();
  const glow = 10 + (b.flash > 0 ? 18 : 6 * (0.5 + 0.5 * Math.sin(t * 2 + b.x)));
  ctx.shadowColor = P.bumper;
  ctx.shadowBlur = glow;
  ctx.fillStyle = b.flash > 0 ? '#ffd166' : P.bumper;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = P.cream;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#14060f';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(b.name, b.x, b.y + 4);
  ctx.restore();
}

function laneDot(ctx, lane, label) {
  ctx.save();
  ctx.fillStyle = lane.lit ? P.gold : 'rgba(255,201,60,0.3)';
  ctx.beginPath();
  ctx.arc(lane.x, lane.y, 13, 0, Math.PI * 2);
  ctx.fill();
  if (lane.lit) {
    ctx.shadowColor = P.gold;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(lane.x, lane.y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.fillStyle = lane.lit ? '#14060f' : 'rgba(255,243,214,0.7)';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, lane.x, lane.y + 3);
  ctx.restore();
}

export function drawTableDressing(ctx, game, t) {
  // The sky rail, drawn as a golden track the ball rides.
  ctx.save();
  ctx.strokeStyle = game.sky.rideFlash > 0 ? '#fff3d6' : P.rail;
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  SKY_RAIL.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,6,15,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
  // Stall targets, one label each: the dish the stall serves.
  const labels = [
    ['N', 'O', 'O'], ['D', 'U', 'M'], ['T', 'E', 'A'], ['S', 'W', 'E'],
    ['S', 'P', 'I'], ['F', 'L', 'O'],
  ];
  const accents = [P.red, P.teal, P.jade, '#ff8fa3', '#ffb347', '#c084fc'];
  game.stalls.forEach((stall, si) => {
    stall.targets.forEach((tg, i) => target(ctx, tg, labels[si][i], accents[si]));
  });
  // Bumpers.
  for (const b of game.bumpers) bumper(ctx, b, t);
  // Rollover lanes.
  laneDot(ctx, game.lanes.orbitLeft, 'L');
  laneDot(ctx, game.lanes.orbitRight, 'R');
  laneDot(ctx, game.lanes.dragon, 'D');
  laneDot(ctx, game.lanes.inLeft, 'i');
  laneDot(ctx, game.lanes.inRight, 'i');
  laneDot(ctx, game.lanes.outLeft, 'O');
  laneDot(ctx, game.lanes.outRight, 'O');
  // Market rollovers across the lower half, spelling M-A-R.
  laneDot(ctx, game.lanes.mktLeft, 'M');
  laneDot(ctx, game.lanes.mktMid, 'A');
  laneDot(ctx, game.lanes.mktRight, 'R');
  // Dragon spinner: a turning wheel with spokes.
  ctx.save();
  // While the FESTIVAL OF LIGHTS wizard is open, the main stage wears a
  // pulsing gold ring and names the jackpot, so the wizard is visible.
  if (game.wizard.active) {
    ctx.strokeStyle = P.gold;
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 5);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(SPINNER.x, SPINNER.y, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.gold;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FESTIVAL OF LIGHTS — 750,000', SPINNER.x, SPINNER.y - 72);
  }
  ctx.translate(SPINNER.x, SPINNER.y);
  ctx.rotate(game.spinner.angle);
  ctx.strokeStyle = P.teal;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, SPINNER.r, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos((i * Math.PI) / 2) * SPINNER.r, Math.sin((i * Math.PI) / 2) * SPINNER.r);
    ctx.stroke();
  }
  ctx.fillStyle = P.gold;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Lock lanterns above the flippers: three small lanterns that light.
  game.locks.forEach((lock, i) => {
    const x = 400 + i * 80;
    const y = 1020;
    ctx.save();
    ctx.fillStyle = lock.lit ? P.gold : 'rgba(255,201,60,0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, 12, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lock.lit ? P.goldDeep : 'rgba(255,201,60,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = lock.lit ? P.cream : 'rgba(255,243,214,0.45)';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lock.name, x, y + 30);
  });
}
