// LANTERN MARKET rails — the SKY LANTERN ramp. This is a RIDE, not a
// sensor: when a ball enters the ramp mouth moving up-right it is caught
// onto the rail, travels the golden curve point by point with state
// (entry, progress, exit), banks a LANTERN each pass, and the third ride
// pays the FESTIVAL bonus. At the end of the rail the ball is released
// with the rail's exit velocity toward the left flipper.
import { FESTIVAL_BONUS, RIDE_VALUE, RIDES_FOR_FESTIVAL } from './constants.js';
import { SKY_RAIL } from './walls.js';
import { addLanterns, addScore } from './scoring.js';
import { sfx } from './audio.js';

const MOUTH = SKY_RAIL[0];
const RIDE_SPEED = 640;

function pathPoint(s) {
  // s in [0, 1] along the polyline.
  const pts = SKY_RAIL;
  let total = 0;
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    segs.push(len);
    total += len;
  }
  let d = s * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const t = Math.min(1, d / segs[i]);
      return {
        x: pts[i].x + (pts[i + 1].x - pts[i].x) * t,
        y: pts[i].y + (pts[i + 1].y - pts[i].y) * t,
        dx: pts[i + 1].x - pts[i].x,
        dy: pts[i + 1].y - pts[i].y,
      };
    }
    d -= segs[i];
  }
  return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y, dx: -1, dy: 1 };
}

export function tickRails(g, dt) {
  for (const b of g.balls) {
    if (b.rail) {
      const r = b.rail;
      r.s += (r.speed * dt) / 900; // rail length ~900px
      const p = pathPoint(Math.min(1, r.s));
      b.x = p.x;
      b.y = p.y;
      const m = Math.hypot(p.dx, p.dy) || 1;
      b.vx = (p.dx / m) * r.speed;
      b.vy = (p.dy / m) * r.speed;
      if (r.s >= 1) {
        b.rail = null;
        b.vx = -260;
        b.vy = 320;
        g.sky.rides += 1;
        g.sky.lanternsBanked += 1;
        g.stats.rides += 1;
        addLanterns(g, 1, b.x, b.y - 30);
        addScore(g, RIDE_VALUE, 'SKY LANTERN RIDE', b.x, b.y - 50, 'festival');
        g.sky.rideFlash = 0.8;
        sfx.ride();
        if (g.sky.rides % RIDES_FOR_FESTIVAL === 0) {
          addScore(g, FESTIVAL_BONUS, 'FESTIVAL BONUS', 480, 300, 'festival');
          g.banner = {
            text: 'FESTIVAL BONUS — 50,000',
            sub: 'THREE SKY LANTERN RIDES LIGHT THE FESTIVAL',
            until: g.time + 3,
          };
        }
      }
      continue;
    }
    // Catch: a ball near the mouth, moving up and right, boards the rail.
    // The window is generous (44px) because a ball kicked up-right by the
    // GOLD bumper arrives fast; the orbit passes above the mouth moving
    // left, so the vx > 20 guard keeps the orbit off the rail.
    const d = Math.hypot(b.x - MOUTH.x, b.y - MOUTH.y);
    if (d < 44 && b.vy < -60 && b.vx > 20 && g.phase === 'playing') {
      b.rail = { path: 'sky', s: 0, speed: RIDE_SPEED };
      b.vx = 0;
      b.vy = 0;
    }
  }
}
