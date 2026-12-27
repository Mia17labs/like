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
function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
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
    server.listen(0, '127.0.0.1', () => resolve({ server, base: 'http://127.0.0.1:' + server.address().port }));
  });
}

let server, base;
test.beforeAll(async () => {
  ({ server, base } = await startStaticServer());
});
test.afterAll(async () => {
  if (server) await new Promise((r) => server.close(r));
});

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
  }, { sk: 'mialike.state.v7', u: E2E_USER, p: E2E_PASS });
}
async function enterHub(page) {
  await seedLocalUser(page);
  await page.goto(base + '/');
  await page.fill('#loginUser', E2E_USER);
  await page.fill('#loginPass', E2E_PASS);
  await page.click('#loginBtn');
  await expect(page.locator('#hubGate')).toBeVisible({ timeout: 12000 });
}

test('VISUAL desktop: hub en 3 columnas, icono directo y selector de chat', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await enterHub(page);
  await expect(page.locator('#hubMainSections .hub-card')).toHaveCount(3);
  await expect(page.locator('#hubGate .hub-diamond, #hubGate .hub-chains, #hubGate .hub-chain-node, #hubGate .hub-feats, #hubGate .hub-badge, #hubGate .hub-card-kicker, #hubGate .hub-card-ico, #hubGate .hub-card-go')).toHaveCount(0);

  // Los iconos llevan loading="lazy": esperar a que estén decodificados antes de medir naturalWidth.
  await page.waitForFunction(() => {
    const imgs = [...document.querySelectorAll('#hubMainSections .hub-card > img.hub-card-icon')];
    return imgs.length === 3 && imgs.every((img) => img.complete && img.naturalWidth > 0);
  }, null, { timeout: 15000 });

  const layout = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('#hubMainSections .hub-card')];
    return {
      overflow: document.documentElement.scrollWidth > window.innerWidth || document.querySelector('#hubGate').scrollWidth > document.querySelector('#hubGate').clientWidth,
      cards: cards.map((c) => {
        const r = c.getBoundingClientRect();
        const icon = c.children[0];
        const ir = icon.getBoundingClientRect();
        return {
          x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
          children: [...c.children].map((n) => n.tagName),
          icon: { tag: icon.tagName, w: Math.round(ir.width), h: Math.round(ir.height), natural: icon.naturalWidth },
          bg: getComputedStyle(c).backgroundColor,
        };
      }),
    };
  });
  expect(layout.overflow).toBe(false);
  expect(layout.cards.every((c) => c.children.join(',') === 'IMG,DIV')).toBe(true);
  expect(layout.cards.every((c) => c.icon.tag === 'IMG' && c.icon.natural > 0 && c.icon.w === 44 && c.icon.h === 44)).toBe(true);
  expect(layout.cards.every((c) => c.bg !== 'rgba(0, 0, 0, 0)')).toBe(true);
  expect(new Set(layout.cards.map((c) => c.y)).size).toBe(1);
  expect(new Set(layout.cards.map((c) => c.w)).size).toBe(1);
  expect(layout.cards[0].x).toBeLessThan(layout.cards[1].x);
  expect(layout.cards[1].x).toBeLessThan(layout.cards[2].x);

  // Picker de chat: dos tarjetas en fila y vuelta al hub.
  await page.locator('#hubMainSections .hub-card[data-hub="chat"]').click();
  await expect(page.locator('#hubChatPick')).toBeVisible();
  const picker = await page.evaluate(() => [...document.querySelectorAll('#hubChatPick .hub-card')].map((c) => {
    const r = c.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) };
  }));
  expect(picker).toHaveLength(2);
  expect(picker[0].y).toBe(picker[1].y);
  expect(picker[0].w).toBe(picker[1].w);
  await page.locator('#hubChatPick .hub-chat-back').click();
  await expect(page.locator('#hubChatPick')).toBeHidden();
  await expect(page.locator('#hubMainSections .hub-card')).toHaveCount(3);

  // Versión estática: sin modal de historial.
  await page.locator('#hubMainSections .hub-card[data-hub="marketing"]').click();
  await expect(page.locator('#hubGate')).toBeHidden();
  const ver = page.locator('#verPill');
  await expect(ver).toHaveText(/^MiaLike v\d+\.\d+\.\d+$/);
  expect(await ver.evaluate((el) => el.tagName)).toBe('SPAN');
  await ver.click();
  await expect(page.locator('.ver-modal')).toHaveCount(0);
});

test('VISUAL móvil 390x844: hub en una columna, sin overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enterHub(page);
  await expect(page.locator('#hubMainSections .hub-card')).toHaveCount(3);
  const layout = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('#hubMainSections .hub-card')];
    return {
      overflow: document.documentElement.scrollWidth > window.innerWidth || document.querySelector('#hubGate').scrollWidth > document.querySelector('#hubGate').clientWidth,
      cards: cards.map((c) => {
        const r = c.getBoundingClientRect();
        const icon = c.children[0].getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), iconW: Math.round(icon.width), iconH: Math.round(icon.height) };
      }),
    };
  });
  expect(layout.overflow).toBe(false);
  expect(new Set(layout.cards.map((c) => c.x)).size).toBe(1);
  expect(layout.cards[0].y).toBeLessThan(layout.cards[1].y);
  expect(layout.cards[1].y).toBeLessThan(layout.cards[2].y);
  expect(layout.cards.every((c) => c.w <= 390 && c.x >= 0 && c.iconW === 44 && c.iconH === 44)).toBe(true);
});
