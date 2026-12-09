// LANTERN MARKET slingshots. Two triangular kickers above the flippers.
// A ball touching the kick face is thrown across the table, with a
// cooldown so a resting ball cannot retrigger.
import { SLING_VALUE } from './constants.js';
import { addScore } from './scoring.js';

const SLING_W = 74;
const SLING_H = 44;

export function tickSlings(g, dt) {
  for (const s of g.slings) {
    if (s.cool > 0) s.cool -= dt;
    if (s.flash > 0) s.flash -= dt;
    for (const b of g.balls) {
      if (b.rail) continue;
      if (s.cool > 0) continue;
      const dx = b.x - s.x;
      const dy = b.y - s.y;
      if (Math.abs(dx) < SLING_W / 2 + b.r && Math.abs(dy) < SLING_H / 2 + b.r && dy > -SLING_H / 2) {
        const dir = s.id === 'left' ? 1 : -1;
        b.vx = dir * 520 + dx * 4;
        b.vy = -420;
        b.x += dir * 14;
        s.flash = 0.2;
        s.cool = 0.22;
        s.hits += 1;
        addScore(g, SLING_VALUE, 'SLING', b.x, b.y - 24);
        break;
      }
    }
  }
  void dt;
}
