interface UtilsGlobals {
__DEV__?: unknown;
MIALIKE?: Record<string, unknown>;
  [k: string]: unknown;
}
const global = globalThis as unknown as UtilsGlobals;

let _mirrorSrc: Record<string, unknown> | null = null;
export function setMirrorSource(s: Record<string, unknown> | null): void {
_mirrorSrc = s;
}
export function mirrorS(): Record<string, unknown> | null {
  return _mirrorSrc;
}

function buf2hex(buf: ArrayBuffer) {
    return Array.prototype.map.call(new Uint8Array(buf), (b?) => b.toString(16).padStart(2, '0')).join('');
}
async function sha256Hex(str: string) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return buf2hex(b);
}
async function hmacBuf(buf: BufferSource, str: string) {
    const k = await crypto.subtle.importKey('raw', buf, {
name: 'HMAC',
hash: 'SHA-256'
    }, false, ['sign']);
    return await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(str));
}

export interface AwsSigV4Opts {
url: string;
region: string;
service: string;
secretKey: string;
accessKey: string;
body?: string;
sessionToken?: string;
headers?: Record<string, string>;
method?: string;
timeoutMs?: number;
}
export async function awsSigV4(o: AwsSigV4Opts) {
    const u = new URL(o.url);
    const amz = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const date = amz.slice(0, 8);
    const body = o.body || '';
    const payload = await sha256Hex(body);
    const heads: Record<string, string> = {};
heads['host'] = u.host;
heads['x-amz-date'] = amz;
heads['x-amz-content-sha256'] = payload;
    if (o.sessionToken)
heads['x-amz-security-token'] = o.sessionToken;
    if (o.headers) {
        const oh = o.headers;
Object.keys(oh).forEach((k: string) => {
heads[k.toLowerCase()] = String(oh[k]).trim();
        });
    }
    const skeys = Object.keys(heads).sort();
    const canH = skeys.map((k: string) => k + ':' + heads[k] + '\n').join('');
    const sH = skeys.join(';');
    let canQ = '';
    if (u.search.length > 1) {
canQ = u.search.slice(1).split('&').map((p: string) => {
            const i = p.indexOf('=');
            const k = i >= 0 ? p.slice(0, i) : p;
            const v = i >= 0 ? p.slice(i + 1) : '';
            return encodeURIComponent(decodeURIComponent(k)) + '=' + encodeURIComponent(decodeURIComponent(v));
        }).sort().join('&');
    }
    const canReq = [o.method || 'GET', u.pathname, canQ, canH, sH, payload].join('\n');
    const scope = date + '/' + o.region + '/' + o.service + '/aws4_request';
    const sts = 'AWS4-HMAC-SHA256\n' + amz + '\n' + scope + '\n' + await sha256Hex(canReq);
    let k = await hmacBuf(new TextEncoder().encode('AWS4' + o.secretKey), date);
k = await hmacBuf(k, o.region);
k = await hmacBuf(k, o.service);
k = await hmacBuf(k, 'aws4_request');
    const sig = buf2hex(await hmacBuf(k, sts));
    const auth = 'AWS4-HMAC-SHA256 Credential=' + o.accessKey + '/' + scope + ', SignedHeaders=' + sH + ', Signature=' + sig;
    const fh: Record<string, string> = {};
Object.keys(heads).forEach((kk: string) => {
        if (kk !== 'host')
fh[kk] = heads[kk];
    });
fh['Authorization'] = auth;
    return fetchWithTimeout(o.url, {
method: o.method || 'GET',
headers: fh,
body: (o.method === 'POST' || o.method === 'PUT') ? body : undefined
    }, o.timeoutMs || 15000);
}
export function netErr(e?: unknown, prov?: string): string {
    const m = errText(e, '');
    if (/AbortError|Timeout|aborted/i.test(m))
        return 'Tiempo de espera agotado (' + (prov || 'API') + ') · reintenta';
    
    if (/generativelanguage|are blocked/i.test(m))
        return 'Google bloquea tu clave para este origen (' + (prov || 'Google') + '). Pon la clave de AI Studio en Servidor (Vault) para ir por backend, o añade este dominio en Google Cloud → Credenciales → restricciones de la clave. Detalle: ' + m;
    if (/Failed to fetch|NetworkError|Load failed|CORS|blocked/i.test(m))
        return 'Bloqueo de red/CORS desde el navegador (' + (prov || 'API') + '). Sirve la app por http://localhost (no file://) y, si el proveedor no permite origen web, necesitas un proxy o backend. Detalle: ' + m;
    return m;
}

export interface SafeCatchOpts { forceLog?: boolean; toast?: boolean; toastMsg?: string; }

export type UtilsToastFn = (msg?: unknown, type?: string) => void;
let utilsToast: UtilsToastFn | null = null;
export function setUtilsToast(fn: UtilsToastFn | null): void {
utilsToast = fn;
}
export function safeCatch(e?: unknown, ctx?: string, opts?: SafeCatchOpts) {
opts = opts || {};
    const label = ctx || 'mialike';

    if (opts.forceLog === true || (opts.forceLog !== false && global.__DEV__)) {
console.warn('[' + label + ']', e);
    }
    if (opts.toast && utilsToast) {
        const raw = String(((e as { message?: unknown } | null | undefined)?.message) || e || 'Error');
        const msg = opts.toastMsg || (/Failed to fetch|NetworkError|Load failed|CORS|blocked/i.test(raw)
? netErr(e, label)
: raw);
utilsToast(msg, 'err');
    }
}

export function errText(e: unknown, fb?: string): string {
    const m = e instanceof Error ? e.message : (e as { message?: unknown } | null | undefined)?.message;
    let v: unknown = m || (e as unknown);
    if (v !== null && typeof v === 'object') {
      try {
        const j = JSON.stringify(v);
        v = j && j !== '{}' ? j.slice(0, 300) : 'Error';
      } catch {
        v = 'Error';
      }
    }
    return String(fb === undefined ? v : (v || fb));
}
try {
window.addEventListener('error', function (e: ErrorEvent) {
        try {
            if (typeof safeCatch === 'function')
safeCatch(e.error || e.message, 'window.onerror');
        }
        catch { /* intencional: el manejador de errores no puede fallar */ }
    });
window.addEventListener('unhandledrejection', function (e: PromiseRejectionEvent) {
        try {
            if (typeof safeCatch === 'function')
safeCatch(e.reason, 'unhandledrejection');
            if (e && e.preventDefault)
e.preventDefault();
        }
        catch { /* intencional: el manejador de errores no puede fallar */ }
    });
}
catch { /* intencional: sin window/document no hay nada que atar */ }
export function chunk<T>(arr: T[], n: number): T[][] {
    const out = [];
    for (let i = 0; i < arr.length; i += n)
out.push(arr.slice(i, i + n));
    return out;
}

export function weekIdNow() {
    const d: Date = new Date();
    const onejan: Date = new Date(d.getFullYear(), 0, 1);
    const w = Math.ceil((((d.getTime() - onejan.getTime()) / 86400000) + onejan.getDay() + 1) / 7);
    return d.getFullYear() + '-W' + w;
}

export function printHtmlBlob(pageHtml?: string, opts?: { delay?: number; features?: string }) {
opts = opts || {};
    const html= String(pageHtml || '');
    if (!html) {
        if (utilsToast)
utilsToast('Nada que imprimir', 'warn');
        return null;
    }
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url= URL.createObjectURL(blob);
    const features = opts.features || 'noopener,width=900,height=700';
    let w: Window | null = null;
    try {
w = window.open(url, '_blank', features);
    }
    catch {
w = null;
    }
    if (!w) {
        try {
URL.revokeObjectURL(url);
        }
        catch (e2) {
            if (typeof safeCatch === "function")
safeCatch(e2, "utils");
        }
        if (utilsToast)
utilsToast('Permite ventanas emergentes', 'warn');
        return null;
    }
    let done = false;
    function triggerPrint() {
        if (done)
            return;
done = true;

        if (!w)
            return;
        try {
w.focus();
w.print();
        }
        catch (e3) {
            if (typeof safeCatch === 'function')
safeCatch(e3, 'printHtmlBlob');
        }
setTimeout(function () {
            try {
URL.revokeObjectURL(url);
            }
            catch (e4) {
                if (typeof safeCatch === "function")
safeCatch(e4, "utils");
            }
        }, 120000);
    }
    try {
        if (w.document && w.document.readyState === 'complete') {
setTimeout(triggerPrint, opts.delay != null ? opts.delay : 350);
        }
        else {
w.onload = function () {
setTimeout(triggerPrint, opts.delay != null ? opts.delay : 200);
            };
setTimeout(triggerPrint, opts.delay != null ? opts.delay + 200 : 600);
        }
    }
    catch {
setTimeout(triggerPrint, 500);
    }
    return w;
}

function _composeAbortSignal(external?: AbortSignal | null, timeoutMs?: number) {
    const ctrl = new AbortController();
    const abort = () => ctrl.abort(external?.reason);
    const tid = (timeoutMs || 0) > 0 ? setTimeout(() => ctrl.abort(new DOMException('Timeout', 'TimeoutError')), timeoutMs) : null;
    if (external?.aborted) abort();
    else external?.addEventListener('abort', abort, { once: true });
    const cleanup = () => {
        if (tid) clearTimeout(tid);
external?.removeEventListener('abort', abort);
    };
    return { signal: ctrl.signal, tid, ctrl, cleanup };
}

const SECRET_QP = /^(api_?key|access_?token|auth_?token|secret|client_?secret|password|passwd|pwd|bearer)$/i;
export function redactUrl(u?: string): string {
    const s= String(u == null ? '' : u);
    if (!s || s.indexOf('?') < 0) return s;
    const qi = s.indexOf('?');
    const base = s.slice(0, qi);
    const q = s.slice(qi + 1).split('&').map(function (p?) {
        const ei= String(p).indexOf('=');
        const k = ei < 0 ? String(p) : String(p).slice(0, ei);
        if (SECRET_QP.test(k)) return k + '=…';
        return String(p);
    });
    return base + '?' + q.join('&');
}
export async function fetchJson(url: string, opts?: RequestInit, timeoutMs?: number) {
opts = opts || {};
timeoutMs = timeoutMs == null ? 20000 : timeoutMs;
    const external = opts.signal;
    const composed = _composeAbortSignal(external, timeoutMs);
opts = Object.assign({}, opts, { signal: composed.signal });
    try {
        const r = await fetch(url, opts);
        let text = '';
        try {
text = await r.text();
        }
        catch {
text = '';
        }
        let data = null;
        if (text) {
            try {
data = JSON.parse(text);
            }
            catch {
                if (!r.ok)
                    throw new Error((r.status || '') + ' ' + (r.statusText || 'HTTP error') + (text ? (': ' + text.slice(0, 160)) : ''));
                throw new Error('Invalid JSON from ' + redactUrl(url).slice(0, 80));
            }
        }
        else {
data = {};
        }
        if (!r.ok) {
            let msg = (data && (data.error && (data.error.message || data.error) || data.message || data.detail)) || (r.status + ' ' + (r.statusText || 'Error'));
            if (typeof msg === 'object')
msg = JSON.stringify(msg);
            throw new Error(String(msg).slice(0, 240));
        }
        return data;
    }
    finally {
composed.cleanup();
    }
}

export async function fetchJsonFriendly(url: string, opts?: RequestInit, ms?: number): Promise<unknown> {
  try {
    return await fetchJson(url, opts, ms || 20000);
  } catch (e) {
    const em = errText(e, '');
    if (/401|Unauthorized/i.test(em)) throw new Error('Clave inválida o no autorizada (401)');
    if (/429|quota|rate/i.test(em)) throw new Error('Límite / cuota alcanzada (429)');
    throw e;
  }
}
export async function fetchWithTimeout(url: string, opts?: RequestInit, timeoutMs?: number) {
opts = opts || {};
timeoutMs = timeoutMs == null ? 20000 : timeoutMs;
    const external = opts.signal;
    const composed = _composeAbortSignal(external, timeoutMs);
    const cleanup = composed.cleanup;
    try {
        const response = await fetch(url, { ...opts, signal: composed.signal });
        if (!response.body) { cleanup(); return response; }
        const reader = response.body.getReader();
        const body = new ReadableStream<Uint8Array>({
async pull(controller) {
                try {
                    const result = await reader.read();
                    if (result.done) { cleanup(); controller.close(); reader.releaseLock(); }
                    else controller.enqueue(result.value);
                } catch (e) { cleanup(); controller.error(e); }
            },
async cancel(reason) { cleanup(); await reader.cancel(reason); },
        });
        return new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers });
    } catch (e) { cleanup(); throw e; }
}

export async function modFetch(url: string, opts?: RequestInit, ms?: number) {
    return fetchJson(url, opts, ms == null ? 20000 : ms);
}

export function promiseTimeout<T>(p: Promise<T>, ms?: number, label?: string): Promise<T> {
    const t = ms || 120000;
    let tid: ReturnType<typeof setTimeout> | null = null;
    try {
        const timer = new Promise<T>(function (_res, rej) {
tid = setTimeout(function () {
rej(new Error((label || 'La operación') + ' no responde en ' + Math.round(t / 1000) + 's'));
            }, t);
        });
        const raced = Promise.race([p, timer]);

        return raced.finally(function () {
            if (tid) clearTimeout(tid);
        });
    } catch (e) {
        try {
safeCatch(e, 'utils');
        } catch { /* noop */ }
        return p;
    }
}

const ISO_TLD: Record<string, string> = { ES: '.es', IT: '.it', PT: '.pt', FR: '.fr', DE: '.de', GB: '.co.uk', IE: '.ie', NL: '.nl', BE: '.be', AT: '.at', CH: '.ch', PL: '.pl', SE: '.se', NO: '.no', DK: '.dk', US: '.com', CA: '.ca', MX: '.mx', BR: '.com.br', AR: '.com.ar', CO: '.com.co', CL: '.cl', PE: '.com.pe', UY: '.com.uy', EC: '.ec', AU: '.com.au' };

export function isoTLD(cc?: string) { return ISO_TLD[String(cc || '').toUpperCase()] || '.com'; }
const ISO_LANG: Record<string, string> = { ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', UY: 'es', EC: 'es', IT: 'it', PT: 'pt', BR: 'pt', FR: 'fr', DE: 'de', GB: 'en', US: 'en', IE: 'en', CA: 'en', AU: 'en', NL: 'nl', BE: 'nl', AT: 'de', CH: 'de', PL: 'pl', SE: 'sv', NO: 'no', DK: 'da' };

export function isoLang(cc?: string) { return ISO_LANG[String(cc || '').toUpperCase()] || 'es'; }
const ISO_DIAL: Record<string, string> = { ES: '+34', IT: '+39', PT: '+351', FR: '+33', DE: '+49', GB: '+44', IE: '+353', NL: '+31', BE: '+32', AT: '+43', CH: '+41', PL: '+48', SE: '+46', NO: '+47', DK: '+45', US: '+1', CA: '+1', MX: '+52', BR: '+55', AR: '+54', CO: '+57', CL: '+56', PE: '+51', UY: '+598', EC: '+593', AU: '+61' };
export function isoDial(cc?: string) { return ISO_DIAL[String(cc || '').toUpperCase()] || ''; }

export {};
