import { test, expect } from "@playwright/test";
import { useStaticServer, loginAndEnterHub, expectPainted } from "./support.mjs";

useStaticServer(test);

test("Campanas lista por handler (status+delete)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("campanas");
  });
  await expect(page.locator("#view-campanas")).toBeVisible({ timeout: 8000 });
  await page.locator("#view-campanas #btnCampCreate").click();
  const item = page.locator('#view-campanas #campList .camp-item').first();
  await expect(item).toBeVisible({ timeout: 8000 });
  await item.locator('button:has-text("Pausar")').click();
  await expect(item.locator('.chip')).toContainText("pausada", { timeout: 8000 });
  await item.locator('button:has-text("Eliminar")').click();
  await expect(page.locator("#view-campanas #campList")).toContainText("Aún no hay campañas", { timeout: 8000 });
  await expectPainted(page, "view-campanas");
});

test("IA routing declarativo", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("ia"));
  await expect(page.locator("#view-ia")).toBeVisible({ timeout: 8000 });
  await expect.poll(async () => page.locator("#view-ia #aiRouting .route-row").count(), { timeout: 8000 }).toBeGreaterThanOrEqual(3);
  await page.evaluate(() => {
    window.__miaHarness.snapState().conn.openrouter = "e2e-key";
    window.__miaHarness.seedAip([["e2e-i1", "openrouter", "E2E", "E2E IA Uno", 0, 0, "—", "free"]]);
  });
  await page.locator('#view-ia #aiRouting [data-mpick="route_0"] DIV.mpick, #view-ia #aiRouting DIV.mpick').first().click();
  const drop = page.locator("body > .mpick-drop");
  await expect(drop).toBeVisible({ timeout: 8000 });
  await drop.locator(".mpick-casc-item[data-mp-fam]").first().click();
  const item = drop.locator('.mpick-item[data-id="e2e-i1"]');
  await expect(item).toBeVisible({ timeout: 8000 });
  await item.click();
  const task0 = await page.locator('#view-ia #aiRouting .route-row').first().locator('.route-task b').textContent();
  await expect.poll(async () => page.evaluate((tt) => (window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().routing ? window.__miaHarness.snapState().routing[tt] : undefined), task0), { timeout: 8000 }).toBe("e2e-i1");
  await expectPainted(page, "view-ia");
});

test("Agenda resto declarativo", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [{ id: "b1", name: "Biz44", city: "León", stage: "nuevo", nextFollowAt: 1 }];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("agenda"));
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-agenda #agendaBody")).toContainText("Biz44", { timeout: 8000 });
  await page.locator('#view-agenda #agendaTabs [data-agx="notes"]').click();
  await expect(page.locator("#view-agenda #notesUserName")).not.toHaveText("—", { timeout: 8000 });
  await page.locator("#view-agenda #notesEditor").fill("nota44e2e");
  await page.locator('#agendaPaneNotes .btn-primary').click();
  await expect(page.locator("#view-agenda #notesSavedAt")).toContainText("Guardado", { timeout: 8000 });
  await page.locator('#view-agenda #agendaTabs [data-agx="chat"]').click();
  await page.locator("#view-agenda #teamChatInput").fill("hola44e2e");
  await page.locator('#agendaPaneChat .btn-primary').click();
  await expect(page.locator("#view-agenda #teamChatLog")).toContainText("hola44e2e", { timeout: 8000 });
  await expectPainted(page, "view-agenda");
});

test("Agenda acciones por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [{ id: "b49", name: "Biz49", city: "León", stage: "nuevo", nextFollowAt: 1 }];
    window.__miaHarness.snapState().cal = { ym: "2026-09-01", day: "2026-09-03", events: [] };
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("agenda");
  });
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-agenda #agendaBody")).toContainText("Biz49", { timeout: 8000 });
  await expect(page.locator('#view-agenda #agendaBody button[data-act="completeFollow"]')).toHaveCount(0);
  await page.locator('#view-agenda #agendaBody .agenda-row:has-text("Biz49") button:has-text("Hecho")').click();
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().biz || []).find((b) => b.id === "b49")?.nextFollowAt), { timeout: 8000 }).toBe(0);
  await expect(page.locator("#agendaSummary")).toContainText("Seguimientos al día", { timeout: 8000 });
  await expect(page.locator("#agendaBody .agenda-block-h").filter({ hasText: "Seguimientos vencidos" })).toHaveCount(0);
  await page.locator('#view-agenda #agendaTabs [data-agx="cal"]').click();
  await page.locator("#view-agenda #calEvTitle").fill("Evento49");
  await page.locator('#agendaPaneCal .btn-primary').click();
  await expect(page.locator("#view-agenda #calDayEvents")).toContainText("Evento49", { timeout: 8000 });
  await page.locator('#view-agenda #calDayEvents button:has-text("Quitar")').click();
  await expect(page.locator("#view-agenda #calDayEvents")).not.toContainText("Evento49", { timeout: 8000 });
  await expectPainted(page, "view-agenda");
});

test("Agenda calendario declarativo", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().cal.ym = "2026-09-01";
    window.__miaHarness.snapState().cal.day = "2026-09-03";
    window.__miaHarness.snapState().cal.events = [{ id: "c1", date: "2026-09-03", time: "10:00", title: "LlamadaCal", userId: "", note: "" }];
    window.__miaHarness.snapState().users = [{ id: "u1", name: "AnaCal" }];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("agenda"));
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-agenda #agendaTabs [data-agx="cal"]').click();
  await expect(page.locator("#view-agenda #calMonthLabel")).toContainText("septiembre", { timeout: 8000 });
  await expect(page.locator("#view-agenda #calDayLabel")).toHaveText("2026-09-03");
  await expect(page.locator("#view-agenda #calDayEvents")).toContainText("LlamadaCal");
  await expectPainted(page, "view-agenda");
});

test("Shops modelSel declarativo", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("shops"));
  await expect(page.locator("#view-shops")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-shops #shopModelWrap DIV.mpick")).toBeAttached({ timeout: 8000 });
  await page.evaluate(() => {
    window.__miaHarness.snapState().conn.openrouter = "e2e-key";
    window.__miaHarness.seedAip([["e2e-s1", "openrouter", "E2E", "E2E Shop Uno", 0, 0, "—", "free"]]);
  });
  await page.locator("#view-shops #shopModelWrap DIV.mpick").click();
  const drop = page.locator("body > .mpick-drop");
  await expect(drop).toBeVisible({ timeout: 8000 });
  await drop.locator(".mpick-casc-item[data-mp-fam]").first().click();
  const item = drop.locator('.mpick-item[data-id="e2e-s1"]');
  await expect(item).toBeVisible({ timeout: 8000 });
  await item.click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().shop?.model), { timeout: 8000 }).toBe("e2e-s1");
  await expect(page.locator('#view-shops #shopModelWrap DIV.mpick[data-value="e2e-s1"]')).toBeAttached();
  await expectPainted(page, "view-shops");
});

test("Shops pick por handler + mock en vivo", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("shops"));
  await expect(page.locator("#view-shops")).toBeVisible({ timeout: 8000 });
  await page.locator('.shop-plat[data-plat="shopify"]').click();
  await expect(page.locator('.shop-plat[data-plat="shopify"]')).toHaveClass(/on/);
  await expect(page.locator("#shopPanel-shopify")).toBeVisible();
  await page.locator('.shop-plat[data-plat="standalone"]').click();
  await expect(page.locator("#shopPanel-standalone")).toBeVisible();
  await page.locator("#view-shops #shopName").fill("Tienda48");
  await expect(page.locator("#view-shops #shopMockHero")).toContainText("Tienda48", { timeout: 8000 });
  await expectPainted(page, "view-shops");
});

test("Shops generate por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("shops"));
  await expect(page.locator("#view-shops")).toBeVisible({ timeout: 8000 });
  await page.locator("#view-shops #shopName").fill("Tienda66");
  await page.locator("#view-shops #shopProducts").fill("Tee · 29€");
  await page.locator('#view-shops #shopPanel-standalone .btn-primary').click();
  await expect(page.locator("#view-shops #shopIframe")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-shops #shopStatus")).toContainText("Storefront ready", { timeout: 8000 });
  await expectPainted(page, "view-shops");
});

test("Media menú declarativo con flyouts", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().conn.openrouter = "e2e-key";
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("media"));
  await expect(page.locator("#view-media")).toBeVisible({ timeout: 8000 });
  await page.locator("#view-media #mediaModelBtn").click();
  const menu = page.locator("#view-media #mediaModelMenu");
  await expect(menu).toBeVisible({ timeout: 8000 });
  await expect(menu).toContainText("Midjourney", { timeout: 8000 });
  await menu.locator(".win98-item[data-prov]").first().hover();
  const portal = page.locator("body > .mpick-drop, body > .win98-flyout-portal");
  await expect(portal.first()).toBeVisible({ timeout: 8000 });
  const item = page.locator('body > .win98-flyout-portal .win98-model[data-model="openrouter:midjourney/imagine"]');
  await expect(item).toBeVisible({ timeout: 8000 });
  await item.dispatchEvent("mousedown");
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().media?.model), { timeout: 8000 }).toBe("openrouter:midjourney/imagine");
  await expectPainted(page, "view-media");
});

test("Media mode por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("media"));
  await expect(page.locator("#view-media")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-media .media-tab[data-media-mode="video"]').click();
  await expect(page.locator('#view-media .media-tab[data-media-mode="video"]')).toHaveClass(/on/);
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().media?.mode), { timeout: 8000 }).toBe("video");
  await page.locator('#view-media .media-tab[data-media-mode="image"]').click();
  await expect(page.locator('#view-media .media-tab[data-media-mode="image"]')).toHaveClass(/on/);
  await expectPainted(page, "view-media");
});

test("Taller selects+hist declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [{ id: "t1", name: "TalUno", city: "León" }];
    window.__miaHarness.snapState().taller.hist = [{ title: "H1", delivered: false, bizName: "TalUno", when: "hoy", ai: true, html: "", plain: "" }];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("taller"));
  await expect(page.locator("#view-taller")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-taller [data-act="tallerEnterMotor"][data-arg="pack-ficha"]').click();
  await expect(page.locator("#view-taller #tallerStepEngine")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-taller #tallerBiz")).toContainText("TalUno", { timeout: 8000 });
  await expect(page.locator("#view-taller #tallerHist")).toContainText("H1");
  await page.locator("#view-taller #tallerLangSelect").selectOption("it");
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().taller?.lang), { timeout: 5000 }).toBe("it");
  const radio = page.locator('#view-taller input[name="tallerLang"][value="it"]');
  await expect(radio).toBeChecked();
  await expectPainted(page, "view-taller");
});

test("Taller modelSel declarativo con flyouts", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().conn.openrouter = "e2e-key";
    window.__miaHarness.seedAip([["e2e-t1", "openrouter", "E2E", "E2E Taller Uno", 0, 0, "—", "free"]]);
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("taller");
  });
  await expect(page.locator("#view-taller")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-taller [data-act="tallerEnterMotor"][data-arg="pack-ficha"]').click();
  await expect(page.locator("#view-taller #tallerStepEngine")).toBeVisible({ timeout: 8000 });
  await page.locator("#view-taller #tallerModelBtn").click();
  const menu = page.locator("#view-taller #tallerModelMenu");
  await expect(menu).toBeVisible({ timeout: 8000 });
  await expect(menu).toContainText("E2E Taller Uno", { timeout: 8000 });
  await menu.locator('.win98-item[data-prov="openrouter"]').first().hover();
  const portal = page.locator("body > .win98-flyout-portal");
  await expect(portal.first()).toBeVisible({ timeout: 8000 });
  const item = page.locator('body > .win98-flyout-portal .win98-model[data-model="e2e-t1"]');
  await expect(item).toBeVisible({ timeout: 8000 });
  await item.dispatchEvent("mousedown");
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().taller?.model), { timeout: 8000 }).toBe("e2e-t1");
  await expectPainted(page, "view-taller");
});

test("Webs modelSel+selects declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [{ id: "w1", name: "WebUno", reviews: 7 }];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("webs"));
  await expect(page.locator("#view-webs")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-webs #webAiModelWrap DIV.mpick")).toBeAttached({ timeout: 8000 });
  const sel = page.locator("#view-webs #webBiz");
  await expect(sel).toContainText("WebUno", { timeout: 8000 });
  await page.evaluate(() => {
    window.__miaHarness.snapState().conn.openrouter = "e2e-key";
    window.__miaHarness.seedAip([["e2e-w1", "openrouter", "E2E", "E2E Web Uno", 0, 0, "—", "free"]]);
  });
  await page.locator("#view-webs #webAiModelWrap DIV.mpick").click();
  const drop = page.locator("body > .mpick-drop");
  await expect(drop).toBeVisible({ timeout: 8000 });
  await drop.locator(".mpick-casc-item[data-mp-fam]").first().click();
  const item = drop.locator('.mpick-item[data-id="e2e-w1"]');
  await expect(item).toBeVisible({ timeout: 8000 });
  await item.click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().routing && window.__miaHarness.snapState().routing["Prototipos web"]), { timeout: 8000 }).toBe("e2e-w1");
  await expect(page.locator('#view-webs #webAiModelWrap DIV.mpick[data-value="e2e-w1"]')).toBeAttached();
  await expectPainted(page, "view-webs");
});

test("Webs suite tabs por estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("webs"));
  await expect(page.locator("#view-webs")).toBeVisible({ timeout: 8000 });
  await expect(page.locator('#view-webs .web-suite-tab[data-arg="standard"]')).toHaveClass(/on/);
  await expect(page.locator("#view-webs #webGenModeStandard")).toBeVisible();
  await page.locator('#view-webs .web-suite-tab[data-arg="pro"]').click();
  await expect(page.locator('#view-webs .web-suite-tab[data-arg="pro"]')).toHaveClass(/on/);
  await expect(page.locator("#view-webs #webGenModePro")).toBeVisible();
  await expect(page.locator("#view-webs #webGenModeStandard")).toBeHidden();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().webGenMode), { timeout: 8000 }).toBe("pro");
  await page.locator('#view-webs .web-suite-tab[data-arg="standard"]').click();
  await expect(page.locator("#view-webs #webGenModeStandard")).toBeVisible();
  await expectPainted(page, "view-webs");
});
