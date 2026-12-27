import { test, expect } from "@playwright/test";
import { useStaticServer, loginAndEnterHub, expectPainted } from "./support.mjs";

useStaticServer(test);

test("Radar stats declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [
      { id: "r1", name: "RadarUno", city: "León", stage: "nuevo", reviews: 2, phone: "111", rating: 4.5 },
      { id: "r2", name: "RadarDos", city: "León", stage: "nuevo", reviews: 30, phone: "", rating: 0 },
    ];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.setRadarZone && window.__miaHarness.setRadarZone("leon"));
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("radar"));
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-radar #radDetected")).toHaveText("2", { timeout: 8000 });
  await expect(page.locator("#view-radar #radNoSig")).toHaveText("1");
  await expect(page.locator("#view-radar #radWithPhone")).toHaveText("1");
  await expect(page.locator("#view-radar #radAvgRating")).toHaveText("4.5");
  await expect(page.locator("#view-radar #zoneLabel")).toContainText("leon");
  await expectPainted(page, "view-radar");
});

test("Conn espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="connect"], .nav-item[data-act="showView"][data-arg="connect"]').first().click();
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const c = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().conn;
    return c ? { geo: typeof c.geoOpenMeteo, hasKeys: typeof c } : null;
  });
  expect(st && st.geo === "boolean" && st.hasKeys === "object").toBe(true);
  await expectPainted(page, "view-connect");
});

test("Taller espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="taller"], .nav-item[data-act="showView"][data-arg="taller"]').first().click();
  await expect(page.locator("#view-taller")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const t = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().taller;
    return t ? { step: typeof t.step, lang: typeof t.lang } : null;
  });
  expect(st && st.step === "number" && st.lang === "string").toBe(true);
  await expectPainted(page, "view-taller");
});

test("Admin espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="admin"], .nav-item[data-act="showView"][data-arg="admin"]').first().click();
  await expect(page.locator("#view-admin")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const a = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().admin;
    return a ? { feat: typeof a.features, keys: typeof a.globalKeys } : null;
  });
  expect(st && st.feat === "object" && st.keys === "object").toBe(true);
  await expectPainted(page, "view-admin");
});

test("admin API keys declarativas", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="admin"], .nav-item[data-act="showView"][data-arg="admin"]').first().click();
  await expect(page.locator("#view-admin")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#admApiKeys_global .adm-conn-card").count()).toBeGreaterThan(5);
  expect(await page.locator("#admApiKeys_user .adm-conn-card").count()).toBeGreaterThan(5);
  await page.locator("#admApiKeys_global .adm-conn-card .btn-primary").first().click();
  await expect(page.locator("#admApiKeys_global .api-panel").first()).toBeVisible();
  await expectPainted(page, "view-admin");
});

test("admin resto declarativo", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="admin"], .nav-item[data-act="showView"][data-arg="admin"]').first().click();
  await expect(page.locator("#view-admin")).toBeVisible({ timeout: 8000 });
  await expect.poll(async () => page.locator("#admAgencyName").inputValue(), { timeout: 8000 }).toBe("MiaLike");
  expect(await page.locator("#admFeatures .adm-toggle").count()).toBeGreaterThan(5);
  expect(await page.locator("#admCatalog .adm-toggle").count()).toBeGreaterThan(5);
  
  await page.locator('#admFeatures .mod-group:has(input[data-arg="radar"]) > summary').click();
  await page.locator('#admFeatures .adm-toggle input[data-arg="radar"]').click();
  await expectPainted(page, "view-admin");
});

test("Admin buzón por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="admin"], .nav-item[data-act="showView"][data-arg="admin"]').first().click();
  await expect(page.locator("#view-admin")).toBeVisible({ timeout: 8000 });
  
  await page.locator("#btnBugReport").click();
  await page.locator("#bugReportText").fill("Bug73 de prueba");
  await page.locator('#bugReportModal button:has-text("Enviar y descargar .md")').click();
  await expect(page.locator("#view-admin #bugInboxBody")).toContainText("Bug73 de prueba", { timeout: 8000 });
  const dl = page.waitForEvent("download", { timeout: 10000 });
  await page.locator('#view-admin button:has-text("Exportar bugreport.md")').click();
  expect((await dl).suggestedFilename()).toBe("bugreport.md");
  page.once("dialog", (d) => d.accept());
  await page.locator('#view-admin button:has-text("Vaciar buzón")').click();
  await expect(page.locator("#view-admin #bugInboxBody")).toContainText("Buzón vacío", { timeout: 8000 });
  await expectPainted(page, "view-admin");
});

test("Bug modal por handler (enviar+cerrar)", async ({ page }) => {
  await loginAndEnterHub(page);
  
  await page.locator("#btnBugReport").click();
  await expect(page.locator("#bugReportModal")).toBeVisible({ timeout: 8000 });
  await page.locator("#bugReportText").fill("Bug75 de prueba");
  await page.locator('#bugReportModal button:has-text("Enviar y descargar .md")').click();
  await expect(page.locator("#bugReportModal")).toBeHidden({ timeout: 8000 });
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().bugReports || []).filter((r) => r && r.text === "Bug75 de prueba").length), { timeout: 8000 }).toBe(1);
  await expectPainted(page, "view-panel");
});

test("Pack espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="servicios"], .nav-item[data-act="showView"][data-arg="servicios"]').first().click();
  await expect(page.locator("#view-servicios")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => window.__miaHarness.snapState() && Array.isArray(window.__miaHarness.snapState().pack));
  expect(st).toBe(true);
  await expectPainted(page, "view-servicios");
});

test("Score espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="score"], .nav-item[data-act="showView"][data-arg="score"]').first().click();
  await expect(page.locator("#view-score")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const s = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().score;
    return s ? typeof s : null;
  });
  expect(st).toBe("object");
  await expectPainted(page, "view-score");
});

test("WebsGen espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="webs"], .nav-item[data-act="showView"][data-arg="webs"]').first().click();
  await expect(page.locator("#view-webs")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const s = window.__miaHarness.snapState();
    return s ? { mode: typeof s.webGenMode, abort: typeof s.webGenAbort, skill: typeof s.webSkill } : null;
  });
  expect(st && st.mode === "string" && st.abort === "boolean" && st.skill === "object").toBe(true);
  await expectPainted(page, "view-webs");
});

test("Commerce espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="shops"], .nav-item[data-act="showView"][data-arg="shops"]').first().click();
  await expect(page.locator("#view-shops")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const s = window.__miaHarness.snapState();
    return s ? { shop: typeof s.shop, filt: typeof s.svcFilter, cc: Array.isArray(s.customCities) } : null;
  });
  expect(st && st.shop === "object" && st.filt === "object" && st.cc).toBe(true);
  await expectPainted(page, "view-shops");
});

test("Appstate espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="analisis"], .nav-item[data-act="showView"][data-arg="analisis"]').first().click();
  await expect(page.locator("#view-analisis")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const s = window.__miaHarness.snapState();
    return s ? { apps: typeof s.apps, ana: typeof s.ana } : null;
  });
  expect(st && st.apps === "object" && st.ana === "object").toBe(true);
  await expectPainted(page, "view-analisis");
});

test("Biz espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="clientes"], .nav-item[data-act="showView"][data-arg="clientes"]').first().click();
  await expect(page.locator("#view-clientes")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => window.__miaHarness.snapState() && Array.isArray(window.__miaHarness.snapState().biz));
  expect(st).toBe(true);
  await expectPainted(page, "view-clientes");
});

test("Sysstate espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="mapa"], .nav-item[data-act="showView"][data-arg="mapa"]').first().click();
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const s = window.__miaHarness.snapState();
    return s ? { pf: typeof s.pipeFilter, hc: typeof s.hubCache } : null;
  });
  expect(st && st.pf === "string" && st.hc === "object").toBe(true);
  await expectPainted(page, "view-mapa");
});

test("Auto espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="auto"], .nav-item[data-act="showView"][data-arg="auto"]').first().click();
  await expect(page.locator("#view-auto")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const a = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().auto;
    return a ? typeof a : null;
  });
  expect(st).toBe("object");
  await expectPainted(page, "view-auto");
});

test("Misc espeja transitorios", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="panel"], .nav-item[data-act="showView"][data-arg="panel"]').first().click();
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const s = window.__miaHarness.snapState();
    return s ? { hist: Array.isArray(s._viewHist), idx: typeof s._viewHistIdx } : null;
  });
  expect(st && st.hist && st.idx === "number").toBe(true);
  await expectPainted(page, "view-panel");
});

test("guía declarativa (33 módulos, 13 fallos)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("guia"));
  await expect(page.locator("#view-guia")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#guiaModules .gm-row").count()).toBe(33);
  expect(await page.locator("#guiaFallos .gf-row").count()).toBe(13);
  await page.locator('#view-guia [data-arg="g3"].guia-sec-h').click();
  await expect(page.locator("#g3")).not.toHaveClass(/is-collapsed/);
  await expectPainted(page, "view-guia");
});

test("Guía capítulos por estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("guia"));
  await expect(page.locator("#view-guia")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-guia #g1")).toHaveClass(/is-collapsed/);
  await page.locator('#view-guia .guia-chips [data-arg="g4"]').click();
  await expect(page.locator("#view-guia #g4")).not.toHaveClass(/is-collapsed/);
  await page.locator('#view-guia #g4 .guia-sec-h').click();
  await expect(page.locator("#view-guia #g4")).toHaveClass(/is-collapsed/);
  await page.locator('#view-guia #g3 .guia-sec-h').click();
  await expect(page.locator("#view-guia #g3")).not.toHaveClass(/is-collapsed/);
  await page.locator('#view-guia #gm-hub .gm-head').click();
  await expect(page.locator("#view-guia #gm-hub")).not.toHaveClass(/is-collapsed/);
  await expectPainted(page, "view-guia");
});

test("apps declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("apps"));
  await expect(page.locator("#view-apps")).toBeVisible({ timeout: 8000 });
  const cards = await page.locator("#appsGrid .app-card").count();
  expect(cards).toBeGreaterThan(5);  const hint = await page.locator("#appsExportHint").textContent();
  expect(hint && hint.includes("Genera en Taller")).toBe(true);
  expect(await page.locator("#appsExportPreview .empty, #appsExportPreview .apps-export-card").count()).toBe(1);
  await expectPainted(page, "view-apps");
});

test("scanners declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("scanners"));
  await expect(page.locator("#view-scanners")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#scanxExplain").textContent()).not.toBe("");
  const tabCls = await page.locator('.scanx-tabs .scanx-tab[data-scan="gbp"]').getAttribute("class");
  expect(tabCls && tabCls.split(" ").includes("on")).toBe(true);
  await page.locator('.scanx-tabs .scanx-tab[data-scan="tech"]').click();
  const techCls = await page.locator('.scanx-tabs .scanx-tab[data-scan="tech"]').getAttribute("class");
  expect(techCls && techCls.split(" ").includes("on")).toBe(true);
  const gbpCls = await page.locator('.scanx-tabs .scanx-tab[data-scan="gbp"]').getAttribute("class");
  expect(gbpCls && gbpCls.split(" ").includes("on")).toBe(false);
  await expectPainted(page, "view-scanners");
});

test("agenda tabs declarativas", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("agenda"));
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  for (const t of ["hoy", "cal", "notes", "chat"]) {
    await page.locator(`#agendaTabs .agx-tab[data-agx="${t}"]`).click();
    await expect(page.locator(`#agendaTabs .agx-tab[data-agx="${t}"]`)).toHaveClass(/on/);
  }
  await page.waitForTimeout(900);
  await page.locator('#agendaTabs .agx-tab[data-agx="cal"]').click();
  await expect(page.locator("#agendaPaneCal")).toBeVisible();
  await expect(page.locator("#agendaPaneHoy")).toBeHidden();
  await expectPainted(page, "view-agenda");
});

test("entrega declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("entrega"));
  await expect(page.locator("#view-entrega")).toBeVisible({ timeout: 8000 });
  
  await expect.poll(async () => page.locator("#deliveryBizSel option").count(), { timeout: 8000 }).toBeGreaterThanOrEqual(1);  const panelTxt = await page.locator("#deliveryPanel").textContent();
  expect(panelTxt && panelTxt.length).toBeGreaterThan(10);
  await expectPainted(page, "view-entrega");
});

test("users declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("users"));
  await expect(page.locator("#view-users")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#usersBody .user-row, #usersBody table tbody tr").count()).toBeGreaterThanOrEqual(1);
  expect(await page.locator("#usersStats").textContent()).not.toBe("");
  await expectPainted(page, "view-users");
});

test("Users alta por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("users"));
  await expect(page.locator("#view-users")).toBeVisible({ timeout: 8000 });
  await page.locator("#view-users #newUserName").fill("E2E Sesenta");
  await page.locator("#view-users #newUserEmail").fill("e2e60@agencia.com");
  await page.locator("#view-users #btnAddUser").click();
  await expect(page.locator("#view-users #usersBody")).toContainText("E2E Sesenta", { timeout: 8000 });
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().users || []).some((u) => u && u.email === "e2e60@agencia.com")), { timeout: 8000 }).toBe(true);
  await expectPainted(page, "view-users");
});
