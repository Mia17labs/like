import { safeUrl } from '../../lib/dom';
import { memo } from 'react';

import { setHelpTipViewSlice as _setHelpTipViewSlice } from '../../store/slices/misc';

export function callHelpToggle(el: Element | null, e?: unknown): void {
  try {

    const f = resolveAct('toggleHelp');
    if (el && typeof f === 'function') {
      const key = el.getAttribute('data-help-key') || el.getAttribute('data-arg') || '';
f.call(el, key, el, e);
    }
  } catch {
    /* noop */
  }
}

export const HelpDot = memo(function HelpDot({ hk, small }: { hk: string; small?: boolean }): React.JSX.Element | null {
  let label = hk;
  try {
    const entry = getHelp(hk as unknown as string) as { title?: unknown } | null;
    if (!entry) return null;
label = String(entry.title || hk);
  } catch {
    return null;
  }
  return (
    <button
type="button"
className={'help-dot' + (small ? ' help-dot--sm' : '')}
data-act="toggleHelp"
data-arg={hk}
data-help-key={hk}
data-help-place="bottom"
aria-label={'Ayuda: ' + label}
aria-expanded="false"
    >
?
    </button>
  );
});

export interface HelpLink {
href?: string;
label?: string;
}

export interface HelpEntry {
title?: string;
body?: string;
where?: string;
links?: HelpLink[];
}

function attrUrl(escaped: string): string {
  return String(escaped)
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function hrefOf(href?: unknown): string {
  return typeof safeUrl === 'function' ? attrUrl(safeUrl(href)) : '#';
}

export function HelpTip({ entry }: { entry: HelpEntry }): React.JSX.Element {
  const links = entry.links && entry.links.length ? entry.links : null;
  return (
    <div className="help-tooltip" role="tooltip" id="helpTooltip">
<button type="button" className="help-close" data-act="closeHelp" aria-label="Cerrar ayuda">
×
      </button>
<b>{entry.title}</b>
<p>{entry.body}</p>
{entry.where ? <div className="help-where">{entry.where}</div> : null}
{links ? (
        <div className="help-links">
{links.map((l, i) => (
            <a key={i} href={hrefOf(l.href)} target="_blank" rel="noopener">{l.label}</a>
          ))}
</div>
      ) : null}
</div>
  );
}

export function getHelpAnchor(): Element | null {
  try {
    return _anchorEl;
  } catch {
    return null;
  }
}

import { getHelp } from './helpcontent';

let _portal: Element | null = null;
let _currentKey: string | null = null;
let _anchorEl: Element | null = null;
let _scrollHandler: (() => void) | null = null;
let _resizeHandler: (() => void) | null = null;
let _pendingBind: ReturnType<typeof setTimeout> | null = null;

const _scrollSeen: WeakMap<object, { x: number; y: number }> = new WeakMap();

export function getPortal(): Element | null {
    try {
        if (_portal && _portal.isConnected) return _portal;
        if (typeof document === 'undefined') return null;
_portal = document.getElementById('helpTooltipPortal');
        return _portal;
    } catch {
        return null;
    }
}

export function positionTooltip(tip: HTMLElement, anchor: Element, place?: string) {
    const r = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
tip.style.visibility = 'hidden';
tip.hidden = false;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const gap = 8;
    let left, top;
place = place || 'bottom';
    if (place === 'right') {
left = r.right + gap;
top = r.top + r.height / 2 - h / 2;
    }
    else if (place === 'left') {
left = r.left - w - gap;
top = r.top + r.height / 2 - h / 2;
    }
    else if (place === 'top') {
left = r.left + r.width / 2 - w / 2;
top = r.top - h - gap;
    }
    else {
left = r.left + r.width / 2 - w / 2;
top = r.bottom + gap;
    }
left = Math.max(8, Math.min(left, vw - w - 8));
top = Math.max(8, Math.min(top, vh - h - 8));
tip.style.left = left + 'px';
tip.style.top = top + 'px';
tip.style.visibility = '';
tip.setAttribute('data-place', place);
}

export function renderHelpTooltip(entry: HelpEntry | null, anchor: Element | null, key: string, place?: string) {

_setHelpTipViewSlice(entry ? { entry, key, place: place || 'bottom' } : null);
    if (!anchor) return;
_currentKey = key;
_anchorEl = anchor;
bindAutoClose();
}

export function bindAutoClose() {
unbindAutoClose();
    const onScroll = function (e?: Event) {
        
        const t = (e && e.target as Element | null) || null;
        const isEl = !!t && (t as Element).nodeType === 1;
        const x = isEl ? (t as HTMLElement).scrollLeft : (window.scrollX || window.pageXOffset || 0);
        const y = isEl ? (t as HTMLElement).scrollTop : (window.scrollY || window.pageYOffset || 0);
        const key: object = (isEl ? t : window) as object;
        const prev = _scrollSeen.get(key);
        if (prev && prev.x === x && prev.y === y) return;
        _scrollSeen.set(key, { x, y });
        closeHelp();
    };
    const onResize = function () {
        const rp = getPortal();
        if (_anchorEl && rp && !rp.hasAttribute('hidden')) {
            const tip = rp.firstElementChild as HTMLElement | null;
            if (tip)
positionTooltip(tip, _anchorEl, tip.getAttribute('data-place') || 'bottom');
        }
    };
_scrollHandler = onScroll;
_resizeHandler = onResize;
    if (_pendingBind) {
        try {
clearTimeout(_pendingBind);
        }
        catch (e) {
            if (typeof safeCatch === 'function')
safeCatch(e, 'help:bind', { forceLog: false });
        }
_pendingBind = null;
    }
_pendingBind = setTimeout(function () {
_pendingBind = null;
        const portal = getPortal();
        if (!portal || portal.hasAttribute('hidden'))
            return;
document.addEventListener('click', onOutsideClick, true);
window.addEventListener('scroll', onScroll, { passive: true, capture: true });
window.addEventListener('resize', onResize, { passive: true });
document.addEventListener('keydown', onEscKey, true);
    }, 0);
}
export function unbindAutoClose() {
    if (_pendingBind) {
        try {
clearTimeout(_pendingBind);
        }
        catch (e) {
            if (typeof safeCatch === 'function')
safeCatch(e, 'help:unbind', { forceLog: false });
        }
_pendingBind = null;
    }
document.removeEventListener('click', onOutsideClick, true);
    if (_scrollHandler)
window.removeEventListener('scroll', _scrollHandler, { capture: true });
    if (_resizeHandler)
window.removeEventListener('resize', _resizeHandler);
document.removeEventListener('keydown', onEscKey, true);
_scrollHandler = null;
_resizeHandler = null;
}
export function onOutsideClick(e: MouseEvent) {
    const portal = getPortal();
    if (!portal || portal.hasAttribute('hidden'))
        return;
    const t = e.target as Element | null;
    if (portal.contains(t))
        return;
    if (t && t.getAttribute && (t.getAttribute('data-act') === 'toggleHelp' || t.getAttribute('data-act') === 'closeHelp'))
        return;
    if (t && t.closest && t.closest('.help-dot'))
        return;
closeHelp();
}
export function onEscKey(e: KeyboardEvent) {
    if (e.key === 'Escape' || e.keyCode === 27) {
closeHelp();
    if (_anchorEl) {
        try {
            (_anchorEl as HTMLElement).focus();
        }
            catch (e) {
                if (typeof safeCatch === 'function')
safeCatch(e, 'help:focus', { forceLog: false });
            }
        }
    }
}

export function toggleHelp(this: unknown, keyOrEl?: unknown, anchorArg?: unknown, ev?: unknown) {
    let key = keyOrEl;
    let anchor = anchorArg;
    const self = this as Element | null | undefined;

    
    if (self && (self as Element).nodeType && (!anchor || !((anchor as Element).nodeType)))
anchor = self;

    if ((!key || typeof key !== 'string' || !key) && self && self.nodeType) {
        if (self.getAttribute) {
key = self.getAttribute('data-help-key') || self.getAttribute('data-arg') || '';
anchor = self;
        }
    }
    const keyEl = (keyOrEl && typeof keyOrEl === 'object' ? keyOrEl : null) as Element | null;
    if (keyEl && keyEl.nodeType) {
anchor = keyEl;
key = keyEl.getAttribute('data-help-key') || keyEl.getAttribute('data-arg') || '';
    }
    else if (!anchor || typeof anchor !== 'object' || !(anchor as Element).nodeType) {
        const evT = (ev as { target?: Element | null } | null)?.target;
        const argT = (anchorArg as { target?: Element | null } | null)?.target;

        const evObj = (evT ? ev : argT ? anchorArg : null) as { target?: Element | null; srcElement?: Element | null } | null;
        const tgt = (evObj && (evObj.target || evObj.srcElement)) || null;
        if (tgt)
anchor = tgt.closest ? (tgt.closest('.help-dot') || tgt) : tgt;
        if (!key && tgt && tgt.getAttribute)
key = tgt.getAttribute('data-help-key') || tgt.getAttribute('data-arg') || '';
    }
    if (!key && anchor && (anchor as Element).getAttribute)
key = (anchor as Element).getAttribute('data-help-key') || (anchor as Element).getAttribute('data-arg') || '';
    if (!key)
        return;

    if (_currentKey === key && (function () { try { const p = getPortal(); return !!p && !p.hasAttribute('hidden'); } catch { return false; } })()) {
closeHelp();
        return;
    }
    const entry = getHelp(key as unknown as string);
    if (!entry) {

        if (typeof safeCatch === 'function')
safeCatch(new Error('help key not found: ' + String(key)), 'help');
        return;
    }
    const place = String((anchor && (anchor as Element).getAttribute('data-help-place')) || 'bottom');
renderHelpTooltip(entry, anchor as Element | null, key as unknown as string, place);
}

export function closeHelp() {

_setHelpTipViewSlice(null);
    try {
getPortal()?.setAttribute('hidden', '');
    } catch {
        /* noop */
    }
    if (_anchorEl) {
        try {
_anchorEl.setAttribute('aria-expanded', 'false');
_anchorEl.removeAttribute('aria-describedby');
        }
        catch (e) {
            if (typeof safeCatch === 'function')
safeCatch(e, 'help:aria', { forceLog: false });
        }
    }
_currentKey = null;
_anchorEl = null;
unbindAutoClose();
}

export interface HelpDotAttrs {
cls: string;
act: string;
arg: string;
hkey: string;
place: string;
label: string;
}

export function helpDotAttrs(key: string, small?: boolean): HelpDotAttrs | null {
    if (!key) return null;
    const entry = getHelp(key as unknown as string) as { title?: unknown } | null;

    if (!entry) return null;
    const label = entry.title || key;
    return {
cls: 'help-dot' + (small ? ' help-dot--sm' : ''),
act: 'toggleHelp',
arg: key,
hkey: key,
place: 'bottom',
label: 'Ayuda: ' + String(label ?? key),
    };
}

export {};

import { registerAct, resolveAct } from '../../lib/events';

import { safeCatch } from '../../lib/utils';
registerAct('toggleHelp', toggleHelp);
registerAct('closeHelp', closeHelp);
