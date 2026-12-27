
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { FETCH_ALLOW, validProv } from "./allow.ts";
import { CORS, json } from "./util.ts";
import { handleProvFetch } from "./proxy.ts";
import { handleMail } from "./mail.ts";

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...CORS } });
  if (req.method !== "POST") return json({ ok: false, error: "POST" }, 405);
  let body: { action?: string; provider?: string; method?: string; path?: string; query?: unknown; data?: unknown };
  try {
    body = (await req.json()) as { action?: string; provider?: string; method?: string; path?: string; query?: unknown; data?: unknown };
  } catch {
    return json({ ok: false, error: "json" }, 400);
  }
  const isMail = body.action === "mail";
  const p = String(body.provider || "").toLowerCase();
  if (!isMail && (!validProv(p) || !FETCH_ALLOW[p])) return json({ ok: false, error: "proveedor no soportado" }, 400);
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
  const userClient = createClient(url, anon || svc, { global: { headers: { Authorization: "Bearer " + token } } });
  if (isMail) return handleMail(userClient, uid, body);
  return handleProvFetch(userClient, uid, body);
});
