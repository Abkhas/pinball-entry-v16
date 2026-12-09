// LANTERN MARKET multiball. Light all three lock lanes (LEFT orbit, RIGHT
// ramp lane, CENTRE dragon spinner) and the next ball locks a festival
// lantern; three locked lanterns open LANTERN LIGHT multiball — three
// balls, with the 250,000 JACKPOT lit on the main stage. The jackpot is
// scored by hitting the centre dragon spinner while multiball runs.
import { JACKPOT, MULTIBALL_BALLS } from './constants.js';
import { addScore } from './scoring.js';
import { makeBall } from './state.js';

export function tickMultiball(g, dt) {
  void dt;
  if (g.multiball.active) return;
  if (g.locks.every((l) => l.lit) && g.phase === 'playing') {
    g.locks.forEach((l) => { l.lit = false; });
    startMultiball(g);
  }
}

function startMultiball(g) {
  g.multiball.active = true;
  g.multiball.jackpotLit = true;
  g.multiball.ballsServed = g.balls.length;
  const spots = [
    { x: 300, y: 700, vx: 200, vy: -240 },
    { x: 660, y: 700, vx: -200, vy: -240 },
  ];
  for (const s of spots) {
    if (g.balls.length >= MULTIBALL_BALLS) break;
    const b = makeBall(s.x, s.y);
    b.vx = s.vx; b.vy = s.vy;
    g.balls.push(b);
    g.multiball.ballsServed += 1;
  }
  g.banner = {
    text: 'LANTERN LIGHT MULTIBALL',
    sub: 'JACKPOT 250,000 LIT ON THE MAIN STAGE',
    until: g.time + 3,
  };
}

export function scoreJackpot(g, x, y) {
  if (!g.multiball.active || !g.multiball.jackpotLit) return false;
  g.multiball.jackpots += 1;
  g.multiball.jackpotLit = false;
  addScore(g, JACKPOT, 'JACKPOT 250,000', x, y, 'jackpot');
  g.banner = {
    text: 'JACKPOT — 250,000',
    sub: 'THE MAIN STAGE ERUPTS IN LANTERNS',
    until: g.time + 3,
  };
  return true;
}

export function maybeStartJam(g) {
  // Kept for the conductor's call shape; multiball starts from tickMultiball.
  void g;
}
