const { chromium } = require('playwright');
const { setupHub } = require('./hubsetup.cjs');
const { Recorder, ease, slowTimers } = require('./seq.cjs');
const BASE = 'http://localhost:3100';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await slowTimers(ctx);
  const page = await ctx.newPage();
  await setupHub(page, BASE);
  await page.goto(BASE + '/hub/leads', { waitUntil: 'networkidle' }); await page.waitForTimeout(1200);
  const card = await page.locator('[data-drop="new"] li').first().boundingBox();
  const colNew = await page.locator('[data-drop="new"]').boundingBox();
  const colTo = await page.locator('[data-drop="contacted"]').boundingBox();
  const rec = new Recorder(page, process.argv[2]);
  await rec.init();
  const P0 = { x: card.x + card.width * 0.5, y: card.y + 34 };
  const P1 = { x: P0.x + (colTo.x - colNew.x), y: P0.y + 6 };
  await page.mouse.move(P0.x, P0.y);
  await rec.frame({ x: P0.x, y: P0.y, down: false });
  await page.mouse.down();
  await rec.frame({ x: P0.x, y: P0.y, down: true });
  const N = 64;
  for (let i = 1; i <= N; i++) {
    const e = ease(i / N);
    const x = P0.x + (P1.x - P0.x) * e;
    const y = P0.y + (P1.y - P0.y) * e - 30 * Math.sin(Math.PI * e);
    await page.mouse.move(x, y);
    await rec.frame({ x, y, down: true });
  }
  await page.mouse.up();
  for (let i = 0; i < 54; i++) await rec.frame({ x: P1.x, y: P1.y, down: false });
  rec.save({ viewport: [1440, 900], dpr: 2, card, colNew, colTo, P0, P1, release: N + 2 });
  await browser.close();
})();
