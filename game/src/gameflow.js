// LANTERN MARKET game flow. Serving a ball, moving it, and deciding what
// happens when the last ball drains. The multiplier resets on a drain;
// order progress, lanterns and lit tour stops do NOT — that is the
// fairness rule printed on the table.
import { DRAIN_Y } from './constants.js';
import { makeBall } from './state.js';
import { moveBall, collideCircle } from './physics.js';
import { collideFlipper } from './flippers.js';
import { buildWalls, POSTS } from './walls.js';
import { resetCombo } from './scoring.js';

const WALLS = buildWalls();

export function serveBall(g) {
  const b = makeBall(880, 1150);
  g.balls = [b];
  g.plunger.ballReady = true;
  g.plunger.charge = 0;
  g.plunger.released = false;
  return b;
}

export function startGame(g) {
  g.phase = 'playing';
  g.ballNumber = 1;
  g.scoring.score = 0;
  g.scoring.multiplier = 1;
  g.scoring.combo = 0;
  g.stats.ballsPlayed = 0;
  serveBall(g);
}

// One ball's fixed step. Returns 'drained' when it falls past the drain.
export function tickBall(g, b, dt) {
  if (b.rail) return 'riding'; // the rail module moves riding balls
  moveBall(b, WALLS, dt);
  for (const f of [g.flippers.left, g.flippers.right]) collideFlipper(b, f);
  for (const p of POSTS) collideCircle(b, p.x, p.y, p.r, 0.6);
  if (b.y > DRAIN_Y + 40) return 'drained';
  return 'ok';
}

export function nextBallOrGameOver(g) {
  g.stats.ballsPlayed += 1;
  resetCombo(g);
  g.scoring.multiplier = 1; // only the multiplier resets on a drain
  g.ballSave.lit = false;
  g.ballSave.until = 0;
  if (g.extraBall.earned) {
    g.extraBall.earned = false;
    g.banner = { text: 'EXTRA BALL', sub: 'THE LANTERN TREE GRANTS ONE MORE', until: g.time + 2.5 };
    serveBall(g);
    g.phase = 'playing';
    return;
  }
  g.ballNumber += 1;
  if (g.ballNumber > g.ballsPerGame) {
    g.phase = 'gameover';
    return;
  }
  serveBall(g);
  g.phase = 'playing';
}
