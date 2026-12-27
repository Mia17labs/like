interface EventsGlobals {
__DEV__?: unknown;
open(url?: string, target?: string, features?: string): WindowProxy | null;
  [act: string]: unknown;
}
const global = globalThis as unknown as EventsGlobals;

let __eventsInited = false;
let __missingActToast: Record<string, unknown> | undefined;

const ACT: Record<string, (...a: unknown[]) => unknown> = {};

import type { ActName } from './actNames';

let __actPendingQueue: Array<[string, (...a: unknown[]) => unknown]> = [];

export function registerAct(name: ActName, fn: (...a: unknown[]) => unknown): void {
  try {
__actPendingQueue.push([name, fn]);
  } catch { /* */ }
}
function flushPendingActs(): void {
  try {
    if (!__actPendingQueue.length) return;
    const q = __actPendingQueue;
__actPendingQueue = [];
    for (let i = 0; i < q.length; i++) {
      try {
ACT[q[i][0]] = q[i][1];
      } catch { /* */ }
    }
  } catch { /* noop */ }
}
function actFn(act: string) {
flushPendingActs();
  try {
    if (act && typeof ACT[act] === 'function') return ACT[act];
  } catch {
    /* noop */
  }

  return undefined;
}

export function resolveAct(name: ActName) {
  try {
    const f = actFn(name);
    if (typeof f === 'function') return f;
  } catch { /* noop */ }
  return null;
}
function evFn(name: ActName) {
  try {
    const f = actFn(name);
    if (typeof f === 'function') return f;
  } catch { /* noop */ }
  return null;
}
function parseArg(raw?: string | null) {
    if (raw == null || raw === '')
        return '';
    if (raw === 'true')
        return true;
    if (raw === 'false')
        return false;
    if (/^-?\d+(\.\d+)?$/.test(raw))
        return Number(raw);
    return raw;
}
function invokeAct(el: Element, ev: Event) {
    const act = el.getAttribute('data-act');
    if (!act)
        return false;
    const fn = actFn(act);
    if (typeof fn !== 'function') {
        if (global.__DEV__)
console.warn('[events] missing handler:', act);
        try {
            if (typeof toast === 'function' && !__missingActToast) {
__missingActToast = {};
            }
            if (typeof toast === 'function' && __missingActToast && !__missingActToast[act]) {
__missingActToast[act] = 1;
toast('Acción no disponible: ' + act, 'warn');
            }
        }
        catch (e) {
safeCatch(e, 'events:missingActToast');

        }
        return false;
    }
    let args: unknown[] = [];
    if (el.hasAttribute('data-args')) {
        try {
            const raw: string | null = el.getAttribute('data-args');
            if (raw == null) throw new Error('no data-args');
args = JSON.parse(raw);
            if (!Array.isArray(args))
args = [args];
        }
        catch (e) {
safeCatch(e, 'events');
args = [];
        }
    }
    else if (el.hasAttribute('data-arg') || el.hasAttribute('data-arg-this') || el.hasAttribute('data-arg-event')) {
        if (el.hasAttribute('data-arg'))
args.push(parseArg(el.getAttribute('data-arg')));
        if (el.hasAttribute('data-arg-this'))
args.push(el);
        if (el.hasAttribute('data-arg-event'))
args.push(ev);
    }
    try {
        if (el.hasAttribute('data-stop')) {
ev.preventDefault();
ev.stopPropagation();
        }
fn.apply(el, args);
    }
    catch (e) {
safeCatch(e, 'events:' + act);
    }
    return true;
}
const __actLast: Record<string, number> = {};

const HELPLESS_ACTS = new Set(['toggleHelp', 'closeHelp']);
function onDocClick(ev: MouseEvent) {
    const tgt = ev.target as (Element & { disabled?: boolean }) | null;
    const el = tgt && tgt.closest ? tgt.closest('[data-act]') as (Element & { disabled?: boolean }) | null : null;
    if (!el)
        return;

    if (el.disabled || el.getAttribute('aria-disabled') === 'true')
        return;
    const act = el.getAttribute('data-act') || '';
    const helpless = HELPLESS_ACTS.has(act);

    try {
        const key = act + '|' + (el.id
|| el.getAttribute('data-arg')
|| el.getAttribute('data-args')
|| el.getAttribute('data-cc')
|| el.getAttribute('data-zval')
|| String(el.textContent || '').trim().slice(0, 40)
|| '');
        const now = Date.now();
        const last = __actLast[key] || 0;
        if (!helpless && now - last < 800)
            return;
__actLast[key] = now;

        const origDisabled = el.disabled;
        if (!helpless && !origDisabled && act) {
el.disabled = true;
setTimeout(function () {
                try {
el.disabled = false;
                }
                catch (e) {
                    if (typeof safeCatch === 'function')
safeCatch(e, 'events:reenable', { forceLog: false });
                }
            }, 700);
        }
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'events:throttle', { forceLog: false });
    }
invokeAct(el, ev);
}

function __stopProp(ev?: Event) {
    if (ev && ev.stopPropagation)
ev.stopPropagation();
}
registerAct('__stopProp', (ev?: unknown) => { __stopProp(ev as Event | undefined); });
function copyDataEm(this: Element) {
    const em = this && this.getAttribute ? this.getAttribute('data-em') : '';
    if (!em)
        return;
    copyText(em).then(function () {
            if (typeof toast === 'function')
toast('Copiado');
        }).catch(function () {
            if (typeof toast === 'function')
toast('No se pudo copiar', 'err');
        });
}
registerAct('copyDataEm', function (this: Element) { copyDataEm.call(this); });
function hideElByIdLocal(id?: string) {
    if (!id)
        return;
    const el = (document.getElementById(id) as HTMLElement);
    if (el)
el.hidden = true;
}

registerAct('hideElById', (...a: unknown[]) => { hideElByIdLocal(typeof a[0] === 'string' ? a[0] : undefined); });

function openUrl(url?: string) {
    if (!url)
        return;
    const s= String(url).trim();
    if (!/^https?:/i.test(s))
        return; 
    try {
global.open(s, '_blank', 'noopener,noreferrer');
    }
    catch { /* */ }
}
registerAct('openUrl', (url?: unknown) => { openUrl(typeof url === 'string' ? url : undefined); });

export function removeSelf(this: Element) {
    const parent = this && this.parentNode;
    if (parent && parent.parentNode)
parent.parentNode.removeChild(parent);
}
function cityToggleSourceRefreshLocal(source?: string, on?: unknown, uid?: string) {
    { const f = evFn('toggleGeoSource'); if (f) f(source, on); }
setTimeout(function () {

        let q = '';
        try { q = getCityUi().q || ''; } catch { q = ''; }
        { const f = evFn('cityRenderCasc'); if (f) f(uid, q); }
    }, 30);
}
function connectPlacesOrOpenLocal(on?: unknown) {
    
    { const g = evFn('geoPlacesKey'); const r = evFn('placesKeyReady'); const t = evFn('toggleGeoSource'); const o = evFn('openMapConnections');
      if ((g && g()) || (r && r())) { if (t) t('places', on); } else if (o) o(); }
}

registerAct('cityToggleSourceRefresh', (...a: unknown[]) => { cityToggleSourceRefreshLocal(typeof a[0] === 'string' ? a[0] : undefined, a[1], typeof a[2] === 'string' ? a[2] : undefined); });
registerAct('connectPlacesOrOpen', (...a: unknown[]) => { connectPlacesOrOpenLocal(a[0]); });

export function clientFinderGoMap(id?: string) {

    const sv = resolveAct('showView');
    if (typeof sv === 'function') sv('mapa');
    if (id) { const f = evFn('selectBiz'); if (f) f(id); }
}
function clientFinderAddRowLocal(i?: string | number) {

    const f = evFn('addClientFinderRow');
    if (typeof f === 'function') f(Number(i));
    { const f = evFn('renderRadarClientFinderResults'); if (f) f(); }
}

registerAct('clientFinderAddRow', (...a: unknown[]) => { clientFinderAddRowLocal(typeof a[0] === 'string' || typeof a[0] === 'number' ? a[0] : undefined); });
function onDocKeydown(ev: KeyboardEvent) {
    if (ev.key !== 'Enter')
        return;
    const tgt = ev.target as Element | null;
    const el = tgt && tgt.closest ? tgt.closest('[data-enter-act]') : null;
    if (!el)
        return;
    const act = el.getAttribute('data-enter-act');
    const fn = actFn(act as string);
    if (typeof fn !== 'function')
        return;
    if (el.hasAttribute('data-enter-stop') || el.hasAttribute('data-stop')) {
ev.preventDefault();
    }
    try {
fn.call(el, ev);
    }
    catch (e) {
safeCatch(e, 'events:enter:' + act);
    }
}

import { bindImgFallbacks } from './img';

import { safeCatch } from './utils';

import { toast, copyText } from './dom';

import { getCityUi } from '../store/slices/cityUi';
export { bindImgFallbacks };
function onDocInput(ev: Event) {
    const tgt = ev.target as Element | null;
    const el = tgt && tgt.closest ? tgt.closest('[data-input-act]') as HTMLInputElement | null : null;
    if (!el)
        return;
    const act = el.getAttribute('data-input-act');
    const fn = actFn(act as string);
    if (typeof fn !== 'function')
        return;
    const arg = el.hasAttribute('data-input-value') ? el.value : ev;
    try {
fn.call(el, arg);
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'events:input:' + act);
    }
}
function onDocChange(ev: Event) {
    const tgt = ev.target as Element | null;
    const el = tgt && tgt.closest ? tgt.closest('[data-change-act]') as HTMLInputElement | null : null;
    if (!el)
        return;
    const act = el.getAttribute('data-change-act');
    const fn = actFn(act as string);
    if (typeof fn !== 'function')
        return;
    let arg;
    if (el.hasAttribute('data-change-event'))
arg = ev;
    else if (el.hasAttribute('data-change-value'))
arg = el.value;
    else
arg = ev;
    try {
fn.call(el, arg);
    }
    catch (e) {
safeCatch(e, 'events:change:' + act);
    }
}

export function togglePuterFromEl(this: unknown) {
    { const f = evFn('togglePuter'); if (f) f(!!(this as { checked?: unknown }).checked); }
}
export function togglePollinationsFromEl(this: unknown) {

    const f = resolveAct('togglePollinations');
    if (typeof f === 'function') f(!!(this as { checked?: unknown }).checked);
}
export function toggleMistralEuFromEl(this: unknown) {
    const f = resolveAct('toggleMistralEu');
    if (typeof f === 'function') f(!!(this as { checked?: unknown }).checked);
}

function termOnFilesImage(ev?: Event) {
    { const f = evFn('termOnFiles'); if (f) f(ev, 'image'); }
}
registerAct('termOnFilesImage', (ev?: unknown) => { termOnFilesImage(ev as Event | undefined); });
function termOnFilesVideo(ev?: Event) {
    { const f = evFn('termOnFiles'); if (f) f(ev, 'video'); }
}
registerAct('termOnFilesVideo', (ev?: unknown) => { termOnFilesVideo(ev as Event | undefined); });
function termOnFilesText(ev?: Event) {
    { const f = evFn('termOnFiles'); if (f) f(ev, 'text'); }
}
registerAct('termOnFilesText', (ev?: unknown) => { termOnFilesText(ev as Event | undefined); });
function termOnFilesAudio(ev?: Event) {
    { const f = evFn('termOnFiles'); if (f) f(ev, 'audio'); }
}
registerAct('termOnFilesAudio', (ev?: unknown) => { termOnFilesAudio(ev as Event | undefined); });
function initEvents() {
    if (__eventsInited)
        return;
__eventsInited = true;
document.addEventListener('click', onDocClick, false);
document.addEventListener('change', onDocChange, false);
document.addEventListener('input', onDocInput, false);
document.addEventListener('keydown', onDocKeydown, false);
bindImgFallbacks(document);

    if (typeof MutationObserver !== 'undefined') {
        let _evDebounce: ReturnType<typeof setTimeout> | null = null;
        const obs = new MutationObserver(function (muts: MutationRecord[]) {
            if (_evDebounce)
                return;
_evDebounce = setTimeout(function () {
_evDebounce = null;

                if (typeof document === 'undefined')
                    return;
                for (let i = 0; i < muts.length; i++) {
                    const nodes = muts[i].addedNodes;
                    for (let j = 0; j < nodes.length; j++) {
                        const n = nodes[j] as Element;
                        if (n.nodeType !== 1)
                            continue;
                        if (n.tagName === 'IMG' || (n.querySelectorAll && n.querySelectorAll('img').length)) {

bindImgFallbacks(n.nodeType === 1 ? ((n.parentNode as ParentNode | null) || document) : document);
                        }
                    }
                }
            }, 80);
        });
obs.observe(document.documentElement, { childList: true, subtree: true });
        try {
window.addEventListener('pagehide', function () {
                try {
obs.disconnect();
                    if (_evDebounce) {
clearTimeout(_evDebounce);
_evDebounce = null;
                    }
                }
                catch (e) {
safeCatch(e, 'events:mo-disc', { forceLog: false });
                }
            }, { once: true });
        }
        catch (e) {
            if (typeof safeCatch === 'function')
safeCatch(e, 'events:mo-obs', { forceLog: false });
        }
    }
}

if (typeof document !== 'undefined' && document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', initEvents);
}
else if (typeof document !== 'undefined') {
initEvents();
}

export {};
