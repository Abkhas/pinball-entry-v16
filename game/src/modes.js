// LANTERN MARKET modes — the two interlocking systems.
// SYSTEM 1, STALL ECONOMY: each stall is a bank of three targets. Lighting
// all three completes an ORDER: the stall pays LANTERNS, its payout rises
// by one for the next order, and the targets reset. Order progress survives
// a drain (the fairness rule), so a half-filled stall is never lost.
// SYSTEM 2, FESTIVAL TOUR: LANTERNS light the next festival stop. Each lit
// stop changes one rule AND raises every stall's order payout by one — the
// two systems feed each other in both directions.
import { LIGHTS_BONUS, TOUR, WIZARD_JACKPOT, WIZARD_SECONDS } from './constants.js';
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
  checkWizard(g);
  return pay;
}

// The FESTIVAL OF LIGHTS wizard mode, the rung above GRAND FINALE. It
// opens when the tour is complete and every stall has served at least one
// order: a timed round with a 750,000 jackpot on the main stage.
export function checkWizard(g) {
  const w = g.wizard;
  if (w.open || w.done) return false;
  if (g.time < w.coolUntil) return false;
  if (g.tour.next < TOUR.length) return false;
  if (!g.stalls.every((s) => s.orders >= 1)) return false;
  w.open = true;
  w.active = true;
  w.until = g.time + WIZARD_SECONDS;
  g.banner = {
    text: 'FESTIVAL OF LIGHTS — WIZARD OPEN',
    sub: `MAIN STAGE PAYS 750,000 — ${WIZARD_SECONDS} SECONDS`,
    until: g.time + 3,
  };
  return true;
}

// Score the wizard jackpot on the main stage: the 750,000 jackpot plus
// the 400,000 lights bonus, and the wizard round ends.
export function scoreWizardJackpot(g, x, y) {
  const w = g.wizard;
  if (!w.active) return false;
  w.jackpots += 1;
  w.active = false;
  w.done = true;
  addScore(g, WIZARD_JACKPOT, 'FESTIVAL OF LIGHTS', x, y, 'wizard');
  addScore(g, LIGHTS_BONUS, 'LIGHTS BONUS', x, y - 40, 'wizard');
  g.banner = {
    text: 'FESTIVAL OF LIGHTS — 750,000',
    sub: 'THE WHOLE MARKET IGNITES AT ONCE',
    until: g.time + 3,
  };
  return true;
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
  checkWizard(g);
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
  // The wizard round is timed: when the clock runs out unclaimed, the
  // lights fade and the round can open again after a short cooldown.
  const w = g.wizard;
  if (w.active && g.time > w.until) {
    w.active = false;
    w.open = false;
    w.coolUntil = g.time + 10;
    g.banner = {
      text: 'FESTIVAL OF LIGHTS FADES',
      sub: 'SERVE EVERY STALL AGAIN TO RELIGHT IT',
      until: g.time + 3,
    };
  }
}
