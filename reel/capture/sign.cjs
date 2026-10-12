const { chromium } = require('playwright');
const { setupHub } = require('./hubsetup.cjs');
const { Recorder, ease, slowTimers } = require('./seq.cjs');
const { signature, length } = require('./signature.cjs');
const BASE = 'http://localhost:3100';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 834, height: 1194 }, deviceScaleFactor: 2 });
  await slowTimers(ctx);
  const page = await ctx.newPage();
  await setupHub(page, BASE);
  await page.goto(BASE + '/hub/documents/new?job=in_118', { waitUntil: 'networkidle' }); await page.waitForTimeout(800);
  await page.getByRole('button', { name: /create 3/i }).first().click();
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /sign now on this device/i }).click();
  await page.waitForTimeout(1200);
  const rec = new Recorder(page, process.argv[2]);
  await rec.init();
  const scroller = 'div.fixed.inset-0.overflow-y-auto';
  await rec.frame({ phase: 'top' });
  // scroll to the signing panel
  const target = await page.evaluate((sel) => {
    const s = document.querySelector(sel), c = s.querySelector('canvas');
    return c.getBoundingClientRect().top + s.scrollTop - 420;
  }, scroller);
  const S = 70;
  for (let i = 1; i <= S; i++) {
    const y = target * ease(i / S);
    await page.evaluate(([sel, y]) => { document.querySelector(sel).scrollTop = y; }, [scroller, y]);
    await rec.frame({ phase: 'scroll', scroll: y });
  }
  for (let i = 0; i < 10; i++) await rec.frame({ phase: 'hold' });
  // name
  const name = page.getByLabel(/full legal name/i);
  const nb = await name.boundingBox();
  const val = await name.inputValue();
  console.log('name value:', JSON.stringify(val));
  await name.click();
  await rec.frame({ phase: 'tap', x: nb.x + 60, y: nb.y + nb.height / 2, down: true });
  if (!val) {
    for (const ch of 'Priya Raman') { await page.keyboard.type(ch); await rec.frame({ phase: 'type' }); await rec.frame({ phase: 'type' }); }
  }
  for (let i = 0; i < 8; i++) await rec.frame({ phase: 'hold' });
  // signature
  const cb = await page.locator(scroller + ' canvas').boundingBox();
  console.log('canvas', JSON.stringify(cb));
  const box = { x: cb.x + cb.width * 0.12, y: cb.y + cb.height * 0.14, w: cb.width * 0.7, h: cb.height * 0.72 };
  const strokes = signature(box);
  const total = strokes.reduce((a, s) => a + length(s), 0);
  const DRAW = 84; // frames spent drawing
  for (const s of strokes) {
    const L = length(s);
    const frames = Math.max(2, Math.round((DRAW * L) / total));
    await page.mouse.move(s[0].x, s[0].y);
    await page.mouse.down();
    let idx = 0;
    for (let f = 1; f <= frames; f++) {
      const until = Math.round(((s.length - 1) * f) / frames);
      while (idx < until) { idx++; await page.mouse.move(s[idx].x, s[idx].y); }
      await rec.frame({ phase: 'sign', x: s[idx].x, y: s[idx].y, down: true });
    }
    await page.mouse.up();
    await rec.frame({ phase: 'sign', x: s[idx].x, y: s[idx].y, down: false });
  }
  for (let i = 0; i < 12; i++) await rec.frame({ phase: 'hold' });
  // agree + sign
  const agree = page.locator(scroller + ' input[type=checkbox]');
  const ab = await agree.boundingBox();
  await agree.check();
  await rec.frame({ phase: 'tap', x: ab.x + ab.width / 2, y: ab.y + ab.height / 2, down: true });
  for (let i = 0; i < 14; i++) await rec.frame({ phase: 'hold' });
  const btn = page.getByRole('button', { name: /sign 3 documents/i });
  const bb = await btn.boundingBox();
  await btn.click();
  await rec.frame({ phase: 'tap', x: bb.x + bb.width / 2, y: bb.y + bb.height / 2, down: true });
  await page.waitForTimeout(600);
  for (let i = 0; i < 70; i++) await rec.frame({ phase: 'after' });
  rec.save({ viewport: [834, 1194], dpr: 2, canvas: cb });
  await page.screenshot({ path: process.argv[2] + '/after_full.png', fullPage: true });
  await browser.close();
})();
