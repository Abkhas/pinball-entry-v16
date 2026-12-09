// LANTERN MARKET bumpers. Three paper-lantern bumpers across the upper
// table. A hit kicks the ball away hard and flashes the lantern, with a
// cooldown so one touch cannot retrigger.
import { BUMPER_VALUE } from './constants.js';
import { collideCircle } from './physics.js';
import { addLanterns, addScore, bumpCombo } from './scoring.js';

export function tickBumpers(g, dt) {
  for (const bp of g.bumpers) {
    if (bp.cool > 0) bp.cool -= dt;
    if (bp.flash > 0) bp.flash -= dt;
    for (const b of g.balls) {
      if (b.rail) continue;
      if (bp.cool > 0) continue;
      const d = Math.hypot(b.x - bp.x, b.y - bp.y);
      if (d < bp.r + b.r + 2) {
        const nx = (b.x - bp.x) / (d || 1);
        const ny = (b.y - bp.y) / (d || 1);
        b.x = bp.x + nx * (bp.r + b.r + 1);
        b.y = bp.y + ny * (bp.r + b.r + 1);
        const kick = 620;
        b.vx = nx * kick + b.vx * 0.2;
        b.vy = ny * kick + b.vy * 0.2;
        bp.flash = 0.25;
        bp.cool = 0.18;
        bp.hits += 1;
        g.stats.totalHits += 1;
        addScore(g, BUMPER_VALUE, bp.name, bp.x, bp.y - 34);
        bumpCombo(g);
        // The lower pair feeds the economy: every fifth hit on JADE or
        // RUBY pays a LANTERN, so the lower half pays into the systems.
        if ((bp.id === 'jade' || bp.id === 'ruby') && bp.hits % 5 === 0) {
          addLanterns(g, 1, bp.x, bp.y - 52);
        }
        break;
      }
    }
  }
  void collideCircle;
}
