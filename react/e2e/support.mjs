// Helpers compartidos por los specs e2e críticos.
// Sirve dist/ en loopback, siembra el usuario local y centraliza helpers de pintura.
import { expect } from "@playwright/test";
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

export let base = "";
let server;

export function useStaticServer(test) {
  test.beforeAll(async () => {
    ({ server, base } = await startStaticServer());
  });
  test.afterAll(async () => {
    if (server) await new Promise((r) => server.close(r));
  });
}

export const E2E_USER = "e2e-local";
export const E2E_PASS = "e2e-local-1";

export async function seedLocalUser(page) {
  await page.addInitScript(({ sk, u, p }) => {
    try {
      let s = {};
      try { s = JSON.parse(localStorage.getItem(sk) || '{}') || {}; } catch {}
      if (!s || typeof s !== 'object') s = {};
      s.users = [{ id: "u-e2e", name: "E2E", email: "", role: "admin", active: true, login: u, pass: p }];
      localStorage.setItem(sk, JSON.stringify(s));
    } catch {}
  }, { sk: "mialike.state.v7", u: E2E_USER, p: E2E_PASS });
}

export async function loginAndEnterHub(page) {
  await seedLocalUser(page);
  await page.goto(base + "/");
  await page.fill("#loginUser", E2E_USER);
  await page.fill("#loginPass", E2E_PASS);
  await page.click("#loginBtn");
  await expect(page.locator("#loginGate")).toBeHidden({ timeout: 12000 });
  const hubCard = page.locator(
    '.hub-card[data-hub="marketing"], .hub-card[data-arg="marketing"], button.hub-card-mkt'
  ).first();
  await expect(hubCard).toBeVisible({ timeout: 8000 });
  await hubCard.click();
  await expect(page.locator("#hubGate")).toBeHidden({ timeout: 8000 });
}

export async function stubExternal(page) {
  await page.context().route(/^https:\/\/(admin\.shopify\.com|rdap\.org)\//, (r) => r.fulfill({ status: 200, contentType: "text/plain", body: "e2e" }));
}

export async function closePopup(popup) {
  await popup.waitForLoadState("domcontentloaded", { timeout: 15000 });
  await popup.close();
}

export async function expectPainted(page, viewId) {
  const top = await page.evaluate((id) => {
    const view = document.getElementById(id);
    if (!view || getComputedStyle(view).display === "none") return "NO-VIEW-VISIBLE";
    const main = document.querySelector("main#content");
    if (!main || !main.contains(view)) return "VIEW-FUERA-DEL-SHELL";
    const z = (s) => {
      const el = document.querySelector(s);
      if (!el) return null;
      const v = parseInt(getComputedStyle(el).zIndex, 10);
      return Number.isFinite(v) ? v : null;
    };
    const zApp = z(".app");
    const zLiq = z(".liquid");
    if (zApp !== null && zLiq !== null && !(zApp > zLiq)) return `Z-APP(${zApp})<=Z-LIQUID(${zLiq})`;

    const probe = (x, y) => {
      const els = document.elementsFromPoint(x, y);
      const el = els[0];
      if (!el) return "NONE";
      const hit = el === view || view.contains(el);
      const tag = el.id ? "#" + el.id : el.tagName + "." + String(el.className || "").slice(0, 40);
      return (hit ? "OK " : "COVERED-BY ") + tag;
    };
    const cx = Math.floor(window.innerWidth / 2);
    const cy = Math.floor(window.innerHeight / 2);
    const first = probe(cx, cy);
    if (first.startsWith("OK ")) return first;
    const r = view.getBoundingClientRect();
    if (!r || r.width < 2 || r.height < 2) return first;
    const vx = Math.floor(r.left + r.width / 2);
    const vy = Math.floor(r.top + r.height / 2);
    if (vx === cx && vy === cy) return first;
    const x = Math.min(Math.max(vx, 0), window.innerWidth - 1);
    const y = Math.min(Math.max(vy, 0), window.innerHeight - 1);
    const second = probe(x, y);
    if (second.startsWith("OK ")) return second;
    return first + " / " + second;
  }, viewId);
  expect(top.startsWith("OK "), `pintura ${viewId}: ${top}`).toBe(true);
}

export async function visibleViewId(page) {
  const vis = await page.evaluate(
    () => [...document.querySelectorAll("section.view")]
      .filter((s) => getComputedStyle(s).display !== "none").map((s) => s.id)
  );
  expect(vis.length > 0).toBe(true);
  return vis[0];
}

export async function enterHubMode(page, mode) {
  await page.locator('.nav-item[data-hub="1"]').first().click();
  await expect(page.locator("#hubGate")).toBeVisible({ timeout: 8000 });
  await page.locator(`.hub-card[data-arg="${mode}"]`).first().click();
  await expect(page.locator("#hubGate")).toBeHidden({ timeout: 8000 });
}
