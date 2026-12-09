// LANTERN MARKET rollover lanes. Seven lanes: the left orbit (lights the
// LEFT lock), the right ramp lane (RIGHT lock, lit by ramps.js), the centre
// dragon spinner lane (CENTRE lock), two inlanes and two outlanes. A lane
// lights when a ball passes through it, with a cooldown per lane.
import { ROLLOVER_VALUE } from './constants.js';
import { addScore } from './scoring.js';

const LANE_R = 26;

function checkLane(g, lane, b, onLight) {
  if (lane.cool > 0) return;
  const d = Math.hypot(b.x - lane.x, b.y - lane.y);
  if (d < LANE_R + b.r) {
    lane.lit = true;
    lane.cool = 1.2;
    addScore(g, ROLLOVER_VALUE, 'ROLLOVER', b.x, b.y - 24);
    if (onLight) onLight();
  }
}

export function tickLanes(g, dt) {
  for (const b of g.balls) {
    if (b.rail) continue;
    checkLane(g, g.lanes.orbitLeft, b, () => {
      g.locks[0].lit = true;
      g.scoring.popups.push({ x: b.x, y: b.y - 44, text: 'LEFT LOCK LIT', t: 0, ttl: 1.2 });
    });
    checkLane(g, g.lanes.dragon, b, () => {
      g.locks[2].lit = true;
      g.scoring.popups.push({ x: b.x, y: b.y - 44, text: 'CENTRE LOCK LIT', t: 0, ttl: 1.2 });
    });
    checkLane(g, g.lanes.inLeft, b);
    checkLane(g, g.lanes.inRight, b);
    checkLane(g, g.lanes.outLeft, b);
    checkLane(g, g.lanes.outRight, b);
    // The right ramp lane is lit by ramps.js; the rollover itself still pays.
    checkLane(g, g.lanes.orbitRight, b);
  }
  void dt;
}
