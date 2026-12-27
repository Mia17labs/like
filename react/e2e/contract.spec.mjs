
import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..', 'dist');

function contentType(filePath) {
  if (filePath.endsWith('.html')) return 'text/html; charset=utf-8';
  if (filePath.endsWith('.js')) return 'application/javascript; charset=utf-8';
  if (filePath.endsWith('.css')) return 'text/css; charset=utf-8';
  if (filePath.endsWith('.svg')) return 'image/svg+xml';
  return 'application/octet-stream';
}

let server, base;
test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (urlPath === '/') urlPath = '/index.html';
    const filePath = path.join(root, urlPath.replace(/^\//, ''));
    if (!filePath.startsWith(root) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType(filePath) });
    fs.createReadStream(filePath).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port;
});
test.afterAll(async () => {
  if (server) await new Promise((r) => server.close(r));
});

const VIEWS = ['panel', 'connect', 'admin', 'guia', 'taller', 'webs', 'score', 'users', 'media', 'mapa', 'radar', 'scanners', 'clientes', 'pipeline', 'propuestas', 'ia', 'term', 'agenda', 'datos', 'analisis', 'smm', 'shops', 'bots', 'tools', 'servicios', 'campanas', 'osint', 'apps', 'auto', 'entrega', 'servicio', 'webbook', 'smspool', 'blockchain'];

const WINDOW_FNS = [];
const HARNESS_FNS = ['doLogin', 'doLogout', 'showView', 'goWebsFor', 'toggleGeoSource', 'geoSourceOn', 'openMapConnections', 'bkPickPlat', 'renderSMM', 'renderAdmin', 'addUser', 'termSend', 'termNewChat', 'openPreview', 'termLoadChat', 'termDownloadArtifact', 'termSetEffort', 'termStop', 'renderTerm', 'renderCurrentView', 'toggleUserActive', 'MiaChatEngine', 'toggleOtrosProviders', 'enterHub', 'scheduleFollow', 'completeFollow', 'openDiagnosis', 'tallerBiz', 'renderTopbar', 'anyAiProviderReady', 'termOpenCodeSend', 'modelTier', 'saveAws', 'setRouting', 'pickTranslateModel', 'aiTranslateText', 'botsNew', 'botsTestSend', 'saveMpickPrefsFromRoot', 'setMediaMode', 'onMapCountryFilter', 'setMarket', 'showBiz', 'tallerLoadHist', 'agendaAction', 'weekBump', 'outboxAdd', 'inboxAdd', 'cityPickerSet', 'renderClientFinderResults', 'renderRadarResults', 'setRadarZone', 'mountView'];

test('contrato window.* post-boot', async ({ page }) => {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
  
  await page.addInitScript(() => {
    try {
      let s = {};
      try { s = JSON.parse(localStorage.getItem('mialike.state.v7') || '{}') || {}; } catch {}
      if (!s || typeof s !== 'object') s = {};
      s.users = [{ id: 'u-e2e', name: 'E2E', email: '', role: 'admin', active: true, login: 'e2e-local', pass: 'e2e-local-1' }];
      localStorage.setItem('mialike.state.v7', JSON.stringify(s));
    } catch {}
  });
  await page.goto(base + '/');
  await page.fill('#loginUser', 'e2e-local');
  await page.fill('#loginPass', 'e2e-local-1');
  await page.click('#loginBtn');
  await expect(page.locator('#loginGate')).toBeHidden({ timeout: 12000 });
  expect(await page.evaluate(() => !!document.getElementById('bootError'))).toBe(false);
  await page.evaluate(async (views) => {
    
    const mv = (window.__miaHarness || {}).mountView;
    if (typeof mv === 'function') await Promise.all(views.map((v) => mv(v).catch(() => false)));
  }, VIEWS);
  const missingWin = await page.evaluate(
    (names) => names.filter((n) => typeof window[n] !== 'function'),
    WINDOW_FNS,
  );
  expect(missingWin).toEqual([]);
  const missingHarness = await page.evaluate((names) => {
    const h = window.__miaHarness;
    if (!h || typeof h !== 'object') return ['__miaHarness'];
    return names.filter((n) => typeof h[n] !== 'function' && n !== 'MiaChatEngine');
  }, HARNESS_FNS);
  expect(missingHarness).toEqual([]);
  const ce = await page.evaluate(() => {
    const h = window.__miaHarness;
    return !!(h && typeof h === 'object' && h.MiaChatEngine);
  });
  expect(ce).toBe(true);
  expect(errs).toEqual([]);
});
