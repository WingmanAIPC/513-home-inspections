const { chromium } = require('playwright');
const { reveal } = require('./lib.cjs');
const out = process.argv[2];
const BASE = 'http://localhost:3100';
const pages = { home: '/', services: '/services', residential: '/services/residential-home-inspection', about: '/about', area: '/service-area', contact: '/contact', book: '/book', blog: '/blog', fairfield: '/home-inspector-fairfield-oh', mason: '/home-inspector-mason-oh', westchester: '/home-inspector-west-chester-oh', loveland: '/home-inspector-loveland-oh', dayton: '/home-inspector-dayton-oh', cincinnati: '/home-inspector-cincinnati-oh' };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  for (const [name, p] of Object.entries(pages)) {
    const r = await page.goto(BASE + p, { waitUntil: 'networkidle' });
    if (r.status() !== 200) { console.log('skip', p, r.status()); continue; }
    await page.waitForTimeout(800);
    await reveal(page);
    await page.screenshot({ path: `${out}/d_${name}.png`, fullPage: true });
    console.log(name);
  }
  await browser.close();
})();
