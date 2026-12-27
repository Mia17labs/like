
import { test, expect } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";
import http from "http";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..", "dist");

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
  if (filePath.endsWith(".js")) return "application/javascript; charset=utf-8";
  if (filePath.endsWith(".css")) return "text/css; charset=utf-8";
  if (filePath.endsWith(".svg")) return "image/svg+xml";
  return "application/octet-stream";
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      if (urlPath === "/") urlPath = "/index.html";
      const filePath = path.join(root, urlPath.replace(/^\//, ""));
      if (!filePath.startsWith(root) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("not found");
        return;
      }
      res.writeHead(200, { "Content-Type": contentType(filePath) });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, base: "http://127.0.0.1:" + port });
    });
  });
}

let server, base;
const SK = "mialike.state.v7";
const E2E_USER = "e2e-local";
const E2E_PASS = "e2e-local-1";

const LEADS = [
  { id: "pros1", name: "Café Norte", sector: "Cafetería", city: "Madrid", country: "ES", cc: "ES", phone: "611222333", email: "norte@cafe.example", source: "google", reviews: 11, rating: 4.2, zone: "Madrid · Presión competitiva", addedAt: 1 },
  { id: "pros2", name: "Panadería Sur", sector: "Panadería", city: "Madrid", country: "ES", cc: "ES", phone: "915555666", email: "sur@pan.example", source: "osm", reviews: 3, zone: "Madrid · Presión competitiva", addedAt: 2 },
];

const seedLocalUser = (page) => {
  return page.addInitScript(({ sk, u, p, leads }) => {
    try {
      let s = {};
      try { s = JSON.parse(localStorage.getItem(sk) || "{}") || {}; } catch {}
      if (!s || typeof s !== "object") s = {};
      s.users = [{ id: "u-e2e", name: "E2E", email: "", role: "admin", active: true, login: u, pass: p }];
      s.prospectos = leads;
      s.biz = [];
      localStorage.setItem(sk, JSON.stringify(s));
    } catch {}
  }, { sk: SK, u: E2E_USER, p: E2E_PASS, leads: LEADS });
};

async function loginAndEnterHub(page) {
  await seedLocalUser(page);
  await page.goto(base + "/");
  await page.fill("#loginUser", E2E_USER);
  await page.fill("#loginPass", E2E_PASS);
  await page.click("#loginBtn");
  await expect(page.locator("#loginGate")).toBeHidden({ timeout: 12000 });
  const hubCard = page.locator('.hub-card[data-hub="marketing"], .hub-card[data-arg="marketing"], button.hub-card-mkt').first();
  await expect(hubCard).toBeVisible({ timeout: 8000 });
  await hubCard.click();
  await expect(page.locator("#hubGate")).toBeHidden({ timeout: 8000 });
}

async function openProsp(page) {
  await page.locator('.nav-item[data-view="prospectos"]').click();
  await expect(page.locator("#view-prospectos")).toBeVisible({ timeout: 8000 });
}

test.beforeAll(async () => {
  ({ server, base } = await startStaticServer());
});
test.afterAll(async () => {
  if (server) await new Promise((r) => server.close(r));
});

test("nav Prospectos muestra el apartado con la lista y contacto a un clic", async ({ page }) => {
  await loginAndEnterHub(page);
  await openProsp(page);
  const row1 = page.locator('.prosp-row[data-id="pros1"]');
  await expect(row1).toBeVisible();
  await expect(row1.locator('a[href^="tel:"]')).toHaveAttribute("href", "tel:611222333");
  await expect(row1.locator('a[href^="https://wa.me/34611222333"]')).toBeVisible();
  await expect(row1.locator('a[href^="mailto:"]')).toBeVisible();
  const row2 = page.locator('.prosp-row[data-id="pros2"]');
  await expect(row2.locator('a[href^="tel:"]')).toHaveAttribute("href", "tel:915555666");
  await expect(row2.locator('a[href^="https://wa.me/34915555666"]')).toHaveCount(0);
  await expect(row2.locator('.pk-chip.pk-in')).toContainText("Fijo");
  await expect(row2.locator('a[href^="mailto:"]')).toBeVisible();
  await expect(page.locator("#prospCount")).toContainText("2 de barridos");
});

test("promoción única a Cartera (sale de Prospectos y entra en Cartera)", async ({ page }) => {
  await loginAndEnterHub(page);
  await openProsp(page);
  await page.locator('.prosp-row[data-id="pros1"]').locator('button:has-text("A cartera")').click();
  await expect(page.locator(".mia-notices").getByText("A Cartera: «Café Norte»", { exact: false })).toBeVisible({ timeout: 8000 });
  await expect(page.locator('.prosp-row[data-id="pros1"]')).toHaveCount(0);
  const biz = await page.evaluate(() => window.__miaHarness?.snapState?.()?.biz || []);
  expect(biz.some((x) => x && x.name === "Café Norte" && x.phone === "611222333")).toBe(true);
  await expect(page.locator("#prospCount")).toContainText("1 de barridos");
});

test("selección masiva — descartar elegidos deja la lista vacía en honesto", async ({ page }) => {
  await loginAndEnterHub(page);
  await openProsp(page);
  await page.locator('.prosp-row[data-id="pros1"]').locator(".prosp-check").check();
  await page.locator('.prosp-row[data-id="pros2"]').locator(".prosp-check").check();
  await page.getByRole('button', { name: 'Descartar los elegidos' }).click();
  await expect(page.locator("#prospEmpty")).toBeVisible({ timeout: 8000 });
  await page.keyboard.press("Escape");
});

test("vacío por diseño — sin prospectos solo el estado de invitación", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.addInitScript(({ sk, u, p }) => {
    try {
      let s = {};
      try { s = JSON.parse(localStorage.getItem(sk) || "{}") || {}; } catch {}
      if (!s || typeof s !== "object") s = {};
      s.users = [{ id: "u-e2e", name: "E2E", email: "", role: "admin", active: true, login: u, pass: p }];
      s.biz = [];
      delete s.prospectos;
      localStorage.setItem(sk, JSON.stringify(s));
    } catch {}
  }, { sk: SK, u: E2E_USER, p: E2E_PASS });
  await page.goto(base + "/");
  await page.fill("#loginUser", E2E_USER);
  await page.fill("#loginPass", E2E_PASS);
  await page.click("#loginBtn");
  await expect(page.locator("#loginGate")).toBeHidden({ timeout: 12000 });
  const hubCard = page.locator('.hub-card[data-hub="marketing"], .hub-card[data-arg="marketing"], button.hub-card-mkt').first();
  await expect(hubCard).toBeVisible({ timeout: 8000 });
  await hubCard.click();
  await expect(page.locator("#hubGate")).toBeHidden({ timeout: 8000 });
  await openProsp(page);
  await expect(page.locator("#prospEmpty")).toBeVisible({ timeout: 8000 });
});
