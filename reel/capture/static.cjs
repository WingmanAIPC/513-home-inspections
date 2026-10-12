const { chromium } = require('playwright');
const { reveal, TOURS } = require('./lib.cjs');
const { setupHub } = require('./hubsetup.cjs');
const BASE = 'http://localhost:3100', out = process.argv[2];
const cities = ['fairfield','mason','west-chester','loveland','blue-ash','milford','lebanon','springboro','cincinnati','dayton','hamilton','oxford'];
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  for (const c of cities) {
    await page.goto(`${BASE}/home-inspector-${c}-oh`, { waitUntil: 'networkidle' }); await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}/city_${c}.png` });
  }
  // header element of the site for overlay
  await page.goto(BASE + '/', { waitUntil: 'networkidle' }); await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/d_home_top.png` });
  const hdr = page.locator('header').first();
  console.log('header box', JSON.stringify(await hdr.boundingBox()));
  await hdr.screenshot({ path: `${out}/d_header.png`, omitBackground: true });
  // hub statics
  await setupHub(page, BASE);
  const shots = { overview: '/hub', leads: '/hub/leads', inspections: '/hub/inspections', schedule: '/hub/schedule', contacts: '/hub/contacts', connections: '/hub/connections', academy: '/hub/academy', settings: '/hub/settings', documents: '/hub/documents' };
  for (const [n, p] of Object.entries(shots)) {
    await page.goto(BASE + p, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/h_${n}.png` });
    if (n === 'overview' || n === 'connections' || n === 'academy') await page.screenshot({ path: `${out}/h_${n}_full.png`, fullPage: true });
  }
  // tour on overview
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('five13.hub')); s.toursSeen = s.toursSeen.filter(t => t !== 'overview'); localStorage.setItem('five13.hub', JSON.stringify(s)); });
  await page.goto(BASE + '/hub', { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/h_tour.png` });
  await browser.close();
  // hub on a phone
  const b2 = await chromium.launch();
  const m = await b2.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const mp = await m.newPage();
  await setupHub(mp, BASE);
  for (const [n, p] of Object.entries({ overview: '/hub', leads: '/hub/leads', schedule: '/hub/schedule' })) {
    await mp.goto(BASE + p, { waitUntil: 'networkidle' }); await mp.waitForTimeout(1500);
    await mp.screenshot({ path: `${out}/hm_${n}.png` });
  }
  await b2.close();
})();
