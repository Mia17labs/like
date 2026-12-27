import { test, expect } from "@playwright/test";
import { useStaticServer, base, E2E_USER, E2E_PASS, seedLocalUser, loginAndEnterHub, expectPainted } from "./support.mjs";

useStaticServer(test);

test("campañas filtros declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("campanas"));
  await expect(page.locator("#view-campanas")).toBeVisible({ timeout: 8000 });
  await page.locator('#campFilters [data-camp-cat="msg"]').click();
  await expect(page.locator('#campFilters [data-camp-cat="msg"]')).toHaveClass(/on/);
  await expect(page.locator('#campFilters [data-camp-cat="all"]')).not.toHaveClass(/on/);
  await expectPainted(page, "view-campanas");
});

test("campañas catálogo+lista declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("campanas"));
  await expect(page.locator("#view-campanas")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#campCatalog .camp-type-card").count()).toBeGreaterThan(2);
  await page.locator('#campFilters [data-camp-cat="msg"]').click();
  const n = await page.locator("#campCatalog .camp-type-card").count();
  expect(n).toBeGreaterThanOrEqual(1);
  await expectPainted(page, "view-campanas");
});

test("clientes lista declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("clientes"));
  await expect(page.locator("#view-clientes")).toBeVisible({ timeout: 8000 });
  const stages = page.getByRole("group", { name: "Filtrar por etapa" });
  const newLeads = stages.getByRole("button", { name: /Nuevo lead/i });
  await newLeads.click();
  await expect(newLeads).toHaveAttribute("aria-pressed", "true");
  await expect(stages.locator('[aria-pressed="true"]')).toHaveCount(1);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await stages.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await stages.getByRole("button", { name: /Todas/i }).click();
  await expect(newLeads).toHaveAttribute("aria-pressed", "false");
  await page.setViewportSize({ width: 1280, height: 800 });
  const st = await page.locator("#crmStatus").textContent();
  expect(st && st.includes("registros")).toBe(true);
  await page.fill("#crmSearch", "zzz-no-existe-zzz");
  expect(await page.locator("#crmBody tr").count()).toBe(0);
  await expect(page.locator("#crmEmpty")).toBeVisible();
  await expectPainted(page, "view-clientes");
});

test("Clientes detalle por handler (ficha moderna con datos)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [{ id: "c60", name: "Cli60", city: "León", phone: "111", stage: "nuevo" }];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("clientes"));
  await expect(page.locator("#view-clientes")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-clientes #crmBody tr[data-id="c60"] button').first().click();
  
  await expect(page.locator("#placeCardModal")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#placeCardModal")).toContainText("Cli60");
  await expect(page.locator("#placeCardModal")).toContainText("111");
  
  await page.keyboard.press("Escape");
  await expect(page.locator("#placeCardModal")).toBeHidden({ timeout: 8000 });
  await expectPainted(page, "view-clientes");
});

test("Clientes bulk por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [
      { id: "d1", name: "Del Uno", stage: "nuevo" },
      { id: "d2", name: "Del Dos", stage: "nuevo" },
    ];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("clientes"));
  await expect(page.locator("#view-clientes")).toBeVisible({ timeout: 8000 });
  await expect(page.locator('#view-clientes #crmBody tr[data-id="d1"]')).toBeVisible({ timeout: 8000 });
  const dl = page.waitForEvent("download");
  await page.locator('#view-clientes button:has-text("Exportar JSON")').click();
  expect((await dl).suggestedFilename()).toMatch(/mialike-clients-.*\.json/);
  const remove = page.getByRole("button", { name: "Borrar elegidos", includeHidden: true });
  await expect(remove).toBeHidden();
  const first = page.locator('#crmBody .crm-check').first();
  await first.check();
  await expect(remove).toBeVisible();
  await first.uncheck();
  await expect(remove).toBeHidden();
  await page.locator('#view-clientes button:has-text("Elegir todos")').click();
  await expect(remove).toBeVisible();
  await remove.hover();
  await expect(remove).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(remove).toHaveCSS("border-top-width", "0px");
  page.once("dialog", (d) => d.accept());
  await remove.click();
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().biz || []).length), { timeout: 8000 }).toBe(0);
  await expect(page.locator("#view-clientes #crmEmpty")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-clientes");
});

test("servicios catálogo+pack declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("servicios"));
  await expect(page.locator("#view-servicios")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#svcCatalog .svc-cat-block").count()).toBeGreaterThan(2);
  await page.locator('#svcCatFilters input[data-svc-cat="Web"]').click();
  await expect.poll(async () => page.locator("#svcCatalog").textContent(), { timeout: 8000 }).toContain("Web");
  const before = await page.locator("#packList .pack-row").count();
  
  await page.locator("#svcCatalog .svc-top").first().click();
  expect(await page.locator("#packList .pack-row").count()).toBe(before + 1);
  expect(await page.locator("#packSetup").textContent()).not.toBe("0 €");
  await expectPainted(page, "view-servicios");
});

test("media catálogo+galería declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("media"));
  await expect(page.locator("#view-media")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#mediaCatalogGrid .media-cat-item").count()).toBeGreaterThan(5);
  expect(await page.locator("#mediaGalCount").textContent()).toBe("0");
  await expect(page.locator("#mediaEmpty")).toBeVisible();
  await page.locator('.media-tabs .media-tab[data-media-mode="video"]').click();
  await expect(page.locator('.media-tabs .media-tab[data-media-mode="video"]')).toHaveClass(/on/);
  await expect(page.locator("#mediaOptsImage")).toBeHidden();
  await expectPainted(page, "view-media");
});

test("score picker declarativo", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("score"));
  await expect(page.locator("#view-score")).toBeVisible({ timeout: 8000 });
  await page.fill("#scoreBizFilter", "zzz-no-existe-zzz");  expect(await page.locator("#scoreBizList .score-biz-item").count()).toBe(0);
  await page.fill("#scoreBizFilter", "");
  const st = await page.evaluate(() => ({ n: (window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().biz || []).length }));
  if (st.n > 0) {
    const name = await page.evaluate(() => String((window.__miaHarness.snapState().biz[0] && (window.__miaHarness.snapState().biz[0].name || "")) || ""));
    if (name) {
      await page.fill("#scoreBizFilter", name.slice(0, 4));
      expect(await page.locator("#scoreBizList .score-biz-item").count()).toBeGreaterThanOrEqual(1);
      await page.locator("#scoreBizList .score-biz-item").first().click();
      expect(await page.locator("#scoreBizSel").inputValue()).not.toBe("");
    }
  }
  await expectPainted(page, "view-score");
});

test("MODEL 1-2 montan su picker (no etiqueta huérfana)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("score"));
  await expect(page.locator("#view-score")).toBeVisible({ timeout: 8000 });
  const btns = page.locator("#scoreModelSlots .mpick-btn");
  await expect.poll(() => btns.count(), { timeout: 10000 }).toBeGreaterThanOrEqual(2);
  await btns.first().click();
  await expect(page.locator(".mpick.open .mpick-drop, .mpick-drop.open").first()).toBeVisible({ timeout: 8000 });
});

test("auto declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("users"));
  await expect(page.locator("#view-users")).toBeVisible({ timeout: 8000 });
  await page.locator("#newUserName").fill("Comercial E2E");
  await page.locator("#newUserEmail").fill("e2e-comercial@test.io");
  await page.locator("#btnAddUser").click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().users && window.__miaHarness.snapState().users.some((u) => u.email === "e2e-comercial@test.io")), { timeout: 8000 }).toBe(true);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("auto"));
  await expect(page.locator("#view-auto")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#thresholdVal").textContent()).toBe("70");
  expect(await page.locator("#view-auto .auto-com-row").count()).toBeGreaterThanOrEqual(1);
  const btnTxt = await page.locator("#btnAutoToggle").textContent();
  expect(btnTxt && btnTxt.includes("piloto")).toBe(true);
  await expectPainted(page, "view-auto");
});

test("panel hero+insights+Monday declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#heroAction > *").count()).toBeGreaterThanOrEqual(1);  expect(await page.locator("#insights").count()).toBe(1);
  expect(await page.locator("#mondaySprintGrid > *").count()).toBeGreaterThanOrEqual(1);
  expect(await page.locator("#weekStrip").count()).toBe(1);
  await expectPainted(page, "view-panel");
});

test("panel KPIs+body declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#panelKpis").textContent()).not.toBe("");
  await page.locator('.panel-seg [data-arg="markets"]').click();
  await expect(page.locator('.panel-seg [data-arg="markets"]')).toHaveClass(/on/);
  await expectPainted(page, "view-panel");
});

test("panel briefing declarativo", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#briefingBox")).toBeHidden();
  await page.locator("#btnBriefing").click();
  await expect(page.locator("#briefingBox")).toBeVisible();
  await expect.poll(async () => page.locator("#briefingBox").textContent(), { timeout: 8000 }).toContain("Briefing");
  await expectPainted(page, "view-panel");
});

test("Panel dedupe por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [
      { id: "p1", name: "Dupli", city: "León", stage: "nuevo" },
      { id: "p2", name: "Dupli", city: "León", stage: "nuevo" },
    ];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  page.once("dialog", (d) => d.accept());
  await page.locator('#view-panel button:has-text("Limpiar duplicados")').click();
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().biz || []).length), { timeout: 8000 }).toBe(1);
  await expectPainted(page, "view-panel");
});

test("Panel botones por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  const mode0 = await page.evaluate(() => window.__miaHarness?.snapState?.().workMode);
  await page.locator('#view-panel .week-actions button:not(.btn-primary)').click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().workMode), { timeout: 8000 }).not.toBe(mode0);
  await page.locator('#view-panel .week-actions button:not(.btn-primary)').click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().workMode), { timeout: 8000 }).toBe(mode0);
  await page.locator('#view-panel .monday-card button').first().click();
  await expect(page.locator("#view-servicios")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-servicios");
});

test("servicio declarativo", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("servicio"));
  await expect(page.locator("#view-servicio")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#servThresholdVal").textContent()).toBe("70");
  await page.locator('#servThresholdVal, #servThreshold').first().waitFor();
  const boxes = await page.locator('#view-servicio input[type="checkbox"]').count();
  expect(boxes).toBeGreaterThanOrEqual(5);
  await expectPainted(page, "view-servicio");
});

test("smspool declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("smspool"));
  await expect(page.locator("#view-smspool")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#smsBalBox").textContent()).toContain("Saldo:");  expect(await page.locator("#smsOrders .empty, #smsOrders .sms-order").count()).toBeGreaterThanOrEqual(1);
  await expectPainted(page, "view-smspool");
});

test("smm declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("smm"));
  await expect(page.locator("#view-smm")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#smmPlatTabs .smmx-tab").count()).toBeGreaterThanOrEqual(1);
  expect(await page.locator("#smmProviders").textContent()).not.toBe("");
  await expectPainted(page, "view-smm");
});

test("tools declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("tools"));
  await expect(page.locator("#view-tools")).toBeVisible({ timeout: 8000 });
  const total = await page.locator("#toolsGrid .tools-card").count();
  expect(total).toBeGreaterThan(10);
  await expect.poll(async () => page.locator("#toolsCount").textContent(), { timeout: 8000 }).toContain(String(total));
  await page.fill("#toolsSearch", "radar");
  expect(await page.locator("#toolsGrid .tools-card").count()).toBeLessThan(total);
  await page.fill("#toolsSearch", "");
  await page.locator('#toolsFilters select[aria-label="Coste"]').selectOption('Gratis');
  const gratis = await page.locator("#toolsGrid .tools-card").count();
  expect(gratis).toBeGreaterThan(0);
  expect(gratis).toBeLessThan(total);
  await page.locator('#toolsGrid .tools-card button:has-text("Guía")').first().click();
  await expect(page.locator("#toolsGrid .tool-guide").first()).toBeVisible();
  await expect(page.locator(".tools-actions [aria-expanded]").first()).toHaveAttribute("aria-expanded", "true");
  await page.locator(".tools-actions [aria-expanded]").first().click();
  await expect(page.locator("#toolsGrid .tool-guide").first()).toBeHidden();
  await expectPainted(page, "view-tools");
});

test("TRAMO B: nav active sigue a la vista (React)", async ({ page }) => {
  await loginAndEnterHub(page);
  for (const v of ["panel", "radar", "connect"]) {
    await page.evaluate((vv) => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView(vv), v);
    await expect(page.locator(`#view-${v}`)).toBeVisible({ timeout: 8000 });
    const navCls = await page.locator(`#appSidebar .nav-item[data-view="${v}"]`).getAttribute("class");
    expect(navCls && navCls.split(" ").includes("active")).toBe(true);
    const others = await page.locator('#appSidebar .nav-item[data-view].active').count();
    expect(others).toBe(1);
  }
  await expectPainted(page, "view-connect");
});

test("TRAMO C: secuencia boot determinista sin gates fantasma", async ({ page }) => {
  await seedLocalUser(page);
  await page.goto(base + "/");
  await expect(page.locator("#loginGate")).toBeVisible({ timeout: 12000 });
  await expect(page.locator("#hubGate")).toBeHidden({ timeout: 5000 });
  await page.fill("#loginUser", E2E_USER);
  await page.fill("#loginPass", E2E_PASS);
  await page.evaluate(() => { const h = window.__miaHarness; if (h && h.doLogin) { h.doLogin(); h.doLogin(); } });
  await expect(page.locator("#loginGate")).toBeHidden({ timeout: 12000 });
  await expect(page.locator("#hubGate")).toBeVisible({ timeout: 8000 });
  const card = page.locator(
    '.hub-card[data-hub="marketing"], .hub-card[data-arg="marketing"], button.hub-card-mkt'
  ).first();
  await expect(card).toBeVisible({ timeout: 8000 });
  await card.click();
  await expect(page.locator("#hubGate")).toBeHidden({ timeout: 8000 });
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  const cls = await page.locator("#view-panel").getAttribute("class");
  expect(cls && cls.split(" ").includes("active")).toBe(true);
  await expectPainted(page, "view-panel");
});
