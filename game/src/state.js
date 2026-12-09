// LANTERN MARKET state. One object every module reads and writes;
// makeGame builds a fresh table, applyStagedState poses it for a
// screenshot (?shot=...).
import {
  BALLS_PER_GAME, BALL_RADIUS, FLIPPER_Y, HIGH_SCORES, LOCKS, STALLS, TOUR,
} from './constants.js';

export function makeBall(x, y) {
  return {
    x, y, vx: 0, vy: 0, r: BALL_RADIUS,
    rail: null, // { path, s, speed } while riding the SKY LANTERN rail
    trail: [], // last positions, for the glow trail
    scoredSinceFlipper: false,
    saveBounced: false,
  };
}

export function makeFlipper(side) {
  const pivotX = side === 'left' ? 352 : 608;
  return {
    side, pivotX, pivotY: FLIPPER_Y, len: 96, angle: side === 'left' ? 0.52 : Math.PI - 0.52,
    restAngle: side === 'left' ? 0.52 : Math.PI - 0.52,
    upAngle: side === 'left' ? -0.5 : Math.PI + 0.5,
    held: false, wasDown: false, angVel: 0,
  };
}

// One stall bank: three round targets in a row, each with its own spot.
function makeStall(def, y, x0, dx) {
  return {
    id: def.id, name: def.name, basePay: def.basePay,
    targets: [0, 1, 2].map((i) => ({
      id: `${def.id}-${i}`, x: x0 + i * dx, y, lit: false, cool: 0,
    })),
    orders: 0, // completed orders this game
    pay: def.basePay, // current payout in LANTERNS; rises per order
  };
}

export function makeGame() {
  return {
    time: 0,
    phase: 'attract', // attract | playing | bonus | gameover
    frozen: false,
    frozenT: 0,
    showProof: false,
    ballNumber: 1,
    ballsPerGame: BALLS_PER_GAME,
    balls: [],
    flippers: { left: makeFlipper('left'), right: makeFlipper('right') },
    plunger: { charge: 0, charging: false, ballReady: false, released: false },
    scoring: {
      score: 0, multiplier: 1, combo: 0, bestCombo: 0,
      popups: [], // {x, y, text, t, ttl}
      log: [], // last scored events, newest last
    },
    // SYSTEM 1 — STALL ECONOMY. Six banks; a lit target stays lit until
    // its order completes, and order progress survives a drain.
    stalls: [
      makeStall(STALLS[0], 560, 190, 82),
      makeStall(STALLS[1], 560, 626, 82),
      makeStall(STALLS[2], 720, 210, 82),
      makeStall(STALLS[3], 720, 606, 82),
      makeStall(STALLS[4], 880, 170, 82),
      makeStall(STALLS[5], 880, 626, 82),
    ],
    // LANTERNS: the currency orders pay and the tour spends.
    lanterns: 0,
    lanternsEarned: 0,
    ordersDone: 0,
    // SYSTEM 2 — FESTIVAL TOUR. Five stops; each lit stop changes a rule
    // and raises every stall's order payout by one lantern.
    tour: {
      lit: TOUR.map(() => false),
      next: 0, // index of the next stop to light
    },
    // The FESTIVAL OF LIGHTS wizard mode, the rung above GRAND FINALE.
    // It opens when the tour is complete and every stall has served at
    // least one order: a timed round with a 750,000 jackpot on the main
    // stage, then a 400,000 lights bonus when the jackpot is scored.
    wizard: { open: false, active: false, done: false, until: 0, coolUntil: 0, jackpots: 0 },
    // The SKY LANTERN ramp: a rail-riding capture with state.
    sky: { rides: 0, lanternsBanked: 0, rideFlash: 0 },
    // Lock lanes for LANTERN LIGHT multiball.
    locks: LOCKS.map((l) => ({ ...l, lit: false })),
    multiball: { active: false, ballsServed: 0, jackpotLit: false, jackpots: 0 },
    skill: { earned: false, tiersLit: [false, false, false] },
    ballSave: { until: 0, lit: false },
    extraBall: { lit: false, earned: false },
    nudge: { count: 0, lastAt: -999, tiltUntil: 0, dx: 0, dy: 0 },
    spinner: { angle: 0, vel: 0, spins: 0, cool: 0 },
    bumpers: [
      { id: 'paper', name: 'PAPER', x: 330, y: 380, r: 26, flash: 0, cool: 0, hits: 0 },
      { id: 'silk', name: 'SILK', x: 480, y: 330, r: 26, flash: 0, cool: 0, hits: 0 },
      { id: 'gold', name: 'GOLD', x: 630, y: 380, r: 26, flash: 0, cool: 0, hits: 0 },
      // Lower bumper pair, below the banner line: the lower half's own
      // cluster. Every fifth hit on one pays a LANTERN.
      { id: 'jade', name: 'JADE', x: 420, y: 945, r: 26, flash: 0, cool: 0, hits: 0 },
      { id: 'ruby', name: 'RUBY', x: 540, y: 945, r: 26, flash: 0, cool: 0, hits: 0 },
    ],
    slings: [
      { id: 'left', x: 236, y: 1010, flash: 0, cool: 0, hits: 0 },
      { id: 'right', x: 724, y: 1010, flash: 0, cool: 0, hits: 0 },
    ],
    // Rollover lanes: left orbit (LEFT lock), right ramp lane (RIGHT lock),
    // centre dragon spinner (CENTRE lock), plus inlanes and outlanes.
    lanes: {
      orbitLeft: { x: 120, y: 700, lit: false, cool: 0 },
      orbitRight: { x: 800, y: 700, lit: false, cool: 0 },
      dragon: { x: 480, y: 760, lit: false, cool: 0 },
      inLeft: { x: 300, y: 1060, lit: false, cool: 0 },
      inRight: { x: 660, y: 1060, lit: false, cool: 0 },
      outLeft: { x: 178, y: 1030, lit: false, cool: 0 },
      outRight: { x: 782, y: 1030, lit: false, cool: 0 },
      // Market rollovers across the lower half: light all three and the
      // market pays 2 LANTERNS. They sit between the lower bumpers and
      // the lock lanterns, so the lower half has lanes to aim at too.
      mktLeft: { x: 360, y: 985, lit: false, cool: 0 },
      mktMid: { x: 480, y: 985, lit: false, cool: 0 },
      mktRight: { x: 600, y: 985, lit: false, cool: 0 },
    },
    stats: { ballsPlayed: 0, totalHits: 0, targetHits: 0, rides: 0, bestCombo: 0 },
    // Exact-arithmetic ledger: each category holds what it actually paid
    // (after the multiplier), so the proof screen always sums exactly.
    ledger: { orders: 0, tour: 0, festival: 0, jackpot: 0, finale: 0, wizard: 0 },
    bonus: { t: 0, lines: [], total: 0, shown: false },
    banner: { text: '', sub: '', until: 0 },
    aimGuide: { visible: false },
    proof: { lines: [], total: 0 },
    highScores: HIGH_SCORES.map((h) => ({ ...h })),
    tourDef: TOUR,
  };
}

// ---- staged states for screenshots (?shot=cover|aim|proof|encore) -----------
export function applyStagedState(g, shot) {
  if (shot === 'cover') {
    // Live play, not an attract overlay: mid-game, stalls half-lit, the
    // ball on the left flipper, an order just paid.
    g.phase = 'playing';
    g.ballNumber = 2;
    g.scoring.score = 320000;
    g.scoring.multiplier = 3;
    g.scoring.combo = 4;
    g.stalls[0].targets[0].lit = true;
    g.stalls[0].targets[1].lit = true;
    g.stalls[1].targets[0].lit = true;
    g.stalls[2].targets.forEach((t) => { t.lit = true; });
    g.stalls[2].orders = 1;
    g.stalls[2].pay = 5;
    // The lower half is alive too: SPICE half-served, FLOWER started,
    // the JADE bumper flashing, the middle market lane lit.
    g.stalls[4].targets[0].lit = true;
    g.stalls[4].targets[1].lit = true;
    g.stalls[5].targets[0].lit = true;
    g.bumpers[3].flash = 0.25;
    g.lanes.mktMid.lit = true;
    g.lanterns = 9;
    g.lanternsEarned = 14;
    g.ordersDone = 2;
    g.tour.lit[0] = true;
    g.tour.next = 1;
    g.ballSave.lit = true;
    g.ballSave.until = 1e9;
    g.balls = [makeBall(350, 950)];
    g.balls[0].vx = -80; g.balls[0].vy = 150;
    g.frozen = true;
    g.frozenT = 12.5;
    g.banner = { text: 'ORDER COMPLETE — TEA STALL', sub: 'PAID 5 LANTERNS — STALL ROW NEXT, 6 LANTERNS', until: 1e9 };
    return;
  }
  if (shot === 'aim') {
    g.phase = 'playing';
    g.ballNumber = 2;
    g.scoring.score = 320000;
    g.scoring.multiplier = 3;
    g.scoring.combo = 4;
    g.stalls[0].targets.forEach((t) => { t.lit = true; });
    g.stalls[0].orders = 1;
    g.stalls[1].targets[0].lit = true;
    g.stalls[1].targets[1].lit = true;
    g.lanterns = 6;
    g.lanternsEarned = 11;
    g.ordersDone = 1;
    g.tour.lit[0] = true;
    g.tour.next = 1;
    g.ballSave.lit = true;
    g.ballSave.until = 1e9;
    g.sky.rides = 2;
    g.sky.lanternsBanked = 2;
    g.locks[0].lit = true;
    g.stalls[4].targets[0].lit = true;
    g.bumpers[4].flash = 0.25;
    g.lanes.mktLeft.lit = true;
    g.lanes.mktMid.lit = true;
    // The ball rides the sky rail mid-curve, frozen mid-ride.
    const b = makeBall(560, 190);
    b.rail = { path: 'sky', s: 0.45, speed: 620 };
    b.vx = 420; b.vy = 120;
    g.balls = [b, makeBall(430, 900)];
    g.balls[1].vx = -160; g.balls[1].vy = 320;
    g.frozen = true;
    g.frozenT = 12.5;
    g.banner = { text: 'SKY LANTERN — RIDE 2 OF 3', sub: 'ONE MORE RIDE PAYS THE FESTIVAL BONUS', until: 1e9 };
    return;
  }
  if (shot === 'proof') {
    g.phase = 'playing';
    g.showProof = true;
    g.frozen = true;
    g.frozenT = 42.0;
    g.ballNumber = 3;
    g.scoring.score = 2450000;
    g.scoring.multiplier = 5;
    g.scoring.combo = 9;
    g.stalls.forEach((s) => { s.targets.forEach((t) => { t.lit = true; }); });
    g.stalls[0].orders = 3; g.stalls[1].orders = 2; g.stalls[2].orders = 2; g.stalls[3].orders = 1;
    g.stalls[4].orders = 1; g.stalls[5].orders = 1;
    g.lanterns = 12;
    g.lanternsEarned = 40;
    g.ordersDone = 10;
    g.tour.lit = [true, true, true, true, true];
    g.tour.next = 5;
    g.sky.rides = 3;
    g.sky.lanternsBanked = 3;
    g.locks.forEach((l) => { l.lit = true; });
    g.multiball.jackpots = 1;
    g.wizard = { open: true, active: false, done: true, until: 0, coolUntil: 0, jackpots: 1 };
    g.balls = [makeBall(480, 700)];
    g.proof = {
      lines: [
        { label: 'ORDERS 10 x 10,000', value: 100000 },
        { label: 'TOUR STOPS 5 x 25,000', value: 125000 },
        { label: 'FESTIVAL BONUS', value: 50000 },
        { label: 'JACKPOT 250,000', value: 250000 },
        { label: 'GRAND FINALE BONUS', value: 300000 },
        { label: 'FESTIVAL OF LIGHTS JACKPOT', value: 750000 },
        { label: 'LIGHTS BONUS', value: 400000 },
        { label: 'TARGETS + ROLLOVERS', value: 475000 },
      ],
      total: 2450000,
    };
    return;
  }
  if (shot === 'encore') {
    g.phase = 'playing';
    g.ballNumber = 3;
    g.scoring.score = 540000;
    g.scoring.multiplier = 4;
    g.scoring.combo = 6;
    g.stalls.forEach((s) => { s.targets.forEach((t) => { t.lit = true; }); });
    g.stalls[0].orders = 2; g.stalls[1].orders = 1;
    g.stalls[4].orders = 1; g.stalls[5].orders = 1;
    g.bumpers[3].flash = 0.25;
    g.lanes.mktLeft.lit = true;
    g.lanes.mktMid.lit = true;
    g.lanterns = 4;
    g.lanternsEarned = 22;
    g.ordersDone = 5;
    g.tour.lit = [true, true, true, false, false];
    g.tour.next = 3;
    g.sky.rides = 3;
    g.locks.forEach((l) => { l.lit = true; });
    g.multiball.active = true;
    g.multiball.ballsServed = 3;
    g.multiball.jackpotLit = true;
    g.balls = [makeBall(300, 760), makeBall(620, 520), makeBall(480, 980)];
    g.balls[0].vx = 240; g.balls[0].vy = -180;
    g.balls[1].vx = -200; g.balls[1].vy = 260;
    g.balls[2].vx = 120; g.balls[2].vy = -300;
    g.frozen = true;
    g.frozenT = 28.0;
    g.banner = { text: 'GRAND FINALE — LANTERN LIGHT', sub: 'JACKPOT LIT ON THE MAIN STAGE — 250,000', until: 1e9 };
  }
}
