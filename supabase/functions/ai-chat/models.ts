
import { json, type Db } from "./util.ts";

export async function handleOrModels(userClient: Db, uid: string): Promise<Response> {
  
  try {
    const { data: okq, error: qerr } = await userClient.rpc("edge_quota_hit", { p_action: "or-models", p_limit: 30, p_window_s: 3600 });
    if (qerr || okq !== true) return json({ ok: false, error: "límite" }, 429);
  } catch {
    return json({ ok: false, error: "límite" }, 429);
  }
  let secret = "";
  try {
    const { data, error } = await userClient.rpc("read_ai_key", { p_uid: uid, p_provider: "openrouter" });
    if (!error && typeof data === "string") secret = data;
  } catch {
    /* */
  }
  if (!secret) return json({ ok: false, error: "sin-clave" }, 404);
  const ctl = new AbortController();
  const to = setTimeout(() => ctl.abort(), 20000);
  try {
    const mr = await fetch("https://openrouter.ai/api/v1/models", {
      headers: { Authorization: "Bearer " + secret, Accept: "application/json" },
      signal: ctl.signal,
      redirect: "manual",
    });
    if (mr.status >= 300 && mr.status < 400) return json({ ok: false, error: "redirect" }, 502);
    if (!mr.ok) return json({ ok: false, error: "OR HTTP " + mr.status }, 502);
    const md = await mr.json();
    const list = md.data || md.models || [];
    const models = (Array.isArray(list) ? list : [])
      .map((m) => {
        const r = m as { id?: unknown; name?: unknown; pricing?: unknown; architecture?: unknown };
        const pr = (r.pricing || {}) as { prompt?: unknown; completion?: unknown };
        const ar = (r.architecture || {}) as { modality?: unknown };
        return {
          id: String(r.id || ""),
          name: String(r.name || ""),
          pricing: { prompt: pr.prompt ?? null, completion: pr.completion ?? null },
          architecture: { modality: typeof ar.modality === "string" ? ar.modality : "" },
        };
      })
      .filter((m) => m.id !== "");
    let credit: { limit?: unknown; usage?: unknown; limit_remaining?: unknown } | null = null;
    try {
      const kr = await fetch("https://openrouter.ai/api/v1/key", {
        headers: { Authorization: "Bearer " + secret, Accept: "application/json" },
        signal: ctl.signal,
        redirect: "manual",
      });
      if (kr.ok) {
        const kd = await kr.json();
        const kd2 = (kd.data || kd || {}) as { limit?: unknown; usage?: unknown; limit_remaining?: unknown };
        credit = { limit: kd2.limit ?? null, usage: kd2.usage ?? null, limit_remaining: kd2.limit_remaining ?? null };
      }
    } catch {
      /* */
    }
    return json({ ok: true, models, credit });
  } catch {
    return json({ ok: false, error: "OR no responde" }, 502);
  } finally {
    clearTimeout(to);
  }
}
