import { test, expect } from "@playwright/test";
import { useStaticServer, loginAndEnterHub, stubExternal, closePopup } from "./support.mjs";

useStaticServer(test);

test("Admin gates por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("admin"));
  await expect(page.locator("#view-admin")).toBeVisible({ timeout: 8000 });
  const conn = page.locator('#admGate-global-openai button:has-text("Connect")');
  expect(await conn.getAttribute("data-act")).toBe(null);
  await conn.click();
  await expect(page.locator("#admPanel-global-openai")).toBeVisible({ timeout: 8000 });
  await page.locator("#admKey-global-openai").fill("e2e-key-84b");
  await page.locator('#admPanel-global-openai button:has-text("Guardar")').click();
  await expect(page.locator('.adm-conn-card[data-api="openai"] .key-status.ok').first()).toBeVisible({ timeout: 8000 });
  page.on("dialog", (d) => d.accept());
  await page.locator('.adm-conn-card[data-api="openai"] button:has-text("Disconnect")').first().click();
  await expect(page.locator('.adm-conn-card[data-api="openai"] .key-status.no').first()).toBeVisible({ timeout: 8000 });
});

test("Ext-keys providers por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("connect"));
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => { const h = window.__miaHarness; if (h && typeof h.toggleOtrosProviders === "function") h.toggleOtrosProviders(); });
  const card = page.locator("#extProvidersGrid .conn-card").first();
  await expect(card).toBeVisible({ timeout: 8000 });
  const pid = await card.getAttribute("data-api");
  const conn = card.getByRole("button", { name: "Connect" });
  expect(await conn.getAttribute("data-act")).toBe(null);
  await conn.click();
  const save = card.getByRole("button", { name: "Save" });
  expect(await save.getAttribute("data-act")).toBe(null);
  await card.locator("#extKey_" + pid).fill("e2e-key-85");
  await save.click();
  await expect(page.locator(".mia-notices").getByText("guardada", { exact: false }).first()).toBeVisible({ timeout: 8000 });
  page.on("dialog", (d) => d.accept());
  const dis = card.getByRole("button", { name: "Disconnect" });
  expect(await dis.getAttribute("data-act")).toBe(null);
  await dis.click();
  await expect(page.locator(".mia-notices").getByText("desconectado", { exact: false }).first()).toBeVisible({ timeout: 8000 });
});

test("Help dots por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  const dot = page.locator('#view-panel .help-dot[data-help-key="panel.agency"]');
  expect(await dot.getAttribute("data-act")).toBe(null);
  await dot.click();
  const portal = page.locator("#helpTooltipPortal");
  await expect(portal).toBeVisible({ timeout: 8000 });
  await expect(portal).toContainText("Agency", { timeout: 8000 });
  
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press("Escape");
    try {
      await expect(portal).toBeHidden({ timeout: 1500 });
      break;
    } catch {
      if (i === 2) throw new Error("help portal no cierra con Escape");
    }
  }
});

test("Media actions por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("media"));
  await expect(page.locator("#view-media")).toBeVisible({ timeout: 8000 });
  const tab = page.locator('#view-media .media-tab[data-media-mode="video"]');
  expect(await tab.getAttribute("data-act")).toBe(null);
  await tab.click();
  await expect(tab).toHaveClass(/on/);
  const menuBtn = page.locator("#view-media #mediaModelBtn");
  expect(await menuBtn.getAttribute("data-act")).toBe(null);
  const clearBtn = page.locator("#view-media button").filter({ hasText: "Vaciar galería" });
  expect(await clearBtn.getAttribute("data-act")).toBe(null);
  await clearBtn.click();
  await expect(page.locator(".mia-notices").getByText("Galería vaciada", { exact: false })).toBeVisible({ timeout: 8000 });
  
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("connect"));
  if (!(await page.locator("#apiGate-huggingface").isVisible())) {
    await page.locator("#conn-sec-media .conn-sec-head").click();
  }
  await page.locator('#apiGate-huggingface button:has-text("Connect")').click();
  await expect(page.locator("#apiPanel-huggingface")).toBeVisible({ timeout: 8000 });
  const tprov = page.locator('#apiPanel-huggingface button:has-text("Test")').first();
  expect(await tprov.getAttribute("data-act")).toBe(null);
  await tprov.click();
  await expect(page.locator(".mia-notices").getByText("Save API key first", { exact: false })).toBeVisible({ timeout: 8000 });
});

test("Navegación biz por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("radar");
  });
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => {
    window.__miaHarness.patchState({ biz: [{ id: "e2e88", name: "E2EBiz", sector: "Bar", city: "Madrid", country: "ES", reviews: 9 }] });
    window.__miaHarness.patchState({ radar: window.__miaHarness?.snapState()?.radar || {} });
    window.__miaHarness.patchState({ radar: { ...(window.__miaHarness?.snapState()?.radar || {}), lastAdded: ["e2e88"] } });
    window.__miaHarness && window.__miaHarness.renderRadarResults && window.__miaHarness.renderRadarResults();
  });
  const prop = page.locator("#radarResultsList .opp-actions button").filter({ hasText: "Propuesta" });
  await expect(prop).toBeVisible({ timeout: 8000 });
  expect(await prop.getAttribute("data-act")).toBe(null);
  await prop.click();
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
});

test("Hub enter único + pick close por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-hub="1"]').first().click();
  await expect(page.locator("#hubGate")).toBeVisible({ timeout: 8000 });
  const card = page.locator('.hub-card[data-arg="chat"]').first();
  expect(await card.getAttribute("data-act")).toBe(null);
  await card.click();
  await expect(page.locator("#hubChatPick")).toBeVisible({ timeout: 8000 });
  const back = page.locator(".hub-chat-back");
  expect(await back.getAttribute("data-act")).toBe(null);
  await back.click();
  await expect(page.locator("#hubChatPick")).toBeHidden({ timeout: 8000 });
  await page.locator('.hub-card[data-arg="smm"]').first().click();
  await expect(page.locator("#hubGate")).toBeHidden({ timeout: 8000 });
  expect(await page.evaluate(() => window.__miaHarness?.snapState?.().hubMode)).toBe("smm");
});

test("Diagnosis+geo por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("propuestas"));
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  const diag = page.locator('#view-propuestas button:has-text("Diagnóstico")').first();
  expect(await diag.getAttribute("data-act")).toBe(null);
  await diag.click();
  await expect(page.locator(".mia-notices").getByText("Elige un negocio", { exact: false })).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("radar"));
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  const loc = page.locator("#btnZoneLocateOuter");
  expect(await loc.getAttribute("data-act")).toBe(null);
  await loc.click();
  await expect(page.locator(".mia-notices .mia-notice").first()).toBeVisible({ timeout: 15000 });
  const gpl = page.locator('#view-radar button:has-text("Google Places → Connections")');
  expect(await gpl.getAttribute("data-act")).toBe(null);
  await gpl.click();
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
});

test("Shell por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await expect(page.locator("#view-panel")).toBeVisible({ timeout: 8000 });
  const tog = page.locator("#btnSidebarToggle");
  expect(await tog.getAttribute("data-act")).toBe(null);
  await tog.click();
  const reo = page.locator("#btnSidebarReopen .sidebar-reopen");
  await expect(reo).toBeVisible({ timeout: 8000 });
  expect(await reo.getAttribute("data-act")).toBe(null);
  await reo.click();
  await expect(reo).toBeHidden({ timeout: 8000 });
  const hub = page.locator('.nav-item[data-hub="1"]');
  expect(await hub.getAttribute("data-act")).toBe(null);
  await hub.click();
  await expect(page.locator("#hubGate")).toBeVisible({ timeout: 8000 });
  const sess = page.locator("#hubSessionToggle");
  await expect(sess).toBeVisible({ timeout: 8000 });
  expect(await sess.getAttribute("data-act")).toBe(null);
  await sess.click();
  await expect(page.locator("#loginGate")).toBeVisible({ timeout: 8000 });
});

test("Conn sections por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("connect"));
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
  const head = page.locator("#conn-sec-ia .conn-sec-head");
  const sec = page.locator("#conn-sec-ia");
  expect(await head.getAttribute("data-act")).toBe(null);
  const wasCollapsed = await sec.evaluate((el) => el.classList.contains("is-collapsed"));
  await head.click();
  await expect.poll(() => sec.evaluate((el) => el.classList.contains("is-collapsed")), { timeout: 8000 }).toBe(!wasCollapsed);
  await head.click();
  await expect.poll(() => sec.evaluate((el) => el.classList.contains("is-collapsed")), { timeout: 8000 }).toBe(wasCollapsed);
});

test("Generate plantilla + removeSelf por handler", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("taller"));
  await expect(page.locator("#view-taller")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-taller [data-act="tallerEnterMotor"][data-arg="pack-ficha"]').click();
  await expect(page.locator("#view-taller #tallerStepEngine")).toBeVisible({ timeout: 8000 });
  const gen = page.locator("#view-taller #tallerForm button").filter({ hasText: "Solo plantilla" });
  await expect(gen).toBeVisible({ timeout: 8000 });
  expect(await gen.getAttribute("data-act")).toBe(null);
  await gen.click();
  await expect(page.locator("#view-taller #tallerOut .taller-card")).toBeVisible({ timeout: 30000 });
  
  await page.evaluate(() => { const h = window.__miaHarness; if (h && typeof h.toast === 'function') h.toast("e2e-cierre-93"); });
  const t = page.locator(".mia-notices .mia-notice-close").first();
  await expect(t).toBeVisible({ timeout: 8000 });
  expect(await t.getAttribute("data-act")).toBe(null);
  await t.click();
  await expect(page.locator(".mia-notices").getByText("e2e-cierre-93")).toBeHidden({ timeout: 8000 });
});

test("Provider test/sync por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("connect"));
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
  const puterCard = page.locator('.conn-card:has-text("Puter.js")');
  if (!(await puterCard.isVisible())) {
    await page.locator("#conn-sec-ia .conn-sec-head").click();
  }
  const t = puterCard.getByRole("button", { name: "Probar" });
  expect(await t.getAttribute("data-act")).toBe(null);
  await t.click();
  
  await expect(page.locator("#connStatusPuter")).toContainText("Probando", { timeout: 8000 });
});

test("Term plus/attach por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  const plus = page.locator("#termPlusBtn");
  expect(await plus.getAttribute("data-act")).toBe(null);
  await plus.click();
  await expect(page.locator("#termPlusMenu")).toBeVisible({ timeout: 8000 });
  const paste = page.locator('#termPlusMenu .term-plus-item').filter({ hasText: "Pegar brief" });
  expect(await paste.getAttribute("data-act")).toBe(null);
  await paste.click();
  await expect(page.locator(".mia-notices").getByText("Pega el texto largo", { exact: false })).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#termPlusMenu")).toBeHidden({ timeout: 8000 });
});

test("Zone side+dropdown por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("radar"));
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  const dd = page.locator("#radarZoneBtn");
  expect(await dd.getAttribute("data-act")).toBe(null);
  await dd.click();
  await expect(page.locator("#radarZonePanel")).toBeVisible({ timeout: 8000 });
  
  const side = page.locator("#radarZoneSide .zfan-side-item[data-cc='__recent'], #radarZoneSide .zfan-side-item").first();
  expect(await side.getAttribute("data-act")).toBe("pickZoneSide");
  await side.click();
  await expect(page.locator("#radarZonePanel")).toBeVisible({ timeout: 8000 });
});

test("Osint whois por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await stubExternal(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("osint"));
  await expect(page.locator("#view-osint")).toBeVisible({ timeout: 8000 });
  const rdap = page.locator('#view-osint button:has-text("RDAP")');
  expect(await rdap.getAttribute("data-act")).toBe(null);
  await rdap.click();
  await expect(page.locator(".mia-notices").getByText("Introduce dominio", { exact: false })).toBeVisible({ timeout: 8000 });
  await page.locator("#osintWhoisQ").fill("example.com");
  
  await expect(page.locator(".mia-notices").getByText("Introduce dominio", { exact: false })).toBeHidden({ timeout: 12000 });
  const [popup] = await Promise.all([
    page.waitForEvent("popup", { timeout: 8000 }),
    rdap.click(),
  ]);
  
  
  await expect.poll(() => popup.url(), { timeout: 8000 }).toContain("example.com");
  await closePopup(popup);
});

test("Webchat brief/skills por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("webs"));
  await expect(page.locator("#view-webs")).toBeVisible({ timeout: 8000 });
  const skill = page.locator("#webSkillToggle");
  expect(await skill.getAttribute("data-act")).toBe(null);
  await skill.click();
  await expect(page.locator("#webSkillPanel")).toBeVisible({ timeout: 8000 });
  await skill.click();
  await expect(page.locator("#webSkillPanel")).toBeHidden({ timeout: 8000 });
  const brief = page.locator("#webBriefBtn");
  expect(await brief.getAttribute("data-act")).toBe(null);
  await brief.click();
  await expect(page.locator("#webBriefModal")).toBeVisible({ timeout: 8000 });
});

test("Setters chicos por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("propuestas"));
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  const ab = page.locator('#view-propuestas .ab-btn[data-variant="B"]');
  expect(await ab.getAttribute("data-act")).toBe(null);
  await ab.click();
  await expect(ab).toHaveClass(/on/);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("webs"));
  await expect(page.locator("#view-webs")).toBeVisible({ timeout: 8000 });
  const pro = page.locator('#view-webs .web-suite-tab[data-arg="pro"]');
  expect(await pro.getAttribute("data-act")).toBe(null);
  await pro.click();
  await expect(pro).toHaveClass(/on/);
});

test("Enrich por handler (un disparo)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("radar"));
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  const zona = page.locator('#view-radar button:has-text("Presión competitiva de la zona")');
  expect(await zona.getAttribute("data-act")).toBe(null);
  await zona.click();
  
  await expect(page.locator(".mia-notices").getByText("Midiendo densidad competitiva", { exact: false })).toBeVisible({ timeout: 8000 });
});
