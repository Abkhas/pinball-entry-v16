// LANTERN MARKET ramps. The right ramp lane: a ball that rides the orbit
// down the right lane and out through the ramp return lights the RIGHT
// lock lane. The lane is tracked per ball so one pass lights once.
import { ROLLOVER_VALUE } from './constants.js';
import { addScore } from './scoring.js';

export function tickRamps(g, dt) {
  for (const b of g.balls) {
    if (b.rail) continue;
    const inLane = b.x >= 786 && b.x <= 848 && b.y >= 470 && b.y <= 760;
    if (inLane && b.vy > 60 && !b.rampCounted) {
      b.rampCounted = true;
      const lane = g.lanes.orbitRight;
      if (lane.cool <= 0) {
        lane.lit = true;
        lane.cool = 1.5;
        g.locks[1].lit = true;
        addScore(g, ROLLOVER_VALUE, 'RAMP RETURN', b.x, b.y - 24);
        g.scoring.popups.push({ x: b.x, y: b.y - 44, text: 'RIGHT LOCK LIT', t: 0, ttl: 1.2 });
      }
    }
    if (!inLane) b.rampCounted = false;
  }
  void dt;
}
