import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { ALLOW, validProv } from "./allow.ts";
import { CORS, json } from "./util.ts";
import { handleTeamRoster, handleTeamBlock } from "./team.ts";
import { handleOrModels } from "./models.ts";
import { handleProvFetch } from "./proxy.ts";
import { handleChat } from "./chat.ts";

serve(async (req: Request) => {
  
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...CORS } });
  if (req.method !== "POST") return json({ ok: false, error: "POST" }, 405);
  let body: { action?: string; provider?: string; key?: string; providers?: unknown };
  try {
    body = (await req.json()) as { action?: string; provider?: string; key?: string; providers?: unknown };
  } catch {
    return json({ ok: false, error: "json" }, 400);
  }
  const prov = String(body.provider || "");
  const isTeam = String(body.action || "").startsWith("team-");
  const act = String(body.action || "");
  if (act === "chat" && !ALLOW.has(prov)) return json({ ok: false, error: "proveedor no soportado" }, 400);
  if ((act === "set-key" || act === "has-key" || act === "delete-key") && !validProv(prov)) {
    return json({ ok: false, error: "proveedor inválido" }, 400);
  }

  const url = Deno.env.get("SUPABASE_URL") || "";
  const svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (!url || !svc) return json({ ok: false, error: "server sin service key" }, 500);
  const admin = createClient(url, svc);

  const auth = req.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return json({ ok: false, error: "sin sesión" }, 401);
  const { data: udata, error: uerr } = await admin.auth.getUser(token);
  const uid = udata && udata.user ? udata.user.id : "";
  if (uerr || !uid) return json({ ok: false, error: "sesión inválida" }, 401);

  
  const userClient = createClient(url, anon || svc, {
    global: { headers: { Authorization: "Bearer " + token } },
  });

  if (body.action === "set-key") {
    const key = String(body.key || "");
    if (key.length < 8) return json({ ok: false, error: "clave demasiado corta" }, 400);
    const { error } = await userClient.rpc("set_ai_key", { p_provider: prov, p_secret: key });
    if (error) return json({ ok: false, error: String(error.message || error).slice(0, 200) }, 400);
    return json({ ok: true });
  }
  if (body.action === "delete-key") {
    const { error } = await userClient.rpc("del_ai_key", { p_provider: prov });
    if (error) return json({ ok: false, error: String(error.message || error).slice(0, 200) }, 400);
    return json({ ok: true });
  }
  if (body.action === "has-key") {
    const { data, error } = await userClient.from("ai_keys").select("provider").eq("provider", prov).limit(1);
    if (error) return json({ ok: false, error: String(error.message || error).slice(0, 200) }, 400);
    let has = Array.isArray(data) && data.length > 0;
    let scope = has ? "own" : null;
    if (!has) {
      const { data: team } = await userClient.from("ai_keys").select("provider").is("user_id", null).eq("provider", prov).limit(1);
      if (Array.isArray(team) && team.length > 0) {
        has = true;
        scope = "team";
      }
    }
    return json({ ok: true, has, scope });
  }
  
  if (body.action === "list-keys") {
    const { data, error } = await userClient.from("ai_keys").select("provider,user_id");
    if (error) return json({ ok: false, error: String(error.message || error).slice(0, 200) }, 400);
    const providers: string[] = [];
    const scopes: Record<string, string> = {};
    const rows = (Array.isArray(data) ? data : []) as Array<{ provider?: unknown; user_id?: unknown }>;
    for (const pass of [true, false]) {
      for (const r of rows) {
        const p = String((r && r.provider) || "");
        if (!p || providers.indexOf(p) >= 0) continue;
        if (pass && !r.user_id) continue;
        if (!pass && r.user_id) continue;
        providers.push(p);
        scopes[p] = r.user_id ? "own" : "team";
      }
    }
    return json({ ok: true, providers, scopes });
  }
  
  if (body.action === "get-keys") {
    return json({ ok: false, error: "retirado" }, 410);
  }

  
  if (body.action === "team-roster") {
    return handleTeamRoster(userClient, admin, uid);
  }

  if (isTeam) {
    return handleTeamBlock(userClient, admin, uid, body, prov);
  }
  
  if (body.action === "or-models") {
    return handleOrModels(userClient, uid);
  }
  
  if (body.action === "prov-fetch") {
    return handleProvFetch(userClient, uid, body);
  }
  if (body.action !== "chat") return json({ ok: false, error: "acción" }, 400);

  return handleChat(userClient, uid, body, prov);
});
