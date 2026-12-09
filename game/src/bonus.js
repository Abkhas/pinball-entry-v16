// LANTERN MARKET end-of-ball bonus. The tally counts up line by line,
// adds the total to the score, then calls done — the conductor's callback
// serves the next ball or ends the game.
import { addScore } from './scoring.js';

export function tickBonus(g, dt, done) {
  g.bonus.t += dt;
  if (!g.bonus.shown && g.bonus.t > 0.6) {
    g.bonus.shown = true;
    if (g.bonus.total > 0) addScore(g, g.bonus.total, 'BONUS', 480, 640);
  }
  if (g.bonus.t > 2.6) done();
}
