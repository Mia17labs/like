
import { FETCH_ALLOW, validProv, type Body, type FetchAuth } from "./allow.ts";
import { badPath, callerIsAdmin, json, privateHost, redactSecret, sigV4, stripCtl, type Db } from "./util.ts";

export async function handleProvFetch(userClient: Db, uid: string, body: Body): Promise<Response> {
  const p = String(body.provider || "").toLowerCase();
  const rule = FETCH_ALLOW[p];
  if (!validProv(p) || !rule) return json({ ok: false, error: "proveedor no soportado" }, 400);
  const method = String(body.method || "GET").toUpperCase();
  if (method !== "GET" && method !== "POST") return json({ ok: false, error: "método" }, 400);
  
  try {
    const { data: okq, error: qerr } = await userClient.rpc("edge_quota_hit", { p_action: "prov-fetch", p_limit: 300, p_window_s: 3600 });
    if (qerr || okq !== true) return json({ ok: false, error: "límite" }, 429);
  } catch {
    return json({ ok: false, error: "límite" }, 429);
  }
  let secret = "";
  try {
    const { data, error } = await userClient.rpc("read_ai_key", { p_uid: uid, p_provider: p });
    if (!error && typeof data === "string") secret = data;
  } catch {
    /* */
  }
  if (!secret) return json({ ok: false, error: "sin-clave" }, 404);
  const rawPath = String(body.path || "/");
  if (!rawPath.startsWith("/") || badPath(rawPath) || rawPath.indexOf("?") >= 0 || rawPath.indexOf("#") >= 0) return json({ ok: false, error: "ruta" }, 400);
  const q = (body.query && typeof body.query === "object" ? body.query : {}) as Record<string, unknown>;
  let bodyStr = "";
  let bodyForm: FormData | URLSearchParams | null = null;
  if (method === "POST") {
    try {
      bodyStr = typeof body.data === "string" ? body.data : JSON.stringify(body.data ?? {});
    } catch {
      bodyStr = "{}";
    }
    
    try {
      const dj = (typeof body.data !== "string" ? body.data : null) as { _multipart?: unknown } | null;
      if (dj && dj._multipart && typeof dj._multipart === "object") {
        bodyForm = new FormData();
        const mm = dj._multipart as Record<string, unknown>;
        for (const k of Object.keys(mm).slice(0, 20)) bodyForm.set(k, String(mm[k] ?? "").slice(0, 8000));
        bodyStr = "";
      }
    } catch {
      /* */
    }
    if (bodyStr.length > 65536) return json({ ok: false, error: "cuerpo grande" }, 400);
  }
  let target = "";
  const headers: Record<string, string> = { Accept: "application/json" };
  try {
    if (rule.auth === "aws") {
      
      let cfg: { accessKey?: unknown; secretKey?: unknown; region?: unknown; sessionToken?: unknown } = {};
      try {
        cfg = JSON.parse(secret) as typeof cfg;
      } catch {
        return json({ ok: false, error: "sin-clave" }, 404);
      }
      const region = String(cfg.region || "").trim();
      const accessKey = String(cfg.accessKey || "");
      const sKey = String(cfg.secretKey || "");
      if (!/^[a-z0-9-]+$/.test(region) || !accessKey || !sKey) return json({ ok: false, error: "sin-clave" }, 404);
      const isList = rawPath.indexOf("/foundationModels") === 0;
      const host = isList ? "bedrock." + region + ".amazonaws.com" : "bedrock-runtime." + region + ".amazonaws.com";
      target = "https://" + host + rawPath;
      const qs = new URLSearchParams();
      for (const k of Object.keys(q).slice(0, 20)) qs.set(k, String(q[k] ?? "").slice(0, 500));
      const qstr = qs.toString();
      if (qstr) target += (target.indexOf("?") >= 0 ? "&" : "?") + qstr;
      const sig = await sigV4(target, region, accessKey, sKey, String(cfg.sessionToken || ""), method, method === "POST" ? bodyStr : "");
      for (const k of Object.keys(sig)) headers[k] = sig[k];
      headers["Content-Type"] = "application/json";
    } else if (p === "custom") {
      
      if (!(await callerIsAdmin(userClient, uid))) return json({ ok: false, error: "solo admin" }, 403);
      const base = String(q._base || "").replace(/\/+$/, "");
      const ckey = secret;
      if (!base || !ckey) return json({ ok: false, error: "sin-clave" }, 404);
      let u: URL;
      try {
        u = new URL(base + rawPath);
      } catch {
        return json({ ok: false, error: "ruta" }, 400);
      }
      if (u.protocol !== "https:" || privateHost(u.hostname) || badPath(u.pathname)) return json({ ok: false, error: "ruta" }, 400);
      target = u.toString();
      if (ckey) headers["Authorization"] = "Bearer " + ckey;
      headers["Content-Type"] = "application/json";
    } else if (p === "shopify") {
      
      const shop = String(q._shop || "").toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
      const host = /^[a-z0-9-]{1,63}\.myshopify\.com$/.test(shop) ? shop : "";
      if (!host || privateHost(host)) return json({ ok: false, error: "ruta" }, 400);
      target = "https://" + host + "/admin/api/2024-10" + rawPath;
      const qs = new URLSearchParams();
      for (const k of Object.keys(q).slice(0, 20)) {
        if (k === "_shop" || k === "_key" || k === "_base" || k === "_host" || k === "_mask" || k === "_b64" || k === "_auth" || k === "_text") continue;
        qs.set(k, String(q[k] ?? "").slice(0, 500));
      }
      const qstr = qs.toString();
      if (qstr) target += (target.indexOf("?") >= 0 ? "&" : "?") + qstr;
      headers["X-Shopify-Access-Token"] = secret;
      headers["Content-Type"] = "application/json";
    } else if (p === "woo") {
      
      if (!(await callerIsAdmin(userClient, uid))) return json({ ok: false, error: "solo admin" }, 403);
      const base = String(q._base || "").replace(/\/+$/, "");
      if (!base) return json({ ok: false, error: "sin-clave" }, 404);
      let u: URL;
      try {
        u = new URL(base.replace(/\/+$/, "") + "/wp-json/wc/v3" + rawPath);
      } catch {
        return json({ ok: false, error: "ruta" }, 400);
      }
      if (u.protocol !== "https:" || privateHost(u.hostname) || badPath(u.pathname)) return json({ ok: false, error: "ruta" }, 400);
      let ck: { key?: unknown; secret?: unknown } = {};
      try {
        ck = JSON.parse(secret) as typeof ck;
      } catch {
        return json({ ok: false, error: "sin-clave" }, 404);
      }
      const wkey = String(ck.key || "");
      const wsec = String(ck.secret || "");
      if (!wkey || !wsec) return json({ ok: false, error: "sin-clave" }, 404);
      target = u.toString();
      const qs = new URLSearchParams();
      for (const k of Object.keys(q).slice(0, 20)) {
        if (k === "_base" || k === "_key" || k === "_host" || k === "_mask" || k === "_b64" || k === "_auth" || k === "_text") continue;
        qs.set(k, String(q[k] ?? "").slice(0, 500));
      }
      const qstr = qs.toString();
      if (qstr) target += (target.indexOf("?") >= 0 ? "&" : "?") + qstr;
      try {
        headers["Authorization"] = "Basic " + btoa(wkey + ":" + wsec);
      } catch {
        return json({ ok: false, error: "ruta" }, 400);
      }
      headers["Content-Type"] = "application/json";
    } else {
      const wantHost = String(q._host || "");
      let host = rule.hosts.indexOf(wantHost) >= 0 ? wantHost : rule.hosts[0];
      
      if (p === "places" && !wantHost) {
        const rp = String(rawPath || "");
        const pick = rp.indexOf("/v1/places") === 0 ? "places.googleapis.com"
          : rp.indexOf("/v1:validateAddress") === 0 ? "addressvalidation.googleapis.com"
          : rp.indexOf("/v1:computeInsights") === 0 ? "areainsights.googleapis.com"
          : rp.indexOf("/v1/images:annotate") === 0 ? "vision.googleapis.com"
          : rp.indexOf("/youtube/v3/") === 0 ? "youtube.googleapis.com"
          : rp.indexOf("/maps/api/") === 0 ? "maps.googleapis.com"
          : "";
        if (pick && rule.hosts.indexOf(pick) >= 0) host = pick;
      }
      const okPath = rule.paths.some((pre) => rawPath === pre || rawPath.startsWith(pre.endsWith("/") ? pre : pre + "/") || pre === "/");
      if (!okPath) return json({ ok: false, error: "ruta" }, 400);
      target = "https://" + host + rawPath;
      const qs = new URLSearchParams();
      for (const k of Object.keys(q).slice(0, 20)) {
        if (k === "_shop" || k === "_key" || k === "_base" || k === "_host" || k === "_mask" || k === "_b64" || k === "_auth" || k === "_text") continue;
        qs.set(k, String(q[k] ?? "").slice(0, 500));
      }
      if (rule.auth === "keyparam") qs.set(rule.keyName || "key", secret);
      
      const authOv = String(q._auth || "");
      const eff: FetchAuth = (authOv === "bearer" || authOv === "raw" || authOv === "xapikey" || authOv === "key" || authOv === "basic") ? authOv as FetchAuth : rule.auth;
      if (eff === "basic") {
        try {
          headers["Authorization"] = "Basic " + btoa(secret + ":");
        } catch {
          headers["Authorization"] = "Basic " + secret;
        }
      }
      
      if (p === "places") qs.set("key", secret);
      if (eff === "bodykey") {
        try {
          const bj = (method === "POST" ? JSON.parse(bodyStr || "{}") : {}) as Record<string, unknown>;
          bj[rule.bodyKey || "private_key"] = secret;
          bodyStr = JSON.stringify(bj);
        } catch {
          /* */
        }
      }
      
      if (eff === "formkey") {
        try {
          const fj = (method === "POST" ? JSON.parse(bodyStr || "{}") : {}) as Record<string, unknown>;
          const fm = new URLSearchParams();
          for (const k of Object.keys(fj).slice(0, 20)) {
            if (k === "_form" || k === "_text") continue;
            fm.set(k, String(fj[k] ?? "").slice(0, 2000));
          }
          fm.set("key", secret);
          bodyForm = fm;
          bodyStr = "";
        } catch {
          /* */
        }
      }
      const qstr = qs.toString();
      if (qstr) target += (target.indexOf("?") >= 0 ? "&" : "?") + qstr;
      if (eff === "bearer") headers["Authorization"] = "Bearer " + secret;
      if (eff === "key") headers["Authorization"] = "Key " + secret;
      if (eff === "raw") headers["Authorization"] = secret;
      if (eff === "xapikey") headers["X-API-KEY"] = secret;
      if (eff === "xtoken") headers["X-token"] = secret;
      if (eff === "xiapikey") headers["xi-api-key"] = secret;
      if (eff === "googheader") headers["X-Goog-Api-Key"] = secret;
      
      if ((p === "places" || p === "google") && String(q._mask || "")) headers["X-Goog-FieldMask"] = stripCtl(String(q._mask || ""), 2000);
      if (p === "openrouter") {
        headers["HTTP-Referer"] = "https://mialike.os";
        headers["X-Title"] = "MiaLike OS";
      }
      if (p === "opencodego") {
        headers["x-opencode-session"] = "mialike-" + uid;
        headers["User-Agent"] = "MiaLike/1.0";
      }
      if (eff === "xkey") {
        headers["x-api-key"] = secret;
        headers["anthropic-version"] = "2023-06-01";
      }
      if (eff === "pathbearer") {
        
        target = "https://" + host + "/bot" + secret + rawPath;
        if (qstr) target += (target.indexOf("?") >= 0 ? "&" : "?") + qstr;
      }
      headers["Content-Type"] = "application/json";
    }
  } catch {
    return json({ ok: false, error: "ruta" }, 400);
  }
  const ctl = new AbortController();
  const to = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch(target, {
      method,
      headers: bodyForm ? (Object.keys(headers).filter((k) => k.toLowerCase() !== "content-type").reduce((o: Record<string, string>, k) => { o[k] = headers[k]; return o; }, {})) : headers,
      body: (method === "POST" ? (bodyForm || bodyStr) : undefined) as unknown as string,
      signal: ctl.signal,
      
      redirect: "manual",
    });
    
    if (r.status >= 300 && r.status < 400) {
      const loc = r.headers.get("location") || "";
      if (p === "places" && loc.indexOf("https://") === 0) {
        try {
          const u = new URL(loc);
          const hostOk = /(^|\.)googleusercontent\.com$/.test(u.hostname) && !privateHost(u.hostname);
          if (hostOk && !badPath(u.pathname)) {
            const r2 = await fetch(u.toString(), { headers: { Accept: "image/*" }, signal: ctl.signal, redirect: "manual" });
            if (r2.status >= 300 && r2.status < 400) return json({ ok: false, error: "redirect" }, 502);
            const buf2 = new Uint8Array(await r2.arrayBuffer());
            if (!r2.ok) return json({ ok: false, error: "HTTP " + r2.status }, 502);
            if (buf2.length > 2097152) return json({ ok: false, error: "imagen grande" }, 502);
            let bin2 = "";
            for (let i = 0; i < buf2.length; i += 8192) bin2 += String.fromCharCode.apply(null, buf2.subarray(i, i + 8192) as unknown as number[]);
            const mime2 = r2.headers.get("content-type") || "image/jpeg";
            return json({ ok: true, status: r2.status, b64: btoa(bin2), mime: mime2 });
          }
        } catch {
          /* */
        }
      }
      return json({ ok: false, error: "redirect" }, 502);
    }
    
    if (String(q._b64 || "") === "1") {
      const buf = new Uint8Array(await r.arrayBuffer());
      if (!r.ok) return json({ ok: false, error: "HTTP " + r.status }, 502);
      if (buf.length > 2097152) return json({ ok: false, error: "audio grande" }, 502);
      let bin = "";
      for (let i = 0; i < buf.length; i += 8192) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 8192) as unknown as number[]);
      const mime = r.headers.get("content-type") || "audio/mpeg";
      return json({ ok: true, status: r.status, b64: btoa(bin), mime });
    }
    
    const wantText = String(q._text || "") === "1";
    const txt = redactSecret(await r.text(), secret);
    if (txt.length > 524288) return json({ ok: false, error: "respuesta grande" }, 502);
    if (wantText) {
      if (!r.ok) return json({ ok: false, error: ("HTTP " + r.status + " · " + txt).slice(0, 220) }, 502);
      return json({ ok: true, status: r.status, text: txt });
    }
    let data: unknown = null;
    try {
      data = txt ? JSON.parse(txt) : null;
    } catch {
      
      return json({ ok: false, error: ("no-json HTTP " + r.status + " · " + redactSecret(txt.slice(0, 160), secret)).slice(0, 220) }, 502);
    }
      if (!r.ok) {
        const derr = (data && (data as { error?: { message?: unknown } }).error) || null;
        const det0 = (derr && String((derr as { message?: unknown }).message || "")) || "";
        
        const det = redactSecret(det0, secret);
        return json({ ok: false, error: ("HTTP " + r.status + (det ? " · " + det : "")).slice(0, 220) }, 502);
      }
    return json({ ok: true, status: r.status, data });
  } catch {
    return json({ ok: false, error: "no responde" }, 502);
  } finally {
    clearTimeout(to);
  }
}
