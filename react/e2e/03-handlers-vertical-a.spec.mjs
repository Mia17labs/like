import { test, expect } from "@playwright/test";
import { useStaticServer, E2E_USER, E2E_PASS, loginAndEnterHub } from "./support.mjs";

useStaticServer(test);

test("Propuestas actions por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("propuestas"));
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  const reg = page.locator('#view-propuestas button:has-text("+ Registrar respuesta")');
  expect(await reg.getAttribute("data-act")).toBe(null);
  await reg.click();
  await expect(page.locator(".mia-notices").getByText("Elige un negocio", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("Connect test/save por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("connect"));
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
  if (!(await page.locator("#apiGate-hunter").isVisible())) {
    await page.locator("#conn-sec-datos .conn-sec-head").click();
  }
  await page.locator('#apiGate-hunter button:has-text("Connect")').click();
  await expect(page.locator("#apiPanel-hunter")).toBeVisible({ timeout: 8000 });
  const t = page.locator('#apiPanel-hunter button:has-text("Test")');
  expect(await t.getAttribute("data-act")).toBe(null);
  await t.click();
  await expect(page.locator(".mia-notices").getByText("Introduce la API Key de Hunter", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("Zone close por delegación (portal en body) + prov por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("radar"));
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  await page.locator("#radarZoneBtn").click();
  await expect(page.locator("#radarZonePanel")).toBeVisible({ timeout: 8000 });
  
  const x = page.locator("#radarZonePanel .zfan-close");
  expect(await x.getAttribute("data-act")).toBe("closeZoneDd");
  await x.click();
  await expect(page.locator("#radarZonePanel")).toBeHidden({ timeout: 8000 });
});

test("Topbar shell por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  const tog = page.locator("#btnTopbarToggle");
  expect(await tog.getAttribute("data-act")).toBe(null);
  const before = await page.evaluate(() => document.body.classList.contains("topbar-compact"));
  await tog.click();
  await expect.poll(() => page.evaluate(() => document.body.classList.contains("topbar-compact")), { timeout: 8000 }).toBe(!before);
  await tog.click();
  await expect.poll(() => page.evaluate(() => document.body.classList.contains("topbar-compact")), { timeout: 8000 }).toBe(before);
});

test("scan real end-to-end por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [
      { id: "st1", name: "ST Uno", sector: "Bar", city: "Madrid", country: "ES", reviews: 4, phone: "600111222", stage: "nuevo" },
      { id: "st2", name: "ST Dos", sector: "Bar", city: "Madrid", country: "ES", reviews: 9, website: "https://st2.test", stage: "nuevo" },
    ] });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("scanners");
  });
  await expect(page.locator("#view-scanners")).toBeVisible({ timeout: 8000 });
  const run = page.locator("#view-scanners button").filter({ hasText: "Escanear ahora" });
  expect(await run.getAttribute("data-act")).toBe(null);
  await run.click();
  await expect(page.locator("#scanxStatus")).toContainText("con hueco crítico", { timeout: 15000 });
  expect(await page.locator("#scanxResults .scanx-row").count()).toBeGreaterThan(0);
});

test("zona end-to-end por pick", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ customCities: [{ name: "Madrid", cc: "ES", source: "e2e" }] });
    window.__miaHarness.patchState({ conn: { ...(window.__miaHarness?.snapState()?.conn || {}), geoOpenMeteo: true } });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("radar");
  });
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  await page.locator("#radarZoneBtn").click();
  await expect(page.locator("#radarZonePanel")).toBeVisible({ timeout: 8000 });
  
  await page.locator('#radarZoneSide [data-cc="__saved"]').click();
  const row = page.locator('#radarZoneList [data-act="pickRadarZone"]').first();
  await expect(row).toBeVisible({ timeout: 8000 });
  
  await page.waitForTimeout(650);
  await row.click();
  await expect(page.locator("#radarZonePanel")).toBeHidden({ timeout: 8000 });
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.radar.zone), { timeout: 8000 }).toBe("Madrid");
});

test("búsqueda real en cartera (vertical, sin red)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [
      { id: "f1", name: "Finder Uno", sector: "Bar", city: "Madrid", country: "ES", reviews: 4, phone: "600111222", stage: "nuevo" },
      { id: "f2", name: "Otro Negocio", sector: "Bar", city: "Roma", country: "IT", reviews: 9, stage: "nuevo" },
    ] });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("mapa");
  });
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  await page.locator("#clfQuery").fill("finder");
  await page.locator("#clfSource").selectOption("cartera");
  await page.locator('#view-mapa button[data-act="runClientFinder"]').click();
  await expect(page.locator("#clfStatus")).toContainText("1 resultados", { timeout: 15000 });
  await expect(page.locator("#clfResults .clf-card").first()).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#clfResults .clf-card").count()).toBe(1);
});

test("selección en cartera → detalle", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [
      { id: "m1", name: "Mapa Uno", sector: "Bar", city: "Madrid", country: "ES", reviews: 4, phone: "600111222", stage: "nuevo" },
      { id: "m2", name: "Mapa Dos", sector: "Bar", city: "Roma", country: "IT", reviews: 9, stage: "nuevo" },
    ] });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("mapa");
  });
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  await page.locator("#bizCard").getByText("Mapa Uno").first().click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.mapSelected), { timeout: 8000 }).toBe("m1");
  await expect(page.locator("#bizCard")).toContainText("Mapa Uno");
});

test("set + cascada del picker (vertical, sin red)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ customCities: [] });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("mapa");
  });
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#cityVal_map")).toBeAttached({ timeout: 8000 });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.cityPickerSet && window.__miaHarness.cityPickerSet("map", "Madrid"));
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.mapCity.name), { timeout: 8000 }).toBe("Madrid");
  expect(await page.locator("#cityVal_map").inputValue()).toBe("Madrid");
  
  await page.locator('.city-pick[data-uid="map"] .city-pick-btn').click();
  await expect(page.locator("#cityCasc_map")).toBeVisible({ timeout: 8000 });
});

test("badges del topbar", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [
      { id: "p1", name: "P Uno", stage: "nuevo", country: "ES" },
      { id: "p2", name: "P Dos", stage: "ganado", country: "ES" },
    ] });
    window.__miaHarness && window.__miaHarness.renderTopbar && window.__miaHarness.renderTopbar();
  });
  await expect.poll(() => page.evaluate(() => { const e = document.getElementById("mapaBadge"); return e && e.textContent; }), { timeout: 8000 }).toBe("2");
  await expect.poll(() => page.evaluate(() => { const e = document.getElementById("pipeBadge"); return e && e.textContent; }), { timeout: 8000 }).toBe("1");
});

test("alta de usuario", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("users"));
  await expect(page.locator("#view-users")).toBeVisible({ timeout: 8000 });
  await page.locator("#newUserName").fill("E2E Nuevo");
  await page.locator("#newUserEmail").fill("e2e-nuevo@test.io");
  await page.locator("#btnAddUser").click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.users.some((u) => u.email === "e2e-nuevo@test.io")), { timeout: 8000 }).toBe(true);
  await expect(page.locator(".mia-notices").getByText("Usuario creado", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("seguimiento + diagnóstico", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [
      { id: "o1", name: "Ops Uno", sector: "Bar", city: "Madrid", country: "ES", reviews: 4, phone: "600111222", stage: "nuevo" },
    ] });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("agenda");
  });
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.scheduleFollow && window.__miaHarness.scheduleFollow("o1", 2, "Llamar"));
  await expect.poll(() => page.evaluate(() => {
    const b = window.__miaHarness?.snapState()?.biz?.find((x) => x.id === "o1");
    return b && b.nextFollowAt > Date.now() && b.followNote;
  }), { timeout: 8000 }).toBe("Llamar");
  await expect(page.locator(".mia-notices").getByText("Seguimiento Ops Uno", { exact: false })).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.openDiagnosis && window.__miaHarness.openDiagnosis("o1"));
  await expect(page.locator("#diagModal.open")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#diagModal")).toContainText("Ops Uno");
});

test("asignar tarea", async ({ page }) => {
  await loginAndEnterHub(page);
  
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("users"));
  await expect(page.locator("#view-users")).toBeVisible({ timeout: 8000 });
  await page.locator("#newUserName").fill("Comercial E2E");
  await page.locator("#newUserEmail").fill("e2e-comercial@test.io");
  await page.locator("#btnAddUser").click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.users.some((u) => u.email === "e2e-comercial@test.io")), { timeout: 8000 }).toBe(true);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("pipeline"));
  await expect(page.locator("#view-pipeline")).toBeVisible({ timeout: 8000 });
  
  await page.click('[aria-controls="pipeSidePanels"]');
  await expect(page.locator("#pipeSidePanels")).toBeVisible({ timeout: 5000 });
  await page.locator("#taskTitle").fill("Llamar E2E");
  const opt = await page.locator('#taskAssignee option:not([value=""])').first().getAttribute("value");
  await page.locator("#taskAssignee").selectOption(opt || "");
  await page.locator('button[data-act="assignTask"]').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.tasks.some((t) => t.title === "Llamar E2E")), { timeout: 8000 }).toBe(true);
  await expect(page.locator(".mia-notices").getByText("Tarea asignada", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("buzón de bugs", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator("#btnBugReport").click();
  await expect(page.locator("#bugReportModal")).toBeVisible({ timeout: 8000 });
  await page.locator("#bugReportText").fill("Bug E2E misc-run");
  await page.locator('#bugReportModal button:has-text("Enviar")').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.bugReports.some((r) => r.text === "Bug E2E misc-run")), { timeout: 8000 }).toBe(true);
  await expect(page.locator(".mia-notices").getByText("Buzón", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("piloto on/off", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("auto"));
  await expect(page.locator("#view-auto")).toBeVisible({ timeout: 8000 });
  await page.locator("#btnAutoToggle").click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.auto.on), { timeout: 8000 }).toBe(true);
  await expect(page.locator("#btnAutoToggle")).toContainText("Desactivar");
  await page.locator("#btnAutoToggle").click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.auto.on), { timeout: 8000 }).toBe(false);
});

test("evento de calendario", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("agenda"));
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  await page.locator('#agendaTabs [data-arg="cal"]').click();
  await expect(page.locator("#calEvTitle")).toBeVisible({ timeout: 8000 });
  await page.locator("#calEvTitle").fill("Llamar E2E");
  await page.locator('#view-agenda button:has-text("Save event")').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.cal.events.some((e) => e.title === "Llamar E2E")), { timeout: 8000 }).toBe(true);
  await expect(page.locator(".mia-notices").getByText("Evento guardado", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("historial atrás + sidebar", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("mapa");
  });
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  await page.locator("#btnNavBack").click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.view), { timeout: 8000 }).toBe("panel");
  const before = await page.evaluate(() => document.body.classList.contains("sidebar-collapsed"));
  await page.locator("#btnSidebarToggle").click();
  await expect.poll(() => page.evaluate(() => document.body.classList.contains("sidebar-collapsed")), { timeout: 8000 }).toBe(!before);
});

test("logout y login", async ({ page }) => {
  await loginAndEnterHub(page);
  
  await page.locator("button.sf-logout").click();
  await expect(page.locator("#loginGate")).toBeVisible({ timeout: 8000 });
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.auth.loggedIn), { timeout: 8000 }).toBe(false);
  await page.locator("#loginUser").fill(E2E_USER);
  await page.locator("#loginPass").fill(E2E_PASS);
  await page.locator("#loginBtn").click();
  await expect(page.locator("#hubGate")).toBeVisible({ timeout: 20000 });
});

test("fuente geo desde el panel", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("radar"));
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  await page.locator("#radarZoneBtn").click();
  await expect(page.locator("#radarZonePanel")).toBeVisible({ timeout: 8000 });
  
  await page.locator('#radarZoneSide [data-cc="__src"]').click();
  const geoBtn = page.locator('#radarZoneList .zfan-geo-row button').first();
  await expect(geoBtn).toBeVisible({ timeout: 8000 });
  
  const geoBefore = await page.evaluate(() => window.__miaHarness?.snapState()?.conn.geoOpenMeteo);
  await geoBtn.click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.conn.geoOpenMeteo), { timeout: 8000 }).toBe(!geoBefore);
});

test("aplicar consenso (vertical, sin IA)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [
      { id: "s1", name: "Score Uno", sector: "Bar", city: "Madrid", country: "ES", reviews: 4, stage: "nuevo" },
    ] });
    window.__miaHarness.patchState({ score: { nModels: 2, models: [], last: { ctx: "ctx", results: [], consensus: 77, at: 1, bizIndex: 0 } } });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("score");
  });
  await expect(page.locator("#view-score")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-score button[data-act="scoreApplyConsensus"]').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.biz[0].score), { timeout: 8000 }).toBe(77);
  await expect(page.locator(".mia-notices").getByText("Applied 77", { exact: false })).toBeVisible({ timeout: 8000 });
});
