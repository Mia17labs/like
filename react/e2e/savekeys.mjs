
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const REACT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(REACT, 'package.json'));
const { chromium } = require('playwright-core');

const DEV = 'http://127.0.0.1:8902';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const pageerrors = [];
page.on('pageerror', (e) => pageerrors.push(String(e).slice(0, 200)));
let fails = 0;
const check = (name, ok) => {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name);
  if (!ok) fails++;
};
const SK = 'mialike.state.v7';

const E2E_USER = 'e2e-local';
const E2E_PASS = 'e2e-local-1';
async function seedLocalUser(page) {
  await page.addInitScript(({ sk, u, p }) => {
    try {
      let s = {};
      try { s = JSON.parse(localStorage.getItem(sk) || '{}') || {}; } catch {}
      if (!s || typeof s !== 'object') s = {};
      s.users = [{ id: 'u-e2e', name: 'E2E', email: '', role: 'admin', active: true, login: u, pass: p }];
      localStorage.setItem(sk, JSON.stringify(s));
    } catch {}
  }, { sk: SK, u: E2E_USER, p: E2E_PASS });
}
try {
  await seedLocalUser(page);
  await page.goto(DEV + '/', { waitUntil: 'domcontentloaded' });
  
  await page.waitForFunction(() => window.__miaHarness?.snapState?.(), { timeout: 30000 });
  await page.waitForTimeout(250);
  
  let lgHidden = false;
  for (let i = 0; i < 3; i++) {
    await page.fill('#loginUser', E2E_USER);
    await page.fill('#loginPass', E2E_PASS);
    await page.click('#loginBtn');
    try {
      await page.waitForFunction(() => {
        const g = document.getElementById('loginGate');
        return g && g.classList.contains('hidden');
      }, { timeout: 8000 });
      lgHidden = true;
      break;
    } catch { /* */ }
  }
  if (!lgHidden) throw new Error('login no entra tras 3 intentos');
  await page.waitForFunction(() => {
    const g = document.getElementById('hubGate');
    return g && !g.classList.contains('hidden');
  }, { timeout: 20000 });
  await page.locator('[data-hub="marketing"], [data-arg="marketing"]').first().click();
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView('connect'));
  await page.waitForTimeout(800);
  const collapsed = await page.evaluate(() => {
    const grid = document.getElementById('extProvidersGrid');
    return !grid || grid.hidden;
  });
  if (collapsed) {
    await page.evaluate(() => { const h = window.__miaHarness; if (h && typeof h.toggleOtrosProviders === 'function') h.toggleOtrosProviders(); });
    await page.waitForTimeout(800);
  }
  await page.locator('#extProvidersGrid button:has-text("Connect")').first().click();
  await page.waitForTimeout(600);
  const box = page.locator('#extProvidersGrid .api-panel:not([hidden]) .save-keys input[type="checkbox"]').first();
  await box.waitFor({ timeout: 10000 });
  check('checkbox recordar visible', true);
  if (await box.isChecked()) await box.uncheck();
  await page.waitForTimeout(300);
  check('opt-out en S', await page.evaluate(() => !(window.__miaHarness?.snapState()?.prefs?.saveKeys)));
  await page.evaluate(() => { window.__miaHarness.patchState({ aiKeys: { ...(window.__miaHarness?.snapState()?.aiKeys || {}), __probe: 'sk-probe' } }); const h = window.__miaHarness; if (h && typeof h.persist === 'function') h.persist(); });
  const skOff = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), SK);
  check('opt-out: probe ausente en SK', !((skOff.aiKeys || {}).__probe));
  check('opt-out: KK ausente', await page.evaluate(() => localStorage.getItem('mialike.keys.v7') == null));
  await box.check();
  await page.waitForTimeout(300);
  check('opt-in en S', await page.evaluate(() => !!(window.__miaHarness?.snapState()?.prefs?.saveKeys)));
  await page.evaluate(() => { const h = window.__miaHarness; if (h && typeof h.persist === 'function') h.persist(); });
  const skOn = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), SK);
  check('opt-in: probe presente en SK', (skOn.aiKeys || {}).__probe === 'sk-probe');
  check('opt-in: KK presente', await page.evaluate(() => { try { return (JSON.parse(localStorage.getItem('mialike.keys.v7') || '{}')).__probe === 'sk-probe'; } catch { return false; } }));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__miaHarness?.snapState?.(), { timeout: 30000 });
  await page.waitForTimeout(250);
  
  let lgHiddenR = false;
  for (let i = 0; i < 3; i++) {
    await page.fill('#loginUser', E2E_USER);
    await page.fill('#loginPass', E2E_PASS);
    await page.click('#loginBtn');
    try {
      await page.waitForFunction(() => {
        const g = document.getElementById('loginGate');
        return g && g.classList.contains('hidden');
      }, { timeout: 8000 });
      lgHiddenR = true;
      break;
    } catch { /* */ }
  }
  if (!lgHiddenR) throw new Error('2.a entrada: login no entra tras 3 intentos');
  await page.waitForFunction(() => {
    const g = document.getElementById('hubGate');
    return g && !g.classList.contains('hidden');
  }, { timeout: 20000 });
  await page.locator('[data-hub="marketing"], [data-arg="marketing"]').first().click();
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView('connect'));
  await page.waitForTimeout(800);
  check('pref sobrevive recarga', await page.evaluate(() => !!(window.__miaHarness?.snapState()?.prefs?.saveKeys)));
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView('connect'));
  await page.waitForTimeout(800);
  const collapsed2 = await page.evaluate(() => {
    const grid = document.getElementById('extProvidersGrid');
    return !grid || grid.hidden;
  });
  if (collapsed2) {
    await page.evaluate(() => { const h = window.__miaHarness; if (h && typeof h.toggleOtrosProviders === 'function') h.toggleOtrosProviders(); });
    await page.waitForTimeout(800);
  }
  await page.locator('#extProvidersGrid button:has-text("Connect")').first().click();
  await page.waitForTimeout(600);
  const box2 = page.locator('#extProvidersGrid .api-panel:not([hidden]) .save-keys input[type="checkbox"]').first();
  await box2.waitFor({ timeout: 10000 });
  if (await box2.isChecked()) await box2.uncheck();
  await page.waitForTimeout(300);
  check('opt-out UI: KK borrada', await page.evaluate(() => localStorage.getItem('mialike.keys.v7') == null));
  check('opt-out UI: probe sigue en memoria', await page.evaluate(() => (window.__miaHarness?.snapState()?.aiKeys?.__probe) === 'sk-probe'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__miaHarness?.snapState?.(), { timeout: 30000 });
  await page.fill('#loginUser', E2E_USER);
  await page.fill('#loginPass', E2E_PASS);
  await page.click('#loginBtn');
  await page.waitForFunction(() => {
    const g = document.getElementById('hubGate');
    return g && !g.hidden;
  }, { timeout: 20000 });
  check('tras opt-out+recarga: KK ausente', await page.evaluate(() => localStorage.getItem('mialike.keys.v7') == null));
  check('tras opt-out+recarga: probe ausente en memoria', await page.evaluate(() => !((window.__miaHarness?.snapState()?.aiKeys?.__probe))));
  check('tras opt-out+recarga: saveKeys false', await page.evaluate(() => !(window.__miaHarness?.snapState()?.prefs?.saveKeys)));
  await page.evaluate(() => { const h = window.__miaHarness; const st = h && h.snapState(); if (st && st.aiKeys) delete st.aiKeys.__probe; if (h) h.patchState({ prefs: Object.assign({}, (st && st.prefs) || {}, { saveKeys: false }) }); if (h && typeof h.persist === 'function') h.persist(); });
  const skClean = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), SK);
  check('limpieza: probe fuera', !((skClean.aiKeys || {}).__probe));
} catch (e) {
  console.log('FAIL excepción: ' + String(e).slice(0, 300));
  fails++;
}
check('0 pageerrors', pageerrors.length === 0);
if (pageerrors.length) console.log(pageerrors.slice(0, 5));
await browser.close();
process.exit(fails ? 1 : 0);
