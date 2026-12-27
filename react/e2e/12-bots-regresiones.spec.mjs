import { test, expect } from "@playwright/test";
import { useStaticServer, loginAndEnterHub, expectPainted } from "./support.mjs";

useStaticServer(test);

test("Bots lista declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().bots.list = [
      { id: "e1", name: "AlfaBot", sector: "web", status: "live" },
      { id: "e2", name: "BetaBot", sector: "tienda", status: "draft" },
    ];
    window.__miaHarness.snapState().bots.activeId = null;
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("bots"));
  await expect(page.locator("#view-bots")).toBeVisible({ timeout: 8000 });
  const list = page.locator("#view-bots #botsList");
  await expect(list).toContainText("AlfaBot", { timeout: 8000 });
  await expect(list).toContainText("BetaBot");
  await expect(page.locator("#view-bots #botsEmpty")).toBeVisible();
  await page.locator("#view-bots #botsSearch").fill("beta");
  await expect(list).toContainText("BetaBot");
  await expect(list).not.toContainText("AlfaBot");
  await page.locator("#view-bots #botsSearch").fill("");
  await page.locator('#view-bots .bots-head .btn-primary').first().click();
  await expect(list).toContainText("Nuevo bot", { timeout: 8000 });
  await expect(page.locator("#view-bots #botsForm")).toBeVisible();
  await expect(page.locator("#view-bots #botsEmpty")).toBeHidden();
  await expectPainted(page, "view-bots");
});

test("Bots tabs por estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().bots.list = [{ id: "b1", name: "BotUno", sector: "web", status: "live" }];
    window.__miaHarness.snapState().bots.activeId = "b1";
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("bots");
  });
  await expect(page.locator("#view-bots")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-bots #botsForm")).toBeVisible({ timeout: 8000 });
  await expect(page.locator('#view-bots .bots-tab[data-btab="cfg"]')).toHaveClass(/on/);
  await expect(page.locator("#view-bots #botsPaneCfg")).toBeVisible();
  await page.locator('#view-bots .bots-tab[data-btab="auto"]').click();
  await expect(page.locator('#view-bots .bots-tab[data-btab="auto"]')).toHaveClass(/on/);
  await expect(page.locator("#view-bots #botsPaneAuto")).toBeVisible();
  await expect(page.locator("#view-bots #botsPaneCfg")).toBeHidden();
  await page.locator('#view-bots .bots-tab[data-btab="test"]').click();
  await expect(page.locator("#view-bots #botsPaneTest")).toBeVisible();
  await page.locator('#view-bots .bots-tab[data-btab="embed"]').click();
  await expect(page.locator("#view-bots #botsPaneEmbed")).toBeVisible();
  await expectPainted(page, "view-bots");
});

test("Bots form fields desde el activo", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().bots.list = [
      { id: "b1", name: "BotUno", sector: "dental", lang: "it", welcome: "Ciao", tone: "premium", status: "live", channels: { web: true, wa: true } },
      { id: "b2", name: "BotDos", sector: "tienda", lang: "es", welcome: "Hola", tone: "cercano", status: "draft" },
    ];
    window.__miaHarness.snapState().bots.activeId = "b1";
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("bots");
  });
  await expect(page.locator("#view-bots")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-bots #botName")).toHaveValue("BotUno", { timeout: 8000 });
  await expect(page.locator("#view-bots #botWelcome")).toHaveValue("Ciao");
  await expect(page.locator("#view-bots #botChanWa")).toBeChecked();
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await page.evaluate(() => {
    window.__miaHarness.snapState().bots.activeId = "b2";
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("bots");
  });
  await expect(page.locator("#view-bots #botName")).toHaveValue("BotDos", { timeout: 8000 });
  await expect(page.locator("#view-bots #botWelcome")).toHaveValue("Hola");
  await expectPainted(page, "view-bots");
});

test("Bots acciones por handler (save roundtrip)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().bots.list = [{ id: "b1", name: "BotUno", sector: "web", status: "live" }];
    window.__miaHarness.snapState().bots.activeId = "b1";
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("bots");
  });
  await expect(page.locator("#view-bots")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-bots #botName")).toHaveValue("BotUno", { timeout: 8000 });
  await page.locator('#view-bots #botName').fill("BotUnoX");
  await page.locator('#view-bots #botsPaneCfg .btn-primary').click();
  await expect(page.locator("#view-bots #botsList")).toContainText("BotUnoX", { timeout: 8000 });
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().bots?.list || []).find((b) => b.id === "b1")?.name), { timeout: 8000 }).toBe("BotUnoX");
  await expectPainted(page, "view-bots");
});

test("Bots test por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().bots.list = [{ id: "b1", name: "BotUno", sector: "web", status: "live", faqs: "horario | L-V 9 a 20" }];
    window.__miaHarness.snapState().bots.activeId = "b1";
    window.__miaHarness.snapState().bots.testMsgs = [];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("bots");
  });
  await expect(page.locator("#view-bots")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-bots .bots-tab[data-btab="test"]').click();
  await expect(page.locator("#view-bots #botsPaneTest")).toBeVisible({ timeout: 8000 });
  await page.locator("#view-bots #botTestInput").fill("¿Qué horario tenéis?");
  await page.locator('#view-bots #botsPaneTest .btn-primary').click();
  await expect(page.locator("#view-bots #botTestMsgs")).toContainText("L-V 9 a 20", { timeout: 8000 });
  expect(await page.locator("#view-bots #botTestMsgs").getByText("¿Qué horario tenéis?", { exact: false }).count()).toBe(1);
  expect(await page.locator("#view-bots #botTestMsgs").getByText("L-V 9 a 20", { exact: false }).count()).toBe(1);
  await expectPainted(page, "view-bots");
});

test("dual-writes por setter (smm+routing)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("smm"));
  await expect(page.locator("#view-smm")).toBeVisible({ timeout: 8000 });
  const n0 = await page.evaluate(() => (window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().smm && window.__miaHarness.snapState().smm.providers || []).length);
  await page.locator("#view-smm #btnSmmAddProv").click();
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().smm && window.__miaHarness.snapState().smm.providers || []).length), { timeout: 8000 }).toBe(n0 + 1);
  await page.evaluate(() => {
    const h = window.__miaHarness;
    if (h && typeof h.saveMpickPrefsFromRoot === "function") {
      const root = document.createElement("div");
      root.dataset.mpick = "anaAi";
      root.dataset.value = "e2e-routing-m1";
      h.saveMpickPrefsFromRoot(root);
    }
  });
  await expect.poll(async () => page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().routing && window.__miaHarness.snapState().routing["Análisis de identidad"]), { timeout: 8000 }).toBe("e2e-routing-m1");
  await expectPainted(page, "view-smm");
});

test("vista inválida ignorada + ovResults", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("foo-inexistente"));
  const active = await page.locator("section.view.active").count();
  expect(active).toBe(1);
  await expect(page.locator("#view-panel")).toBeVisible();
  expect(await page.locator("#ovResults").count()).toBe(1);
  await expectPainted(page, "view-panel");
});

test("panel memo + mapa sin doble-init", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="panel"], .nav-item[data-act="showView"][data-arg="panel"]').first().click();
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-panel");
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("mapa"));
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  await page.waitForTimeout(1200);
  const mapOk = await page.evaluate(() => (typeof L === "undefined" ? true : !!document.querySelector("#mapa.leaflet-container")) && (typeof window.mapObj === "undefined" || !!window.mapObj));
  expect(mapOk).toBe(true);
  await expectPainted(page, "view-mapa");
});

test("datos desmonta al salir y remonta al volver (T18c)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("datos"));
  await expect(page.locator("#view-datos")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#btnUnifiedImport")).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("connect"));
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-datos")).toHaveCount(0, { timeout: 8000 });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("datos"));
  await expect(page.locator("#view-datos")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#btnUnifiedImport")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-datos");
});

test("blockchain stub navegable", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("blockchain"));
  await expect(page.locator("#view-blockchain")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-blockchain")).toContainText("Coming soon", { timeout: 8000 });
  await expectPainted(page, "view-blockchain");
  await page.locator("#view-blockchain button").click();
  await expect(page.locator("#hubGate")).toBeVisible({ timeout: 8000 });
});
