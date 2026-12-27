import { test, expect } from "@playwright/test";
import { useStaticServer, base, E2E_USER, E2E_PASS, seedLocalUser, loginAndEnterHub, stubExternal, closePopup, expectPainted } from "./support.mjs";

useStaticServer(test);

test("Hub enter por handler", async ({ page }) => {
  await seedLocalUser(page);
  await page.goto(base + "/");
  await page.fill("#loginUser", E2E_USER);
  await page.fill("#loginPass", E2E_PASS);
  await page.click("#loginBtn");
  await expect(page.locator("#hubGate")).toBeVisible({ timeout: 12000 });
  await page.locator('#hubGate .hub-card[data-hub="marketing"]').click();
  await expect(page.locator("#hubGate")).toBeHidden({ timeout: 8000 });
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().hubMode), { timeout: 8000 }).toBe("marketing");
  await expectPainted(page, "view-panel");
});

test("login local e2e", async ({ page }) => {
  await seedLocalUser(page);
  await page.goto(base + "/");
  await expect(page.locator("#loginGate")).toBeVisible({ timeout: 15000 });
  const card = page.locator("#loginGate .login-card");
  await expect(card).toHaveCSS("border-top-width", "0px");
  await expect(card).toHaveCSS("backdrop-filter", /blur\(/);
  await expect(card).toHaveCSS("filter", "none");
  await page.fill("#loginUser", E2E_USER);
  await page.fill("#loginPass", E2E_PASS);
  await page.click("#loginBtn");
  await expect(page.locator("#loginGate")).toBeHidden({ timeout: 10000 });
  await expect(page.locator("#hubGate")).toBeVisible({ timeout: 5000 });
});

test("Hub entry pinta contenido (anti-pantalla-en-blanco)", async ({ page }) => {
  await loginAndEnterHub(page);
  const vis = await page.evaluate(
    () => [...document.querySelectorAll("section.view")]
      .filter((s) => getComputedStyle(s).display !== "none").map((s) => s.id)
  );
  expect(vis.length > 0).toBe(true);
  await expectPainted(page, vis[0]);
});

test("sidebar Cuenta abre su vista", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="cuenta"]').first().click();
  await expect(page.locator("#view-cuenta")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-cuenta");
  await expect(page.locator("#view-cuenta")).toContainText("Mi cuenta");
});

test("Radar scan controls", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="radar"], .nav-item[data-act="showView"][data-arg="radar"]').first().click();
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-radar");
  await expect(page.locator("#btnScan, [data-act=\"scanZone\"]").first()).toBeVisible();
});

test("Radar tool muestra key hints (FIX-radarHints)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="radar"], .nav-item[data-act="showView"][data-arg="radar"]').first().click();
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  const tabs = await page.locator('#radarToolTabs [data-rtool]').all();
  expect(tabs.length > 1).toBe(true);
  await tabs[1].click();
  await expect(page.locator("#rtoolKeysHint .rtool-keychip").first()).toBeVisible({ timeout: 8000 });
});

test("Radar tools por estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="radar"], .nav-item[data-act="showView"][data-arg="radar"]').first().click();
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  await expect(page.locator('#radarToolTabs [data-rtool="places"]')).toHaveClass(/on/);
  await page.locator('#radarToolTabs [data-rtool="apollo"]').click();
  await expect(page.locator('#radarToolTabs [data-rtool="apollo"]')).toHaveClass(/on/);
  await expect(page.locator('#view-radar .rtool-opt-row[data-for="apollo"]')).toBeVisible();
  await expect(page.locator('#view-radar .rtool-opt-row[data-for="places"]')).toBeHidden();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().radarTool), { timeout: 8000 }).toBe("apollo");
  await expectPainted(page, "view-radar");
});

test("Radar: Selectivo conserva el ancho, el foco y la selección parcial", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('#appSidebar [data-view="radar"]').click();
  const toggle = page.locator("#selectiveBtn");
  const panel = page.locator("#selectivePanel");
  const source = page.locator('[data-rtool="foursquare"]');
  await source.click();
  await expect(source).toHaveAttribute("aria-pressed", "true");
  await expect(source).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(source).toHaveCSS("border-radius", "0px");
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await toggle.click();
    await expect(page.locator("#selectiveFilter")).toBeFocused();
    const bounds = await panel.boundingBox();
    const sectors = await page.locator("#radarSectorsRow").boundingBox();
    expect(bounds.x).toBeCloseTo(sectors.x, 0);
    expect(bounds.width).toBeCloseTo(sectors.width, 0);
    expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const item = panel.locator(".sel-item input").first();
    await item.check();
    await expect(panel.locator(".sel-group-head input").first()).toHaveJSProperty("indeterminate", true);
    await item.uncheck();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(toggle).toBeFocused();
  }
});

test("Zone scope/sort por estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="radar"], .nav-item[data-act="showView"][data-arg="radar"]').first().click();
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-radar #radarZoneBtn').click();
  await expect(page.locator("#radarZonePanel")).toBeVisible({ timeout: 8000 });
  await expect(page.locator('#radarZoneFilters [data-zscope="all"]')).toHaveClass(/on/);
  await page.locator('#radarZoneFilters [data-zscope="nat"]').click();
  await expect(page.locator('#radarZoneFilters [data-zscope="nat"]')).toHaveClass(/on/);
  
  await page.locator('#radarZoneSort [data-zsort="count"]').click();
  await expect(page.locator('#radarZoneSort [data-zsort="count"]')).toHaveClass(/on/);
  
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("radar"));
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  await expect(page.locator('#radarZoneFilters [data-zscope="nat"]')).toHaveClass(/on/);
  await expect(page.locator('#radarZoneSort [data-zsort="count"]')).toHaveClass(/on/);
  await page.locator('#radarZonePanel [data-act="closeZoneDd"]').first().click();
  await expect(page.locator("#radarZonePanel")).toBeHidden({ timeout: 8000 });
  await expectPainted(page, "view-radar");
});

test("tabs+país con un solo disparo (sin data-act delegada)", async ({ page }) => {
  
  const errs = [];
  const badRes = [];
  const NOISE = /puter|websocket|ws:|429|faviconV2|gstatic|fonts\.g|cartocdn/i;
  page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 160)));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/^Failed to load resource/.test(m.text()) && !NOISE.test(m.text())) errs.push('console: ' + m.text().slice(0, 160));
  });
  page.on('response', (r) => {
    try {
      if (r.status() >= 400 && !NOISE.test(r.url())) badRes.push(r.status() + ' ' + r.url().slice(0, 120));
    } catch { /* noop */ }
  });
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  const pBtn = page.locator('#view-panel .panel-seg [data-arg="markets"]');
  expect(await pBtn.getAttribute("data-act")).toBe(null);
  await pBtn.click();
  await expect(pBtn).toHaveClass(/on/);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("scanners"));
  const sBtn = page.locator('#view-scanners .scanx-tab[data-scan="tech"]');
  expect(await sBtn.getAttribute("data-act")).toBe(null);
  await sBtn.click();
  await expect(sBtn).toHaveClass(/on/);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("mapa"));
  const sel = page.locator("#mapCountryFilter");
  expect(await sel.getAttribute("data-change-act")).toBe(null);
  await sel.selectOption("ALL");
  await expect(sel).toHaveValue("ALL");
  await expect(page.locator("#view-mapa")).toBeVisible();
  
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect.poll(() => page.evaluate(() => document.body.classList.contains("chat-mode")), { timeout: 8000 }).toBe(true);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("connect"));
  await expect.poll(() => page.evaluate(() => document.body.classList.contains("view-connect-on")), { timeout: 8000 }).toBe(true);
  expect(errs).toEqual([]);
  expect(badRes).toEqual([]);
});

test("Shops nav+admin por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await stubExternal(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("shops"));
  await page.locator('#view-shops .shop-plat[data-plat="shopify"]').click();
  await expect(page.locator("#shopPanel-shopify")).toBeVisible({ timeout: 8000 });
  const side = page.locator('#shopPanel-shopify .shop-side-item[data-arg="products"]');
  expect(await side.getAttribute("data-act")).toBe(null);
  await side.click();
  await expect(side).toHaveClass(/on/);
  const adm = page.locator('#shopPanel-shopify .shop-native-actions [data-arg="/products"]');
  expect(await adm.getAttribute("data-act")).toBe(null);
  const [popup] = await Promise.all([
    page.waitForEvent("popup", { timeout: 8000 }),
    adm.click(),
  ]);
  
  await expect.poll(() => popup.url(), { timeout: 8000 }).toContain("admin.shopify.com");
  await closePopup(popup);
  
  await page.locator('#view-shops .shop-plat[data-plat="woo"]').click();
  await expect(page.locator("#shopPanel-woo")).toBeVisible({ timeout: 8000 });
  const wAdm = page.locator('#shopPanel-woo .shop-native-actions [data-arg="/admin.php?page=wc-orders"]');
  expect(await wAdm.getAttribute("data-act")).toBe(null);
  const wSide = page.locator('#shopPanel-woo .shop-side-item[data-arg="orders"]');
  expect(await wSide.getAttribute("data-act")).toBe(null);
  await wSide.click();
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
});

test("Shops workspace provider por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await stubExternal(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("shops"));
  await page.locator('#view-shops .shop-plat[data-plat="shopify"]').click();
  await expect(page.locator("#shopPanel-shopify")).toBeVisible({ timeout: 8000 });
  const openBtn = page.locator('#shopPanel-shopify .shop-native-cta button').filter({ hasText: "Open Shopify here" });
  expect(await openBtn.getAttribute("data-act")).toBe(null);
  const [popup] = await Promise.all([
    page.waitForEvent("popup", { timeout: 8000 }),
    openBtn.click(),
  ]);
  
  await expect.poll(() => popup.url(), { timeout: 8000 }).toContain("admin.shopify.com");
  await expect.poll(() => page.evaluate(() => document.getElementById("shopProvWin").classList.contains("is-active")), { timeout: 8000 }).toBe(true);
  const expandBtn = page.locator('#shopPanel-shopify .shop-native-cta button').filter({ hasText: "Expand window" });
  expect(await expandBtn.getAttribute("data-act")).toBe(null);
  
  await expandBtn.click();
  await expect(page.locator(".mia-notices").getByText("Workspace enlarged", { exact: false })).toBeVisible({ timeout: 8000 });
  const extBtn = page.locator('#shopProvWin button').filter({ hasText: "External tab" });
  expect(await extBtn.getAttribute("data-act")).toBe(null);
  const [popup3] = await Promise.all([
    page.waitForEvent("popup", { timeout: 8000 }),
    extBtn.click(),
  ]);
  await closePopup(popup3);
  const closeBtn = page.locator('#shopProvWin button').filter({ hasText: "Close" });
  expect(await closeBtn.getAttribute("data-act")).toBe(null);
  await closeBtn.click();
  await expect.poll(() => page.evaluate(() => document.getElementById("shopProvWin").classList.contains("is-active")), { timeout: 8000 }).toBe(false);
  await closePopup(popup);
});

test("Shops attach/pull/test por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("shops"));
  await page.locator('#view-shops .shop-plat[data-plat="shopify"]').click();
  await expect(page.locator("#shopPanel-shopify")).toBeVisible({ timeout: 8000 });
  const attachBtn = page.locator('#shopPanel-shopify').getByRole("button", { name: "Attach" });
  expect(await attachBtn.getAttribute("data-act")).toBe(null);
  
  await attachBtn.click();
  await expect(page.locator(".mia-notices").getByText("Paste store URL first", { exact: false })).toBeVisible({ timeout: 8000 });
  await page.locator("#shopAttachUrl").fill("https://demo-shop.myshopify.com");
  await attachBtn.click();
  await expect(page.locator("#shopAttachStatus")).toContainText("Attached · https://demo-shop.myshopify.com", { timeout: 8000 });
  
  const pullBtn = page.locator('#shopPanel-shopify').getByRole("button", { name: "Load products via API" });
  expect(await pullBtn.getAttribute("data-act")).toBe(null);
  await pullBtn.click();
  await expect(page.locator(".mia-notices").getByText("Connect Shopify in Connections", { exact: false })).toBeVisible({ timeout: 8000 });
  
  const testBtn = page.locator('#shopPanel-shopify').getByRole("button", { name: "Test API" });
  expect(await testBtn.getAttribute("data-act")).toBe(null);
  await testBtn.click();
  await expect(page.locator(".mia-notices .mia-notice").first()).toBeVisible({ timeout: 15000 });
});

test("Taller form por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("taller"));
  await expect(page.locator("#view-taller")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-taller [data-act="tallerEnterMotor"][data-arg="pack-ficha"]').click();
  await expect(page.locator("#view-taller #tallerStepEngine")).toBeVisible({ timeout: 8000 });
  const back = page.locator("#view-taller .liq-back");
  expect(await back.getAttribute("data-act")).toBe(null);
  const qrBtn = page.locator("#view-taller #tallerQrApp button").filter({ hasText: "QR" });
  expect(await qrBtn.getAttribute("data-act")).toBe(null);
  const langSel = page.locator("#view-taller #tallerLangSelect");
  expect(await langSel.getAttribute("data-change-act")).toBe(null);
  await langSel.selectOption("it");
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState?.().taller?.lang), { timeout: 5000 }).toBe("it");
  
  await qrBtn.click();
  await expect(page.locator(".mia-notices").getByText("Escribe una URL o texto", { exact: false })).toBeVisible({ timeout: 8000 });
  await page.locator("#view-taller #tallerQrInput").fill("https://ejemplo.test");
  await qrBtn.click();
  await expect(page.locator(".mia-notices").getByText("QR generado", { exact: false })).toBeVisible({ timeout: 8000 });
  
  await page.locator("#view-taller #tallerExportRow button").filter({ hasText: "Copiar" }).click();
  await expect(page.locator(".mia-notices").getByText("Nada que copiar", { exact: false })).toBeVisible({ timeout: 8000 });
  await page.locator("#view-taller #tallerExportRow button").filter({ hasText: "Vista previa" }).click();
  await expect(page.locator(".mia-notices").getByText("Genera un pack antes", { exact: false })).toBeVisible({ timeout: 8000 });
  
  await page.locator("#view-taller #tallerCorrectBox button").filter({ hasText: "Aplicar" }).click();
  await expect(page.locator(".mia-notices").getByText("Escribe qué quieres cambiar", { exact: false })).toBeVisible({ timeout: 8000 });
  
  await back.click();
  await expect(page.locator("#view-taller #tallerStepEngine")).toBeHidden({ timeout: 8000 });
});

test("City pickers por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("datos"));
  await expect(page.locator("#view-datos")).toBeVisible({ timeout: 8000 });
  const pickBtn = page.locator("#gpCityMount .city-pick-btn");
  await expect(pickBtn).toBeVisible({ timeout: 8000 });
  expect(await pickBtn.getAttribute("data-act")).toBe(null);
  await pickBtn.click();
  const casc = page.locator("#gpCityMount .city-casc-inner");
  await expect(casc).toBeVisible({ timeout: 8000 });
  const closeBtn = page.locator("#gpCityMount .city-casc-x");
  expect(await closeBtn.getAttribute("data-act")).toBe(null);
  await closeBtn.click();
  await expect(casc).toBeHidden({ timeout: 8000 });
});

test("Connect gates por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("connect"));
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
  if (!(await page.locator("#apiGate-hunter").isVisible())) {
    await page.locator("#conn-sec-datos .conn-sec-head").click();
  }
  const gate = page.locator('#apiGate-hunter button:has-text("Connect")');
  expect(await gate.getAttribute("data-act")).toBe(null);
  await gate.click();
  await expect(page.locator("#apiPanel-hunter")).toBeVisible({ timeout: 8000 });
  await expect.poll(() => page.evaluate(() => document.getElementById("apiGate-hunter").closest(".conn-card").classList.contains("is-open")), { timeout: 8000 }).toBe(true);
  await page.locator("#connHunterKey").fill("e2e-key-84");
  const save = page.locator('#apiPanel-hunter button:has-text("Save")');
  expect(await save.getAttribute("data-act")).toBe(null);
  await save.click();
  await expect(page.locator("#apiOn-hunter")).toBeVisible({ timeout: 8000 });
  page.on("dialog", (d) => d.accept());
  const dis = page.locator('#apiOn-hunter button:has-text("Disconnect")');
  expect(await dis.getAttribute("data-act")).toBe(null);
  await dis.click();
  await expect(page.locator("#apiGate-hunter")).toBeVisible({ timeout: 8000 });
});
