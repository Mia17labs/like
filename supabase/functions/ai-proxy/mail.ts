
import { privateHost, redactSecret } from "./guard.ts";
import { json } from "./http.ts";
import type { Db } from "./util.ts";
import {
  buildMessage,
  bytesToBinary,
  dotStuff,
  dotUnstuff,
  encodeBase64Bytes,
  imapDate,
  isEmail,
  parseImapFetch,
  parseImapSearch,
  parseMail,
  parseMailDate,
  splitMessage,
} from "./mime.ts";

const OP_MS = 15000;
const MAX_RAW = 8 * 1024 * 1024;
const SMTP_PORTS = [465, 2465];
const IMAP_PORTS = [993];
const POP3_PORTS = [995];
const EHLO_NAME = "mialike.com";

interface SmtpCfg {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  fromName: string;
}
interface InCfg {
  proto: "imap" | "pop3";
  host: string;
  port: number;
  user: string;
  pass: string;
}
interface MailCfg {
  smtp: SmtpCfg | null;
  inb: InCfg | null;
}
interface MailMsg {
  id: string;
  uid: string;
  from: string;
  fromName: string;
  to: string;
  subject: string;
  date: number;
  text: string;
  snippet: string;
  inReplyTo: string;
}

const enc = new TextEncoder();
const NO_CTL = (s: string): boolean => !/[\0\r\n]/.test(s);

interface Stage {
  k: string;
  ok: boolean;
  ms: number;
  info?: string;
}
type StageRep = (k: string, ok: boolean, start: number, info?: string) => void;
function sec(s: string, max = 120): string {
  return s.replace(/\s+/g, " ").slice(0, max);
}
function stageTrack(pass: string, stages: Stage[]): StageRep {
  return (k, ok, start, info) => {
    stages.push({ k, ok, ms: Math.max(1, Date.now() - start), ...(info === undefined ? {} : { info: sec(redactSecret(info, pass)) }) });
  };
}

async function step<T>(rep: StageRep | undefined, k: string, start: number, pass: string, fn: () => Promise<T>, info?: (r: T) => string | undefined): Promise<T> {
  try {
    const r = await fn();
    if (rep) rep(k, true, start, info ? info(r) : typeof r === "string" ? r : undefined);
    return r;
  } catch (e) {
    rep?.(k, false, start, errText(e, pass));
    throw e;
  }
}

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}

function readPort(v: unknown, def: number): number {
  if (v === undefined || v === null || v === "") return def;
  const n = typeof v === "number" ? v : parseInt(String(v), 10);
  return isFinite(n) ? n : -1;
}

function readSmtp(v: unknown): SmtpCfg | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const host = str(o.host, 253).trim().toLowerCase();
  const user = str(o.user, 254).trim();
  
  const pass = str(o.pass, 512).trim();
  if (!host || !user || !pass || !NO_CTL(user) || !NO_CTL(pass)) return null;
  return { host, port: readPort(o.port, 465), user, pass, from: str(o.from, 254).trim().toLowerCase(), fromName: str(o.fromName, 100).replace(/[\r\n\0]+/g, " ").trim() };
}

function readIn(v: unknown): InCfg | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const proto = o.proto === "imap" || o.proto === "pop3" ? o.proto : null;
  const host = str(o.host, 253).trim().toLowerCase();
  const user = str(o.user, 254).trim();
  const pass = str(o.pass, 512).trim();
  if (!proto || !host || !user || !pass || !NO_CTL(user) || !NO_CTL(pass)) return null;
  return { proto, host, port: readPort(o.port, proto === "imap" ? 993 : 995), user, pass };
}

function parseCfg(secret: string): MailCfg | null {
  let o: unknown;
  try {
    o = JSON.parse(secret);
  } catch {
    return null;
  }
  if (!o || typeof o !== "object") return null;
  const r = o as Record<string, unknown>;
  const smtp = readSmtp(r.smtp);
  const inb = readIn(r.in);
  return smtp || inb ? { smtp, inb } : null;
}

function targetOk(host: string, port: number, ports: number[]): boolean {
  return /^[a-z0-9.-]{3,253}$/i.test(host) && !privateHost(host) && ports.indexOf(port) >= 0;
}

function raceTimeout<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  let t: number | undefined;
  const timer = new Promise<T>((res) => {
    t = setTimeout(() => res(fallback), ms);
  });
  return Promise.race([p, timer]).finally(() => clearTimeout(t));
}

async function resolvesPrivate(host: string): Promise<{ priv: boolean; answers: number }> {
  let answers = 0;
  for (const t of ["A", "AAAA"] as const) {
    try {
      const ips = await raceTimeout(Deno.resolveDns(host, t), 3000, [] as string[]);
      answers += ips.length;
      if (ips.some((ip) => privateHost(ip))) return { priv: true, answers };
    } catch {
      /* */
    }
  }
  return { priv: false, answers };
}

class Conn {
  private buf = new Uint8Array(65536);
  private s = 0;
  private e = 0;
  constructor(private readonly tls: Deno.TlsConn) {}

  private async fill(): Promise<void> {
    if (this.e + 16384 > this.buf.length) {
      const live = this.e - this.s;
      const next = live + 16384 > this.buf.length / 2 ? new Uint8Array(Math.max(this.buf.length * 2, live + 32768)) : this.buf;
      next.set(this.buf.subarray(this.s, this.e), 0);
      this.buf = next;
      this.s = 0;
      this.e = live;
    }
    const n = await this.tls.read(this.buf.subarray(this.e, this.e + 16384));
    if (n === null) throw new Error("conexión cerrada por el servidor");
    this.e += n;
    if (this.e - this.s > MAX_RAW) throw new Error("respuesta demasiado grande");
  }

  
  async readLineBytes(): Promise<Uint8Array> {
    let scanned = 0;
    for (;;) {
      const view = this.buf.subarray(this.s, this.e);
      const i = view.indexOf(10, scanned);
      if (i >= 0) {
        const line = view.slice(0, i + 1);
        this.s += i + 1;
        return line;
      }
      scanned = view.length;
      await this.fill();
    }
  }

  async readLine(): Promise<string> {
    return bytesToBinary(await this.readLineBytes()).replace(/\r?\n$/, "");
  }

  async readBytes(n: number): Promise<Uint8Array> {
    while (this.e - this.s < n) await this.fill();
    const out = this.buf.slice(this.s, this.s + n);
    this.s += n;
    return out;
  }

  async write(data: string | Uint8Array): Promise<void> {
    const b = typeof data === "string" ? enc.encode(data) : data;
    let off = 0;
    while (off < b.length) off += await this.tls.write(b.subarray(off));
  }
}

async function session<T>(host: string, port: number, fn: (c: Conn) => Promise<T>, early?: StageRep): Promise<T> {
  const h: { tls: Deno.TlsConn | null; late: boolean } = { tls: null, late: false };
  let timer: number | undefined;
  const killer = new Promise<never>((_, rej) => {
    timer = setTimeout(() => {
      h.late = true;
      try {
        h.tls?.close();
      } catch {
        /* */
      }
      rej(new Error("tiempo agotado"));
    }, OP_MS);
  });
  const work = (async (): Promise<T> => {
    const d0 = Date.now();
    const dns = await resolvesPrivate(host);
    if (early) {
      early("dns", !dns.priv && dns.answers > 0, d0, dns.priv ? "host interno — bloqueado" : dns.answers > 0 ? dns.answers + " respuesta(s) A/AAAA" : "sin respuesta A/AAAA");
    }
    if (dns.priv) throw new Error("host/puerto no permitido");
    const t0 = Date.now();
    let tls: Deno.TlsConn;
    try {
      tls = await Deno.connectTls({ hostname: host, port });
    } catch (e) {
      early?.("tls", false, t0, "TLS/conexión: " + String(e));
      throw e;
    }
    early?.("tls", true, t0, "TLS establecido");
    h.tls = tls;
    if (h.late) {
      tls.close();
      throw new Error("tiempo agotado");
    }
    return await fn(new Conn(tls));
  })();
  work.catch(() => {});
  try {
    return await Promise.race([work, killer]);
  } finally {
    clearTimeout(timer);
    try {
      h.tls?.close();
    } catch {
      /* */
    }
  }
}

function errText(e: unknown, pass: string): string {
  const m = e instanceof Error ? e.message : String(e);
  return redactSecret(m, pass).replace(/\s+/g, " ").slice(0, 300);
}

interface SmtpReply {
  code: number;
  lines: string[];
}

async function smtpReply(c: Conn): Promise<SmtpReply> {
  const lines: string[] = [];
  for (;;) {
    const l = await c.readLine();
    lines.push(l);
    if (!/^\d{3}-/.test(l)) {
      const code = parseInt(l.slice(0, 3), 10);
      return { code: isNaN(code) ? 0 : code, lines };
    }
    if (lines.length > 100) throw new Error("respuesta SMTP inválida");
  }
}

const replyText = (r: SmtpReply): string => r.lines.map((l) => l.replace(/^\d{3}[- ]?/, "")).join(" ");

async function smtpSend(c: Conn, line: string): Promise<SmtpReply> {
  await c.write(line + "\r\n");
  return smtpReply(c);
}

function need(r: SmtpReply, codes: number[], pass: string): SmtpReply {
  if (codes.indexOf(r.code) < 0) throw new Error(redactSecret(r.code + " " + replyText(r), pass));
  return r;
}

async function smtpLogin(c: Conn, cfg: SmtpCfg, rep?: StageRep): Promise<void> {
  await step(rep, "saludo", Date.now(), cfg.pass, async () => {
    return "banner " + replyText(need(await smtpReply(c), [220], cfg.pass));
  });
  const mechs = await step(
    rep,
    "ehlo",
    Date.now(),
    cfg.pass,
    async (): Promise<{ plain: boolean; login: boolean }> => {
      const ehlo = need(await smtpSend(c, "EHLO " + EHLO_NAME), [250], cfg.pass);
      const l = ehlo.lines.map((line) => line.replace(/^\d{3}[- ]?/, "").toUpperCase()).filter((line) => line.startsWith("AUTH")).join(" ").replace(/=/g, " ").split(/\s+/);
      return Promise.resolve({ plain: l.indexOf("PLAIN") >= 0, login: l.indexOf("LOGIN") >= 0 });
    },
    (m) => "AUTH: " + ([m.plain ? "PLAIN" : "", m.login ? "LOGIN" : ""].filter(Boolean).join(", ") || "sin mecanismo anuciado"),
  );
  await step(rep, "acceso", Date.now(), cfg.pass, async () => {
    const b64 = (s: string): string => encodeBase64Bytes(enc.encode(s));
    if (mechs.plain || !mechs.login) {
      const plain = b64("\0" + cfg.user + "\0" + cfg.pass);
      let r = await smtpSend(c, "AUTH PLAIN " + plain);
      if (r.code === 334) r = await smtpSend(c, plain);
      if (r.code === 235) return "autenticado (PLAIN)";
      if (!mechs.login || r.code === 535) need(r, [235], cfg.pass);
    }
    need(await smtpSend(c, "AUTH LOGIN"), [334], cfg.pass);
    need(await smtpSend(c, b64(cfg.user)), [334], cfg.pass);
    need(await smtpSend(c, b64(cfg.pass)), [235], cfg.pass);
    return "autenticado (LOGIN)";
  }, () => "autenticado");
}

async function smtpQuit(c: Conn): Promise<void> {
  try {
    await c.write("QUIT\r\n");
  } catch {
    /* */
  }
}

async function smtpTest(cfg: SmtpCfg): Promise<{ ok: boolean; error?: string; stages?: Stage[] }> {
  if (!targetOk(cfg.host, cfg.port, SMTP_PORTS)) return { ok: false, error: "host/puerto no permitido" };
  const stages: Stage[] = [];
  const rep = stageTrack(cfg.pass, stages);
  try {
    await session(
      cfg.host,
      cfg.port,
      async (c) => {
        await smtpLogin(c, cfg, rep);
        await smtpQuit(c);
        rep("cierre", true, Date.now(), "sesión cerrada (QUIT)");
      },
      rep,
    );
    return { ok: true, stages };
  } catch (e) {
    return { ok: false, error: errText(e, cfg.pass), stages };
  }
}

interface ImapResp {
  status: string;
  text: string;
  raw: Uint8Array;
}

function concat(parts: Uint8Array[]): Uint8Array {
  let n = 0;
  for (const p of parts) n += p.length;
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

class Imap {
  private n = 0;
  constructor(private readonly c: Conn) {}

  
  async run(cmd: string, literal?: Uint8Array): Promise<ImapResp> {
    const tag = "a" + ++this.n;
    await this.c.write(tag + " " + cmd + "\r\n");
    if (literal) {
      const cont = await this.c.readLine();
      if (!cont.startsWith("+")) throw new Error(cont.slice(0, 200));
      await this.c.write(concat([literal, enc.encode("\r\n")]));
    }
    const parts: Uint8Array[] = [];
    let total = 0;
    let fresh = true;
    for (;;) {
      const lb = await this.c.readLineBytes();
      const line = bytesToBinary(lb);
      total += lb.length;
      if (fresh && line.startsWith(tag + " ")) {
        const m = /^\S+ (OK|NO|BAD)\b\s*(.*?)\r?\n?$/i.exec(line);
        return { status: m ? m[1].toUpperCase() : "BAD", text: m ? m[2] : line.trim(), raw: concat(parts) };
      }
      parts.push(lb);
      const lm = /\{(\d+)\+?\}\r?\n$/.exec(line);
      if (lm) {
        const len = parseInt(lm[1], 10);
        total += len;
        if (total > MAX_RAW) throw new Error("respuesta demasiado grande");
        parts.push(await this.c.readBytes(len));
        fresh = false;
      } else fresh = true;
      if (total > MAX_RAW) throw new Error("respuesta demasiado grande");
    }
  }

  async ok(cmd: string, pass: string, literal?: Uint8Array): Promise<ImapResp> {
    const r = await this.run(cmd, literal);
    if (r.status !== "OK") throw new Error(redactSecret(r.status + " " + r.text, pass));
    return r;
  }
}

const imapQuote = (s: string): string => '"' + s.replace(/(["\\])/g, "\\$1") + '"';
const printable = (s: string): boolean => /^[\x20-\x7e]*$/.test(s);

async function imapOpen(c: Conn, cfg: InCfg, rep?: StageRep): Promise<{ im: Imap; exists: number }> {
  await step(rep, "saludo", Date.now(), cfg.pass, async () => {
    const g = await c.readLine();
    if (!/^\* (OK|PREAUTH)\b/i.test(g)) throw new Error(redactSecret(g.slice(0, 200), cfg.pass));
    return g;
  });
  if (!printable(cfg.user)) throw new Error("usuario IMAP con caracteres no soportados");
  const im = new Imap(c);
  await step(rep, "acceso", Date.now(), cfg.pass, async () => {
    if (printable(cfg.pass)) return (await im.ok("LOGIN " + imapQuote(cfg.user) + " " + imapQuote(cfg.pass), cfg.pass)).text;
    const pb = enc.encode(cfg.pass);
    return (await im.ok("LOGIN " + imapQuote(cfg.user) + " {" + pb.length + "}", cfg.pass, pb)).text;
  }, () => "LOGIN aceptado");
  return await step(
    rep,
    "caja",
    Date.now(),
    cfg.pass,
    async () => {
      const ex = await im.ok("EXAMINE INBOX", cfg.pass);
      let n = 0;
      for (const m of bytesToBinary(ex.raw).matchAll(/^\* (\d+) EXISTS\s*$/gm)) n = parseInt(m[1], 10);
      return { im, exists: n };
    },
    (x) => "INBOX en modo lectura · " + x.exists + " mensajes",
  );
}

async function imapQuit(im: Imap): Promise<void> {
  try {
    await im.run("LOGOUT");
  } catch {
    /* */
  }
}

class Pop3 {
  constructor(private readonly c: Conn) {}

  
  async cmd(line: string | null): Promise<string> {
    if (line) await this.c.write(line + "\r\n");
    return this.c.readLine();
  }

  async okCmd(line: string | null, pass: string): Promise<string> {
    const l = await this.cmd(line);
    if (!l.startsWith("+OK")) throw new Error(redactSecret(l.slice(0, 200), pass));
    return l;
  }

  
  async multi(): Promise<string> {
    let raw = "";
    for (;;) {
      const l = await this.c.readLine();
      raw += l + "\r\n";
      if (l === ".") return dotUnstuff(raw);
      if (raw.length > MAX_RAW) throw new Error("respuesta demasiado grande");
    }
  }
}

async function pop3Open(c: Conn, cfg: InCfg, rep?: StageRep): Promise<{ p: Pop3; count: number }> {
  const p = new Pop3(c);
  await step(rep, "saludo", Date.now(), cfg.pass, () => p.okCmd(null, cfg.pass));
  await step(rep, "acceso", Date.now(), cfg.pass, async () => {
    await p.okCmd("USER " + cfg.user, cfg.pass);
    await p.okCmd("PASS " + cfg.pass, cfg.pass);
    return "accedido (USER/PASS)";
  }, () => "accedido");
  const count = await step(
    rep,
    "caja",
    Date.now(),
    cfg.pass,
    async () => {
      const st = await p.okCmd("STAT", cfg.pass);
      const m = /^\+OK\s+(\d+)/.exec(st);
      return m ? parseInt(m[1], 10) : 0;
    },
    (n) => "correo · " + n + " mensajes",
  );
  return { p, count };
}

async function pop3Quit(p: Pop3): Promise<void> {
  try {
    await p.cmd("QUIT");
  } catch {
    /* */
  }
}

function toMsg(proto: string, uid: string, header: string, body: string, internalDate: string): MailMsg {
  const p = parseMail(header, body, internalDate);
  return {
    id: p.messageId || proto + ":" + uid,
    uid,
    from: p.from,
    fromName: p.fromName,
    to: p.to,
    subject: p.subject,
    date: p.date,
    text: p.text,
    snippet: p.snippet,
    inReplyTo: p.inReplyTo,
  };
}

const FETCH_ITEMS =
  "(UID INTERNALDATE BODY.PEEK[HEADER.FIELDS (FROM TO SUBJECT DATE MESSAGE-ID IN-REPLY-TO CONTENT-TYPE CONTENT-TRANSFER-ENCODING)] BODY.PEEK[TEXT]<0.24000>)";

async function imapFetch(cfg: InCfg, limit: number, since: number): Promise<MailMsg[]> {
  return session(cfg.host, cfg.port, async (c) => {
    const { im, exists } = await imapOpen(c, cfg);
    if (!exists) {
      await imapQuit(im);
      return [];
    }
    let cmd: string;
    if (since > 0) {
      const s = await im.ok("UID SEARCH SINCE " + imapDate(since - 86400000), cfg.pass);
      const uids = parseImapSearch(bytesToBinary(s.raw)).slice(-limit);
      if (!uids.length) {
        await imapQuit(im);
        return [];
      }
      cmd = "UID FETCH " + uids.join(",") + " " + FETCH_ITEMS;
    } else cmd = "FETCH " + Math.max(1, exists - limit + 1) + ":" + exists + " " + FETCH_ITEMS;
    const r = await im.ok(cmd, cfg.pass);
    await imapQuit(im);
    const out: Array<{ m: MailMsg; arrival: number }> = [];
    for (const it of parseImapFetch(r.raw)) {
      const uid = it.uid || String(it.seq);
      const m = toMsg("imap", uid, bytesToBinary(it.header || new Uint8Array(0)), bytesToBinary(it.text || new Uint8Array(0)), it.internalDate);
      out.push({ m, arrival: parseMailDate(it.internalDate) || m.date });
    }
    return out.filter((x) => since <= 0 || x.arrival >= since).map((x) => x.m);
  });
}

async function pop3Fetch(cfg: InCfg, limit: number, since: number): Promise<MailMsg[]> {
  return session(cfg.host, cfg.port, async (c) => {
    const { p, count } = await pop3Open(c, cfg);
    if (!count) {
      await pop3Quit(p);
      return [];
    }
    const uidl = new Map<number, string>();
    const ul = await p.cmd("UIDL");
    if (ul.startsWith("+OK")) {
      for (const l of (await p.multi()).split(/\r?\n/)) {
        const m = /^(\d+)\s+(\S+)/.exec(l);
        if (m) uidl.set(parseInt(m[1], 10), m[2]);
      }
    }
    const out: MailMsg[] = [];
    for (let n = count; n >= Math.max(1, count - limit + 1); n--) {
      const t = await p.cmd("TOP " + n + " 200");
      if (!t.startsWith("+OK")) continue;
      const sp = splitMessage(await p.multi());
      out.push(toMsg("pop3", uidl.get(n) || String(n), sp.header, sp.body, ""));
    }
    await pop3Quit(p);
    return out.filter((m) => since <= 0 || m.date >= since);
  });
}

async function inTest(cfg: InCfg): Promise<{ ok: boolean; proto: string; count?: number; error?: string; stages?: Stage[] }> {
  const ports = cfg.proto === "imap" ? IMAP_PORTS : POP3_PORTS;
  if (!targetOk(cfg.host, cfg.port, ports)) return { ok: false, proto: cfg.proto, error: "host/puerto no permitido" };
  const stages: Stage[] = [];
  const rep = stageTrack(cfg.pass, stages);
  try {
    const count = await session(
      cfg.host,
      cfg.port,
      async (c) => {
        if (cfg.proto === "imap") {
          const { im, exists } = await imapOpen(c, cfg, rep);
          await imapQuit(im);
          rep("cierre", true, Date.now(), "sesión cerrada (LOGOUT)");
          return exists;
        }
        const { p, count: n } = await pop3Open(c, cfg, rep);
        await pop3Quit(p);
        rep("cierre", true, Date.now(), "sesión cerrada (QUIT)");
        return n;
      },
      rep,
    );
    return { ok: true, proto: cfg.proto, count, stages };
  } catch (e) {
    return { ok: false, proto: cfg.proto, error: errText(e, cfg.pass), stages };
  }
}

function randomHex(bytes: number): string {
  const b = new Uint8Array(bytes);
  crypto.getRandomValues(b);
  return Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("");
}

async function opSend(cfg: SmtpCfg, body: Record<string, unknown>): Promise<Response> {
  if (!targetOk(cfg.host, cfg.port, SMTP_PORTS)) return json({ ok: false, error: "host/puerto no permitido" }, 400);
  const to = str(body.to, 400).trim();
  if (!isEmail(to)) return json({ ok: false, error: "destinatario inválido" }, 400);
  const replyTo = str(body.replyTo, 400).trim();
  if (replyTo && !isEmail(replyTo)) return json({ ok: false, error: "replyTo inválido" }, 400);
  const from = cfg.from || cfg.user.toLowerCase();
  if (!isEmail(from)) return json({ ok: false, error: "remitente inválido" }, 400);
  const subject = str(body.subject, 2000).replace(/[\r\n]+/g, " ").trim().slice(0, 300);
  const text = typeof body.text === "string" ? body.text : "";
  const html = typeof body.html === "string" ? body.html : "";
  if (!text.trim()) return json({ ok: false, error: "texto vacío" }, 400);
  if (text.length > 50000 || html.length > 200000) return json({ ok: false, error: "cuerpo grande" }, 400);
  const messageId = "<" + randomHex(12) + "." + Date.now().toString(36) + "@" + from.split("@")[1] + ">";
  const raw = buildMessage({ from, fromName: cfg.fromName, to, subject, text, html: html || undefined, replyTo: replyTo || undefined, messageId, dateMs: Date.now(), boundary: "mialike_" + randomHex(12) });
  try {
    await session(cfg.host, cfg.port, async (c) => {
      await smtpLogin(c, cfg);
      need(await smtpSend(c, "MAIL FROM:<" + from + ">"), [250], cfg.pass);
      need(await smtpSend(c, "RCPT TO:<" + to + ">"), [250, 251], cfg.pass);
      need(await smtpSend(c, "DATA"), [354], cfg.pass);
      await c.write(dotStuff(raw) + ".\r\n");
      need(await smtpReply(c), [250], cfg.pass);
      await smtpQuit(c);
    });
    return json({ ok: true, messageId });
  } catch (e) {
    return json({ ok: false, error: errText(e, cfg.pass) });
  }
}

async function opFetch(cfg: InCfg, body: Record<string, unknown>): Promise<Response> {
  const ports = cfg.proto === "imap" ? IMAP_PORTS : POP3_PORTS;
  if (!targetOk(cfg.host, cfg.port, ports)) return json({ ok: false, error: "host/puerto no permitido" }, 400);
  const lim = Math.floor(Number(body.limit));
  const limit = Math.min(50, Math.max(1, isFinite(lim) && lim > 0 ? lim : 25));
  const sinceN = Number(body.since);
  const since = isFinite(sinceN) && sinceN > 0 ? sinceN : 0;
  try {
    const msgs = cfg.proto === "imap" ? await imapFetch(cfg, limit, since) : await pop3Fetch(cfg, limit, since);
    msgs.sort((a, b) => b.date - a.date);
    return json({ ok: true, proto: cfg.proto, messages: msgs });
  } catch (e) {
    return json({ ok: false, error: errText(e, cfg.pass) });
  }
}

export async function handleMail(userClient: Db, uid: string, body: Record<string, unknown>): Promise<Response> {
  const op = String(body.op || "");
  if (op !== "test" && op !== "send" && op !== "fetch") return json({ ok: false, error: "op" }, 400);
  
  try {
    const { data: okq, error: qerr } = await userClient.rpc("edge_quota_hit", { p_action: "mail", p_limit: 120, p_window_s: 3600 });
    if (qerr) return json({ ok: false, error: "quota-srv" }, 503);
    if (okq !== true) return json({ ok: false, error: "límite" }, 429);
  } catch {
    return json({ ok: false, error: "quota-srv" }, 503);
  }
  let secret = "";
  try {
    const { data, error } = await userClient.rpc("read_ai_key", { p_uid: uid, p_provider: "mailbox" });
    if (!error && typeof data === "string") secret = data;
  } catch {
    /* */
  }
  const cfg = secret ? parseCfg(secret) : null;
  if (!cfg) return json({ ok: false, error: "sin-clave" }, 404);
  if (op === "test") {
    const [smtp, inb] = await Promise.all([cfg.smtp ? smtpTest(cfg.smtp) : null, cfg.inb ? inTest(cfg.inb) : null]);
    return json({ ok: true, smtp, in: inb });
  }
  if (op === "send") return cfg.smtp ? opSend(cfg.smtp, body) : json({ ok: false, error: "smtp no configurado" }, 400);
  return cfg.inb ? opFetch(cfg.inb, body) : json({ ok: false, error: "entrada no configurada" }, 400);
}
