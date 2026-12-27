import { test, expect } from "@playwright/test";
import { useStaticServer, loginAndEnterHub, expectPainted } from "./support.mjs";

useStaticServer(test);

test("DeliveryBiz va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().biz && window.__miaHarness.snapState().biz.push({ id: "e2e-d1", name: "Test Won", stage: "ganado" }));
  await page.locator('.nav-item[data-view="entrega"], .nav-item[data-act="showView"][data-arg="entrega"]').first().click();
  await expect(page.locator("#view-entrega")).toBeVisible({ timeout: 8000 });
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().deliveryBiz), { timeout: 5000 }).toBe("e2e-d1");
  await expectPainted(page, "view-entrega");
});

test("UserNotes guardar espeja", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="agenda"], .nav-item[data-act="showView"][data-arg="agenda"]').first().click();
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  await page.locator('#agendaTabs [data-agx="notes"]').first().click();
  await page.fill("#notesEditor", "nota e2e");
  await page.locator('#agendaPaneNotes .btn-primary').first().click();
  await expect.poll(async () => page.evaluate(() => {
    const s = window.__miaHarness.snapState();
    const uid = s && s.notesUserId;
    return uid && s.userNotes && s.userNotes[uid] && s.userNotes[uid].text;
  }), { timeout: 5000 }).toBe("nota e2e");
});

test("TeamChat enviar espeja", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="agenda"], .nav-item[data-act="showView"][data-arg="agenda"]').first().click();
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  await page.locator('#agendaTabs [data-agx="chat"]').first().click();
  await page.fill("#teamChatInput", "hola equipo e2e");
  await page.locator('#agendaPaneChat .btn-primary').first().click();
  await expect.poll(async () => page.evaluate(() => {
    const t = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().teamChat;
    return t && t.length && t[t.length - 1].text;
  }), { timeout: 5000 }).toBe("hola equipo e2e");
});

test("Goal ganado suma por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().biz && window.__miaHarness.snapState().biz.push({ id: "e2e-g1", name: "Test Goal", stage: "reunion", setup: 1000 }));
  const before = await page.evaluate(() => (window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().goal && window.__miaHarness.snapState().goal.closed) || 0);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.agendaAction && window.__miaHarness.agendaAction("e2e-g1", "ganado"));
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().goal?.closed), { timeout: 5000 }).toBe(before + 1000);
});

test("Tasks asignar+completar por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="users"], .nav-item[data-act="showView"][data-arg="users"]').first().click();
  await expect(page.locator("#view-users")).toBeVisible({ timeout: 8000 });
  await page.fill("#newUserName", "Comercial E2E");
  await page.fill("#newUserEmail", "come2e@mialike.local");
  await page.selectOption("#newUserRole", "comercial");
  await page.locator("#btnAddUser").click();
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().users || []).some((u) => u && u.email === "come2e@mialike.local")), { timeout: 8000 }).toBe(true);
  const uid = await page.evaluate(() => (window.__miaHarness.snapState().users.find((u) => u && u.email === "come2e@mialike.local") || {}).id);
  await page.locator('.nav-item[data-view="pipeline"], .nav-item[data-act="showView"][data-arg="pipeline"]').first().click();
  await expect(page.locator("#view-pipeline")).toBeVisible({ timeout: 8000 });
  
  await page.click('[aria-controls="pipeSidePanels"]');
  await expect(page.locator("#pipeSidePanels")).toBeVisible({ timeout: 5000 });
  await page.fill("#taskTitle", "tarea e2e");
  await page.evaluate((id) => {
    const sel = document.querySelector("#taskAssignee");
    if (sel) sel.value = id;
  }, uid);
  
  await page.locator('[data-act="assignTask"]').click();
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().tasks || []).length), { timeout: 5000 }).toBeGreaterThan(0);
  const tid = await page.evaluate(() => window.__miaHarness.snapState().tasks[0].id);
  
  await page.locator(`[data-act="completeTask"][data-arg="${tid}"]`).click();
  await expect.poll(async () => page.evaluate((id) => {
    const t = (window.__miaHarness?.snapState?.().tasks || []).find((x) => x && String(x.id) === String(id));
    return t && t.status;
  }, tid), { timeout: 5000 }).toBe("done");
});

test("Outbox/inbox van por slices", async ({ page }) => {
  await loginAndEnterHub(page);
  const biz = { id: "e2e-q1", name: "Test Q" };
  await page.evaluate((b) => {
    window.__miaHarness && window.__miaHarness.outboxAdd && window.__miaHarness.outboxAdd(b, "Etiqueta", "WhatsApp", "Enviado");
    window.__miaHarness && window.__miaHarness.inboxAdd && window.__miaHarness.inboxAdd(b, "Etiqueta", "Nota", "Nuevo", "nota");
  }, biz);
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().outbox || []).length), { timeout: 5000 }).toBeGreaterThan(0);
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().inbox || []).length), { timeout: 5000 }).toBeGreaterThan(0);
  const st = await page.evaluate(() => ({
    o: window.__miaHarness.snapState().outbox[0].bizId,
    i: window.__miaHarness.snapState().inbox[0].note,
  }));
  expect(st.o).toBe("e2e-q1");
  expect(st.i).toBe("nota");
});

test("Routing va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.setRouting && window.__miaHarness.setRouting("E2E-Tarea", "e2e-modelo"));
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().routing?.["E2E-Tarea"]), { timeout: 5000 }).toBe("e2e-modelo");
});

test("PipeApproval aprobar espeja", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => {
    window.__miaHarness && window.__miaHarness.snapState() && (window.__miaHarness.snapState().pipeApprovals = [{ id: "e2e-pa1", bizId: "x", status: "pending" }]);
    window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().biz && window.__miaHarness.snapState().biz.push({ id: "x", name: "Test Pipe" });
  });
  
  
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.approvePipeMove && window.__miaHarness.approvePipeMove("e2e-pa1"));
  await expect.poll(async () => page.evaluate(() => {
    const r = (window.__miaHarness?.snapState?.().pipeApprovals || []).find((x) => x && x.id === "e2e-pa1");
    return r && r.status;
  }), { timeout: 5000 }).toBe("approved");
});

test("Smspool view asegura espejo", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("smspool"));
  await expect(page.locator("#view-smspool")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const s = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().smspool;
    return s ? { hasKey: ("key" in s), orders: Array.isArray(s.orders) } : null;
  });
  expect(st && st.hasKey && st.orders).toBe(true);
  await expectPainted(page, "view-smspool");
});

test("Users crear+desactivar por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="users"], .nav-item[data-act="showView"][data-arg="users"]').first().click();
  await expect(page.locator("#view-users")).toBeVisible({ timeout: 8000 });
  await page.fill("#newUserName", "Slice E2E");
  await page.fill("#newUserEmail", "slice30@mialike.local");
  await page.selectOption("#newUserRole", "comercial");
  await page.locator("#btnAddUser").click();
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().users || []).some((u) => u && u.email === "slice30@mialike.local")), { timeout: 8000 }).toBe(true);
  const uid = await page.evaluate(() => (window.__miaHarness.snapState().users.find((u) => u && u.email === "slice30@mialike.local") || {}).id);
  await page.locator(`#usersBody [data-act="toggleUserActive"][data-arg="${uid}"]`).first().click();
  await expect.poll(async () => page.evaluate((id) => {
    const u = (window.__miaHarness?.snapState?.().users || []).find((x) => x && String(x.id) === String(id));
    return u && u.active;
  }, uid), { timeout: 5000 }).toBe(false);
});

test("BugReport enviar espeja", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator("#btnBugReport").click();
  await expect(page.locator("#bugReportModal")).toBeVisible({ timeout: 8000 });
  await page.fill("#bugReportText", "bug e2e");
  await page.locator('#bugReportModal button:has-text("Enviar y descargar .md")').first().click();
  await expect.poll(async () => page.evaluate(() => {
    const b = window.__miaHarness?.snapState?.().bugReports || [];
    return b.length && b[b.length - 1].text;
  }), { timeout: 5000 }).toBe("bug e2e");
});

test("Campaigns crear+borrar por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("campanas"));
  await expect(page.locator("#view-campanas")).toBeVisible({ timeout: 8000 });
  
  await page.locator('#view-campanas #btnCampCreate').click();
  const id = await page.evaluate(() => (window.__miaHarness?.snapState?.().campaigns || []).map((c) => c && c.id).find(Boolean));
  expect(!!id).toBe(true);
  await page.locator('#view-campanas #campList button:has-text("Eliminar")').click();
  await expect.poll(async () => page.evaluate((cid) => (window.__miaHarness?.snapState?.().campaigns || []).some((c) => c && c.id === cid), id), { timeout: 5000 }).toBe(false);
});

test("AiKeys espejo íntegro", async ({ page }) => {
  await loginAndEnterHub(page);
  const st = await page.evaluate(() => ({
    isObj: !!(window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().aiKeys && typeof window.__miaHarness.snapState().aiKeys === "object"),
  }));
  expect(st.isObj).toBe(true);
});

test("Term entra y espeja", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("term"));
  await expect(page.locator("#view-term")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => ({
    isObj: !!(window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().term && typeof window.__miaHarness.snapState().term === "object"),
  }));
  expect(st.isObj).toBe(true);
  await expectPainted(page, "view-term");
});

test("Week ensure espeja", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="agenda"], .nav-item[data-act="showView"][data-arg="agenda"]').first().click();
  await expect(page.locator("#view-agenda")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const w = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().week;
    return w ? { id: !!w.id, won: typeof w.won === "number" } : null;
  });
  expect(st && st.id && st.won).toBe(true);
  await expectPainted(page, "view-agenda");
  const won0 = await page.evaluate(() => window.__miaHarness.snapState().week.won);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.weekBump && window.__miaHarness.weekBump("won"));
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().week?.won), { timeout: 5000 }).toBe(won0 + 1);
});

test("Chat learning espeja", async ({ page }) => {
  await loginAndEnterHub(page);
  const st = await page.evaluate(() => {
    const c = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().chat;
    return c ? { learning: !!c.learning, entries: Array.isArray(c.learning && c.learning.entries) } : null;
  });
  expect(st && st.learning && st.entries).toBe(true);
});

test("Voice espeja provider", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="propuestas"], .nav-item[data-act="showView"][data-arg="propuestas"]').first().click();
  await expect(page.locator("#view-propuestas")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const v = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().voice;
    return v ? { provider: typeof v.provider, voiceId: typeof v.voiceId } : null;
  });
  expect(st && st.provider === "string" && st.voiceId === "string").toBe(true);
  await expectPainted(page, "view-propuestas");
});

test("Bots/scanners/media espejan", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="bots"], .nav-item[data-act="showView"][data-arg="bots"]').first().click();
  await expect(page.locator("#view-bots")).toBeVisible({ timeout: 8000 });
  await page.locator('#view-bots .bots-head .btn-primary').first().click();
  await expect.poll(async () => page.evaluate(() => (window.__miaHarness?.snapState?.().bots?.list || []).length), { timeout: 5000 }).toBeGreaterThan(0);
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("scanners"));
  await expect(page.locator("#view-scanners")).toBeVisible({ timeout: 8000 });
  const tabs = await page.locator('#view-scanners .scanx-tab:not(.on)').all();
  if (tabs.length) {
    await tabs[0].click();
    await expect.poll(async () => page.evaluate(() => typeof window.__miaHarness?.snapState?.().scanners?.tab), { timeout: 5000 }).toBe("string");
  }
  await page.evaluate(() => window.__miaHarness && window.__miaHarness.showView && window.__miaHarness.showView("media"));
  await expect(page.locator("#view-media")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const m = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().media;
    return m ? { mode: typeof m.mode } : null;
  });
  expect(st && st.mode).toBe("string");
});

test("Serv scope va por el slice", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="servicio"], .nav-item[data-act="showView"][data-arg="servicio"]').first().click();
  await expect(page.locator("#view-servicio")).toBeVisible({ timeout: 8000 });
  const opts = await page.locator("#servScope option").all();
  expect(opts.length > 1).toBe(true);
  const want = await opts[1].getAttribute("value");
  await page.selectOption("#servScope", want || "top");
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().serv?.scope), { timeout: 5000 }).toBe(want || "top");
  await expectPainted(page, "view-servicio");
});

test("Aws save espeja sin red", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator("#btnTopConnect").click();
  await expect(page.locator("#view-connect")).toBeVisible({ timeout: 8000 });
  
  await page.evaluate(() => {
    const i = document.querySelector("#awsAccessKey");
    if (i) i.value = "AKFAKEE2E";
    window.__miaHarness && window.__miaHarness.saveAws && window.__miaHarness.saveAws();
  });
  await expect.poll(async () => page.evaluate(() => window.__miaHarness?.snapState?.().aws?.accessKey), { timeout: 5000 }).toBe("AKFAKEE2E");
});

test("Radar espeja estado", async ({ page }) => {
  await loginAndEnterHub(page);
  await page.locator('.nav-item[data-view="radar"], .nav-item[data-act="showView"][data-arg="radar"]').first().click();
  await expect(page.locator("#view-radar")).toBeVisible({ timeout: 8000 });
  const st = await page.evaluate(() => {
    const r = window.__miaHarness && window.__miaHarness.snapState() && window.__miaHarness.snapState().radar;
    return r ? { tool: typeof r.tool, depth: typeof r.depth } : null;
  });
  expect(st && st.tool === "string" && st.depth === "number").toBe(true);
  await expectPainted(page, "view-radar");
});
