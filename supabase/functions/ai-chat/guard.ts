

function quadParts(s: string): number[] | null {
  const parts = s.split(".");
  if (parts.length !== 4) return null;
  const out: number[] = [];
  for (const x of parts) {
    if (!/^(0[xX][0-9a-fA-F]+|0[0-7]*|[0-9]+)$/.test(x)) return null;
    let n: number;
    if (/^0[xX]/.test(x)) n = parseInt(x, 16);
    else if (/^0[0-9]+$/.test(x)) {
      if (/[89]/.test(x)) return null;
      n = parseInt(x, 8);
    } else n = parseInt(x, 10);
    if (!isFinite(n) || n < 0 || n > 255) return null;
    out.push(n);
  }
  return out;
}

function v4blocked(a: number, b: number): boolean {
  return a === 0 || a === 10 || a === 127 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254) || a >= 224;
}

export function privateHost(h: string): boolean {
  let s = String(h || "").toLowerCase().replace(/\.+$/, "");
  if (!s) return true;
  
  if (s.startsWith("[") && s.endsWith("]")) s = s.slice(1, -1);
  if (/[\s@#?\/\\]/.test(s)) return true;
  if (s.indexOf(".") < 0 && s.indexOf(":") < 0) return true;
  if (s === "localhost" || s === "metadata.google.internal" || s === "metadata.goog") return true;
  if (s.endsWith(".local") || s.endsWith(".internal") || s.endsWith(".localhost") || s.endsWith(".invalid") || s.endsWith(".test") || s.endsWith(".lan") || s.endsWith(".home") || s.endsWith(".corp")) return true;
  if (s.indexOf(":") >= 0) {
    if (s === "::" || s === "::1" || s === "0:0:0:0:0:0:0:0" || s === "0:0:0:0:0:0:0:1") return true;
    if (/^fe[89ab]/i.test(s)) return true;
    if (/^fe[c-f]/i.test(s)) return true;
    if (/^fc/i.test(s) || /^fd/i.test(s)) return true;
    if (/^ff/i.test(s)) return true;
    const tail = s.slice(s.lastIndexOf(":") + 1);
    if (tail.indexOf(".") >= 0) {
      const q = quadParts(tail);
      if (!q) return true;
      if (v4blocked(q[0], q[1])) return true;
    }
    return false;
  }
  if (/^[0-9]+$/.test(s)) return true;
  if (/^[0-9a-fA-F.x]+$/.test(s)) {
    
    const q = quadParts(s);
    if (!q) return true;
    return v4blocked(q[0], q[1]);
  }
  
  return false;
}

export function badPath(p: string): boolean {
  let s = String(p || "");
  for (let i = 0; i < 3; i++) {
    try {
      const d = decodeURIComponent(s);
      if (d === s) break;
      s = d;
    } catch {
      break;
    }
  }
  const t = s.toLowerCase();
  if (t.indexOf("..") >= 0) return true;
  if (t.indexOf("\\") >= 0) return true;
  if (/[\x00-\x1f\x7f]/.test(t)) return true;
  return false;
}

export function stripCtl(s: string, max: number): string {
  return String(s || "").replace(/[\r\n]/g, " ").slice(0, max);
}

export function redactSecret(text: string, secret: string): string {
  try {
    const t = String(text || "");
    const k = String(secret || "");
    if (!t || !k || k.length < 4) return t;
    return t.split(k).join("[KEY]");
  } catch {
    return String(text || "");
  }
}
