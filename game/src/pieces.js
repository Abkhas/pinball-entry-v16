// LANTERN MARKET pieces. The moving hardware drawn over the table: the
// flippers, the plunger, the slingshots, the score popups, and the aim
// guide that shows while the ball is on a flipper.
import { LANE_DIVIDER_X, TABLE_LEFT } from './constants.js';
import { PALETTE as P } from './palette.js';

export function drawFlippers(ctx, game) {
  for (const f of [game.flippers.left, game.flippers.right]) {
    const tipX = f.pivotX + Math.cos(f.angle) * f.len;
    const tipY = f.pivotY + Math.sin(f.angle) * f.len;
    ctx.save();
    ctx.strokeStyle = '#7a5c10';
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.pivotX, f.pivotY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = P.flipper;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(f.pivotX, f.pivotY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = '#8f1d16';
    ctx.beginPath();
    ctx.arc(f.pivotX, f.pivotY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawPlunger(ctx, game) {
  const p = game.plunger;
  const x = 880;
  const top = 1150 - 90 * p.charge;
  ctx.save();
  ctx.fillStyle = '#3a160f';
  ctx.fillRect(x - 14, 1060, 28, 124);
  ctx.fillStyle = p.charging ? P.gold : '#c9a227';
  ctx.fillRect(x - 9, top, 18, 1184 - top);
  ctx.fillStyle = '#8f1d16';
  ctx.beginPath();
  ctx.arc(x, top, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSlings(ctx, game) {
  for (const s of game.slings) {
    const dir = s.id === 'left' ? 1 : -1;
    ctx.save();
    ctx.fillStyle = s.flash > 0 ? '#ffd166' : P.sling;
    ctx.beginPath();
    ctx.moveTo(s.x - dir * 52, 950);
    ctx.lineTo(s.x + dir * 52, 950);
    ctx.lineTo(s.x + dir * 18, 1030);
    ctx.lineTo(s.x - dir * 18, 1030);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a2d12';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

export function drawPopups(ctx, popups) {
  ctx.save();
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  for (const p of popups) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.ttl);
    ctx.fillStyle = '#14060f';
    ctx.fillText(p.text, p.x + 2, p.y - p.t * 34 + 2);
    ctx.fillStyle = P.gold;
    ctx.fillText(p.text, p.x, p.y - p.t * 34);
  }
  ctx.restore();
}

export function drawAimGuide(ctx, game, input) {
  // A short dotted guide above the flipper holding the ball, so the
  // player can read the aim before flipping.
  const held = input.leftDown ? game.flippers.left : input.rightDown ? game.flippers.right : null;
  if (!held) return;
  const near = game.balls.find((b) => Math.hypot(b.x - held.pivotX, b.y - held.pivotY) < 130);
  if (!near) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,201,60,0.6)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 8]);
  ctx.beginPath();
  ctx.moveTo(near.x, near.y);
  const dir = held.side === 'left' ? 1 : -1;
  ctx.lineTo(near.x + dir * 120, near.y - 160);
  ctx.stroke();
  ctx.restore();
  void TABLE_LEFT;
  void LANE_DIVIDER_X;
}
