

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ZONES: Record<string, number> = { UT: 0, UTC: 0, GMT: 0, Z: 0, EST: -300, EDT: -240, CST: -360, CDT: -300, MST: -420, MDT: -360, PST: -480, PDT: -420 };
const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", euro: "€", copy: "©", reg: "®", trade: "™",
  laquo: "«", raquo: "»", iexcl: "¡", iquest: "¿", middot: "·", bull: "•", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
  aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", uuml: "ü", ntilde: "ñ", ccedil: "ç", agrave: "à", egrave: "è", ograve: "ò",
  Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú", Uuml: "Ü", Ntilde: "Ñ", Ccedil: "Ç",
};

export function bytesToBinary(b: Uint8Array): string {
  let out = "";
  for (let i = 0; i < b.length; i += 8192) out += String.fromCharCode(...b.subarray(i, i + 8192));
  return out;
}

export function binaryToBytes(s: string): Uint8Array {
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 0xff;
  return out;
}

function normCharset(cs?: string): string {
  let c = String(cs || "").trim().toLowerCase().replace(/^"|"$/g, "").replace(/\*.*$/, "");
  if (c === "utf8") c = "utf-8";
  if (c === "x-unknown" || c === "unknown-8bit" || c === "unknown") c = "";
  return c;
}

function legacyDecode(bytes: Uint8Array): string {
  try {
    return new TextDecoder("windows-1252").decode(bytes);
  } catch {
    return bytesToBinary(bytes);
  }
}

export function decodeBytes(bytes: Uint8Array, charset?: string): string {
  const cs = normCharset(charset);
  let text: string;
  if (!cs) {
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      text = legacyDecode(bytes);
    }
  } else {
    try {
      text = new TextDecoder(cs).decode(bytes);
    } catch {
      text = legacyDecode(bytes);
    }
  }
  return text.replace(/\uFFFD+$/, "");
}

export function base64ToBytes(s: string): Uint8Array {
  let t = s.replace(/[^A-Za-z0-9+/]/g, "");
  if (t.length % 4 === 1) t = t.slice(0, -1);
  while (t.length % 4) t += "=";
  try {
    return binaryToBytes(atob(t));
  } catch {
    return new Uint8Array(0);
  }
}

export function qpToBytes(s: string): Uint8Array {
  const lines = s.split(/\r?\n/);
  const out: number[] = [];
  for (let li = 0; li < lines.length; li++) {
    let line = lines[li];
    const sm = /=[ \t]*$/.exec(line);
    if (sm) line = line.slice(0, sm.index);
    else line = line.replace(/[ \t]+$/, "");
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === "=" && /^[0-9A-Fa-f]{2}$/.test(line.slice(i + 1, i + 3))) {
        out.push(parseInt(line.slice(i + 1, i + 3), 16));
        i += 2;
      } else out.push(line.charCodeAt(i) & 0xff);
    }
    if (!sm && li < lines.length - 1) out.push(10);
  }
  return Uint8Array.from(out);
}

export function decodeQuotedPrintable(s: string, charset?: string): string {
  return decodeBytes(qpToBytes(s), charset);
}

export function decodeBase64(s: string, charset?: string): string {
  return decodeBytes(base64ToBytes(s), charset);
}

export function decodeBody(body: string, cte: string, charset?: string): string {
  const e = String(cte || "").trim().toLowerCase();
  if (e === "base64") return decodeBytes(base64ToBytes(body), charset);
  if (e === "quoted-printable") return decodeBytes(qpToBytes(body), charset);
  return decodeBytes(binaryToBytes(body), charset);
}

function fixRaw8bit(v: string): string {
  if (/[^\u0000-\u00ff]/.test(v) || !/[\u0080-\u00ff]/.test(v)) return v;
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(binaryToBytes(v));
  } catch {
    return v;
  }
}

export function decodeEncodedWords(s: string): string {
  if (s.indexOf("=?") < 0) return s;
  const re = /=\?([^?\s*]+)(?:\*[^?\s]*)?\?([bBqQ])\?([^?\s]*)\?=/g;
  let out = "";
  let last = 0;
  let pendCs = "";
  let pend: number[] = [];
  const flush = (): void => {
    if (pend.length) out += decodeBytes(Uint8Array.from(pend), pendCs);
    pend = [];
    pendCs = "";
  };
  for (const m of s.matchAll(re)) {
    const idx = m.index ?? 0;
    const gap = s.slice(last, idx);
    const adjacent = pend.length > 0 && /^\s*$/.test(gap);
    if (!adjacent) {
      flush();
      out += gap;
    }
    const cs = m[1].toLowerCase();
    if (adjacent && cs !== pendCs) flush();
    pendCs = cs;
    const enc = m[3];
    const bytes = m[2].toLowerCase() === "b" ? base64ToBytes(enc) : qpToBytes(enc.replace(/_/g, " "));
    for (const b of bytes) pend.push(b);
    last = idx + m[0].length;
  }
  flush();
  return out + s.slice(last);
}

export function decodeHeader(v: string): string {
  return decodeEncodedWords(fixRaw8bit(v)).replace(/\s+/g, " ").trim();
}

export function unfoldHeaders(raw: string): string {
  return raw.replace(/\r?\n[ \t]+/g, " ");
}

export function parseHeaders(raw: string): Record<string, string> {
  const out = Object.create(null) as Record<string, string>;
  for (const line of unfoldHeaders(raw).split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i <= 0) continue;
    const name = line.slice(0, i).trim().toLowerCase();
    if (!/^[!-9;-~]+$/.test(name)) continue;
    if (!(name in out)) out[name] = line.slice(i + 1).trim();
  }
  return out;
}

export function splitMessage(raw: string): { header: string; body: string } {
  const lead = /^\r?\n/.exec(raw);
  if (lead) return { header: "", body: raw.slice(lead[0].length) };
  const m = /\r?\n\r?\n/.exec(raw);
  if (!m) return { header: raw, body: "" };
  return { header: raw.slice(0, m.index), body: raw.slice(m.index + m[0].length) };
}

function splitParams(v: string): string[] {
  const out: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < v.length; i++) {
    const c = v[i];
    if (c === "\\" && q) {
      cur += c + (v[i + 1] || "");
      i++;
      continue;
    }
    if (c === '"') q = !q;
    if (c === ";" && !q) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += c;
  }
  out.push(cur);
  return out;
}

export function parseContentType(v: string): { type: string; params: Record<string, string> } {
  const parts = splitParams(String(v || ""));
  const type = (parts[0] || "").trim().toLowerCase() || "text/plain";
  const params = Object.create(null) as Record<string, string>;
  for (const p of parts.slice(1)) {
    const i = p.indexOf("=");
    if (i < 0) continue;
    const k = p.slice(0, i).trim().toLowerCase();
    let val = p.slice(i + 1).trim();
    if (val.startsWith('"')) val = val.slice(1, val.length > 1 && val.endsWith('"') ? -1 : undefined).replace(/\\(.)/g, "$1");
    if (k) params[k] = val;
  }
  return { type, params };
}

export interface MailAddress {
  name: string;
  address: string;
}

const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export function isEmail(s: string): boolean {
  return typeof s === "string" && s.length <= 254 && EMAIL_RE.test(s) && s.indexOf("..") < 0;
}

export function splitAddressList(s: string): string[] {
  const out: string[] = [];
  let cur = "";
  let q = false;
  let ang = false;
  let cm = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "\\" && q) {
      cur += c + (s[i + 1] || "");
      i++;
      continue;
    }
    if (c === '"') q = !q;
    else if (!q) {
      if (c === "<") ang = true;
      else if (c === ">") ang = false;
      else if (c === "(") cm++;
      else if (c === ")" && cm > 0) cm--;
      else if (c === "," && !ang && cm === 0) {
        out.push(cur);
        cur = "";
        continue;
      }
    }
    cur += c;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

export function parseAddress(raw: string): MailAddress {
  const s = fixRaw8bit(String(raw || "")).trim();
  let q = false;
  let lt = -1;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "\\" && q) {
      i++;
      continue;
    }
    if (c === '"') q = !q;
    else if (c === "<" && !q) {
      lt = i;
      break;
    }
  }
  let name = "";
  let addr = "";
  if (lt >= 0) {
    const gt = s.indexOf(">", lt);
    addr = s.slice(lt + 1, gt < 0 ? undefined : gt);
    name = s.slice(0, lt);
  } else {
    const m = /[^\s<>()",;:]+@[^\s<>()",;:]+/.exec(s);
    if (!m) return { name: "", address: "" };
    addr = m[0];
    const c = /\(([^)]*)\)/.exec(s);
    name = c ? c[1] : "";
  }
  addr = addr.trim().replace(/^mailto:/i, "").replace(/\s+/g, "").toLowerCase();
  name = name.trim().replace(/^"([\s\S]*)"$/, "$1").replace(/\\(.)/g, "$1");
  name = decodeEncodedWords(name).replace(/\s+/g, " ").trim();
  if (name.toLowerCase() === addr) name = "";
  return { name, address: addr };
}

export function parseAddressList(raw: string): MailAddress[] {
  return splitAddressList(String(raw || "")).map(parseAddress).filter((a) => a.address);
}

export function parseMailDate(s: string): number {
  const t = String(s || "").trim();
  if (!t) return 0;
  const m = /(\d{1,2})[\s-]+([A-Za-z]{3})[A-Za-z]*[\s-]+(\d{2,4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(?:([+-]\d{4})|([A-Za-z]{1,5}))?/.exec(t);
  if (m) {
    const mon = MONTHS.findIndex((x) => x.toLowerCase() === m[2].toLowerCase());
    if (mon >= 0) {
      let y = parseInt(m[3], 10);
      if (m[3].length <= 2) y += y < 70 ? 2000 : 1900;
      let off = 0;
      if (m[7]) off = (m[7][0] === "-" ? -1 : 1) * (parseInt(m[7].slice(1, 3), 10) * 60 + parseInt(m[7].slice(3, 5), 10));
      else if (m[8]) off = ZONES[m[8].toUpperCase()] ?? 0;
      const ms = Date.UTC(y, mon, parseInt(m[1], 10), parseInt(m[4], 10), parseInt(m[5], 10), parseInt(m[6] || "0", 10)) - off * 60000;
      if (!isNaN(ms)) return ms;
    }
  }
  const f = Date.parse(t);
  return isNaN(f) ? 0 : f;
}

export function formatMailDate(ms: number): string {
  const d = new Date(ms);
  const p = (n: number): string => String(n).padStart(2, "0");
  return DAYS[d.getUTCDay()] + ", " + d.getUTCDate() + " " + MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear() + " " + p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) + ":" + p(d.getUTCSeconds()) + " +0000";
}

export function imapDate(ms: number): string {
  const d = new Date(ms);
  return d.getUTCDate() + "-" + MONTHS[d.getUTCMonth()] + "-" + d.getUTCFullYear();
}

function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[A-Za-z][A-Za-z0-9]*);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const cp = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      if (!isFinite(cp) || cp < 1 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) return "";
      return String.fromCodePoint(cp);
    }
    return ENTITIES[e] ?? m;
  });
}

export function htmlToText(html: string): string {
  let s = String(html || "");
  s = s.replace(/<(script|style|head)\b[\s\S]*?<\/\1\s*>/gi, " ").replace(/<(script|style)\b[\s\S]*$/i, " ");
  s = s.replace(/<!--[\s\S]*?-->/g, " ");
  s = s.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|tr|li|h[1-6]|table|blockquote)\s*>/gi, "\n");
  s = s.replace(/<[^>]*>/g, "").replace(/<[^>]*$/, "");
  return tidyText(decodeEntities(s).replace(/[ \t\u00a0]+/g, " "));
}

export function tidyText(s: string): string {
  return String(s || "")
    .replace(/\r\n?/g, "\n")
    .replace(/\0/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function makeSnippet(text: string, max = 180): string {
  return String(text || "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function splitMultipart(body: string, boundary: string): string[] {
  const delim = "--" + boundary;
  const parts: string[] = [];
  let cur: string[] | null = null;
  for (const line of body.split(/\r?\n/)) {
    if (line.startsWith(delim)) {
      const rest = line.slice(delim.length).trim();
      if (rest === "" || rest === "--") {
        if (cur) parts.push(cur.join("\n"));
        cur = rest === "" ? [] : null;
        continue;
      }
    }
    if (cur) cur.push(line);
  }
  if (cur) parts.push(cur.join("\n"));
  return parts;
}

interface Acc {
  plain: string;
  html: string;
}

function collect(h: Record<string, string>, body: string, depth: number, acc: Acc): void {
  const ct = parseContentType(h["content-type"] || "");
  if (ct.type.startsWith("multipart/")) {
    if (!ct.params.boundary || depth >= 6) return;
    for (const part of splitMultipart(body, ct.params.boundary)) {
      const sp = splitMessage(part);
      collect(parseHeaders(sp.header), sp.body, depth + 1, acc);
    }
    return;
  }
  if (/^\s*attachment/i.test(h["content-disposition"] || "")) return;
  if (ct.type === "text/plain" && !acc.plain.trim()) acc.plain = decodeBody(body, h["content-transfer-encoding"] || "", ct.params.charset);
  else if (ct.type === "text/html" && !acc.html.trim()) acc.html = decodeBody(body, h["content-transfer-encoding"] || "", ct.params.charset);
}

export function extractText(h: Record<string, string>, body: string): string {
  const acc: Acc = { plain: "", html: "" };
  collect(h, body, 0, acc);
  return acc.plain.trim() ? tidyText(acc.plain) : htmlToText(acc.html);
}

export interface ParsedMail {
  messageId: string;
  inReplyTo: string;
  from: string;
  fromName: string;
  to: string;
  subject: string;
  date: number;
  text: string;
  snippet: string;
}

export function parseMail(headerRaw: string, bodyRaw: string, internalDate = ""): ParsedMail {
  const h = parseHeaders(headerRaw);
  const from = parseAddress(h.from || "");
  const text = extractText(h, bodyRaw).slice(0, 6000);
  return {
    messageId: decodeHeader(h["message-id"] || "").replace(/\s+/g, ""),
    inReplyTo: decodeHeader(h["in-reply-to"] || "").replace(/\s+/g, ""),
    from: from.address,
    fromName: from.name,
    to: parseAddressList(h.to || "").map((a) => a.address).join(", "),
    subject: decodeHeader(h.subject || "").slice(0, 300),
    date: parseMailDate(h.date || "") || parseMailDate(internalDate),
    text,
    snippet: makeSnippet(text),
  };
}

export function encodeBase64Bytes(b: Uint8Array): string {
  return btoa(bytesToBinary(b));
}

export function wrapBase64(b64: string, width = 76): string {
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += width) lines.push(b64.slice(i, i + width));
  return lines.join("\r\n");
}

export function encodeHeaderText(s: string): string {
  const clean = String(s || "").replace(/[\r\n\0]+/g, " ").trim();
  if (/^[\x20-\x7e]*$/.test(clean)) return clean;
  const enc = new TextEncoder();
  const words: string[] = [];
  let chunk = "";
  let size = 0;
  for (const ch of clean) {
    const len = enc.encode(ch).length;
    if (size + len > 42) {
      words.push(chunk);
      chunk = "";
      size = 0;
    }
    chunk += ch;
    size += len;
  }
  if (chunk) words.push(chunk);
  return words.map((w) => "=?UTF-8?B?" + encodeBase64Bytes(enc.encode(w)) + "?=").join("\r\n ");
}

export function formatAddress(name: string, addr: string): string {
  const n = String(name || "").replace(/[\r\n\0]+/g, " ").trim();
  if (!n) return addr;
  if (/^[\x20-\x7e]*$/.test(n)) return '"' + n.replace(/(["\\])/g, "\\$1") + '" <' + addr + ">";
  return encodeHeaderText(n) + " <" + addr + ">";
}

export function encodeQuotedPrintable(text: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  for (const line of String(text || "").replace(/\r\n|\r/g, "\n").split("\n")) {
    const b = enc.encode(line);
    const toks: string[] = [];
    for (let i = 0; i < b.length; i++) {
      const c = b[i];
      const tail = (c === 32 || c === 9) && i === b.length - 1;
      if (c === 61 || (c < 32 && c !== 9) || c > 126 || tail) toks.push("=" + c.toString(16).toUpperCase().padStart(2, "0"));
      else toks.push(String.fromCharCode(c));
    }
    let cur = "";
    for (const t of toks) {
      if (cur.length + t.length > 75) {
        out.push(cur + "=");
        cur = "";
      }
      cur += t;
    }
    out.push(cur);
  }
  return out.join("\r\n");
}

export function encodeBodyPart(text: string): { cte: "quoted-printable" | "base64"; body: string } {
  const norm = String(text || "").replace(/\r\n|\r|\n/g, "\r\n");
  const bytes = new TextEncoder().encode(norm);
  let hi = 0;
  for (const c of bytes) if (c > 127) hi++;
  if (hi * 3 > bytes.length) return { cte: "base64", body: wrapBase64(encodeBase64Bytes(bytes)) };
  return { cte: "quoted-printable", body: encodeQuotedPrintable(norm) };
}

export interface BuildMailOpts {
  from: string;
  fromName?: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  messageId: string;
  dateMs: number;
  boundary: string;
}

const oneLine = (s: string): string => String(s || "").replace(/[\r\n\0]+/g, " ").trim();

export function buildMessage(o: BuildMailOpts): string {
  const head = ["Date: " + formatMailDate(o.dateMs), "From: " + formatAddress(o.fromName || "", oneLine(o.from)), "To: " + oneLine(o.to)];
  if (o.replyTo) head.push("Reply-To: " + oneLine(o.replyTo));
  head.push("Subject: " + encodeHeaderText(o.subject), "Message-ID: " + oneLine(o.messageId), "MIME-Version: 1.0");
  const t = encodeBodyPart(o.text);
  if (!o.html) {
    head.push("Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: " + t.cte);
    return head.join("\r\n") + "\r\n\r\n" + t.body + "\r\n";
  }
  const h = encodeBodyPart(o.html);
  const b = o.boundary.replace(/[^A-Za-z0-9'()+_,./:=?-]/g, "");
  head.push('Content-Type: multipart/alternative; boundary="' + b + '"');
  return (
    head.join("\r\n") + "\r\n\r\n" +
    "--" + b + "\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: " + t.cte + "\r\n\r\n" + t.body + "\r\n" +
    "--" + b + "\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: " + h.cte + "\r\n\r\n" + h.body + "\r\n" +
    "--" + b + "--\r\n"
  );
}

export function dotStuff(msg: string): string {
  const s = String(msg || "").replace(/\r\n|\r|\n/g, "\r\n").replace(/(^|\r\n)\./g, "$1..");
  return s.endsWith("\r\n") ? s : s + "\r\n";
}

export function dotUnstuff(raw: string): string {
  const out: string[] = [];
  for (const l of String(raw || "").split(/\r?\n/)) {
    if (l === ".") break;
    out.push(l.startsWith("..") ? l.slice(1) : l);
  }
  return out.join("\r\n");
}

export interface ImapFetchItem {
  seq: number;
  uid: string;
  internalDate: string;
  header: Uint8Array | null;
  text: Uint8Array | null;
}

export function parseImapSearch(raw: string): number[] {
  const out: number[] = [];
  for (const m of String(raw || "").matchAll(/^\* SEARCH((?: \d+)*)\s*$/gm)) for (const n of m[1].trim().split(" ")) if (n) out.push(parseInt(n, 10));
  return out;
}

export function parseImapFetch(buf: Uint8Array): ImapFetchItem[] {
  const n = buf.length;
  const items: ImapFetchItem[] = [];
  const lf = (from: number): number => {
    const i = buf.indexOf(10, from);
    return i < 0 ? n : i;
  };
  const literalLen = (a: number, b: number): number => {
    const m = /\{(\d+)\+?\}\r?$/.exec(bytesToBinary(buf.subarray(a, b)));
    return m ? parseInt(m[1], 10) : -1;
  };
  const readItem = (seq: number, start: number): { item: ImapFetchItem; end: number } => {
    const item: ImapFetchItem = { seq, uid: "", internalDate: "", header: null, text: null };
    let i = start;
    const skipSp = (): void => {
      while (i < n && buf[i] === 32) i++;
    };
    for (;;) {
      skipSp();
      if (i >= n || buf[i] === 13 || buf[i] === 10) break;
      if (buf[i] === 41) {
        i++;
        break;
      }
      const ks = i;
      while (i < n && buf[i] !== 32 && buf[i] !== 41 && buf[i] !== 13 && buf[i] !== 10) {
        if (buf[i] === 91) {
          const c = buf.indexOf(93, i);
          i = c < 0 ? n : c + 1;
        } else i++;
      }
      const key = bytesToBinary(buf.subarray(ks, i)).toUpperCase();
      skipSp();
      let val: Uint8Array = new Uint8Array(0);
      const c0 = buf[i];
      if (c0 === 123) {
        const close = buf.indexOf(125, i);
        const len = close < 0 ? 0 : parseInt(bytesToBinary(buf.subarray(i + 1, close)), 10) || 0;
        i = close < 0 ? n : close + 1;
        if (buf[i] === 13) i++;
        if (buf[i] === 10) i++;
        val = buf.subarray(i, Math.min(n, i + len));
        i += len;
      } else if (c0 === 34) {
        i++;
        const qs: number[] = [];
        while (i < n && buf[i] !== 34) {
          if (buf[i] === 92 && i + 1 < n) i++;
          qs.push(buf[i]);
          i++;
        }
        i++;
        val = Uint8Array.from(qs);
      } else if (c0 === 40) {
        let depth = 0;
        while (i < n) {
          const c = buf[i];
          if (c === 34) {
            i++;
            while (i < n && buf[i] !== 34) i += buf[i] === 92 ? 2 : 1;
          } else if (c === 40) depth++;
          else if (c === 41 && --depth === 0) {
            i++;
            break;
          }
          i++;
        }
      } else {
        const as = i;
        while (i < n && buf[i] !== 32 && buf[i] !== 41 && buf[i] !== 13 && buf[i] !== 10) i++;
        const atom = buf.subarray(as, i);
        val = bytesToBinary(atom).toUpperCase() === "NIL" ? new Uint8Array(0) : atom;
      }
      if (key === "UID") item.uid = bytesToBinary(val);
      else if (key === "INTERNALDATE") item.internalDate = bytesToBinary(val);
      else if (key.startsWith("BODY[HEADER") || key === "RFC822.HEADER") item.header = val;
      else if (key.startsWith("BODY[TEXT") || key === "RFC822.TEXT") item.text = val;
    }
    return { item, end: i };
  };

  let p = 0;
  while (p < n) {
    const eol = lf(p);
    const m = /^\* (\d+) FETCH \(/.exec(bytesToBinary(buf.subarray(p, Math.min(eol, p + 48))));
    if (m) {
      const r = readItem(parseInt(m[1], 10), p + m[0].length);
      items.push(r.item);
      p = lf(r.end) + 1;
      continue;
    }
    let e = eol;
    for (;;) {
      const len = literalLen(p, e);
      if (len < 0) break;
      p = e + 1 + len;
      e = lf(p);
    }
    p = e + 1;
  }
  return items;
}
