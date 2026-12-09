// probe-flipper.mjs — place a ball just above the left flipper, hold the
// flipper, and check the ball gets kicked up with real speed.
import { chromium } from 'playwright-core';

const BASE = process.env.LANTERN_URL || 'http://localhost:8124/index.html';
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 960, height: 1280 } });
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
const ball = () => page.evaluate(() => {
  const g = window.__lantern;
  const b = g.balls[0];
  return b ? { x: Math.round(b.x), y: Math.round(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy) } : null;
});

await page.goto(BASE, { waitUntil: 'load' });
await page.waitForTimeout(600);
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
// Place the ball on the left flipper, falling gently.
await page.evaluate(() => {
  const g = window.__lantern;
  const b = g.balls[0];
  b.x = 400; b.y = 1100; b.vx = 0; b.vy = 120;
  g.plunger.ballReady = false;
});
await page.keyboard.down('z');
let maxUp = 0;
for (let i = 0; i < 20; i++) {
  const s = await ball();
  if (s && s.vy < maxUp) maxUp = s.vy;
  console.log(`${(i * 0.1).toFixed(1)}s`, JSON.stringify(s));
  await page.waitForTimeout(100);
}
await page.keyboard.up('z');
console.log('max upward vy:', maxUp, maxUp < -500 ? 'FLIPPER KICK OK' : 'FLIPPER KICK WEAK');
await browser.close();
if (errors.length) { console.error('PAGE ERRORS:\n' + errors.join('\n')); process.exit(1); }
console.log('probe: OK');
