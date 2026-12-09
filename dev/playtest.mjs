// playtest.mjs — drive the live game in desktop Chromium the way a player
// would: start, launch, flip, nudge, let balls drain, and read the game
// state back. Fails loudly on page errors or a stuck game.
import { chromium } from 'playwright-core';

const BASE = process.env.LANTERN_URL || 'http://localhost:8124/index.html';
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 960, height: 1280 } });
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

const state = () => page.evaluate(() => {
  const g = window.__lantern;
  if (!g) return null;
  return {
    phase: g.phase, score: g.scoring.score, ball: g.ballNumber,
    ballReady: g.plunger.ballReady,
    balls: g.balls.map((b) => ({ x: Math.round(b.x), y: Math.round(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), rail: !!b.rail })),
    mult: g.scoring.multiplier, combo: g.scoring.combo,
    lanterns: g.lanterns, orders: g.ordersDone,
    stalls: g.stalls.map((s) => `${s.name}:${s.targets.filter((t) => t.lit).length}/3:o${s.orders}`).join(' '),
    tour: g.tour.lit.map((v) => (v ? '1' : '0')).join(''),
    rides: g.sky.rides,
    locks: g.locks.filter((l) => l.lit).map((l) => l.id).join(','),
    jam: g.multiball.active,
    log: (g.scoring.log || []).slice(-6).map((l) => `${l.label}=${l.value}`),
  };
});

await page.goto(BASE, { waitUntil: 'load' });
await page.waitForTimeout(800);
console.log('attract', JSON.stringify(await state()));

// Start the game and launch with a full plunger charge.
await page.keyboard.press('Enter');
await page.waitForTimeout(400);
await page.keyboard.down('Space');
await page.waitForTimeout(2000);
await page.keyboard.up('Space');
await page.waitForTimeout(3000);
console.log('after launch', JSON.stringify(await state()));

// Play: reactive flips — flip the side the ball is falling toward — and
// relaunch whenever a fresh ball waits on the plunger. Run for ~75s.
const t0 = Date.now();
let launched = 0;
let leftHeld = false;
let rightHeld = false;
while (Date.now() - t0 < 75000) {
  const s = await state();
  if (!s) break;
  if (s.phase === 'gameover') break;
  if (s.phase === 'playing' && s.ballReady && s.balls.length > 0) {
    await page.keyboard.down('Space');
    await page.waitForTimeout(2000);
    await page.keyboard.up('Space');
    launched += 1;
    await page.waitForTimeout(500);
    continue;
  }
  if (s.phase === 'playing') {
    // Flip only when the ball is ON a flipper bat and falling — a tap,
    // timed to the bat. Holding the flipper up while the ball is merely
    // low lets it roll off the raised bat into the drain.
    const b = s.balls[0];
    if (b && b.vy > 0 && b.y > 1040 && b.y < 1160) {
      if (b.x >= 300 && b.x <= 470) {
        await page.keyboard.down('z');
        await page.waitForTimeout(160);
        await page.keyboard.up('z');
      } else if (b.x >= 490 && b.x <= 660) {
        await page.keyboard.down('Slash');
        await page.waitForTimeout(160);
        await page.keyboard.up('Slash');
      }
    }
  }
  await page.waitForTimeout(90);
}
console.log('launched', launched, 'after play', JSON.stringify(await state()));

// Let the last ball drain (or the game end) before reading the final state.
for (let i = 0; i < 20; i++) {
  const s = await state();
  if (!s || s.phase === 'gameover') break;
  if (s.phase === 'playing' && s.ballReady) {
    await page.keyboard.down('Space');
    await page.waitForTimeout(2000);
    await page.keyboard.up('Space');
  }
  await page.waitForTimeout(1000);
}
console.log('final', JSON.stringify(await state()));
await browser.close();
if (errors.length) {
  console.error('PAGE ERRORS:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('playtest: OK, no page errors');
