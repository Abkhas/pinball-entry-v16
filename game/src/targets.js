// LANTERN MARKET stall targets. A ball touching a stall target lights it
// (with a cooldown so one pass cannot double-count). Lighting the third
// target of a stall completes its order.
import { TARGET_VALUE } from './constants.js';
import { collideCircle } from './physics.js';
import { addScore, bumpCombo } from './scoring.js';
import { completeOrder } from './modes.js';

export function tickBank(g, dt) {
  for (const stall of g.stalls) {
    for (const t of stall.targets) {
      if (t.cool > 0) continue;
      for (const b of g.balls) {
        if (b.rail) continue;
        if (collideCircle(b, t.x, t.y, 20, 0.9)) {
          if (t.lit) { t.cool = 0.25; continue; }
          t.lit = true;
          t.cool = 0.35;
          g.stats.targetHits += 1;
          g.stats.totalHits += 1;
          addScore(g, TARGET_VALUE, `${stall.name} ${t.id.split('-')[1]}`, t.x, t.y - 24, 'orders');
          bumpCombo(g);
          if (stall.targets.every((u) => u.lit)) completeOrder(g, stall);
          break;
        }
      }
    }
  }
  void dt;
}
