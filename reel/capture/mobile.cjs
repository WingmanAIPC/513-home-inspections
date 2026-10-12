const { chromium } = require('playwright');
const { Recorder, ease, slowTimers } = require('./seq.cjs');
const BASE = 'http://localhost:3100';
const REVEAL = '[data-reveal]{opacity:1!important;transform:none!important;transition:none!important}';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await slowTimers(ctx);
  const page = await ctx.newPage();
  const out = process.argv[2];
  // 1. home hero, tap "Book online"
  await page.goto(BASE + '/', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  await page.addStyleTag({ content: REVEAL });
  const rec = new Recorder(page, out, { quality: 92 });
  await rec.init();
  for (let i = 0; i < 4; i++) await rec.frame({ phase: 'home' });
  const bookBar = page.getByRole('link', { name: /book online/i }).last();
  const bb = await bookBar.boundingBox();
  console.log('book bar', JSON.stringify(bb), await bookBar.getAttribute('href'));
  await rec.frame({ phase: 'tap', x: bb.x + bb.width / 2, y: bb.y + bb.height / 2, down: true });
  await page.goto(BASE + '/book', { waitUntil: 'networkidle' }); await page.waitForTimeout(1200);
  await page.addStyleTag({ content: REVEAL });
  await rec.init();
  const cut = rec.k;
  for (let i = 0; i < 6; i++) await rec.frame({ phase: 'book' });
  // 2. scroll to the call-back form
  const name = page.locator('input[name=name]');
  const top = await name.evaluate((e) => e.getBoundingClientRect().top + scrollY);
  const target = top - 250;
  const S = 46;
  for (let i = 1; i <= S; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), target * ease(i / S));
    await rec.frame({ phase: 'scroll' });
  }
  const typeInto = async (loc, text, per = 1) => {
    const b = await loc.boundingBox();
    await loc.tap();
    await rec.frame({ phase: 'tap', x: b.x + 40, y: b.y + b.height / 2, down: true });
    for (const ch of text) { await page.keyboard.type(ch); for (let j = 0; j < per; j++) await rec.frame({ phase: 'type' }); }
  };
  await typeInto(name, 'Marcus Lee', 2);
  for (let i = 0; i < 3; i++) await rec.frame({ phase: 'hold' });
  await typeInto(page.locator('input[name=phone]'), '(513) 555-0147', 1);
  for (let i = 0; i < 3; i++) await rec.frame({ phase: 'hold' });
  await typeInto(page.locator('input[name=address]'), '4412 Pleasant Ave', 1);
  for (let i = 0; i < 3; i++) await rec.frame({ phase: 'hold' });
  // 3. scroll to services and pick two
  const chip = page.getByRole('button', { name: 'Residential', exact: true });
  const ctop = await chip.evaluate((e) => e.getBoundingClientRect().top + scrollY);
  const from = await page.evaluate(() => scrollY), to2 = ctop - 300;
  for (let i = 1; i <= 30; i++) { await page.evaluate((y) => window.scrollTo(0, y), from + (to2 - from) * ease(i / 30)); await rec.frame({ phase: 'scroll' }); }
  for (const label of ['Residential', 'Radon', 'Sewer Scope']) {
    const c = page.getByRole('button', { name: label, exact: true });
    const b = await c.boundingBox();
    await c.tap();
    await rec.frame({ phase: 'tap', x: b.x + b.width / 2, y: b.y + b.height / 2, down: true });
    for (let i = 0; i < 9; i++) await rec.frame({ phase: 'hold' });
  }
  // 4. scroll to send and tap
  const send = page.getByRole('button', { name: /send my request/i });
  const stop = await send.evaluate((e) => e.getBoundingClientRect().top + scrollY);
  const from3 = await page.evaluate(() => scrollY), to3 = stop - 520;
  for (let i = 1; i <= 30; i++) { await page.evaluate((y) => window.scrollTo(0, y), from3 + (to3 - from3) * ease(i / 30)); await rec.frame({ phase: 'scroll' }); }
  for (let i = 0; i < 4; i++) await rec.frame({ phase: 'hold' });
  const sb = await send.boundingBox();
  await rec.frame({ phase: 'tap', x: sb.x + sb.width / 2, y: sb.y + sb.height / 2, down: true, send: true });
  rec.save({ viewport: [390, 844], dpr: 3, cut });
  await browser.close();
})();
