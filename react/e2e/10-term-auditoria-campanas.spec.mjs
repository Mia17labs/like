import { test, expect } from "@playwright/test";
import { useStaticServer, base, E2E_USER, E2E_PASS, seedLocalUser, loginAndEnterHub, expectPainted } from "./support.mjs";

useStaticServer(test);

test("Term hilo+welcome declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-term #claudeWelcome")).toBeVisible({ timeout: 8000 });
  expect(await page.locator("#view-term .claude-thread").count()).toBe(0);
  
  await page.locator('#view-term [data-action="new-chat"]').click();
  expect(await page.locator("#view-term #claudeWelcome").count()).toBe(1);
  await page.evaluate(() => {
    window.__miaHarness.snapState().term.chats = [{
      id: "e2e34", title: "E2E34", updated: Date.now(), project: "ventas",
      msgs: [
        { role: "user", content: "hola34" },
        { role: "assistant", content: "buenas34", model: "m" },
      ],
    }];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  
  await page.locator('#view-term [data-action="load-chat"][data-chat="e2e34"]').click();
  const thread = page.locator("#view-term .claude-thread");
  await expect(thread).toBeVisible({ timeout: 8000 });
  await expect(thread).toContainText("hola34");
  await expect(thread).toContainText("buenas34");
  expect(await page.locator("#view-term #claudeWelcome").count()).toBe(0);
  
  expect(await thread.locator(".claude-msg").count()).toBe(2);
  await page.evaluate(() => window.__miaHarness.snapState().term.msgs.push({ role: "user", content: "directo34" }));
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"));
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(thread).toContainText("directo34", { timeout: 8000 });
  await expectPainted(page, "view-term");
});

test("Term side+attach+skills declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => {
    window.__miaHarness.snapState().term.chats = [
      { id: "s1", title: "AlfaVentas", project: "ventas", updated: 2, msgs: [] },
      { id: "s2", title: "BetaWebs", project: "webs", updated: 3, msgs: [] },
    ];
    window.__miaHarness.snapState().term.artifacts = [
      { id: "art1", title: "Landing HTML · m", type: "html", isHtml: true, content: "<b>x</b>", model: "m", at: Date.now() },
    ];
    window.__miaHarness.snapState().term.pendingFiles = [{ name: "brief.txt", type: "text/plain" }];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  const side = page.locator("#view-term #termChatList");
  await expect(side).toContainText("AlfaVentas", { timeout: 8000 });
  expect(await side.locator('[data-action="load-chat"][data-chat="s1"]').count()).toBe(1);
  await page.locator('#view-term [data-action="project"][data-project="webs"]').click();
  await expect(side).toContainText("BetaWebs");
  expect(await side.locator('[data-action="load-chat"][data-chat="s1"]').count()).toBe(0);
  await expect(page.locator('#view-term [data-action="project"][data-project="webs"]')).toHaveClass(/on/);
  await page.locator('#view-term [data-action="search-chats"]').click();
  await expect(page.locator("#view-term #termChatSearchWrap")).toBeVisible();
  await page.locator("#view-term #termChatSearch").fill("beta");
  await expect(side).toContainText("BetaWebs");
  await page.locator("#view-term #termChatSearch").fill("zzz");
  await expect(side).not.toContainText("BetaWebs");
  await page.locator("#view-term #termChatSearch").fill("");
  await expect(page.locator('#view-term #termArtifactList .mia-artifact-card[data-art="art1"]')).toBeAttached();
  const bar = page.locator("#view-term #termAttachBar");
  await expect(bar).toContainText("brief.txt");
  await bar.locator(".term-attach-chip button").click();
  await expect(bar).toBeHidden();
  await page.locator("#view-term #termPlusBtn").click();
  await page.locator('#view-term #termPlusSkills [data-skill="copy-es"]').click();
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().term?.skills || []).length), { timeout: 5000 }).toBe(1);
  await expect(page.locator("#view-term #termSkillsCountMenu")).toHaveText("1");
  await expect(page.locator('#view-term #termPlusSkills [data-skill="copy-es"]')).toHaveClass(/on/);
  await expect(page.locator("#view-term #termPlusBtn")).toHaveClass(/has-skills/);
  
  await page.locator('#view-term #termPlusSkills [data-skill="copy-es"]').click();
  await expect(page.locator("#view-term #termSkillsCountMenu")).toHaveText("0");
  await expectPainted(page, "view-term");
});

test("Term files+agente declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => {
    window.__miaHarness.snapState().term.artifacts = [
      { id: "f1", title: "Landing HTML · m", type: "html", isHtml: true, content: "<b>fh</b>", model: "m", at: Date.now() },
      { id: "f2", title: "JS · m", type: "js", isHtml: false, content: "var z = 2;", model: "m", at: Date.now() },
    ];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-term [data-action="toggle-files"]').click();
  const rail = page.locator("#view-term #termFilesRailList");
  await expect(rail.locator('.term-files-item[data-arg="f1"]')).toBeAttached({ timeout: 8000 });
  await page.locator('#view-term [data-files-folder="code"]').click();
  expect(await rail.locator('.term-files-item[data-arg="f1"]').count()).toBe(0);
  expect(await rail.locator('.term-files-item[data-arg="f2"]').count()).toBe(1);
  await rail.locator('.term-files-item[data-arg="f2"]').click();
  await expect(page.locator("#view-term #termFilesTitle")).toHaveText("JS · m");
  await expect(page.locator("#view-term #termFilesBody")).toContainText("var z = 2;");
  await page.locator('#view-term .term-files-toolbar button[title="Cerrar"]').click();
  
  await page.route('https://127.0.0.1:4096/**', async (route) => {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };
    if (route.request().method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: cors });
    }
    const url = route.request().url();
    const body = url.endsWith('/session') ? { id: 'mock-sess' } : { parts: [{ type: 'text', text: 'mock-oc-resp' }] };
    return route.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify(body) });
  });
  await page.evaluate(() => {
    window.__miaHarness.snapState().conn.opencodeOn = true;
    window.__miaHarness.snapState().conn.opencodeUrl = 'https://127.0.0.1:4096';
  });
  await page.locator("#view-term #termInput").fill("pregunta oc?");
  await page.locator('#view-term [data-act="termOpenCodeSend"]').click();
  const thread = page.locator("#view-term .claude-thread");
  await expect(thread).toContainText("pregunta oc?", { timeout: 8000 });
  await expect(thread).toContainText("mock-oc-resp", { timeout: 8000 });
  await expect(thread).toContainText("OpenCode · agente");
  await expectPainted(page, "view-term");
});

test("Term modelSel declarativo", async ({ page }) => {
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
  await expect(page.locator("#view-term #termStatusRight")).toContainText("E2E Model Dos");
  await expect(page.locator('#view-term #termModelWrap DIV.mpick[data-value="e2e-m2"]')).toBeAttached();
  await expectPainted(page, "view-term");
});

test("stop visible en busy + KK no resucita", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-term #termStopBtn")).toBeHidden();
  await page.evaluate(() => { window.__miaHarness.snapState().term.busy = true; window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"); });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term #termStopBtn")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-term #termStatusLeft")).toHaveText("generating…");
  await page.evaluate(() => { window.__miaHarness.snapState().term.busy = false; window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel"); });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term #termStopBtn")).toBeHidden();
  await expectPainted(page, "view-term");
});

test("título, artefactos estables y stopped", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  const title = page.locator("#view-term #termChatTitle");
  await page.locator('#view-term [data-action="project"][data-project="webs"]').click();
  await expect(title).toHaveText("Webs / landings");
  await page.locator('#view-term [data-action="new-chat"]').click();
  const modeTitle = await page.evaluate(() => { const ce = window.__miaHarness && window.__miaHarness.MiaChatEngine; return ((ce && ce.modeMeta
    ? (ce.modeMeta((window.__miaHarness.snapState().term.mode === "normal" ? "normal" : "agency")) || {}).title : null) || "MiaLike Chat"); });
  await expect(title).toHaveText(modeTitle);
  await page.evaluate(() => {
    window.__miaHarness.snapState().term.chats = [
      { id: "t1", title: "ChatT1", project: "ventas", updated: 1, msgs: [{ role: "user", content: "h" }] },
      {
        id: "t2", title: "ChatT2", project: "ventas", updated: 2,
        msgs: [
          { role: "user", content: "haz landing" },
          { role: "assistant", content: "toma ```html\n<b>QWERTY12</b>\n``` listo", model: "m" },
        ],
      },
    ];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  
  await page.locator('#view-term [data-action="project"][data-project="ventas"]').click();
  
  await page.locator('#view-term [data-action="load-chat"][data-chat="t1"]').click();
  await expect(title).toHaveText("ChatT1");
  await page.locator('#view-term [data-action="load-chat"][data-chat="t2"]').click();
  const thread = page.locator("#view-term .claude-thread");
  await expect(thread).toContainText("toma");
  const arg0 = await thread.locator('[data-act="termDownloadArtifact"]').first().getAttribute("data-arg");
  expect(!!arg0).toBe(true);
  
  const arg1 = await thread.locator('[data-act="termDownloadArtifact"]').first().getAttribute("data-arg");
  expect(arg1).toBe(arg0);
  const railCount = await page.locator('#view-term #termArtifactList .mia-artifact-card').count();
  expect(railCount).toBe(1);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.termStop && window.__miaHarness.termStop());
  await expect(page.locator("#view-term #termStatusLeft")).toHaveText("stopped");
  await expectPainted(page, "view-term");
});

test("hub toggle, bots, osint, kanban DnD", async ({ page }) => {
  await seedLocalUser(page);
  await page.goto(base + "/");
  await page.fill("#loginUser", E2E_USER);
  await page.fill("#loginPass", E2E_PASS);
  await page.click("#loginBtn");
  await expect(page.locator("#hubGate")).toBeVisible({ timeout: 10000 });
  await expect(page.locator("#hubSessionToggle")).toBeVisible({ timeout: 8000 });
  const hubCard = page.locator(
    '.hub-card[data-hub="marketing"], .hub-card[data-arg="marketing"], button.hub-card-mkt'
  ).first();
  await hubCard.click();
  await expect(page.locator("#hubGate")).toBeHidden({ timeout: 8000 });
  await page.evaluate(() => {
    window.__miaHarness.snapState().bots.list = [{ id: "b1", name: "BotUno", sector: "web", status: "live" }];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("bots");
  });
  await expect(page.locator("#view-bots")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-bots #botsList")).toContainText("BotUno", { timeout: 8000 });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("osint"));
  await expect(page.locator("#view-osint")).toBeVisible({ timeout: 8000 });
  await page.locator('.nav-item[data-view="pipeline"], .nav-item[data-act="showView"][data-arg="pipeline"]').first().click();
  await expect(page.locator("#view-pipeline")).toBeVisible({ timeout: 8000 });
  
  await expect.poll(async () => page.evaluate(() => { const k = document.getElementById("kanban"); return k ? k.dataset.dndBound === "1" : "no-kanban"; }), { timeout: 8000 }).toBe(true);
  await expectPainted(page, "view-pipeline");
});

test("Campanas selects declarativos", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness.snapState().biz = [{ id: "cb1", name: "CampBiz", reviews: 4 }];
    window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("panel");
  });
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("campanas"));
  await expect(page.locator("#view-campanas")).toBeVisible({ timeout: 8000 });
  const typeOpts = await page.locator("#view-campanas #campType option").count();
  expect(typeOpts).toBeGreaterThanOrEqual(2);
  await expect(page.locator("#view-campanas #campBiz")).toContainText("CampBiz", { timeout: 8000 });
  await page.locator("#view-campanas #campBiz").selectOption("cb1");
  await page.locator("#view-campanas #btnCampCreate").click();
  await expect(page.locator("#view-campanas")).toContainText("CampBiz", { timeout: 8000 });
  await expectPainted(page, "view-campanas");
});

test("Campanas handlers React (filtros/pick/crear)", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("campanas"));
  await expect(page.locator("#view-campanas")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-campanas [data-camp-cat="organic"]').click();
  await expect(page.locator('#view-campanas [data-camp-cat="organic"].on')).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#view-campanas #campCatalog")).toContainText("SEO local", { timeout: 8000 });
  await page.locator('#view-campanas .camp-type-card[data-camp-pick="seo-local"] button').click();
  await expect.poll(async () => page.locator("#view-campanas #campType").inputValue(), { timeout: 8000 }).toBe("seo-local");
  await expect.poll(async () => page.locator("#view-campanas #campChannel").inputValue(), { timeout: 8000 }).toBe("seo");
  await page.locator("#view-campanas #btnCampCreate").click();
  await expect(page.locator("#view-campanas #campList")).toContainText("SEO local", { timeout: 8000 });
  await expectPainted(page, "view-campanas");
});
