// LANTERN MARKET dragon spinner. A spinning dragon wheel at the centre of
// the table: a ball passing through spins it, each spin pays, and during
// multiball a spin scores the JACKPOT. After the DRAGON DANCE stop is lit,
// the spinner pays double.
import { SPINNER_VALUE } from './constants.js';
import { addScore } from './scoring.js';
import { scoreJackpot } from './multiball.js';
import { scoreWizardJackpot } from './modes.js';

const SPINNER = { x: 480, y: 760, r: 30 };

export function tickSpinner(g, dt) {
  const s = g.spinner;
  if (s.cool > 0) s.cool -= dt;
  s.angle += s.vel * dt;
  s.vel *= Math.max(0, 1 - 2.2 * dt);
  if (Math.abs(s.vel) < 0.05) s.vel = 0;
  for (const b of g.balls) {
    if (b.rail) continue;
    if (s.cool > 0) continue;
    const d = Math.hypot(b.x - SPINNER.x, b.y - SPINNER.y);
    if (d < SPINNER.r + b.r) {
      const dragonLit = g.tour.lit[3];
      s.vel = Math.max(6, Math.abs(b.vx) / 60 + 4) * (b.vx >= 0 ? 1 : -1);
      s.spins += 1;
      s.cool = 0.3;
      if (!scoreWizardJackpot(g, SPINNER.x, SPINNER.y - 40) && !scoreJackpot(g, SPINNER.x, SPINNER.y - 40)) {
        addScore(g, dragonLit ? SPINNER_VALUE * 2 : SPINNER_VALUE, 'DRAGON SPIN', SPINNER.x, SPINNER.y - 44);
      }
      b.vx *= 0.85;
      break;
    }
  }
}

export { SPINNER };
