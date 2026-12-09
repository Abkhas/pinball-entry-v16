// LANTERN MARKET physics. Fixed-step ball motion: gravity, drag, a speed
// cap, and circle-vs-segment collisions against the table walls. No flipper
// tunneling: the cap is enforced after every collision, and substeps keep
// fast balls from skipping through thin walls.
import {
  AIR_DRAG, BALL_RADIUS, FIXED_DT, GRAVITY, MAX_BALL_SPEED, RESTITUTION, SUBSTEPS,
} from './constants.js';

export function capSpeed(b) {
  const s = Math.hypot(b.vx, b.vy);
  if (s > MAX_BALL_SPEED) {
    b.vx = (b.vx / s) * MAX_BALL_SPEED;
    b.vy = (b.vy / s) * MAX_BALL_SPEED;
  }
}

export function stepBall(b, dt) {
  b.vy += GRAVITY * dt;
  const drag = Math.max(0, 1 - AIR_DRAG * dt);
  b.vx *= drag;
  b.vy *= drag;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  capSpeed(b);
}

// Push a ball out of a circle (bumper, post) and bounce it off.
export function collideCircle(b, cx, cy, r, bounce = RESTITUTION) {
  const dx = b.x - cx;
  const dy = b.y - cy;
  const d = Math.hypot(dx, dy);
  const min = r + b.r;
  if (d >= min || d === 0) return false;
  const nx = dx / d;
  const ny = dy / d;
  b.x = cx + nx * min;
  b.y = cy + ny * min;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + bounce) * vn * nx;
    b.vy -= (1 + bounce) * vn * ny;
  }
  capSpeed(b);
  return true;
}

// Push a ball out of a wall segment and bounce it off. Returns true on hit.
export function collideSegment(b, x1, y1, x2, y2, bounce = RESTITUTION) {
  const p = wallPenetration(b, x1, y1, x2, y2);
  if (!p) return false;
  resolvePenetration(b, p, bounce);
  return true;
}

// Penetration of a ball into a wall segment, if any: how deep, and the
// outward normal from the wall to the ball.
function wallPenetration(b, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((b.x - x1) * dx + (b.y - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  const ox = b.x - cx;
  const oy = b.y - cy;
  const d = Math.hypot(ox, oy);
  if (d >= b.r || d === 0) return null;
  return { pen: b.r - d, nx: ox / d, ny: oy / d };
}

function resolvePenetration(b, p, bounce = RESTITUTION) {
  b.x += p.nx * p.pen;
  b.y += p.ny * p.pen;
  const vn = b.vx * p.nx + b.vy * p.ny;
  if (vn < 0) {
    b.vx -= (1 + bounce) * vn * p.nx;
    b.vy -= (1 + bounce) * vn * p.ny;
  }
  capSpeed(b);
}

// The dome, collided analytically. The dome is an ellipse; a segmented
// dome leaves joints a fast ball catches on its way up the plunger lane, and
// a launch bounces straight back down instead of orbiting. The closest point
// on the ellipse is found by Newton iteration on the parametric angle, and
// the ball is pushed out along the ellipse's exact inward normal.
export function collideDome(b, dome = { cx: 480, cy: 640, rx: 432, ry: 556 }) {
  if (b.y >= dome.cy) return false; // the dome is the upper half only
  const { cx, cy, rx, ry } = dome;
  const fx = ((b.x - cx) / rx) ** 2 + ((b.y - cy) / ry) ** 2;
  if (fx < 0.9) return false; // well inside; nowhere near the boundary
  let t = Math.atan2((b.y - cy) / ry, (b.x - cx) / rx);
  for (let i = 0; i < 4; i++) {
    const ct = Math.cos(t);
    const st = Math.sin(t);
    const qx = cx + rx * ct;
    const qy = cy + ry * st;
    const qpx = -rx * st;
    const qpy = ry * ct;
    const qppx = -rx * ct;
    const qppy = -ry * st;
    const dx = b.x - qx;
    const dy = b.y - qy;
    const g = dx * qpx + dy * qpy;
    const gp = -(qpx * qpx + qpy * qpy) + dx * qppx + dy * qppy;
    if (gp === 0) break;
    t -= g / gp;
  }
  const qx = cx + rx * Math.cos(t);
  const qy = cy + ry * Math.sin(t);
  if (qy > cy) return false; // closest point is on the lower half, not the dome
  const dx = b.x - qx;
  const dy = b.y - qy;
  const d = Math.hypot(dx, dy);
  if (d >= b.r || d === 0) return false;
  const nx = dx / d;
  const ny = dy / d;
  b.x = qx + nx * b.r;
  b.y = qy + ny * b.r;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + RESTITUTION) * vn * nx;
    b.vy -= (1 + RESTITUTION) * vn * ny;
  }
  capSpeed(b);
  return true;
}

// One fixed step of ball motion against every wall segment, in substeps.
// Per substep only the DEEPEST penetration is resolved (up to 3 passes):
// resolving every segment the ball touches drains a sliding ball's speed,
// because adjacent segments of a curve bounce it back and forth.
export function moveBall(b, walls, dt = FIXED_DT) {
  const sub = dt / SUBSTEPS;
  for (let i = 0; i < SUBSTEPS; i++) {
    stepBall(b, sub);
    for (let iter = 0; iter < 3; iter++) {
      let best = null;
      let bestWall = null;
      for (const w of walls) {
        const p = wallPenetration(b, w.x1, w.y1, w.x2, w.y2);
        if (p && (!best || p.pen > best.pen)) { best = p; bestWall = w; }
      }
      if (!best) break;
      resolvePenetration(b, best, bestWall?.bounce ?? RESTITUTION);
    }
    collideDome(b);
  }
  b.trail.unshift({ x: b.x, y: b.y });
  if (b.trail.length > 7) b.trail.pop();
}

export { BALL_RADIUS };
