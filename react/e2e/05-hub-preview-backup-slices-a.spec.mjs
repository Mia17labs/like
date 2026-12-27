import { test, expect } from "@playwright/test";
import { useStaticServer, E2E_USER, E2E_PASS, loginAndEnterHub, expectPainted, visibleViewId, enterHubMode } from "./support.mjs";

useStaticServer(test);

test("Connections + backup", async ({ page }) => {
  await loginAndEnterHub(page);
  
  await page.locator("#btnTopConnect").click();
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
  await expect(page.locator('.side-foot-backup button[title="Backup completo (incluye API keys)"]').first()).toBeVisible({ timeout: 8000 });
});

test("Hub smm entra y pinta", async ({ page }) => {
  await loginAndEnterHub(page);
  await enterHubMode(page, "smm");
  expect(await page.evaluate(() => window.__miaHarness?.snapState?.().hubMode)).toBe("smm");
  await expectPainted(page, await visibleViewId(page));
});

test("Hub chat-normal abre term y pinta", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-hub="1"]').first().click();
  await expect(page.locator("#hubGate")).toBeVisible({ timeout: 8000 });
  await page.locator('.hub-card[data-arg="chat"]').first().click();
  await expect(page.locator("#hubChatPick")).toBeVisible({ timeout: 8000 });
  await page.locator('.hub-card[data-arg="chat-normal"]').first().click();
  await expect(page.locator("#hubGate")).toBeHidden({ timeout: 8000 });
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-term");
});

test("Preview modal abre y cierra", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => { const h = window.__miaHarness; if (h && h.openPreview) h.openPreview({ title: "E2E", plain: "hola-e2e" }); });
  await expect(page.locator("#previewModal")).toBeVisible({ timeout: 5000 });
  await expect(page.locator("#previewTitle")).toContainText("E2E");
  await page.locator('#previewModal button:has-text("Cerrar")').last().click();
  await expect(page.locator("#previewModal")).toBeHidden({ timeout: 5000 });
});

test("Preview acciones por handler", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await loginAndEnterHub(page);
  await page.evaluate(() => { const h = window.__miaHarness; if (h && h.openPreview) h.openPreview({ title: "E2E74", plain: "texto-74" }); });
  await expect(page.locator("#previewModal")).toBeVisible({ timeout: 5000 });
  await page.locator('#previewModal button:has-text("Copiar")').click();
  await expect.poll(async () => page.evaluate(() => navigator.clipboard.readText().catch(() => "")), { timeout: 8000 }).toContain("texto-74");
  const dl = page.waitForEvent("download", { timeout: 10000 });
  await page.locator('#previewModal button:has-text("HTML")').click();
  expect(((await dl).suggestedFilename() || "")).toMatch(/\.html$/);
  await page.locator('#previewModal button:has-text("Cerrar")').last().click();
  await expect(page.locator("#previewModal")).toBeHidden({ timeout: 5000 });
  await expectPainted(page, "view-panel");
});

test("Backup safe descarga JSON", async ({ page }) => {
  await loginAndEnterHub(page);
  const dl = page.waitForEvent("download", { timeout: 10000 });
  await page.locator('.side-foot-backup button[title="Backup sin API keys ni secretos"]').first().click();
  const download = await dl;
  expect((await download.path()) !== null).toBe(true);
});

test("Backup export por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  const dl = page.waitForEvent("download", { timeout: 10000 });
  const btn = page.locator('.side-foot-backup button[title="Backup completo (incluye API keys)"]');
  expect(await btn.getAttribute("data-act")).toBe(null);
  page.on("dialog", (d) => d.dismiss());
  await btn.click();
  const download = await dl;
  expect(((await download.suggestedFilename()) || "")).toMatch(/NO-SECRETS.*\.json$/);
});

test("Logout vuelve al login y re-entra", async ({ page }) => {
  await loginAndEnterHub(page);
  expect(await page.evaluate(() => window.__miaHarness?.snapState?.().auth?.loggedIn)).toBe(true);
  expect(await page.evaluate(() => window.__miaHarness?.snapState?.().auth?.userId)).toBe("u-e2e");
  
  await page.locator("button.sf-logout").click();
  await expect(page.locator("#loginGate")).toBeVisible({ timeout: 8000 });
  expect(await page.evaluate(() => window.__miaHarness?.snapState?.().auth?.loggedIn)).toBe(false);
  await page.fill("#loginUser", E2E_USER);
  await page.fill("#loginPass", E2E_PASS);
  await page.click("#loginBtn");
  await expect(page.locator("#loginGate")).toBeHidden({ timeout: 10000 });
});

test("Panel tab prob cambia por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="panel"], .nav-item[data-act="showView"][data-arg="panel"]').first().click();
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  await page.locator('.panel-seg button[data-arg="prob"]').first().click();
  await expect(page.locator('.panel-seg button[data-arg="prob"].on')).toBeVisible({ timeout: 5000 });
  const tab = await page.evaluate(() => window.__miaHarness?.snapState?.().panelTab);
  expect(tab).toBe("prob");
  await expectPainted(page, "view-panel");
});

test("Campanas filtro cambia por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="campanas"], .nav-item[data-act="showView"][data-arg="campanas"]').first().click();
  await expect(page.locator("#view-campanas")).toBeVisible({ timeout: 8000 });
  const cats = await page.locator("#campFilters [data-camp-cat]").all();
  expect(cats.length > 1).toBe(true);
  await cats[1].click();
  const want = await cats[1].getAttribute("data-camp-cat");
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().campFilter), { timeout: 5000 }).toBe(want);
  await expectPainted(page, "view-campanas");
});

test("Agenda tab cambia por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="agenda"], .nav-item[data-act="showView"][data-arg="agenda"]').first().click();
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  const tabs = await page.locator('#agendaTabs [data-agx]:not([data-agx="hoy"])').all();
  expect(tabs.length > 0).toBe(true);
  await tabs[0].click();
  const want = await tabs[0].getAttribute("data-agx");
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().agendaTab), { timeout: 5000 }).toBe(want);
  await expectPainted(page, "view-agenda");
});

test("Market cambia por el slice y resetea a ALL", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.setMarket && window.__miaHarness.setMarket("ES"));
  expect(await page.evaluate(() => window.__miaHarness?.snapState?.().market)).toBe("ES");
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.setMarket && window.__miaHarness.setMarket("ALL"));
  expect(await page.evaluate(() => window.__miaHarness?.snapState?.().market)).toBe("ALL");
});

test("Topbar compact va por el slice ui", async ({ page }) => {
  await loginAndEnterHub(page);
  const before = await page.evaluate(() => !!window.__miaHarness?.snapState?.().ui?.topbarCompact);
  await page.locator("#btnTopbarToggle").click();
  await expect.poll(async () => page.evaluate(() => !!window.__miaHarness?.snapState?.().ui?.topbarCompact), { timeout: 5000 }).toBe(!before);
  expect(await page.evaluate(() => document.body.classList.contains("topbar-compact"))).toBe(!before);
  await page.waitForTimeout(900);
  await page.locator("#btnTopbarToggle").click();
  await expect.poll(async () => page.evaluate(() => !!window.__miaHarness?.snapState?.().ui?.topbarCompact), { timeout: 5000 }).toBe(before);
});

test("SW + manifest servidos en dist", async ({ page }) => {
  await loginAndEnterHub(page);
  const sw = await page.evaluate(async () => {
    const r = await fetch("./sw.js");
    return { status: r.status, body: await r.text() };
  });
  expect(sw.status).toBe(200);
  
  expect(sw.body).toMatch(/const VERSION = 'mialike-[0-9a-f]{12}';/);
  const mf = await page.evaluate(async () => {
    const r = await fetch("./manifest.webmanifest");
    return { status: r.status, json: await r.json() };
  });
  expect(mf.status).toBe(200);
  expect(mf.json.icons.length >= 2).toBe(true);
});

test("Navegar espeja la vista", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="radar"], .nav-item[data-act="showView"][data-arg="radar"]').first().click();
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  expect(await page.evaluate(() => window.__miaHarness?.snapState?.().view)).toBe("radar");
});

test("MapCountry va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().biz && window.__miaHarness.snapState().biz.push({ id: "e2e-1", name: "Test ES", country: "ES" }));
  
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("mapa"));
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  await page.locator("#mapCountryFilter").selectOption("ES");
  expect(await page.evaluate(() => window.__miaHarness?.snapState?.().mapCountry)).toBe("ES");
  
  await page.locator("#mapCountryFilter").selectOption("ALL");
  expect(await page.evaluate(() => window.__miaHarness?.snapState?.().mapCountry)).toBe("ALL");
});

test("Variante B va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="propuestas"], .nav-item[data-act="showView"][data-arg="propuestas"]').first().click();
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  await page.locator('.ab-btn[data-arg="B"]').first().click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().variant), { timeout: 5000 }).toBe("B");
  await page.waitForTimeout(900);
  await page.locator('.ab-btn[data-arg="A"]').first().click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().variant), { timeout: 5000 }).toBe("A");
});

test("MapQuery tecleo espeja", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="mapa"], .nav-item[data-act="showView"][data-arg="mapa"]').first().click();
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  await page.fill("#mapQuery", "bar");
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().mapQuery), { timeout: 5000 }).toBe("bar");
});

test("LeadsMo cambio espeja", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="ia"], .nav-item[data-act="showView"][data-arg="ia"]').first().click();
  await expect(page.locator("#view-ia")).toBeVisible({ timeout: 8000 });
  await page.fill("#leadsMo", "200");
  await page.locator("#leadsMo").press("Enter").catch(() => {});
  await page.locator("#leadsMo").evaluate((el) => el.blur());
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().leadsMo), { timeout: 5000 }).toBe(200);
});

test("ProtoSel va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().biz && window.__miaHarness.snapState().biz.push({ id: "e2e-b1", name: "Test Biz" }));
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.goWebsFor && window.__miaHarness.goWebsFor("e2e-b1"));
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().protoSel), { timeout: 5000 }).toBe("e2e-b1");
  await expect(page.locator("#view-webs")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-webs");
});

test("WorkMode toggle va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  const btn = page.locator("#btnWorkMode");
  await expect(btn).toBeVisible({ timeout: 8000 });
  const before = await page.evaluate(() => window.__miaHarness?.snapState?.().workMode);
  await btn.click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().workMode), { timeout: 5000 }).not.toBe(before);
  await page.waitForTimeout(900);
  await btn.click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().workMode), { timeout: 5000 }).toBe(before);
});

test("AnaSel va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().biz && window.__miaHarness.snapState().biz.push({ id: "e2e-a1", name: "Test Ana" }));
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showBiz && window.__miaHarness.showBiz("e2e-a1", "analisis"));
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().anaSel), { timeout: 5000 }).toBe("e2e-a1");
  await expect(page.locator("#view-analisis")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-analisis");
});

test("NotesUser va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="agenda"], .nav-item[data-act="showView"][data-arg="agenda"]').first().click();
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  await page.locator('#agendaTabs [data-agx="notes"]').first().click();
  const users = await page.locator('#view-agenda #notesUserList [data-arg]').all();
  expect(users.length > 0).toBe(true);
  await users[0].click();
  const want = await users[0].getAttribute("data-arg");
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().notesUserId), { timeout: 5000 }).toBe(want);
});

test("Cal shift + add van por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="agenda"], .nav-item[data-act="showView"][data-arg="agenda"]').first().click();
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  await page.locator('#agendaTabs [data-agx="cal"]').first().click();
  await expect(page.locator("#agendaPaneCal")).toBeVisible({ timeout: 8000 });
  const ym0 = await page.evaluate(() => window.__miaHarness?.snapState?.().cal?.ym);
  await page.locator('#view-agenda .agx-cal-nav [data-arg="1"]').first().click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().cal?.ym), { timeout: 5000 }).not.toBe(ym0);
  await page.fill("#calEvTitle", "e2e evento");
  await page.locator('#agendaPaneCal .btn-primary').first().click();
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().cal?.events || []).length), { timeout: 5000 }).toBeGreaterThan(0);
  await expectPainted(page, "view-agenda");
});

test("PackBiz va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().biz && window.__miaHarness.snapState().biz.push({ id: "e2e-p1", name: "Test Pack" }));
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showBiz && window.__miaHarness.showBiz("e2e-p1", "pack"));
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().packBiz), { timeout: 5000 }).toBe("e2e-p1");
  await expect(page.locator("#view-servicios")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-servicios");
});

test("PropBiz va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().biz && window.__miaHarness.snapState().biz.push({ id: "e2e-r1", name: "Test Prop" }));
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showBiz && window.__miaHarness.showBiz("e2e-r1"));
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().propBiz), { timeout: 5000 }).toBe("e2e-r1");
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-propuestas");
});

test("MpickPrefs va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  await page.locator("#view-term DIV.mpick").first().click();
  const cur = await page.evaluate(() => (window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().mpickPrefs && window.__miaHarness.snapState().mpickPrefs.work) || "all");
  const target = await page.locator("body > .mpick-drop .mpick-work").evaluateAll(
    (els, curWork) => (els.map((e) => e.getAttribute("data-work")).filter(Boolean).find((v) => v !== curWork)),
    cur,
  );
  expect(!!target).toBe(true);
  await page.locator(`body > .mpick-drop .mpick-work[data-work="${target}"]`).first().click();
  await page.locator('body > .mpick-drop .mpick-save-pref, body > .mpick-drop [data-mpick-save]').first().click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().mpickPrefs?.work), { timeout: 5000 }).toBe(target);
});
