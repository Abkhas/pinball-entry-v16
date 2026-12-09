// LANTERN MARKET ball. The ball is a glowing paper lantern — a bright
// gold dot with a halo — the brightest object on the table, findable in
// under a second at thumbnail size in every shot.
import { PALETTE as P } from './palette.js';

export function drawBall(ctx, b, i) {
  void i;
  // Glow trail.
  ctx.save();
  for (let k = b.trail.length - 1; k >= 0; k--) {
    const p = b.trail[k];
    ctx.globalAlpha = 0.08 * (b.trail.length - k);
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.arc(p.x, p.y, b.r * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Halo.
  ctx.save();
  ctx.shadowColor = P.gold;
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Lantern ribs.
  ctx.strokeStyle = P.goldDeep;
  ctx.lineWidth = 1.5;
  for (let k = -1; k <= 1; k++) {
    ctx.beginPath();
    ctx.ellipse(b.x + k * 4, b.y, 3, b.r - 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = P.red;
  ctx.fillRect(b.x - 3, b.y - b.r - 2, 6, 4);
  ctx.restore();
}
