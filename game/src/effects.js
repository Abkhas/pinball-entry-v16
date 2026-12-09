// LANTERN MARKET effects. Screen flashes on big events and a short wobble
// (a nudge shake) while tilted. Both are pure paint — they never touch
// the physics.
import { GAME_W, GAME_H } from './constants.js';

let flash = 0;
let flashColor = '255,201,60';

export function triggerFlash(color = '255,201,60', strength = 0.35) {
  flash = strength;
  flashColor = color;
}

export function drawFlashes(ctx, game) {
  void game;
  if (flash <= 0) return;
  ctx.save();
  ctx.fillStyle = `rgba(${flashColor},${flash.toFixed(3)})`;
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  ctx.restore();
  flash = Math.max(0, flash - 0.02);
}

export function drawWobble(ctx, game) {
  void ctx;
  void game;
  // Tilt shake is applied by the conductor through a canvas transform;
  // this hook exists so the call shape stays stable.
}
