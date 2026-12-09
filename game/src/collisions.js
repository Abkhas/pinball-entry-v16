// LANTERN MARKET collisions. The central dispatcher: every fixed step it
// asks each single-job module to resolve its own contacts, in a fixed
// order, so a ball never double-counts one touch. The wall motion itself
// lives in gameflow.tickBall.
import { tickBumpers } from './bumpers.js';
import { tickSlings } from './slingshots.js';
import { tickBank } from './targets.js';
import { tickLanes } from './lanes.js';
import { tickSpinner } from './spinner.js';
import { tickRails } from './rails.js';
import { tickRamps } from './ramps.js';

export function tickCollisions(g, dt) {
  tickRails(g, dt);
  tickRamps(g, dt);
  tickBumpers(g, dt);
  tickSlings(g, dt);
  tickBank(g, dt);
  tickLanes(g, dt);
  tickSpinner(g, dt);
}
