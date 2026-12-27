
import { TEAM_ROLES, validProv, type Body } from "./allow.ts";
import { callerIsAdmin, countAdmins, json, type Db } from "./util.ts";

interface TlUsers {
  users?: Array<{ id?: string; email?: string; created_at?: string }>;
}
let tlAt = 0;
let tlUsers: TlUsers | null = null;

function teamListBump(): void {
  tlAt = 0;
  tlUsers = null;
}

async function teamListCached(adminLit: Db): Promise<TlUsers> {
  const now = Date.now();
  if (tlUsers && now - tlAt < 20000) return tlUsers;
  const { data, error } = await adminLit.auth.admin.listUsers();
  if (error) throw error;
  tlUsers = (data as TlUsers) || null;
  tlAt = now;
  return tlUsers as TlUsers;
}

function goTrueErr(e: unknown): Response {
  const m = String((e as { message?: unknown } | null | undefined)?.message || e).slice(0, 200);
  return json({ ok: false, error: m }, m.indexOf("429") >= 0 ? 429 : 400);
}

export async function handleTeamRoster(userClient: Db, admin: Db, uid: string): Promise<Response> {
  const { data: me } = await userClient.from("profiles").select("role,active").eq("id", uid).maybeSingle();
  const mr = me as { role?: unknown; active?: unknown } | null;
  const mrole = typeof (mr && mr.role) === "string" ? (mr.role as string) : "";
  if (!mr || mr.active === false || (mrole !== "admin" && mrole !== "jefe")) {
    return json({ ok: false, error: "solo managers" }, 403);
  }
  let users: TlUsers;
  try {
    users = await teamListCached(admin);
  } catch (e) {
    return goTrueErr(e);
  }
  const { data: profs } = await admin.from("profiles").select("id,role,display,active");
  const pmap = new Map<string, { role?: unknown; display?: unknown; active?: unknown }>();
  for (const p of ((profs as unknown[]) || [])) {
    const r = p as { id?: unknown };
    if (r && typeof r.id === "string") pmap.set(r.id, p as { role?: unknown });
  }
  const out = ((users && users.users) || []).map((u: { id?: string }) => {
    const p = (u && u.id && pmap.get(u.id)) || {};
    return {
      id: u.id || "",
      display: typeof p.display === "string" ? p.display : "",
      role: typeof p.role === "string" ? p.role : "comercial",
      active: p.active !== false,
    };
  });
  return json({ ok: true, users: out });
}

export async function handleTeamBlock(userClient: Db, admin: Db, uid: string, body: Body, prov: string): Promise<Response> {
  if (!(await callerIsAdmin(userClient, uid))) return json({ ok: false, error: "solo admin" }, 403);
  if (body.action === "team-list") {
    let users: TlUsers;
    try {
      users = await teamListCached(admin);
    } catch (e) {
      return goTrueErr(e);
    }
    const { data: profs } = await userClient.from("profiles").select("id,role,display,active,avatar,created_at");
    const pmap = new Map<string, { role?: unknown; display?: unknown; active?: unknown; avatar?: unknown; created_at?: unknown }>();
    for (const p of ((profs as unknown[]) || [])) {
      const r = p as { id?: unknown };
      if (r && typeof r.id === "string") pmap.set(r.id, p as { role?: unknown });
    }
    const out = ((users && users.users) || []).map((u: { id?: string; email?: string; created_at?: string }) => {
      const p = (u && u.id && pmap.get(u.id)) || {};
      return {
        id: u.id || "",
        email: u.email || "",
        role: typeof p.role === "string" ? p.role : "comercial",
        display: typeof p.display === "string" ? p.display : "",
        avatar: typeof p.avatar === "string" ? p.avatar : "",
        active: p.active !== false,
        created: typeof p.created_at === "string" ? p.created_at : "",
      };
    });
    return json({ ok: true, users: out });
  }
  if (body.action === "team-invite") {
    
    const email = String(body.email || "").trim();
    const password = String(body.password || "");
    const role = String(body.role || "comercial");
    const display = String(body.display || "").replace(/[<>&"']/g, "").slice(0, 80);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: "email inválido" }, 400);
    if (password.length < 12 || password.length > 128) return json({ ok: false, error: "password 12-128" }, 400);
    if (!TEAM_ROLES.has(role)) return json({ ok: false, error: "rol inválido" }, 400);
    const { data: created, error: cerr } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display },
    });
    if (cerr || !created || !created.user) {
      return json({ ok: false, error: String((cerr && cerr.message) || "no creado").slice(0, 200) }, 400);
    }
    teamListBump();
    const nid = created.user.id;
    const safeDisplay = (display || email).replace(/[<>&"']/g, "").slice(0, 80);
    const { error: perr } = await userClient.from("profiles").update({ role, display: safeDisplay }).eq("id", nid);
    if (perr) return json({ ok: false, error: String(perr.message || perr).slice(0, 200) }, 400);
    try {
      await admin.from("audit_log").insert({ actor_id: uid, display: "", role: "admin", cat: "team", msg: "invite " + email + " como " + role });
    } catch { /* */ }
    return json({ ok: true, id: nid });
  }
  if (body.action === "team-role" || body.action === "team-active") {
    const id = String(body.id || "");
    if (!id) return json({ ok: false, error: "sin id" }, 400);
    if (id === uid && (body.action === "team-active" ? body.active === false : String(body.role) !== "admin")) {
      return json({ ok: false, error: "no puedes quitarte tu propio admin" }, 400);
    }
    if (body.action === "team-role") {
      const role = String(body.role || "");
      if (!TEAM_ROLES.has(role)) return json({ ok: false, error: "rol inválido" }, 400);
      if (role !== "admin" && (await countAdmins(userClient)) <= 1) {
        const { data: cur } = await userClient.from("profiles").select("role").eq("id", id).maybeSingle();
        const cr = cur as { role?: unknown } | null;
        if (cr && cr.role === "admin") return json({ ok: false, error: "debe quedar un admin" }, 400);
      }
      const { error } = await userClient.from("profiles").update({ role }).eq("id", id);
      if (error) return json({ ok: false, error: String(error.message || error).slice(0, 200) }, 400);
      return json({ ok: true });
    }
    const { error } = await userClient.from("profiles").update({ active: body.active !== false }).eq("id", id);
    if (error) return json({ ok: false, error: String(error.message || error).slice(0, 200) }, 400);
    return json({ ok: true });
  }
    if (body.action === "team-delete") {
    const id = String(body.id || "");
    if (!id || id === uid) return json({ ok: false, error: "no puedes borrarte" }, 400);
    if ((await countAdmins(userClient)) <= 1) {
      const { data: cur } = await userClient.from("profiles").select("role").eq("id", id).maybeSingle();
      const cr = cur as { role?: unknown } | null;
      if (cr && cr.role === "admin") return json({ ok: false, error: "debe quedar un admin" }, 400);
    }
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) return json({ ok: false, error: String(error.message || error).slice(0, 200) }, 400);
    teamListBump();
    return json({ ok: true });
  }
  if (body.action === "team-key-set") {
    if (!validProv(prov)) return json({ ok: false, error: "proveedor inválido" }, 400);
    const key = String(body.key || "");
    if (key.length < 8) return json({ ok: false, error: "clave demasiado corta" }, 400);
    const { error } = await userClient.rpc("set_team_key", { p_provider: prov, p_secret: key });
    if (error) return json({ ok: false, error: String(error.message || error).slice(0, 200) }, 400);
    return json({ ok: true });
  }
  if (body.action === "team-key-del") {
    if (!validProv(prov)) return json({ ok: false, error: "proveedor inválido" }, 400);
    const { error } = await userClient.rpc("del_team_key", { p_provider: prov });
    if (error) return json({ ok: false, error: String(error.message || error).slice(0, 200) }, 400);
    return json({ ok: true });
  }
  return json({ ok: false, error: "acción" }, 400);
}
