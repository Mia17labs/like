
import { OR_URL, type Body } from "./allow.ts";
import { json, redactSecret, type Db } from "./util.ts";

export async function handleChat(userClient: Db, uid: string, body: Body, prov: string): Promise<Response> {
  
  try {
    const { data: okq, error: qerr } = await userClient.rpc("edge_quota_hit", { p_action: "chat", p_limit: 60, p_window_s: 3600 });
    if (qerr || okq !== true) return json({ ok: false, error: "límite" }, 429);
  } catch {
    return json({ ok: false, error: "límite" }, 429);
  }
  const { data: secret, error: serr } = await userClient.rpc("read_ai_key", { p_uid: uid, p_provider: prov });
  if (serr || !secret || typeof secret !== "string") {
    return json({ ok: false, error: "sin clave en servidor para " + prov }, 400);
  }
  try {
    
    const maxTok = Math.min(Math.max(Number(body.maxTokens) || 4096, 1), 16000);
    const msgs = ((body.messages as Array<{ role?: string; content?: unknown }>) || []).slice(-100).map((m) => ({
      role: m && m.role === "assistant" ? "model" : "user",
      parts: [{ text: String((m && m.content) || "").slice(0, 12000) }],
    }));
    const sys = String(body.system || "").slice(0, 12000);
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 60000);
    try {
    if (prov === "openrouter") {
      const model = String(body.model || "openai/gpt-6.2-sol").slice(0, 120);
      const r = await fetch(OR_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + secret,
          "HTTP-Referer": "https://mialike.os",
          "X-Title": "MiaLike OS",
        },
        body: JSON.stringify({
          model,
          max_tokens: maxTok,
          temperature: body.temperature != null ? body.temperature : 0.6,
          messages: [{ role: "system", content: sys }, ...((body.messages as unknown[]) || []).slice(-100)],
        }),
        signal: ctl.signal,
        redirect: "manual",
      });
      if (r.status >= 300 && r.status < 400) return json({ ok: false, error: "redirect" }, 502);
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const det = (j && j.error && (j.error.message || j.error.code)) || ("HTTP " + r.status);
        return json({ ok: false, error: "OpenRouter: " + redactSecret(String(det), secret).slice(0, 220) });
      }
      const txt =
        (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "";
      return json({ ok: true, text: String(txt || "") });
    }
    const model = String(body.model || "gemini-2.5-flash").slice(0, 120);
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" +
        encodeURIComponent(model) +
        ":generateContent?key=" +
        encodeURIComponent(secret),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: sys }] },
          contents: msgs,
          generationConfig: { maxOutputTokens: maxTok, temperature: body.temperature != null ? body.temperature : 0.6 },
        }),
        signal: ctl.signal,
        redirect: "manual",
      },
    );
    if (r.status >= 300 && r.status < 400) { clearTimeout(to); return json({ ok: false, error: "redirect" }, 502); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const det = (j && j.error && j.error.message) || ("HTTP " + r.status);
      return json({ ok: false, error: "Google: " + redactSecret(String(det), secret).slice(0, 220) });
    }
    const parts =
      (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
    return json({ ok: true, text: parts.map((p: { text?: unknown }) => String((p && p.text) || "")).join("") });
    } finally {
      clearTimeout(to);
    }
  } catch (e) {
    return json({ ok: false, error: "proxy: " + redactSecret(String((e && (e as Error).message) || e), secret).slice(0, 200) });
  }
}
