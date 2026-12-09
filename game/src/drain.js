// LANTERN MARKET drain. A drained ball is either saved (ball save is
// live, or the ball never left the plunger lane) or it ends the ball:
// the bonus tally runs, then the next ball serves. Order progress,
// lanterns and lit tour stops survive the drain.
import { BALL_SAVE_MS, DRAIN_Y } from './constants.js';
import { serveBall } from './gameflow.js';

export function drainBall(g, b) {
  const i = g.balls.indexOf(b);
  if (i !== -1) g.balls.splice(i, 1);
  if (g.ballSave.lit && g.time < g.ballSave.until) {
    g.ballSave.lit = false;
    g.banner = { text: 'BALL SAVED', sub: 'THE LANTERNS CATCH IT', until: g.time + 2 };
    serveBall(g);
    return;
  }
  if (g.balls.length > 0) return; // multiball: other balls still live
  if (g.multiball.active) {
    g.multiball.active = false;
    g.multiball.jackpotLit = false;
  }
  // A timed wizard round ends with the ball.
  if (g.wizard.active) g.wizard.active = false;
  g.phase = 'bonus';
  g.bonus.t = 0;
  g.bonus.shown = false;
  g.bonus.lines = buildBonusLines(g);
  g.bonus.total = g.bonus.lines.reduce((s, l) => s + l.value, 0);
}

function buildBonusLines(g) {
  const lines = [];
  const orders = g.ordersDone * 10000;
  if (orders > 0) lines.push({ label: `ORDERS ${g.ordersDone} x 10,000`, value: orders });
  const stops = g.tour.lit.filter(Boolean).length * 5000;
  if (stops > 0) lines.push({ label: `TOUR STOPS ${g.tour.lit.filter(Boolean).length} x 5,000`, value: stops });
  if (g.sky.rides > 0) lines.push({ label: `SKY RIDES ${g.sky.rides} x 2,500`, value: g.sky.rides * 2500 });
  lines.push({ label: `LANTERNS BANKED ${g.lanterns} x 1,000`, value: g.lanterns * 1000 });
  return lines;
}

export { BALL_SAVE_MS, DRAIN_Y };
