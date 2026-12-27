import { createPortal } from 'react-dom';
import { useSyncExternalStore } from 'react';
import { subscribeToastBodies, toastBodiesVersion, readToastBodies, dropToastBody, type ToastBodyState } from '../../lib/dom';

import { removeSelf } from '../../lib/events';

function removeSelfOf(el: Element | null): void {
  try {
    if (el && typeof removeSelf === 'function') {
      const host = el.parentNode as Element | null;
      if (host) dropToastBody(host);
removeSelf.call(el);
    }
  } catch {
    /* noop */
  }
}

export type ToastIcon =
  | { kind: 'svg'; name: string }
  | { kind: 'brand'; src: string; brandKey: string; size: number };

const noticePaths: Record<string, string> = {
  ok: 'M3.5 12.5 9 18 20.5 6.5',
  info: 'M4 4.5h16v13H9L4 21V4.5ZM12 10v4m0-7v.25',
  warn: 'M4.5 3.5H15L20 8.5v12H4.5zM15 3.5v5h5M10 8v5m0 3.5v.1',
  err: 'M8 3.5h8l4.5 4.6v7.8L16 20.5H8l-4.5-4.6V8.1zM8.5 12h7',
  load: 'M12 3.5a8.5 8.5 0 1 1-8.5 8.5',
};

function ToastSvg({ name }: { name: string }): React.JSX.Element | null {
  if (!Object.hasOwn(noticePaths, name)) return null;
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={noticePaths[name]} />
    </svg>
  );
}

export function ToastIconView({ icon }: { icon: ToastIcon }): React.JSX.Element | null {
  if (icon.kind === 'brand') {
    return (
      <img
className="mia-notice-brand"
src={icon.src}
width={icon.size}
height={icon.size}
alt=""
data-brand={icon.brandKey}
data-img-fallback
      />
    );
  }
  return <ToastSvg name={icon.name} />;
}

export interface ToastBodyData {
iconCls: string;
icon: ToastIcon;
kickerGone: boolean;
kind: string;
msg: string;
count?: number;
}

export function ToastBody({ d }: { d: ToastBodyData }): React.JSX.Element {
  return (
    <>
<div className={d.iconCls}>
<ToastIconView icon={d.icon} />
</div>
<div className="mia-notice-body">
  {!d.kickerGone && <span className="mia-notice-kind">{d.kind}: </span>}
  <span className="mia-notice-title">{d.msg}</span>
  {typeof d.count === 'number' && d.count > 1 && <span className="mia-notice-count">{' ×' + d.count}</span>}
</div>
<button type="button" className="mia-notice-close" aria-label="Cerrar" onClick={(e) => removeSelfOf(e.currentTarget as Element)}>
<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" stroke="currentColor" strokeWidth="1.5"><path d="M3 3l10 10M13 3 3 13" /></svg>
      </button>
</>
  );
}

function toastIconState(v: unknown): ToastIcon | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; name?: unknown; src?: unknown; brandKey?: unknown; size?: unknown };
  if (o.kind === 'brand') {
    if (typeof o.src !== 'string' || typeof o.brandKey !== 'string' || typeof o.size !== 'number') return null;
    return { kind: 'brand', src: o.src, brandKey: o.brandKey, size: o.size };
  }
  if (o.kind === 'svg') {
    if (typeof o.name !== 'string') return null;
    return { kind: 'svg', name: o.name };
  }
  return null;
}
function toastBodyState(v: unknown): ToastBodyData | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as ToastBodyState & { count?: unknown };
  const icon = toastIconState(o.icon);
  if (typeof o.iconCls !== 'string' || !icon || typeof o.kickerGone !== 'boolean' || typeof o.kind !== 'string' || typeof o.msg !== 'string') return null;
  const d: ToastBodyData = { iconCls: o.iconCls, icon, kickerGone: o.kickerGone, kind: o.kind, msg: o.msg };
  if (typeof o.count === 'number' && o.count > 1) d.count = Math.floor(o.count);
  return d;
}
let toastSnapVer = -1;
let toastSnap: Array<{ e: Element; d: ToastBodyData }> = [];
const toastPortalKeys = new WeakMap<Element, string>();
let toastPortalSeq = 0;
function toastPortalKey(e: Element): string {
  let k = toastPortalKeys.get(e);
  if (!k) {
k = 'toast@' + ++toastPortalSeq;
toastPortalKeys.set(e, k);
  }
  return k;
}
export function ToastHost(): React.JSX.Element | null {
useSyncExternalStore(subscribeToastBodies, () => {
    const v = toastBodiesVersion();
    if (v !== toastSnapVer) {
toastSnapVer = v;
toastSnap = [];
      for (const { e, d } of readToastBodies()) {
        let live = false;
        try {
live = e.isConnected;
        } catch {
live = false;
        }
        if (!live) continue;
        const st = toastBodyState(d);
        if (st) toastSnap.push({ e, d: st });
      }
    }
    return toastSnap;
  }, () => toastSnap);
  if (typeof document === 'undefined') return null;
  return (
    <>
{toastSnap.map((t) => createPortal(<ToastBody d={t.d} />, t.e, toastPortalKey(t.e)))}
</>
  );
}
