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
  await page.goto(BASE + '/hub/schedule', { waitUntil: 'networkidle' }); await page.waitForTimeout(1200);
  const cols = await page.locator('[data-drop]').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().width > 0).map((e) => ({ d: e.dataset.drop, ...e.getBoundingClientRect().toJSON() })));
  const from = cols[2], to = cols[3];
  const card = await page.locator(`[data-drop="${from.d}"] li, [data-drop="${from.d}"] button, [data-drop="${from.d}"] a`).first().boundingBox();
  const rec = new Recorder(page, process.argv[2]);
  await rec.init();
  const P0 = { x: card.x + card.width * 0.5, y: card.y + 30 };
  const P1 = { x: P0.x + (to.x - from.x), y: P0.y + 10 };
  await page.mouse.move(P0.x, P0.y);
  await rec.frame({ x: P0.x, y: P0.y, down: false });
  await page.mouse.down();
  await rec.frame({ x: P0.x, y: P0.y, down: true });
  const N = 50;
  for (let i = 1; i <= N; i++) {
    const e = ease(i / N);
    const x = P0.x + (P1.x - P0.x) * e, y = P0.y + (P1.y - P0.y) * e - 24 * Math.sin(Math.PI * e);
    await page.mouse.move(x, y);
    await rec.frame({ x, y, down: true });
  }
  await page.mouse.up();
  const release = rec.k;
  for (let i = 0; i < 40; i++) await rec.frame({ x: P1.x, y: P1.y, down: false });
  // move to "Move inspection" and click it
  const btn = await page.getByRole('button', { name: /move inspection/i }).boundingBox();
  const B = { x: btn.x + btn.width * 0.5, y: btn.y + btn.height * 0.5 };
  const M = 36;
  for (let i = 1; i <= M; i++) {
    const e = ease(i / M);
    const x = P1.x + (B.x - P1.x) * e, y = P1.y + (B.y - P1.y) * e;
    await page.mouse.move(x, y);
    await rec.frame({ x, y, down: false });
  }
  const click = rec.k;
  await page.mouse.down(); await rec.frame({ x: B.x, y: B.y, down: true });
  await page.mouse.up();
  for (let i = 0; i < 50; i++) await rec.frame({ x: B.x, y: B.y, down: false });
  rec.save({ viewport: [1440, 900], dpr: 2, from, to, card, P0, P1, B, release, click });
  await browser.close();
})();
