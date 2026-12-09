// probe-systems.mjs — verify the two interlocking systems directly through
// the debug handle: orders pay lanterns and compound, lanterns light tour
// stops, the sky rail rides with state, locks open multiball, and order
// progress survives a drain.
import { chromium } from 'playwright-core';

const BASE = process.env.LANTERN_URL || 'http://localhost:8124/index.html';
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 960, height: 1280 } });
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
const snap = () => page.evaluate(() => {
  const g = window.__lantern;
  return {
    lanterns: g.lanterns, earned: g.lanternsEarned, orders: g.ordersDone,
    stalls: g.stalls.map((s) => `${s.name}:${s.targets.filter((t) => t.lit).length}/3:o${s.orders}:pay${s.pay}`).join(' '),
    tour: g.tour.lit.map((v) => (v ? '1' : '0')).join(''), next: g.tour.next,
    mult: g.scoring.multiplier, rides: g.sky.rides, banked: g.sky.lanternsBanked,
    locks: g.locks.map((l) => (l.lit ? '1' : '0')).join(''),
    jam: g.multiball.active, balls: g.balls.length, jackpots: g.multiball.jackpots,
    score: g.scoring.score,
  };
});
const putBall = (x, y, vx, vy) => page.evaluate(([x, y, vx, vy]) => {
  const g = window.__lantern;
  const b = g.balls[0];
  b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.rail = null;
  g.plunger.ballReady = false;
}, [x, y, vx, vy]);

await page.goto(BASE, { waitUntil: 'load' });
await page.waitForTimeout(600);
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
console.log('start', JSON.stringify(await snap()));

// 1. Light NOODLE's three targets by rolling the ball through each.
for (const [x, y] of [[190, 540], [272, 540], [354, 540]]) {
  await putBall(x, y, 0, 60);
  await page.waitForTimeout(600);
}
console.log('after NOODLE order', JSON.stringify(await snap()));

// 2. Light TEA's three targets: second order, payout should rise.
for (const [x, y] of [[210, 700], [292, 700], [374, 700]]) {
  await putBall(x, y, 0, 60);
  await page.waitForTimeout(600);
}
console.log('after TEA order', JSON.stringify(await snap()));

// 3. Top up lanterns and complete one more order: the GATE stop should light.
await page.evaluate(() => { const g = window.__lantern; g.lanterns += 6; });
for (const [x, y] of [[626, 540], [708, 540], [790, 540]]) {
  await putBall(x, y, 0, 60);
  await page.waitForTimeout(600);
}
console.log('after DUMPLING order (tour?)', JSON.stringify(await snap()));

// 4. Rail ride: place the ball at the mouth moving up-right.
await putBall(780, 350, 120, -200);
await page.waitForTimeout(2500);
console.log('after rail attempt', JSON.stringify(await snap()));

// 5. Locks: light all three, multiball should start.
await page.evaluate(() => {
  const g = window.__lantern;
  g.locks.forEach((l) => { l.lit = true; });
});
await page.waitForTimeout(800);
console.log('after locks lit', JSON.stringify(await snap()));

// 6. Drain keeps order progress: light 2 SWEETS targets, drain the ball.
await page.evaluate(() => {
  const g = window.__lantern;
  g.multiball.active = false;
  g.balls = g.balls.slice(0, 1);
});
for (const [x, y] of [[606, 700], [688, 700]]) {
  await putBall(x, y, 0, 60);
  await page.waitForTimeout(600);
}
const before = await snap();
await putBall(480, 1150, 0, 300); // drop it between the flippers
await page.waitForTimeout(5000);
const after = await snap();
console.log('before drain', JSON.stringify(before));
console.log('after drain', JSON.stringify(after));
await browser.close();
if (errors.length) { console.error('PAGE ERRORS:\n' + errors.join('\n')); process.exit(1); }
console.log('probe-systems: OK, no page errors');
