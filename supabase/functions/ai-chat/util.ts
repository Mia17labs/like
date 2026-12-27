
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { privateHost } from "./guard.ts";

export type Db = ReturnType<typeof createClient>;
export { badPath, privateHost, redactSecret, stripCtl } from "./guard.ts";

export async function sha256hex(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

async function hmacHex(key: Uint8Array | string, s: string): Promise<Uint8Array> {
  const k = typeof key === "string" ? new TextEncoder().encode(key) : key;
  const c = await crypto.subtle.importKey("raw", k as BufferSource, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", c, new TextEncoder().encode(s)));
}

export async function sigV4(url: string, region: string, accessKey: string, secretKey: string, sessionToken: string, method: string, body: string): Promise<Record<string, string>> {
  const u = new URL(url);
  const t = new Date();
  const amz = t.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const day = amz.slice(0, 8);
  const hBody = await sha256hex(body);
  const q = u.searchParams;
  q.sort();
  const canonQ = q.toString();
  const headers: Record<string, string> = { host: u.host, "x-amz-date": amz, "content-type": "application/json" };
  if (sessionToken) headers["x-amz-security-token"] = sessionToken;
  const signed = Object.keys(headers).sort().join(";");
  const canonH = Object.keys(headers).sort().map((k) => k + ":" + String(headers[k]).trim() + "\n").join("");
  const canon = [method.toUpperCase(), u.pathname, canonQ, canonH, signed, hBody].join("\n");
  const scope = day + "/" + region + "/bedrock/aws4_request";
  const toSign = ["AWS4-HMAC-SHA256", amz, scope, await sha256hex(canon)].join("\n");
  const kDate = await hmacHex("AWS4" + secretKey, day);
  const kRegion = await hmacHex(kDate, region);
  const kSvc = await hmacHex(kRegion, "bedrock");
  const kSign = await hmacHex(kSvc, "aws4_request");
  const sig = Array.from(await hmacHex(kSign, toSign)).map((x) => x.toString(16).padStart(2, "0")).join("");
  const out: Record<string, string> = {
    "x-amz-date": amz,
    Authorization: "AWS4-HMAC-SHA256 Credential=" + accessKey + "/" + scope + ", SignedHeaders=" + signed + ", Signature=" + sig,
  };
  if (sessionToken) out["x-amz-security-token"] = sessionToken;
  return out;
}

export async function callerIsAdmin(
  db: Db,
  uid: string,
): Promise<boolean> {
  const { data } = await db.from("profiles").select("role,active").eq("id", uid).maybeSingle();
  const r = data as { role?: unknown; active?: unknown } | null;
  return !!r && r.active !== false && r.role === "admin";
}

export async function countAdmins(db: Db): Promise<number> {
  const { data } = await db.from("profiles").select("id").eq("role", "admin").eq("active", true);
  return Array.isArray(data) ? data.length : 0;
}

export { CORS, json } from "./http.ts";