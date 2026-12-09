// LANTERN MARKET foreground. The glass over the table: a soft vignette,
// the plunger-lane divider, and the skill-shot tiers at the top of the
// lane. Drawn after the balls so the glass sits above the play.
import { GAME_W, GAME_H, LANE_DIVIDER_X, TABLE_RIGHT } from './constants.js';
import { PALETTE as P } from './palette.js';

export function drawForeground(ctx, game, t) {
  void game;
  void t;
  // Vignette: darken the very edges so the centre glows.
  const v = ctx.createRadialGradient(480, 640, 420, 480, 640, 720);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(10,4,12,0.35)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  // Plunger-lane divider rail.
  ctx.fillStyle = '#6b2233';
  ctx.fillRect(LANE_DIVIDER_X - 3, 460, 6, 724);
  ctx.fillStyle = P.gold;
  ctx.fillRect(LANE_DIVIDER_X - 3, 460, 6, 4);
  // Skill tiers on the lane: three bands the launch climbs through.
  ctx.fillStyle = 'rgba(255,243,214,0.5)';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(880, 700);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('SKILL 25,000 — 50,000 — 75,000', 0, 0);
  ctx.restore();
  void TABLE_RIGHT;
}
