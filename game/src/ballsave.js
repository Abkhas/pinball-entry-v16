// LANTERN MARKET ball save. For a few seconds after launch the outlanes
// and the drain are forgiving: a draining ball is caught and re-served.
// The LANTERN TREE stop extends the window by five seconds.
import { BALL_SAVE_MS } from './constants.js';

export function armBallSave(g) {
  g.ballSave.lit = true;
  g.ballSave.until = g.time + BALL_SAVE_MS / 1000;
}

export function tickBallSave(g, now) {
  if (g.ballSave.lit && now >= g.ballSave.until) g.ballSave.lit = false;
}

export { BALL_SAVE_MS };
