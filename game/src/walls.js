// LANTERN MARKET table geometry. The walls the ball bounces off, built once.
// Traps already learned, honoured here:
// - the dome is an ellipse spanning the FULL width, so the plunger lane is
//   part of the orbit: a launched ball rides the dome around the top;
// - no wall crosses the plunger lane: the divider ends at y=460, above which
//   the ball crosses over the top into the playfield;
// - the lane is a closed channel below: divider on the left, outer wall on
//   the right, the plunger at the bottom.
import { LANE_DIVIDER_X, TABLE_LEFT, TABLE_RIGHT } from './constants.js';

function seg(x1, y1, x2, y2, bounce) {
  return { x1, y1, x2, y2, bounce };
}

// The dome: an ellipse centred (480, 640), rx 432, ry 556 — its top is at
// y=84 and its sides meet the side walls at y=640. It is collided
// ANALYTICALLY (see physics.collideDome), not as segments: a segmented dome
// leaves joints a fast ball catches on its way up the plunger lane, and a
// launch bounces straight back down instead of orbiting.
export const DOME = { cx: 480, cy: 640, rx: 432, ry: 556 };

// The SKY LANTERN rail: a golden curve the ball RIDES, from the mouth at
// upper right, sweeping left under the lantern strings like a paper lantern
// drifting over the market, exiting low left above the left slingshot.
// A ride has state (entry, progress, exit) — never a gate sensor.
export const SKY_RAIL = [
  { x: 802, y: 322 },
  { x: 716, y: 224 },
  { x: 590, y: 172 },
  { x: 452, y: 178 },
  { x: 330, y: 244 },
  { x: 258, y: 348 },
  { x: 232, y: 436 },
];

export function buildWalls() {
  const w = [];
  // Side walls (the dome itself is collided analytically in physics.js).
  w.push(seg(TABLE_LEFT, 640, TABLE_LEFT, 980));
  w.push(seg(TABLE_RIGHT, 640, TABLE_RIGHT, 980));
  // Plunger-lane divider: ends at y=460 so the ball clears it. It must end
  // well below the dome (y=349 at this x): a divider ending at y=380 leaves
  // only a 31px slot, and a ball sliding off the dome wedges between the
  // dome and the divider's face instead of crossing over the top.
  w.push(seg(LANE_DIVIDER_X, 460, LANE_DIVIDER_X, 980));
  // Lane outer wall continues down to the apron.
  w.push(seg(TABLE_RIGHT, 980, TABLE_RIGHT, 1184));
  w.push(seg(LANE_DIVIDER_X, 980, LANE_DIVIDER_X, 1184));
  // Apron: there is NO floor segment across the bottom. The drain is the
  // gap between the flippers, and the outlanes feed it: a ball that falls
  // through an outlane or between the flippers must fall freely past y=1184
  // to the drain at y=1204. A solid apron floor would catch it at y=1173 and
  // strand it, and a ball rolling left along that floor would roll off the
  // floor's left end and escape the table. The apron is painted, not built.
  // Left wall runs the full height instead, so the lower-left corner is closed.
  w.push(seg(TABLE_LEFT, 980, TABLE_LEFT, 1184));
  // Lower guides: outer guides angle in toward the outlanes, inlane guides
  // angle in toward the flippers. The gaps between them are the outlanes.
  w.push(seg(TABLE_LEFT, 980, 170, 1080)); // left outer guide
  w.push(seg(250, 1010, 330, 1090)); // left inlane guide
  w.push(seg(LANE_DIVIDER_X, 980, 790, 1080)); // right outer guide (divider's foot)
  w.push(seg(710, 1010, 630, 1090)); // right inlane guide
  // Slingshot housings (triangles; the kick face is the lower inner edge).
  w.push(seg(200, 950, 310, 995));
  w.push(seg(310, 995, 240, 1080));
  w.push(seg(240, 1080, 200, 950));
  w.push(seg(760, 950, 650, 995));
  w.push(seg(650, 995, 720, 1080));
  w.push(seg(720, 1080, 760, 950));
  // Sky ramp mouth: ONE short guide below the mouth funnels a ball shot
  // up the right side into the rail. There is deliberately NO guide above
  // the mouth: a horizontal guide at y~298 sits on the orbit path (the dome
  // at x=806 is y~275), and a launched ball clips its end and bounces
  // back down instead of orbiting — verified in the launch probe.
  w.push(seg(745, 360, 790, 386));
  // Dragon spinner frame: two thin guides framing the centre rollover.
  w.push(seg(430, 700, 430, 800));
  w.push(seg(530, 700, 530, 800));
  return w;
}

// Round posts capping the guide ends, so balls roll off them cleanly.
export const POSTS = [
  { x: 848, y: 460, r: 7 },
  { x: 170, y: 1080, r: 6 },
  { x: 330, y: 1090, r: 6 },
  { x: 790, y: 1080, r: 6 },
  { x: 630, y: 1090, r: 6 },
  { x: 48, y: 980, r: 6 },
  { x: 912, y: 980, r: 6 },
];
