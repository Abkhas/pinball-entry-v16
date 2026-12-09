// LANTERN MARKET modes — the two interlocking systems.
// SYSTEM 1, STALL ECONOMY: each stall is a bank of three targets. Lighting
// all three completes an ORDER: the stall pays LANTERNS, its payout rises
// by one for the next order, and the targets reset. Order progress survives
// a drain (the fairness rule), so a half-filled stall is never lost.
// SYSTEM 2, FESTIVAL TOUR: LANTERNS light the next festival stop. Each lit
// stop changes one rule AND raises every stall's order payout by one — the
// two systems feed each other in both directions.
import { TOUR } from './constants.js';
import { addLanterns, addScore, bumpCombo } from './scoring.js';

function tourLitCount(g) {
  return g.tour.lit.filter(Boolean).length;
}

function orderPayout(g, stall) {
  // Base pay + one per completed order at this stall + one per lit stop.
  return stall.basePay + stall.orders + tourLitCount(g);
}

export function completeOrder(g, stall) {
  const pay = orderPayout(g, stall);
  stall.orders += 1;
  g.ordersDone += 1;
  stall.targets.forEach((t) => { t.lit = false; });
  addLanterns(g, pay, stall.targets[1].x, stall.targets[1].y - 30);
  addScore(g, 10000, `ORDER ${stall.name}`, stall.targets[1].x, stall.targets[1].y - 50, 'orders');
  bumpCombo(g);
  g.banner = {
    text: `ORDER COMPLETE — ${stall.name} STALL`,
    sub: `PAID ${pay} LANTERNS — NEXT ORDER PAYS ${orderPayout(g, stall) + 1}`,
    until: g.time + 2.5,
  };
  tryLightTour(g);
  return pay;
}

// Light the next tour stop as soon as the player can afford it. Lighting
// spends the lanterns, changes one rule, and raises order payouts.
export function tryLightTour(g) {
  if (g.tour.next >= TOUR.length) return false;
  const stop = TOUR[g.tour.next];
  if (g.lanterns < stop.cost) return false;
  g.lanterns -= stop.cost;
  g.tour.lit[g.tour.next] = true;
  g.tour.next += 1;
  addScore(g, 25000, `TOUR ${stop.name}`, 480, 300, 'tour');
  applyStopRule(g, stop);
  g.banner = {
    text: `${stop.name} LIT — STOP ${g.tour.next} OF 5`,
    sub: stop.rule.toUpperCase(),
    until: g.time + 3,
  };
  return true;
}

function applyStopRule(g, stop) {
  if (stop.id === 'gate') {
    g.scoring.multiplier = Math.max(g.scoring.multiplier, 2);
  } else if (stop.id === 'tree') {
    g.ballSave.until = Math.max(g.ballSave.until, g.time + 5);
    g.ballSave.lit = true;
    g.extraBall.lit = true;
  } else if (stop.id === 'finale') {
    g.scoring.multiplier = 5;
    g.multiball.jackpotLit = true;
  }
  // 'stallrow' and 'dragon' act through orderPayout and the spinner tick.
}

// Per-frame mode bookkeeping: cooldowns and the extra-ball award.
export function tickModes(g, dt) {
  for (const s of g.stalls) for (const t of s.targets) if (t.cool > 0) t.cool -= dt;
  for (const l of g.lanes ? Object.values(g.lanes) : []) if (l.cool > 0) l.cool -= dt;
  if (g.extraBall.lit && g.lanternsEarned >= 30 && !g.extraBall.earned) {
    g.extraBall.earned = true;
    g.extraBall.lit = false;
    g.banner = { text: 'EXTRA BALL EARNED', sub: 'THE LANTERN TREE GRANTS ONE MORE BALL', until: g.time + 3 };
  }
  if (g.sky.rideFlash > 0) g.sky.rideFlash -= dt;
}
