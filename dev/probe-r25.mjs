// probe-r25.mjs — verify the round-25 additions directly through the debug
// handle: SPICE/FLOWER orders pay, market rollovers pay 2 lanterns,
// lower bumpers pay a lantern every fifth hit, and the FESTIVAL OF LIGHTS
// wizard opens on tour-complete + every stall served, then pays its
// jackpot + lights bonus on the main stage.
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
    stalls: g.stalls.map((s) => `${s.name}:${s.targets.filter((t) => t.lit).length}/3:o${s.orders}`).join(' '),
    tour: g.tour.lit.map((v) => (v ? '1' : '0')).join(''), next: g.tour.next,
    mult: g.scoring.multiplier, score: g.scoring.score,
    wizard: { open: g.wizard.open, active: g.wizard.active, done: g.wizard.done, jackpots: g.wizard.jackpots },
    ledgerWizard: g.ledger.wizard,
    mkt: [g.lanes.mktLeft.lit, g.lanes.mktMid.lit, g.lanes.mktRight.lit].map((v) => (v ? '1' : '0')).join(''),
    jadeHits: g.bumpers[3].hits, rubyHits: g.bumpers[4].hits,
    banner: g.banner.text,
  };
});
const putBall = (x, y, vx, vy) => page.evaluate(([x, y, vx, vy]) => {
  const g = window.__lantern;
  const b = g.balls[0];
  b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.rail = null;
  g.plunger.ballReady = false;
}, [x, y, vx, vy]);
const set = (fn) => page.evaluate(fn);

await page.goto(BASE, { waitUntil: 'load' });
await page.waitForTimeout(600);
await page.keyboard.press('Enter');
await page.waitForTimeout(300);

// 1. SPICE order: light its three targets by rolling through each.
for (const t of [[170, 880], [252, 880], [334, 880]]) {
  await putBall(t[0], t[1] - 40, 0, 120);
  await page.waitForTimeout(350);
}
console.log('after SPICE order', JSON.stringify(await snap()));

// 2. Market rollovers: roll through all three, expect +2 lanterns + reset.
for (const t of [[360, 985], [480, 985], [600, 985]]) {
  await putBall(t[0], t[1] - 40, 0, 120);
  await page.waitForTimeout(350);
}
console.log('after market lanes', JSON.stringify(await snap()));

// 3. Lower bumpers: hammer JADE five times, expect +1 lantern.
for (let i = 0; i < 5; i++) {
  await set(() => { const g = window.__lantern; g.bumpers[3].cool = 0; });
  await putBall(420, 945 - 40, 0, 150);
  await page.waitForTimeout(300);
}
console.log('after JADE x5', JSON.stringify(await snap()));

// 4. Wizard: tour complete + every stall served at least once, then one
// more order completes to trigger the open check.
await set(() => {
  const g = window.__lantern;
  g.tour.lit = [true, true, true, true, true];
  g.tour.next = 5;
  g.scoring.multiplier = 5;
  g.stalls.forEach((s) => { if (s.orders < 1) s.orders = 1; });
  g.stalls[5].targets[0].lit = true;
  g.stalls[5].targets[1].lit = true;
});
await putBall(790, 880 - 40, 0, 120);
await page.waitForTimeout(400);
console.log('after wizard open check', JSON.stringify(await snap()));

// 5. Spinner hit during the wizard scores the jackpot + lights bonus.
await putBall(480, 760 - 40, 0, 150);
await page.waitForTimeout(400);
console.log('after wizard jackpot', JSON.stringify(await snap()));

// 6. Wizard expiry: reopen the check path with a fresh wizard, force the
// clock past its end, and confirm it fades without paying.
await set(() => {
  const g = window.__lantern;
  g.wizard = { open: true, active: true, done: false, until: g.time - 1, coolUntil: 0, jackpots: 1 };
});
await page.waitForTimeout(400);
console.log('after wizard expiry', JSON.stringify(await snap()));

console.log(errors.length ? `probe-r25: FAIL ${errors.join(' | ')}` : 'probe-r25: OK, no page errors');
await browser.close();
process.exit(errors.length ? 1 : 0);
