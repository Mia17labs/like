import { getTaller, syncTallerFromS } from '../../store/slices/taller';
import type { DsData } from '../sistema/misc';
import type { TallerPreviewState, AtTool, TallerCardData, TallerFormData, TallerBizOpt } from './genera';

export function dsChipState(v: unknown): DsData | null {
  if (!v || typeof v !== 'object') return null;
  const d = (v as { d?: unknown }).d;
  if (!d || typeof d !== 'object') return null;
  const r = d as Partial<DsData>;
  if (typeof r.accent !== 'string' || typeof r.icon !== 'string') return null;
  return {
accent: r.accent, icon: r.icon, title: typeof r.title === 'string' ? r.title : '',
cat: typeof r.cat === 'string' ? r.cat : '', skillName: typeof r.skillName === 'string' ? r.skillName : '',
tools: typeof r.tools === 'string' ? r.tools : '',
  };
}

export function tallerPreviewState(v: unknown): TallerPreviewState | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; html?: unknown; plain?: unknown; url?: unknown; data?: unknown };
  if (o.kind === 'frame' && typeof o.html === 'string') return { kind: 'frame', html: o.html };
  if (o.kind === 'pre' && typeof o.plain === 'string') return { kind: 'pre', plain: o.plain };
  if (o.kind === 'qr' && typeof o.url === 'string' && typeof o.data === 'string') return { kind: 'qr', url: o.url, data: o.data };
  if (o.kind === 'empty') return { kind: 'empty' };
  return null;
}
export function tallerBizState(v: unknown): { first: string; opts: TallerBizOpt[] } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { first?: unknown; opts?: unknown };
  if (typeof o.first !== 'string' || !Array.isArray(o.opts)) return null;
  return { first: o.first, opts: o.opts.filter((x): x is TallerBizOpt => !!x && typeof x === 'object') };
}
export function tallerCardState(v: unknown): TallerCardData | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.name !== 'string') return null;
  const s = (k: string): string => (typeof o[k] === 'string' ? (o[k] as string) : '');
  return { name: o.name, sector: s('sector'), city: s('city'), rating: s('rating'), reviews: s('reviews'), phone: s('phone'), lang: s('lang') };
}
export function tallerFormState(v: unknown): TallerFormData | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.id !== 'string') return null;
  const s = (k: string): string => (typeof o[k] === 'string' ? (o[k] as string) : '');
  return { id: o.id, cat: s('cat'), title: s('title'), desc: s('desc'), ai: o.ai === true, hasB: o.hasB === true, name: s('name'), city: s('city'), phone: s('phone'), sector: s('sector') };
}
export function tallerToolsState(v: unknown): AtTool | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; qr?: unknown; url?: unknown; waHref?: unknown; waText?: unknown };
  if (o.kind !== 'qr' && o.kind !== 'wa' && o.kind !== 'none') return null;
  return {
kind: o.kind,
    ...(typeof o.qr === 'string' ? { qr: o.qr } : {}),
    ...(typeof o.url === 'string' ? { url: o.url } : {}),
    ...(typeof o.waHref === 'string' ? { waHref: o.waHref } : {}),
    ...(typeof o.waText === 'string' ? { waText: o.waText } : {}),
  };
}
export function tallerQrState(v: unknown): { url: string; data: string } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { url?: unknown; data?: unknown };
  if (typeof o.url !== 'string' || typeof o.data !== 'string') return null;
  return { url: o.url, data: o.data };
}

export function tallerState() {
    try { syncTallerFromS(); } catch { /* noop */ }
    try { return getTaller() || {}; } catch { return {}; }
}
