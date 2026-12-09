// probe-rail.mjs — place the ball at the sky rail mouth moving up-right
// and watch it ride the rail to the exit.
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
  const b = g.balls[0];
  return { rides: g.sky.rides, banked: g.sky.lanternsBanked, lanterns: g.lanterns,
    ball: b ? { x: Math.round(b.x), y: Math.round(b.y), rail: !!b.rail, s: b.rail ? b.rail.s.toFixed(2) : null } : null };
});
await page.goto(BASE, { waitUntil: 'load' });
await page.waitForTimeout(600);
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
await page.evaluate(() => {
  const g = window.__lantern;
  const b = g.balls[0];
  b.x = 795; b.y = 330; b.vx = 150; b.vy = -220; b.rail = null;
  g.plunger.ballReady = false;
});
for (let i = 0; i < 30; i++) {
  console.log(`${(i * 0.1).toFixed(1)}s`, JSON.stringify(await snap()));
  await page.waitForTimeout(100);
}
await browser.close();
if (errors.length) { console.error('PAGE ERRORS:\n' + errors.join('\n')); process.exit(1); }
console.log('probe-rail: OK');
