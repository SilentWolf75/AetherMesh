// Screenshot one element of the flasher (design review helper, not a test).
const { chromium } = require('playwright');
(async () => {
  const [url, selector, out, scheme] = process.argv.slice(2);
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, colorScheme: scheme || 'dark' });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  await page.locator(selector).screenshot({ path: out });
  await browser.close();
})();
