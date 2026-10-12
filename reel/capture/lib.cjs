exports.reveal = async (page) => {
  await page.addStyleTag({ content: '[data-reveal]{opacity:1!important;transform:none!important;filter:none!important;transition:none!important}' });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(150);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1200);
};
exports.TOURS = ['overview','leads','inspections','schedule','documents','contacts','connections','academy','settings'];
