import { test, expect } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve, extname } from 'node:path';
let server, base;
const root = resolve('dist');
test.beforeAll(async () => {
  server = createServer((req, res) => {
    const path = resolve(root, '.' + new URL(req.url, 'http://local').pathname.replace(/\/$/, '/index.html'));
    if (!path.startsWith(root + '/')) { res.writeHead(404).end(); return; }
    try {
      res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' })[extname(path)] || 'application/octet-stream');
      res.end(readFileSync(path));
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});
test.afterAll(async () => { await new Promise((resolve) => server.close(resolve)); });

test('caché corrupta se conserva; restaurar backup completo permite guardar y recargar', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('rabbit-seeded')) {
      localStorage.setItem('mialike.state.v7', '{broken');
      sessionStorage.setItem('rabbit-seeded', '1');
    }
  });
  await page.goto(base);
  await page.waitForFunction(() => window.__miaHarness?.snapState?.());
  await page.evaluate(() => window.__miaHarness.persist());
  expect(await page.evaluate(() => localStorage.getItem('mialike.state.v7'))).toBe('{broken');
  
  await page.evaluate(() => window.__miaHarness.patchState({ users: [{ id: 'u-e2e', name: 'E2E', email: '', role: 'admin', active: true, login: 'e2e-local', pass: 'e2e-local-1' }] }));
  await page.fill('#loginUser', 'e2e-local');
  await page.fill('#loginPass', 'e2e-local-1');
  await page.click('#loginBtn');
  await page.locator('[data-hub="marketing"], [data-arg="marketing"]').first().click();
  const chooser = page.waitForEvent('filechooser');
  await page.locator('.side-foot-backup button').filter({ hasText: 'Restore' }).click();
  const file = await chooser;
  const tasks = Array.from({ length: 151 }, (_, i) => ({ id: String(i), title: 'Tarea ' + i, done: false }));
  await file.setFiles({ name: 'recovery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ schemaVersion: 9, biz: [], tasks })) });
  await page.waitForFunction(() => {
    try { return JSON.parse(localStorage.getItem('mialike.state.v7')).tasks.length === 151; } catch { return false; }
  });
  await page.reload();
  await page.waitForFunction(() => window.__miaHarness?.snapState?.().tasks?.length === 151);
  expect(await page.evaluate(() => window.__miaHarness.snapState().tasks.length)).toBe(151);
});
