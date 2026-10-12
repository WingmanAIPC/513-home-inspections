const fs = require('fs');
const { TOURS } = require('./lib.cjs');
exports.setupHub = async (page, BASE, { templates = true, signature = null } = {}) => {
  await page.goto(BASE + '/hub', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const tpl = templates ? JSON.parse(fs.readFileSync(__dirname + '/../captures/templates.json', 'utf8')) : [];
  await page.evaluate(({ TOURS, tpl, signature }) => {
    const s = JSON.parse(localStorage.getItem('five13.hub'));
    s.toursSeen = TOURS;
    s.templates = tpl;
    if (signature) s.inspectorSignature = signature;
    localStorage.setItem('five13.hub', JSON.stringify(s));
  }, { TOURS, tpl, signature });
};
