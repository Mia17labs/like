import { csvCell } from '../io/csv';
import { getBiz, setBizSlice, syncBizFromS } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { stageIdxOf } from '../sistema/stages';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';

import { renderClientes as renderClientesDirect } from '../sistema/misc';

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

function renderClientesGuard(): void {
  try {
renderClientesDirect();
  } catch (e) {
safeCatchDirect(e, 'crm');
  }
}

function bizList(): BizItem[] {
syncBizFromS();
  const b = getBiz();
  return Array.isArray(b) ? b : [];
}

export function crmListData(filters?: { q?: string; sort?: string; cc?: string; minP?: string | number }): BizItem[] {
  const f = filters || {};
  const q = String(f.q || '').trim().toLowerCase();
  const sort = f.sort || 'prob';
  const cc = f.cc || 'ALL';
  const minP = parseInt(String(f.minP), 10) || 0;
  const list = bizList().slice().filter((b) => {
    if ((b.reviews || 0) < minP) return false;
    if (cc !== 'ALL' && b.country !== cc) return false;
    if (!q) return true;
    const hay = [b.name, b.city, b.sector, b.phone, b.email, b.website, b.country].join(' ').toLowerCase();
    return hay.indexOf(q) >= 0;
  });
list.sort((a, b) => {
    
    if (sort === 'name') return String(a.name || '').localeCompare(String(b.name || ''));
    if (sort === 'city') return String(a.city || '').localeCompare(String(b.city || ''));
    if (sort === 'country') return String(a.country || '').localeCompare(String(b.country || ''));
    if (sort === 'updated') return (b.updated || b.ts || 0) - (a.updated || a.ts || 0);
    if (sort === 'tel') return (b.phone ? 1 : 0) - (a.phone ? 1 : 0);
    if (sort === 'stage') return stageIdxOf(String(b.stage || '')) - stageIdxOf(String(a.stage || ''));
    if (sort === 'source') return String(b.source || '').localeCompare(String(a.source || ''));
    if (sort === 'owner') return String(b.ownerName || '').localeCompare(String(a.ownerName || ''));
    return (b.reviews || 0) - (a.reviews || 0);
  });
  return list;
}

export function openDetailData(id: string): { found: boolean; detail?: { id?: string; name?: string; phone?: string; email?: string; website?: string; notes?: string } } {
  const b = bizList().find((x) => String(x.id) === String(id));
  if (!b) return { found: false };
  return {
found: true,
detail: { id: b.id, name: b.name, phone: b.phone, email: b.email, website: b.website, notes: b.notes } };
}

export function saveDetailData(id: string, fields?: { phone?: string; email?: string; website?: string; notes?: string }): { ok: boolean } {
  const b = bizList().find((x) => String(x.id) === String(id));
  if (!b) return { ok: false };
b.phone = String((fields && fields.phone) || '').trim();
b.email = String((fields && fields.email) || '').trim();
b.website = String((fields && fields.website) || '').trim();
b.notes = String((fields && fields.notes) || '').trim();
b.updated = Date.now();
persistNow();
renderClientesGuard();
toastDirect('Client saved');
  return { ok: true };
}

export function saveBizEmailData(id: string, email: string): { ok: boolean } {
  const b = bizList().find((x) => String(x.id) === String(id));
  if (!b) return { ok: false };
  const em = String(email || '').trim();
  if (!em || em.indexOf('@') < 1) return { ok: false };
  b.email = em;
  b.updated = Date.now();
  persistNow();
  renderClientesGuard();
  return { ok: true };
}

export function removeBizData(ids: readonly string[]): number {
syncBizFromS();
  const drop = new Set(ids);
  const all = getBiz() || [];
  const keep = all.filter((b) => !drop.has(String(b.id)));
  try {
setBizSlice(keep);
  } catch (e) {
safeCatchDirect(e, 'crm');
    return -1;
  }
persistNow();
renderClientesGuard();
  return all.length - keep.length;
}

export function exportJSONData(now?: number): { filename: string; mime: string; content: string } {
syncBizFromS();
  const biz = getBiz() || [];
  const ts = now != null ? now : Date.now();
  const iso = new Date(ts).toISOString();
  return {
filename: 'mialike-clients-' + ts + '.json',
mime: 'application/json',
content: JSON.stringify({ exported: iso, count: biz.length, clients: biz }, null, 2) };
}

const EXPORT_COLS: (keyof BizItem)[] = ['id', 'name', 'sector', 'city', 'country', 'phone', 'email', 'website', 'reviews', 'source', 'rating', 'notes'];

export function exportCSVData(now?: number): { filename: string; mime: string; content: string } {
syncBizFromS();
  const biz = getBiz() || [];
  const ts = now != null ? now : Date.now();
  const lines = [EXPORT_COLS.join(',')];
biz.forEach((b) => {
lines.push(EXPORT_COLS.map((k) => csvCell(b[k])).join(','));
  });
  return {
filename: 'mialike-clients-' + ts + '.csv',
mime: 'text/csv',
content: lines.join('\n') };
}

export function importRowsData(arr?: unknown): { added: number } {
  const rows = Array.isArray(arr) ? arr : [];
  let added = 0;
syncBizFromS();
  const fresh = (getBiz() || []).slice();
rows.forEach((row) => {
    if (!row || !row.name) return;
    const id = row.id || 'imp-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (fresh.some((b) => b.id === id || (b.name === row.name && b.city === row.city))) return;
    const clean = Object.assign({ id, prob: null, source: row.source || 'import', updated: Date.now() }, row);
    ['rating', 'reviews', 'lat', 'lng', 'prob'].forEach((k) => {
      if (clean[k] != null && !(typeof clean[k] === 'number' && isFinite(clean[k]))) {
        const num = Number(String(clean[k]).replace(',', '.'));
clean[k] = typeof num === 'number' && isFinite(num) ? num : null;
      }
    });
fresh.push(clean);
added++;
  });
  try {
setBizSlice(fresh);
  } catch (e) {
safeCatchDirect(e, 'crm');
  }
persistNow();
renderClientesGuard();
  return { added };
}
