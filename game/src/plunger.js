// LANTERN MARKET plunger. Hold Space to charge, release to launch. The
// charge sets the launch speed; a full charge is strong enough to ride
// the dome around the top and into the orbit. A ball resting in the lane
// re-arms the plunger.
import { LANE_DIVIDER_X } from './constants.js';
import { armBallSave } from './ballsave.js';

const LAUNCH_MIN = 900;
const LAUNCH_MAX = 2350;

export function rearmPlunger(plunger, b) {
  if (b.x > LANE_DIVIDER_X + 8 && b.y > 1050 && b.vy >= -40 && !plunger.ballReady) {
    plunger.ballReady = true;
    plunger.charge = 0;
    plunger.released = false;
  }
}

// Returns the skill tier (0-2) on release, or -1 while charging / idle.
// While the ball is ready the plunger spring holds it at the lane bottom:
// it must not fall through the lane and drain before the player launches.
export function tickPlunger(plunger, dt, spaceDown, ball) {
  if (!plunger.ballReady || !ball) return -1;
  ball.x = 880;
  ball.y = 1150;
  ball.vx = 0;
  ball.vy = 0;
  if (spaceDown && !plunger.released) {
    plunger.charging = true;
    plunger.charge = Math.min(1, plunger.charge + dt * 1.4);
    ball.x = 880;
    ball.y = 1150;
    ball.vx = 0;
    ball.vy = 0;
    return -1;
  }
  if (plunger.charging && !spaceDown) {
    plunger.charging = false;
    plunger.released = true;
    plunger.ballReady = false;
    const tier = plunger.charge > 0.85 ? 2 : plunger.charge > 0.55 ? 1 : 0;
    ball.vy = -(LAUNCH_MIN + (LAUNCH_MAX - LAUNCH_MIN) * plunger.charge);
    ball.vx = 0;
    return tier;
  }
  return -1;
}

export { armBallSave };
