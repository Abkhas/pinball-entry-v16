// probe-pixels.mjs — read canvas pixels at HUD/pill/banner spots to check
// what actually painted, and report canvas vs viewport geometry.
import { chromium } from 'playwright-core';
const BASE = process.env.LANTERN_URL || 'http://localhost:8124/index.html';
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 960, height: 1280 } });
await page.goto(`${BASE}?shot=cover&seed=1`, { waitUntil: 'load' });
await page.waitForTimeout(1500);
const info = await page.evaluate(() => {
  const c = document.getElementById('game');
  const ctx = c.getContext('2d');
  const px = (x, y) => { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2], d[3]].join(','); };
  const r = c.getBoundingClientRect();
  return {
    canvasW: c.width, canvasH: c.height, rectW: r.width, rectH: r.height,
    innerW: window.innerWidth, innerH: window.innerHeight,
    hudBar: px(100, 40), scoreText: px(30, 45), ballText: px(340, 45),
    pill: px(480, 1163), apron: px(480, 1246), banner: px(480, 600),
    roundRect: typeof ctx.roundRect,
  };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
