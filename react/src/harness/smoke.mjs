
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const REACT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(path.join(REACT, 'package.json'));
const { chromium } = require('playwright-core');

const base = process.argv[2] || 'http://127.0.0.1:8902';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const pageerrors = [];
const conerr = [];
page.on('pageerror', (e) => pageerrors.push(String(e).slice(0, 300)));
page.on('console', (m) => {
  if (m.type() === 'error') conerr.push(m.text().slice(0, 200));
});
await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
const hasLogin = await page.evaluate(() => !!document.getElementById('loginBtn'));
await page.fill('#loginUser', 'admin');
await page.fill('#loginPass', 'admin');
await page.click('#loginBtn');
let hub = false;
try {
  await page.waitForFunction(() => {
    const g = document.getElementById('hubGate');
    return g && !g.hidden;
  }, { timeout: 20000 });
  hub = true;
} catch { hub = false; }
await browser.close();
console.log(JSON.stringify({ hasLogin, hub, pageerrors: pageerrors.slice(0, 10), conerr: conerr.slice(0, 10) }, null, 1));
