// LANTERN MARKET skill shot. The launch tier is judged by how far the
// ball climbs: a soft launch drops into the lower lanes, a mid launch
// reaches the stall rows, a full launch rides the dome into the orbit.
// The tier lights on the HUD and pays once per ball.
import { SKILL_SHOT_VALUE } from './constants.js';
import { addScore } from './scoring.js';

export function judgeSkillShot(g, tier) {
  if (g.skill.earned) return;
  g.skill.earned = true;
  g.skill.tiersLit[tier] = true;
  const names = ['SOFT LAUNCH', 'MARKET LAUNCH', 'FULL ORBIT'];
  const pay = SKILL_SHOT_VALUE * (tier + 1);
  addScore(g, pay, `SKILL ${names[tier]}`, 880, 420);
  g.banner = {
    text: `SKILL SHOT — ${names[tier]}`,
    sub: `+${(pay * g.scoring.multiplier).toLocaleString('en-US')} — LANTERN TREE NEXT`,
    until: g.time + 2.5,
  };
}
