// probe-launch.mjs — trace one full-power launch, sampling the ball
// every 100ms, to see whether it orbits over the dome or falls back.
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
  return { phase: g.phase, ready: g.plunger.ballReady, balls: g.balls.map((b) => ({ x: Math.round(b.x), y: Math.round(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), rail: !!b.rail })) };
});

await page.goto(BASE, { waitUntil: 'load' });
await page.waitForTimeout(600);
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
await page.keyboard.down('Space');
await page.waitForTimeout(900);
await page.keyboard.up('Space');
for (let i = 0; i < 40; i++) {
  const s = await state();
  console.log(`${(i * 0.1).toFixed(1)}s`, JSON.stringify(s));
  await page.waitForTimeout(100);
}
await browser.close();
if (errors.length) { console.error('PAGE ERRORS:\n' + errors.join('\n')); process.exit(1); }
console.log('probe: OK');
