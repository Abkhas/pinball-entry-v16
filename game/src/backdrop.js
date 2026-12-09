// LANTERN MARKET backdrop. The night sky behind the table: a deep violet
// gradient, a low moon, distant rooftops, and a slow drift of paper
// lanterns rising past the market street.
import { GAME_W, GAME_H } from './constants.js';
import { PALETTE as P } from './palette.js';

export function drawBackdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, GAME_H);
  g.addColorStop(0, P.skyTop);
  g.addColorStop(0.55, P.skyMid);
  g.addColorStop(1, P.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  // Moon.
  ctx.save();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(820, 120, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.18)';
  ctx.beginPath();
  ctx.arc(820, 120, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Distant rooftops along the bottom edge of the sky.
  ctx.fillStyle = '#1c0a24';
  ctx.beginPath();
  ctx.moveTo(0, 210);
  for (let x = 0; x <= GAME_W; x += 80) {
    ctx.lineTo(x + 40, 170 + ((x / 80) % 2) * 18);
    ctx.lineTo(x + 80, 210);
  }
  ctx.lineTo(GAME_W, 240);
  ctx.lineTo(0, 240);
  ctx.closePath();
  ctx.fill();
  // Drifting lanterns rising slowly.
  for (let i = 0; i < 9; i++) {
    const x = (i * 113 + 40) % GAME_W;
    const y = GAME_H - ((t * 12 + i * 173) % (GAME_H + 80)) + 40;
    const sway = Math.sin(t * 0.7 + i * 2.1) * 10;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = i % 3 === 0 ? P.teal : P.gold;
    ctx.beginPath();
    ctx.ellipse(x + sway, y, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
