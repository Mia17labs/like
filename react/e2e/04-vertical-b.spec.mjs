import { test, expect } from "@playwright/test";
import { useStaticServer, loginAndEnterHub, expectPainted } from "./support.mjs";

useStaticServer(test);

test("enrich sin claves (vertical, sin red)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ _clfLastResults: [{ name: "Enrich Uno", city: "Madrid", country: "ES" }] });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("mapa");
  });
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  await page.locator('button[data-act="runEnrichSelected"]').click();
  await expect(page.locator("#clfStatus")).toContainText("1 enriquecidos", { timeout: 15000 });
});

test("análisis 360 con IA simulada", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [
      { id: "n1", name: "Ana Uno", sector: "Bar", city: "Madrid", country: "ES", reviews: 4, stage: "nuevo" },
    ] });
    
    window.puter = { ai: { chat: async () => '{"brandNotes":"ok"}' } };
    
    window.__miaHarness.patchState({ conn: { ...((window.__miaHarness?.snapState()?.conn) || {}), puterEnabled: true } });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("analisis");
  });
  await expect(page.locator("#view-analisis")).toBeVisible({ timeout: 8000 });
  await page.locator("#anaBiz").selectOption("n1");
  
  await page.locator("#anaModelCount").selectOption("1");
  await page.locator("#btnAnaRun").click();
  await expect.poll(() => page.evaluate(() => {
    const b = window.__miaHarness?.snapState()?.biz?.find((x) => x.id === "n1");
    return b && b.deep && b.deep.multi && b.deep.multi.length;
  }), { timeout: 15000 }).toBe(1);
  await expect(page.locator("#anaResults")).toContainText("Ana Uno", { timeout: 8000 });
});

test("filtro + detalle", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [
      { id: "r1", name: "Crm Uno", sector: "Bar", city: "Madrid", country: "ES", reviews: 4, stage: "nuevo" },
      { id: "r2", name: "Crm Dos", sector: "Bar", city: "Roma", country: "IT", reviews: 9, stage: "nuevo" },
    ] });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("clientes");
  });
  await expect(page.locator("#view-clientes")).toBeVisible({ timeout: 8000 });
  await page.locator("#crmSearch").fill("uno");
  await expect(page.locator("#crmStatus")).toContainText("1 / 2 registros", { timeout: 8000 });
  await page.locator('#crmBody tr[data-id="r1"] button:has-text("Ver")').click();
  
  await expect(page.locator("#placeCardModal")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#placeCardModal")).toContainText("Crm Uno");
});

test("secuencia 3 toques", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [
      { id: "q1", name: "Prop Uno", sector: "Bar", city: "Madrid", country: "ES", reviews: 4, stage: "nuevo" },
    ] });
    window.__miaHarness.patchState({ pack: ["web-pro"] });
    window.__miaHarness.patchState({ propBiz: "q1" });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("propuestas");
  });
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  await page.locator("#btnSchedule").click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.biz[0].stage), { timeout: 8000 }).toBe("propuesta");
  await expect(page.locator(".mia-notices").getByText("Secuencia de 3 contactos", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("crear campaña", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("campanas"));
  await expect(page.locator("#view-campanas")).toBeVisible({ timeout: 8000 });
  await page.locator("#btnCampCreate").click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.campaigns.length), { timeout: 8000 }).toBe(1);
  await expect(page.locator(".mia-notices").getByText("Campaña creada", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("marcar enviado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [
      { id: "g1", name: "Msg Uno", sector: "Bar", city: "Madrid", country: "ES", reviews: 4, stage: "nuevo" },
    ] });
    window.__miaHarness.patchState({ propBiz: "g1" });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("propuestas");
  });
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-propuestas button:has-text("Marcar enviado")').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.biz[0].propStatus), { timeout: 8000 }).toBe("enviada");
  await expect(page.locator(".mia-notices").getByText("Marcado como enviado", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("pendientes + import sin score", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [
      { id: "w1", name: "Web Uno", sector: "Bar", city: "Madrid", country: "ES", reviews: 120, rating: 4.5, dna: { colors: ["#0a84ff", "#64d2ff", "#101425"], font: "Instrument Sans", tone: "Cercano", tagline: "Ven" } },
    ] });
    window.__miaHarness.patchState({ protoSel: "w1" });
    window.__miaHarness.patchState({ score: null });
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("webs");
  });
  await expect(page.locator("#view-webs")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#webProtos")).toContainText("Prototipo Editorial", { timeout: 8000 });
  
  await page.locator('#view-webs button:has-text("Importar análisis Score")').first().click();
  await expect(page.locator(".mia-notices").getByText("No hay análisis Score", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("nuevo chat + /clear", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  
  await page.locator('#view-term [data-action="new-chat"]').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.term.chats[0].title), { timeout: 8000 }).toBe("Nuevo chat");
  await expect(page.locator(".mia-notices").getByText("Nuevo chat", { exact: false })).toBeVisible({ timeout: 8000 });
  await page.fill("#termInput", "/clear");
  
  await page.locator('#view-term #termSendBtn').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.term.msgs.length), { timeout: 8000 }).toBe(0);
});

test("catálogo + modo + pick + vaciar", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("media"));
  await expect(page.locator("#view-media")).toBeVisible({ timeout: 8000 });
  
  await page.evaluate(() => {
    window.__miaHarness.patchState({ conn: { ...(window.__miaHarness?.snapState()?.conn || {}), pollinationsEnabled: true } });
  });
  await page.locator('#view-media button:has-text("Vaciar galería")').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.media.items.length), { timeout: 8000 }).toBe(0);
  await expect(page.locator("#mediaCatalogGrid .media-cat-item")).toHaveCount(16, { timeout: 8000 });
  
  await page.locator('#view-media .media-tab[data-media-mode="video"]').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.media.mode), { timeout: 8000 }).toBe("video");
  
  await page.locator('#view-media .media-tab[data-media-mode="image"]').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness?.snapState()?.media.mode), { timeout: 8000 }).toBe("image");
});

test("mpick abre + cascada + pick + cierra", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  const wrap = page.locator("#view-term #termModelWrap DIV.mpick");
  await expect(wrap).toBeAttached({ timeout: 8000 });
  await page.evaluate(() => {
    window.__miaHarness.snapState().conn.openrouter = "e2e-key";
    
    window.__miaHarness.seedAip([
      ["e2e-m1", "openrouter", "E2E", "E2E Model Uno", 0, 0, "—", "free"],
      ["e2e-m2", "openrouter", "E2E", "E2E Model Dos", 0, 0, "—", "free"],
    ]);
  });
  await wrap.click();
  const drop = page.locator("body > .mpick-drop");
  await expect(drop).toBeVisible({ timeout: 8000 });
  await expect(drop).toContainText("2 modelos");
  await drop.locator(".mpick-casc-item[data-mp-fam]").first().click();
  const item = drop.locator('.mpick-item[data-id="e2e-m2"]');
  await expect(item).toBeVisible({ timeout: 8000 });
  await item.click();
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().term?.model), { timeout: 8000 }).toBe("e2e-m2");
  await expect.poll(() => page.evaluate(() => document.querySelectorAll(".mpick.open").length), { timeout: 8000 }).toBe(0);
});

test("estrella fija favoritos arriba y persiste", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => {
    window.__miaHarness.snapState().conn.openrouter = "e2e-key";
    window.__miaHarness.seedAip([
      ["e2e-m1", "openrouter", "E2E", "E2E Model Uno", 0, 0, "—", "free"],
      ["e2e-m2", "openrouter", "E2E", "E2E Model Dos", 0, 0, "—", "free"],
    ]);
  });
  const wrap = page.locator("#view-term #termModelWrap DIV.mpick");
  await wrap.click();
  const drop = page.locator("body > .mpick-drop");
  await expect(drop).toBeVisible({ timeout: 8000 });
  await drop.locator(".mpick-casc-item[data-mp-fam]").first().click();
  const star = drop.locator('[data-mpick-fav][data-arg="e2e-m1"]');
  await expect(star).toBeVisible({ timeout: 8000 });
  await star.click();
  await expect(drop).toContainText("Favoritos");
  const favItem = drop.locator('.mpick-item[data-id="e2e-m1"]');
  await expect(favItem.first()).toBeVisible({ timeout: 8000 });
  const picked = await page.evaluate(() => window.__miaHarness?.snapState?.().term?.model || "");
  expect(picked).not.toBe("e2e-m1");
  await page.evaluate(() => window.__miaHarness?.persist?.());
  await page.waitForTimeout(800);
  await page.reload();
  await page.waitForFunction(() => window.__miaHarness?.snapState?.(), { timeout: 30000 });
  const favs = await page.evaluate(() => (window.__miaHarness?.snapState?.().prefs || {}).modelFavs || []);
  expect(favs).toContain("e2e-m1");
});

test("plantilla + historial", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("taller"));
  await expect(page.locator("#view-taller")).toBeVisible({ timeout: 8000 });
  
  await page.locator('#view-taller .liq-card[data-act="tallerEnterMotor"][data-arg="pack-nap"]').click();
  await page.locator('#view-taller button:has-text("Generar plantilla")').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().taller && window.__miaHarness.snapState().taller.hist && window.__miaHarness.snapState().taller.hist.length), { timeout: 8000 }).toBe(1);
  await expect(page.locator(".mia-notices").getByText("Plantilla lista", { exact: false })).toBeVisible({ timeout: 8000 });
  
  await page.locator('#view-taller .taller-hist-item[data-act="tallerLoadHist"][data-arg="0"]').click();
  await expect(page.locator(".mia-notices").getByText("Pack cargado del historial", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("crear + test local", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("bots"));
  await expect(page.locator("#view-bots")).toBeVisible({ timeout: 8000 });
  
  await page.locator('#view-bots button:has-text("+ Nuevo bot")').click();
  await expect.poll(() => page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().bots && window.__miaHarness.snapState().bots.list && window.__miaHarness.snapState().bots.list.length), { timeout: 8000 }).toBe(1);
  await expect(page.locator(".mia-notices").getByText("Bot creado", { exact: false })).toBeVisible({ timeout: 8000 });
  
  await page.locator('#view-bots [data-btab="test"]').click();
  await page.fill("#botTestInput", "¿qué horario tenéis?");
  await page.locator("#botTestInput").press("Enter");
  await expect.poll(() => page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().bots && window.__miaHarness.snapState().bots.testMsgs && window.__miaHarness.snapState().bots.testMsgs.length), { timeout: 8000 }).toBe(2);
});

test("storefront + parse", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("shops"));
  await expect(page.locator("#view-shops")).toBeVisible({ timeout: 8000 });
  await page.locator("#view-shops #shopName").fill("TiendaST");
  await page.locator("#view-shops #shopProducts").fill("Tee · 29€");
  await page.locator('#view-shops #shopPanel-standalone .btn-primary').click();
  await expect(page.locator("#view-shops #shopIframe")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-shops #shopStatus")).toContainText("Storefront ready", { timeout: 8000 });
});

test("tiers + translate sin IA", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("ia"));
  await expect(page.locator("#view-ia")).toBeVisible({ timeout: 8000 });
  const r = await page.evaluate(async () => {
    const h = window.__miaHarness || {};
    return {
      tier: h.modelTier ? h.modelTier(["x", "openai", "O", "L", 0, 0, "k", "free"]) : null,
      pick: h.pickTranslateModel ? h.pickTranslateModel() : null,
      same: h.aiTranslateText ? await h.aiTranslateText("hola", "es") : null,
      ready: h.anyAiProviderReady ? !!h.anyAiProviderReady() : null,
    };
  });
  expect(r.tier).toBe("free");
  expect(typeof r.pick).toBe("string");
  expect(r.same).toBe("hola");
  expect(typeof r.ready).toBe("boolean");
});

test("Webchat resto por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("webs"));
  await expect(page.locator("#view-webs")).toBeVisible({ timeout: 8000 });
  const max = page.locator("#btnWebChatMaximize");
  expect(await max.getAttribute("data-act")).toBe(null);
  await max.click();
  await expect(page.locator("#webChatAppleModal")).toBeVisible({ timeout: 8000 });
});

test("Tabs scanners/panel/ipl por estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("scanners"));
  await expect(page.locator("#view-scanners")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-scanners .scanx-tab[data-scan="tech"]').click();
  await expect(page.locator('#view-scanners .scanx-tab[data-scan="tech"]')).toHaveClass(/on/);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await page.locator('#view-panel .panel-seg [data-arg="markets"]').click();
  await expect(page.locator('#view-panel .panel-seg [data-arg="markets"]')).toHaveClass(/on/);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("osint"));
  await expect(page.locator("#view-osint")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-osint .ipl-tab[data-ipl="short"]').click();
  await expect(page.locator('#view-osint .ipl-tab[data-ipl="short"]')).toHaveClass(/on/);
  await expect(page.locator("#view-osint #iplPanel-short")).toBeVisible();
  await expect(page.locator("#view-osint #iplPanel-ip")).toBeHidden();
  await expectPainted(page, "view-osint");
});

test("Client Finder + enrich", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="mapa"], .nav-item[data-act="showView"][data-arg="mapa"]').first().click();
  await expect(page.locator("#view-mapa")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-mapa");
  await expect(page.locator("#clfQuery")).toBeVisible();
});

test("Score filter visible", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="score"], .nav-item[data-act="showView"][data-arg="score"]').first().click();
  await expect(page.locator("#view-score")).toBeVisible({ timeout: 8000 });
  await expectPainted(page, "view-score");
  await expect(page.locator("#scoreBizFilter")).toBeVisible();
});
