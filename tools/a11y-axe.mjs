// a11y-axe.mjs — axe-core WCAG 2.2 AA audit over the built app (react/dist).
// Prerequisite: build the app first (`npm run build:e2e` from react/).
// Usage: [AXE=/path/to/axe.min.js] [VP=mobile] [VIEWS=panel,radar,...] [OUT=/tmp/a11y.json] node tools/a11y-axe.mjs
// AXE defaults to /tmp/axe/node_modules/axe-core/axe.min.js.
// VP=mobile uses 390x844; VIEWS is a comma-separated list of app views; OUT saves JSON.
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import http from 'http';
import fs from 'fs';
import path from 'path';

const here = path.dirname(fileURLToPath(import.meta.url));
const reactDir = path.join(here, '..', 'react');
const require = createRequire(path.join(reactDir, 'package.json'));
const { chromium } = require('playwright-core');
const axePath = process.env.AXE || '/tmp/axe/node_modules/axe-core/axe.min.js';
if (!fs.existsSync(axePath)) {
  console.error('Missing axe-core at ' + axePath + ' (see header).');
  process.exit(2);
}
const axeSrc = fs.readFileSync(axePath, 'utf8');
const root = path.join(reactDir, 'dist');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  let u = decodeURIComponent((req.url || '/').split('?')[0]);
  if (u === '/') u = '/index.html';
  const f = path.join(root, u.replace(/^\//, ''));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port;
const views = (process.env.VIEWS || 'panel,radar,datos,mapa,scanners,prospectos,score,analisis,ia,term,connect,propuestas,pipeline,campanas,agenda,cuenta,guia,tools,clientes,media,webs').split(',');
const viewport = process.env.VP === 'mobile' ? { width: 390, height: 844 } : { width: 1280, height: 800 };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport, bypassCSP: true });
await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
const page = await ctx.newPage();
const errors = [];
let cur = 'boot';
page.on('pageerror', (e) => errors.push(cur + ' :: ' + String(e)));
await page.addInitScript(() => {
  try {
    const s = JSON.parse(localStorage.getItem('mialike.state.v7') || '{}') || {};
    s.users = [{ id: 'u-e2e', name: 'E2E', email: '', role: 'admin', active: true, login: 'e2e-local', pass: 'e2e-local-1' }];
    localStorage.setItem('mialike.state.v7', JSON.stringify(s));
  } catch {
    /* */
  }
});
const out = {};
async function audit(name) {
  cur = name;
  await page.evaluate(axeSrc);
  out[name] = await page.evaluate(async () => {
    const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
    const res = await window.axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'tag', values: tags } });
    return res.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, targets: v.nodes.slice(0, 6).map((x) => x.target.join(' ')) }));
  });
}
await page.goto(base + '/');
await page.waitForSelector('#loginUser', { timeout: 15000 });
await audit('login');
await page.fill('#loginUser', 'e2e-local');
await page.fill('#loginPass', 'e2e-local-1');
await page.click('#loginBtn');
await page.waitForSelector('#loginGate', { state: 'hidden', timeout: 15000 });
await page.waitForTimeout(800);
await audit('hub');
await page.locator('.hub-card[data-hub="marketing"], .hub-card[data-arg="marketing"], button.hub-card-mkt').first().click();
await page.waitForSelector('#hubGate', { state: 'hidden', timeout: 10000 });
for (const v of views) {
  cur = v + '(mount)';
  await page.evaluate((n) => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView(n), v);
  await page.waitForTimeout(900);
  await audit(v);
}
await browser.close();
server.close();
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ viewport, errors, out }, null, 1));
const agg = {};
for (const [view, vs] of Object.entries(out)) {
  for (const v of vs) {
    const a = (agg[v.id] ||= { impact: v.impact, n: 0, views: [] });
    a.n += v.n;
    a.views.push(view + ':' + v.n);
  }
}
const rows = Object.entries(agg).sort((x, y) => y[1].n - x[1].n);
for (const [id, a] of rows) console.log(a.impact.padEnd(9), String(a.n).padStart(4), id, '·', a.views.join(' '));
console.log('AXE: ' + rows.reduce((t, r) => t + r[1].n, 0) + ' nodes with violations · pageerrors ' + errors.length + ' · ' + viewport.width + '×' + viewport.height);
