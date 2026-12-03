// Full-page screenshots of the flasher for design review (not a test).
const { chromium } = require('playwright');
(async () => {
  const [url, out, width] = process.argv.slice(2);
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: Number(width || 1280), height: 900 }, colorScheme: process.argv[5] || 'dark' });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: out, fullPage: true });
  await browser.close();
})();
