// LANTERN MARKET flippers. A flipper is a rotating bat: while held it
// sweeps up, and a ball touching the bat while it sweeps gets kicked along
// the bat's angular velocity. The kick is what makes a flipper a flipper,
// not a wall.
import { BALL_RADIUS, FLIPPER_Y } from './constants.js';
import { capSpeed } from './physics.js';

const SWEEP_SPEED = 14; // radians per second while held
const RETURN_SPEED = 7; // radians per second falling back

export function tickFlippers(g, dt) {
  for (const f of [g.flippers.left, g.flippers.right]) {
    const target = f.held ? f.upAngle : f.restAngle;
    const speed = f.held ? SWEEP_SPEED : RETURN_SPEED;
    const diff = target - f.angle;
    const step = Math.max(-speed * dt, Math.min(speed * dt, diff));
    f.angVel = step / dt;
    f.angle += step;
  }
}

function tip(f) {
  return {
    x: f.pivotX + Math.cos(f.angle) * f.len,
    y: f.pivotY + Math.sin(f.angle) * f.len,
  };
}

// Collide one ball with one flipper bat: treat the bat as a thick segment
// from pivot to tip, push the ball out, and add the bat's sweep velocity.
export function collideFlipper(b, f) {
  const t = tip(f);
  const dx = t.x - f.pivotX;
  const dy = t.y - f.pivotY;
  const len2 = dx * dx + dy * dy;
  let s = len2 === 0 ? 0 : ((b.x - f.pivotX) * dx + (b.y - f.pivotY) * dy) / len2;
  s = Math.max(0, Math.min(1, s));
  const cx = f.pivotX + s * dx;
  const cy = f.pivotY + s * dy;
  const ox = b.x - cx;
  const oy = b.y - cy;
  const d = Math.hypot(ox, oy);
  const min = BALL_RADIUS + 9; // bat half-thickness
  if (d >= min || d === 0) return false;
  const nx = ox / d;
  const ny = oy / d;
  b.x = cx + nx * min;
  b.y = cy + ny * min;
  // Bat surface velocity at the contact point, from the angular velocity.
  const rx = cx - f.pivotX;
  const ry = cy - f.pivotY;
  const svx = -f.angVel * ry;
  const svy = f.angVel * rx;
  const rvx = b.vx - svx;
  const rvy = b.vy - svy;
  const vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    b.vx -= 1.5 * vn * nx;
    b.vy -= 1.5 * vn * ny;
    // A rising bat adds its sweep straight into the ball.
    if (f.held) {
      b.vx += svx * 0.6;
      b.vy += svy * 0.6;
    }
  }
  capSpeed(b);
  return true;
}

export { FLIPPER_Y };
