import { test, expect } from "@playwright/test";
import { useStaticServer, loginAndEnterHub, expectPainted } from "./support.mjs";

useStaticServer(test);

test("ACTIVE: multi-switch sin blank (TRAMO ACTIVE)", async ({ page }) => {
  await loginAndEnterHub(page);
  const views = ["panel", "radar", "mapa", "connect", "term", "pipeline"];
  for (let round = 0; round < 3; round++) {
    for (const v of views) {
      await page.evaluate((vv) => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView(vv), v);
      await expect(page.locator(`#view-${v}`)).toBeVisible({ timeout: 8000 });
      const cls = await page.locator(`#view-${v}`).getAttribute("class");
      expect(cls && cls.split(" ").includes("active")).toBe(true);
      await expectPainted(page, `view-${v}`);
    }
  }
});

test("ACTIVE: hard refresh coherente (TRAMO ACTIVE)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="radar"], .nav-item[data-act="showView"][data-arg="radar"]').first().click();
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  await page.reload();
  await expect(page.locator("#loginGate")).toBeVisible({ timeout: 10000 });
  await loginAndEnterHub(page);
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 10000 });
  const cls = await page.locator("#view-panel").getAttribute("class");
  expect(cls && cls.split(" ").includes("active")).toBe(true);
  await expectPainted(page, "view-panel");
});

test("webbook+shops tabs declarativas", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("webbook"));
  await expect(page.locator("#view-webbook")).toBeVisible({ timeout: 8000 });
  await page.locator('.bk-plat[data-bk="standalone"]').click();
  await expect(page.locator('.bk-plat[data-bk="standalone"]')).toHaveClass(/on/);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("shops"));
  await expect(page.locator("#view-shops")).toBeVisible({ timeout: 8000 });
  await page.locator('.shop-plat[data-plat="shopify"]').click();
  await expect(page.locator('.shop-plat[data-plat="shopify"]')).toHaveClass(/on/);
  await expect(page.locator("#shopPanel-shopify")).toBeVisible();
  await expect(page.locator("#shopPanel-standalone")).toBeHidden();
  await expectPainted(page, "view-shops");
});

test("Webbook generate por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [{ id: "w72", name: "Web72", city: "León" }];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("webbook"));
  await expect(page.locator("#view-webbook")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-webbook #webbookBiz")).toContainText("Web72", { timeout: 8000 });
  await page.locator('#view-webbook #webbookBiz').selectOption("w72");
  await page.locator('#view-webbook button:has-text("1 · Generate")').click();
  await expect(page.locator("#view-webbook #webbookIframe")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-webbook");
});

test("propuestas variant+outbox+totales", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("propuestas"));
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  await page.locator('.ab-row .ab-btn[data-variant="B"]').click();
  await expect(page.locator('.ab-row .ab-btn[data-variant="B"]')).toHaveClass(/on/);
  await expect(page.locator('.ab-row .ab-btn[data-variant="A"]')).not.toHaveClass(/on/);
  expect(await page.locator("#propTotals").textContent()).not.toBe("");
  await expectPainted(page, "view-propuestas");
});

test("ia coste+providers declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("ia"));
  await expect(page.locator("#view-ia")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#aiProviders").textContent()).not.toBe("");
  expect(await page.locator("#aiCostBody").textContent()).toContain("ESCENARIO");
  await expectPainted(page, "view-ia");
});

test("taller steps+packs declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("taller"));
  await expect(page.locator("#view-taller")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#tallerPackList .liq-card").count()).toBeGreaterThan(3);
  await expect(page.locator("#tallerStepEngine")).toBeHidden();
  await expectPainted(page, "view-taller");
});

test("propuestas composición declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("propuestas"));
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#propServices .chip").count()).toBeGreaterThanOrEqual(0);
  expect(await page.locator("#propSubject").textContent()).not.toBe("");
  expect(await page.locator("#propTotals").textContent()).not.toBe("");
  await expectPainted(page, "view-propuestas");
});

test("pipeline declarativa", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("pipeline"));
  await expect(page.locator("#view-pipeline")).toBeVisible({ timeout: 8000 });
  
  expect(await page.locator("#pipeKpiLeads").textContent()).toMatch(/^\d+$/);
  expect(await page.locator("#pipeKpis").textContent()).toContain("toda la cartera");
  expect(await page.locator("#kanban .kan-col").count()).toBe(7);
  await page.locator('#pipeFilterRow button[data-arg="mine"]').click();
  await expect.poll(async () => page.locator("#pipeKpis").textContent(), { timeout: 8000 }).toContain("mis leads");
  await expectPainted(page, "view-pipeline");
});

test("Pipeline filtro+paginar por estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    const biz = [];
    for (let i = 0; i < 42; i++) biz.push({ id: "k" + i, name: "Kan" + i, stage: "nuevo" });
    window.__miaHarness.snapState().biz = biz;
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("pipeline");
  });
  await expect(page.locator("#view-pipeline")).toBeVisible({ timeout: 8000 });
  await expect(page.locator('#pipeFilterRow button[data-arg="mine"]')).toBeVisible({ timeout: 8000 });
  await page.locator('#pipeFilterRow button[data-arg="mine"]').click();
  await expect(page.locator('#pipeFilterRow button[data-arg="mine"]')).toHaveClass(/on/);
  await page.locator('#pipeFilterRow button[data-arg="all"]').click();
  const more = page.locator('#view-pipeline .kan-more').first();
  await expect(more).toBeVisible({ timeout: 8000 });
  const before = await page.locator('#view-pipeline .kan-col').first().locator('.kan-card').count();
  await more.click();
  await expect.poll(async () => page.locator('#view-pipeline .kan-col').first().locator('.kan-card').count(), { timeout: 8000 }).toBeGreaterThan(before);
  await expectPainted(page, "view-pipeline");
});

test("propuestas followup+objeciones+guion", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("propuestas"));
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#propFollowup").count()).toBe(1);
  expect(await page.locator("#objections").textContent()).not.toBe("");
  expect(await page.locator("#callScript .script-row").count()).toBeGreaterThan(3);
  await expectPainted(page, "view-propuestas");
});

test("Propuestas variant+folds por estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("propuestas"));
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  await page.locator('.ab-row .ab-btn[data-variant="B"]').click();
  await expect(page.locator('.ab-row .ab-btn[data-variant="B"]')).toHaveClass(/on/);
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().variant), { timeout: 8000 }).toBe("B");
  await expect(page.locator("#view-propuestas #propCardOut")).not.toHaveClass(/is-collapsed/);
  await page.locator('#view-propuestas .prop-fold-head[data-arg="propCardOut"]').click();
  await expect(page.locator("#view-propuestas #propCardOut")).toHaveClass(/is-collapsed/);
  await page.locator('#view-propuestas .prop-fold-head[data-arg="propCardOut"]').click();
  await expect(page.locator("#view-propuestas #propCardOut")).not.toHaveClass(/is-collapsed/);
  await expectPainted(page, "view-propuestas");
});

test("Propuestas msgstyle por estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("propuestas"));
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  await page.locator("#view-propuestas #waText").fill("L1\nL2\nL3\nL4\nL5");
  await page.locator('#view-propuestas #propMsgDeco [data-arg="short"]').click();
  await expect(page.locator('#view-propuestas #propMsgDeco [data-arg="short"]')).toHaveClass(/on/);
  await expect.poll(async () => page.locator("#view-propuestas #waText").inputValue(), { timeout: 8000 }).toBe("L1\nL2\nL3\nL4");
  await page.locator('#view-propuestas #propMsgDeco [data-arg="clear"]').click();
  await expect.poll(async () => page.locator("#view-propuestas #waText").inputValue(), { timeout: 8000 }).toBe("L1\nL2\nL3\nL4\nL5");
  await expectPainted(page, "view-propuestas");
});

test("mapa lista/detalle declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("mapa"));
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#mapCount").textContent()).toContain("negocios");
  expect(await page.locator("#mapCountryFilter option").count()).toBeGreaterThanOrEqual(1);
  await expectPainted(page, "view-mapa");
});

test("Mapa/Finder nav por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [{ id: "m63", name: "Map63", city: "León", sector: "bar", stage: "nuevo" }];
    window.__miaHarness.snapState()._clfLastResults = [{ name: "Finder63", city: "León", source: "osm" }];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("mapa"));
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-mapa #bizCard .opp-row[data-arg="m63"]').click();
  await expect(page.locator("#view-mapa #bizCard")).toContainText("Map63", { timeout: 8000 });
  await expect(page.locator("#view-mapa #bizCard .biz-actions")).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.renderClientFinderResults && window.__miaHarness.renderClientFinderResults(window.__miaHarness.snapState()._clfLastResults, []));
  await page.locator('#view-mapa #clfResults .clf-card[data-clf-i="0"]').click();
  await expect(page.locator("#view-mapa #bizIntelProfile")).toContainText("Finder63", { timeout: 8000 });
  await expectPainted(page, "view-mapa");
});

test("fuentes+selects declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("mapa"));
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#clfSource option").count()).toBeGreaterThanOrEqual(3);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("datos"));
  await expect(page.locator("#view-datos")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-datos");
});

test("Connect draft+checks declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("connect"));
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-connect .conn-sec-head').first().click();
  
  await page.locator('#apiGate-openrouter button:has-text("Connect")').click();
  const prov = "openrouter";
  const panel = page.locator("#apiPanel-" + prov);
  await expect(panel).toBeVisible({ timeout: 8000 });
  const keyInput = panel.locator('input[type="password"], input[type="text"]').first();
  const v0 = await keyInput.inputValue();
  await keyInput.fill("e2e-fake-key");
  expect(await keyInput.inputValue()).toBe("e2e-fake-key");
  await expect(panel).toBeVisible();
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("connect"));
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
  expect(await keyInput.inputValue()).toBe(v0);
  const puter0 = await page.evaluate(() => (window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().conn && window.__miaHarness.snapState().conn.puterEnabled) === true);
  if (puter0) await page.locator("#connPuterEnabled").uncheck();
  else await page.locator("#connPuterEnabled").check();
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().conn && window.__miaHarness.snapState().conn.puterEnabled) === true), { timeout: 5000 }).toBe(!puter0);
  await expectPainted(page, "view-connect");
});

test("Term status+effort+brand declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#termStatusLeft")).toHaveText("listo", { timeout: 8000 });
  await expect(page.locator("#termBrandTitle")).toHaveText(/MiaLike Chat|Chat IA/);
  
  await page.locator('.term-effort-btn[data-effort="high"]').click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().term?.effort), { timeout: 5000 }).toBe("high");
  await expect(page.locator('.term-effort-btn[data-effort="high"]')).toHaveClass(/on/);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  await expect(page.locator('.term-effort-btn[data-effort="high"]')).toHaveClass(/on/);
  await expect(page.locator("#termStatusLeft")).toHaveText("listo");
  await expectPainted(page, "view-term");
});

test("Term effort+side por estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().conn.openrouter = "e2e-key";
    window.__miaHarness.seedAip([["e2e-eff", "openrouter", "E2E", "E2E Effort", 0, 0, "—", "free"]]);
    window.__miaHarness.snapState().term.model = "e2e-eff";
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term");
  });
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-term .term-effort-btn[data-effort="low"]').click();
  await expect(page.locator('#view-term .term-effort-btn[data-effort="low"]')).toHaveClass(/on/);
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().term?.effort), { timeout: 8000 }).toBe("low");
  await expect(page.locator("#view-term #claudeSide")).toBeVisible();
  await page.locator('#view-term .claude-top-left .claude-icon-btn').click();
  await expect(page.locator("#view-term #claudeSide")).toBeHidden({ timeout: 8000 });
  await page.locator('#view-term .claude-top-left .claude-icon-btn').click();
  await expect(page.locator("#view-term #claudeSide")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-term");
});

test("Term newchat por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  const n0 = await page.evaluate(() => ((window.__miaHarness?.snapState?.().term?.chats) || []).length);
  await page.locator("#view-term #termNewBtn").click();
  await expect.poll(async () => page.evaluate(() => ((window.__miaHarness?.snapState?.().term?.chats) || []).length), { timeout: 8000 }).toBe(n0 + 1);
  await expectPainted(page, "view-term");
});
