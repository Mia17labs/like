import { safeCatch, setUtilsToast } from './utils';

import { getBrandIcon } from '../domains/sistema/brands';
export interface ToastBodyState {
iconCls: string;
icon: unknown;
kickerGone: boolean;
kind: string;
msg: string;
count: number;
}
const toastBodies = new Map<Element, ToastBodyState>();
let toastBodyVer = 0;
const toastBodySubs = new Set<() => void>();
function toastBodiesPrune(): void {

toastBodies.forEach((_, e) => {
    try {
      if (e.isConnected === false) toastBodies.delete(e);
    } catch {
toastBodies.delete(e);
    }
  });
}
function toastBodiesNotify(): void {
toastBodyVer++;
toastBodySubs.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}

export function pushToastBody(e: Element, d: ToastBodyState): void {
  if (!e) return;
toastBodiesPrune();
toastBodies.set(e, d);
toastBodiesNotify();
}

export function dropToastBody(e: Element | null | undefined): void {
  if (!e) return;
  if (toastBodies.delete(e as Element)) toastBodiesNotify();
}
export function subscribeToastBodies(fn: () => void): () => void {
toastBodySubs.add(fn);
  return () => {
toastBodySubs.delete(fn);
  };
}
export function toastBodiesVersion(): number {
  return toastBodyVer;
}
export function readToastBodies(): Array<{ e: Element; d: ToastBodyState }> {
  const out: Array<{ e: Element; d: ToastBodyState }> = [];
toastBodies.forEach((d, e) => {
out.push({ e, d });
  });
  return out;
}

try {
    if (typeof document !== 'undefined' && document.head) {
        const fontLink= document.createElement('link');
fontLink.rel = 'stylesheet';
fontLink.href = 'https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500;600;700&display=swap';
document.head.appendChild(fontLink);
    }
}
catch { /* */ }

export const $ = (s?: string, r?: ParentNode): Element | null => (r || document).querySelector(s as string);
export const $$ = (s?: string, r?: ParentNode): Element[] => Array.from((r || document).querySelectorAll(s as string));

export const appLocale = () => 'es-ES';

export const fmt = (n?: number | null) => n === null ? 'N/D' : new Intl.NumberFormat(appLocale()).format(Math.round(n || 0));
export const eur = (n?: number | null) => n === null ? 'N/D' : fmt(n) + ' €';
export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
export const esc = (s?: unknown) => String(s == null ? '' : s).replace(/[&<>"']/g, (c: string) => (({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]));

export const safeUrl = (u?: unknown) => {
    const s= String(u == null ? '' : u).trim();
    if (!s || s === '#')
        return '#';
    if (/^https?:\/\//i.test(s))
        return esc(s);
    if (/^[a-z][a-z0-9+.\-]*:/i.test(s))
        return '#';
    return esc('https://' + s);
};

export const safeSrc = (u?: unknown) => {
    const s= String(u == null ? '' : u).trim();
    if (!s)
        return '';
    if (/^(https?:\/\/|data:image\/|blob:)/i.test(s))
        return s;
    if (/^[a-z][a-z0-9+.\-]*:/i.test(s))
        return '';
    return s;
};

export const attrUrl = (escaped: string): string => {
    return String(escaped)
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
};
export const normText = (s?: unknown, join = '') => String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, join);
export const slug = (s?: unknown) => normText(s, '').slice(0, 16);
export function fallbackCopyText(s: string): boolean {
  try {
    if (typeof document === 'undefined') return false;
    const ta = document.createElement('textarea');
    ta.value = s;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
    ta.remove();
    return !!ok;
  } catch {
    return false;
  }
}
export function copyText(t?: unknown): Promise<boolean> {
  const s = String(t ?? '');
  if (!s) return Promise.reject(new Error('vacío'));
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(s).then(function () {
        return true;
      }).catch(function () {
        return fallbackCopyText(s) ? true : Promise.reject(new Error('sin portapapeles'));
      });
    }
  } catch {
    /* cae al fallback */
  }
  return fallbackCopyText(s) ? Promise.resolve(true) : Promise.reject(new Error('sin portapapeles'));
}
export function downloadBlob(filename: string, content: BlobPart | BlobPart[], mime = 'application/octet-stream'): void {
  const blob = content instanceof Blob ? content : new Blob(Array.isArray(content) ? content : [content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () {
    try {
      URL.revokeObjectURL(url);
    } catch {
      /* noop */
    }
    try {
      a.remove();
    } catch {
      /* noop */
    }
  }, 4000);
}
export const hms = () => new Date().toLocaleTimeString(appLocale(), {
hour: '2-digit',
minute: '2-digit',
second: '2-digit',
});
export const sleep = (ms?: number) => new Promise<void>((r) => setTimeout(r, ms ?? 0));
const DIAS_ES = [
'Domingo',
'Lunes',
'Martes',
'Miércoles',
'Jueves',
'Viernes',
'Sábado',
];
const MESES_ES = [
'enero',
'febrero',
'marzo',
'abril',
'mayo',
'junio',
'julio',
'agosto',
'septiembre',
'octubre',
'noviembre',
'diciembre',
];

export function fmtDateEs(d: Date) {
    const dia = DIAS_ES[d.getDay()];
    const num = d.getDate();
    const mes = MESES_ES[d.getMonth()];
    const anio = d.getFullYear();
    return {
chip: dia + ' ' + num + ' · ' + mes + ' ' + anio,
full: dia + ' ' + num + ' de ' + mes + ' de ' + anio,
    };
}

export function openExternal(url: string): boolean {
    try {
        const w = window.open(url, '_blank');
        if (!w) return false;
        try {
w.opener = null;
        } catch { /* */
        }
        return true;
    } catch {
        return false;
    }
}

export function toast(msg?: unknown, type?: string, brandOrOpts?: { brand?: string; provider?: string } | string) {
    if (typeof document === 'undefined') return;
    const box = $('#toasts');
    if (!box)
        return;
    const text = String(msg == null ? '' : msg).trim();
    if (!text)
        return;

    let t= String(type || 'ok').toLowerCase();
    if (t === 'success' || t === 'ok' || t === 'info' || t === '')
t = (type === 'info' || t === 'info') ? 'info' : 'ok';
    if (t === 'warning')
t = 'warn';
    if (t === 'error' || t === 'danger')
t = 'err';
    if (t !== 'ok' && t !== 'info' && t !== 'warn' && t !== 'err' && t !== 'load')
t = 'ok';
    let brandKey = '';
    if (brandOrOpts && typeof brandOrOpts === 'object')
brandKey = brandOrOpts.brand || brandOrOpts.provider || '';
    else if (typeof brandOrOpts === 'string')
brandKey = brandOrOpts;
box.setAttribute('role', 'region');
box.setAttribute('aria-label', 'Notificaciones');
box.classList.add('mia-notices');

    const kids = Array.prototype.slice.call(box.children || []);
    for (let i = 0; i < kids.length; i++) {
        const last = kids[i];
        if (last.dataset && last.dataset.msg === text && last.dataset.type === t) {
            const n = parseInt(last.dataset.count || '1', 10) + 1;
last.dataset.count = String(n);

            const prev = toastBodies.get(last as Element);
            if (prev) pushToastBody(last as Element, { ...prev, count: n });
last.classList.remove('mia-notice-out');
last.classList.add('mia-notice-in');
            return;
        }
    }
    while (box.children.length >= 4) {
        const first = box.firstChild as Element | null;
        if (first && first.parentNode) {
first.parentNode.removeChild(first);

dropToastBody(first);
        }
    }
    const labels: Record<string, string> = { ok: 'OK', info: 'Info', warn: 'Aviso', err: 'Error', load: 'Cargando' };

    if (!brandKey && t === 'ok') {
        const ml = text.toLowerCase();
        const infer = [
            ['puter', 'puter'], ['openrouter', 'openrouter'], ['orcarouter', 'orcarouter'],
            ['gemini', 'gemini'], ['mistral', 'mistral'], ['openai', 'openai'],
            ['anthropic', 'anthropic'], ['claude', 'anthropic'], ['xai', 'xai'], ['grok', 'xai'],
            ['brandfetch', 'brandfetch'], ['foursquare', 'foursquare'], ['yelp', 'yelp'],
            ['tripadvisor', 'tripadvisor'], ['hunter', 'hunter'], ['apollo', 'apollo'],
            ['anymail', 'anymail'], ['clearbit', 'clearbit'], ['builtwith', 'builtwith'],
            ['wappalyzer', 'wappalyzer'], ['shopify', 'shopify'], ['woocommerce', 'woo'],
            ['telegram', 'telegram'], ['elevenlabs', 'elevenlabs'], ['qwen', 'qwen'],
            ['google places', 'google'], ['places', 'google'], ['bedrock', 'aws'], ['aws', 'aws'],
            ['cohere', 'cohere'], ['pollinations', 'pollinations'], ['huggingface', 'huggingface'],
            ['stability', 'stability'], ['fal', 'fal']
        ];
        for (let ii = 0; ii < infer.length; ii++) {
            if (ml.indexOf(infer[ii][0]) >= 0) {
brandKey = infer[ii][1];
                break;
            }
        }

        if (brandKey && !/(conectad|connected|saved|guardad|ok ·|probe)/i.test(text))
brandKey = '';
    }
    const isProviderToast = !!(brandKey && t === 'ok');

    const iconName = (t === 'ok' || t === 'info' || t === 'warn' || t === 'err' || t === 'load') ? t : 'ok';
    let icon: { kind: string; name?: string; src?: string; brandKey?: string; size?: number } = { kind: 'svg', name: iconName };
    if (isProviderToast && typeof getBrandIcon === 'function') {
        try {
            const src = getBrandIcon(brandKey, { size: 80 });
            if (src) {
icon = { kind: 'brand', src: src, brandKey: String(brandKey).replace(/"/g, ''), size: 40 };
            }
        }
        catch (eI) {
            if (typeof safeCatch === "function")
safeCatch(eI, "dom");
        }
    }
    else if (brandKey && typeof getBrandIcon === 'function') {
        try {
            const src2 = getBrandIcon(brandKey, { size: 36 });
            if (src2) {
icon = { kind: 'brand', src: src2, brandKey: String(brandKey).replace(/"/g, ''), size: 18 };
            }
        }
        catch (eI2) {
            if (typeof safeCatch === "function")
safeCatch(eI2, "dom");
        }
    }
    const e= document.createElement('div');
e.className = 'mia-notice mia-notice--' + t + (isProviderToast ? ' mia-notice--provider' : '');
e.dataset.msg = text;
e.dataset.type = t;
e.dataset.count = '1';
    if (brandKey)
e.dataset.brand = brandKey;
e.setAttribute('role', t === 'err' || t === 'warn' ? 'alert' : 'status');
e.setAttribute('aria-live', t === 'err' ? 'assertive' : 'polite');

    const kickerGone = (isProviderToast || t === 'ok');

box.appendChild(e);

pushToastBody(e, {
iconCls: 'mia-notice-icon' + (isProviderToast ? ' mia-notice-icon--brand' : ''),
icon: icon,
kickerGone: kickerGone,
kind: labels[t],
msg: text,
count: 1
    });
requestAnimationFrame(function () {
e.classList.add('mia-notice-in');
    });
    let life = t === 'err' ? 7000 : (t === 'warn' ? 5500 : 4200);
    if (t === 'load')
life = 12000;
setTimeout(function () {
e.classList.remove('mia-notice-in');
e.classList.add('mia-notice-out');
setTimeout(function () {
            if (e.parentNode)
e.parentNode.removeChild(e);

dropToastBody(e);
        }, 320);
    }, life);
}

try {
setUtilsToast(toast);
} catch { /* sin entorno: sin toast */ }

export function dynStyles(root?: ParentNode) {
    const scope = root || document;
    const nodes = scope.querySelectorAll ? scope.querySelectorAll('[data-dyn]') : [];
    for (let i = 0; i < nodes.length; i++) {
        (function (el: HTMLElement) {
            const spec = el.getAttribute('data-dyn') || '';
el.removeAttribute('data-dyn');
            const parts = spec.split(';');
            for (let j = 0; j < parts.length; j++) {
                const kv = parts[j].split(':');
                const prop = (kv[0] || '').trim();
                const val = kv.slice(1).join(':').trim();
                if (!prop || !val)
                    continue;
                if (/["'<>]/.test(prop + val))
                    continue;
                try {
                    if (prop.indexOf('--') === 0)
el.style.setProperty(prop, val);
                    else
                        (el.style as unknown as Record<string, string>)[prop.replace(/-([a-z])/g, function (_?: string, c?: string) { return (c || '').toUpperCase(); })] = val;
                }
                catch { /* */ }
            }
        })(nodes[i] as HTMLElement);
    }
}

export {};
