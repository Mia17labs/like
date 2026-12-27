import { touchBizSlice } from '../../store/slices/biz';

import { MIALIKE_STANDARD_OFFER } from '../comercial/offer';
import { dateEs } from './dates';
import type { BizItem } from '../../store/slices/biz';
import type { ScanGap } from '../captura/scan';
import { getChain, setChainSlice, syncChainFromS } from '../../store/slices/appstate';
import type { ChainState } from '../../store/slices/appstate';
import { getAdmin, syncAdminFromS } from '../../store/slices/admin';
import { setLastDiagSlice, setBcPayNoteSlice, setBcHashSlice } from '../../store/slices/misc';
import { scanGaps } from '../captura/scan';
import { svcById, svcMrr } from '../comercial/svcatalog';

import { bizLang } from './lang';

import { agendaEnsureData, weekBumpData } from './agenda-run';

import { toast as toastDirect, eur as eurDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { bizById as bizByIdDirect, recalc as recalcDirect } from '../intel/domain';

import { renderTopbar as renderTopbarDue } from './panelview';
function renderTopbarDirect(): void {
  try {
renderTopbarDue();
  } catch { /* sin vista: noop */ }
}
import { renderNavUser as renderNavUserDirect } from './misc';
import { renderAgenda as renderAgendaDirect } from './agenda';



function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}



function eurFmt(n?: number): string {
  try {
    return eurDirect(n);
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  return String(n);
}

import { bizList, ensureBizOpsData, followsDueData, followsUpcomingData } from './ops-data';
import type { BizOpsExtra } from './ops-data';
export { bizList, ensureBizOpsData, followsDueData, followsUpcomingData };
export type { BizOpsExtra };

function bizByIdGuard(id?: string | null) {
  try {
    return bizByIdDirect(id ?? '') || null;
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  return bizList().find((b) => b && b.id === id) || null;
}

export function scheduleFollowData(bizId?: string, days?: number, note?: string): { ok: boolean } {
  const b = bizByIdGuard(bizId);
  if (!b) return { ok: false };
ensureBizOpsData(b);
  const ms = (days == null ? 2 : days) * 86400000;
b.nextFollowAt = Date.now() + ms;
b.followNote = note || b.followNote || 'Seguimiento propuesta';
  try {
touchBizSlice();
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
persistNow();

  try {
agendaEnsureData();
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
toastDirect('Seguimiento ' + b.name + ' · +' + days + ' días');
  return { ok: true };
}

export function completeFollowData(bizId?: string): { ok: boolean } {
  const b = bizByIdGuard(bizId);
  if (!b) return { ok: false };
ensureBizOpsData(b);
b.nextFollowAt = 0;
b.followNote = '';
  try {
touchBizSlice();
  } catch (e) {
safeCatchDirect(e, 'ops');
  }

  try {
weekBumpData('touch');
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
persistNow();

  try {
recalcDirect();
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  try {
renderNavUserDirect();
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  try {
renderAgendaDirect();
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
toastDirect('Seguimiento cerrado · ' + b.name);
  return { ok: true };
}

export function snoozeFollowData(bizId?: string, days?: number): { ok: boolean } {
  return scheduleFollowData(bizId, days || 1, 'Pospuesto');
}

export function buildDiagnosisData(b: BizItem): DiagInput;
export function buildDiagnosisData(b?: BizItem | null): DiagInput | null;
export function buildDiagnosisData(b?: BizItem | null): DiagInput | null {
  if (!b) return null;
  let gaps: ScanGap[] = [];
  try {
gaps = (scanGaps(b) || []).slice(0, 3);
  } catch (e) {
safeCatchDirect(e, 'ops');
gaps = [];
  }
  const packs: string[] = [];
gaps.forEach((g) => {
    (g.packs || []).forEach((p: string) => {
      if (packs.indexOf(p) < 0) packs.push(p);
    });
  });
  if (!packs.length) packs.push('gbp-fix', 'contact-30s');
  const setup = packs.reduce((a: number, id: string) => {
    const s = svcById(id);
    return a + Number((s && s[3]) ?? 0);
  }, 0);
  const mrr = packs.reduce((a: number, id: string) => a + svcMrr(id), 0);

  const offer = MIALIKE_STANDARD_OFFER;
  return { biz: b, gaps, packs, setup: setup || offer.setup, mrr: mrr || offer.mrr, offer };
}

export interface DiagInput {
biz: BizItem;
gaps: ScanGap[];
packs: string[];
setup: number;
mrr: number;
offer: { name: string; pitch: string; includes: string[]; cta: string; setup: number; mrr: number };
}

export interface _DiagView {
ag: string; gapsN: number; plural: boolean;
gaps: { title: string; why: string; pitch: string }[];
noGaps: boolean; name: string; meta: string;
offerName: string; offerPitch: string; price: string; includes: string;
cta: string; foot: string;
}

export function resolveDiagData(d: DiagInput): _DiagView;
export function resolveDiagData(d?: DiagInput | null): _DiagView | null;
export function resolveDiagData(d?: DiagInput | null): _DiagView | null {
  if (!d) return null;
  const b = d.biz;
  let L = 'es';
  try {
L = (bizLang && bizLang(b)) || 'es';
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  const packNames = (d.packs || []).map((id: string) => {
    const s = svcById(id);
    return s ? s[1] : id;
  }).join(' · ');
syncAdminFromS();
  const adm = getAdmin() || {};
  const ag = (adm && (adm).agencyName) || 'MiaLike';
  return {
ag,
gapsN: d.gaps.length,
plural: d.gaps.length !== 1,
gaps: d.gaps.map((g: ScanGap) => ({ title: g.title ?? '', why: g.why ?? '', pitch: g.pitch || '' })),
noGaps: !d.gaps.length,
name: b.name || '',
meta: (b.sector || '') + ' · ' + (b.city || '') + ' · ' + (b.rating || '—') + '★ · ' + (b.reviews || 0) + ' reseñas · ' + (b.phone || 'sin tel'),
offerName: d.offer.name,
offerPitch: d.offer.pitch,
price: eurFmt(d.setup) + ' setup' + (d.mrr ? ' + ' + eurFmt(d.mrr) + '/mes' : ''),
includes: packNames || d.offer.includes.join(', '),
cta: d.offer.cta,
foot: 'Generado con MiaLike OS · datos recopilados de fuentes reales · ' + dateEs(new Date()) + ' · idioma ' + (L || 'es').toUpperCase() };
}

export function openDiagCore(bizId?: string | null, propBiz?: string | null, anaSel?: string | null): { ok: false } | { ok: true; d: DiagInput; resolved: _DiagView } {
  const b = bizByIdGuard(bizId || propBiz || anaSel);
  if (!b) {
toastDirect('Elige un negocio', 'warn');
    return { ok: false };
  }
  const d = buildDiagnosisData(b);
  try {
setLastDiagSlice(d);
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  return { ok: true, d, resolved: resolveDiagData(d) };
}

export function bcStateData() {
syncChainFromS();
  let c = null;
  try {
c = getChain();
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  if (!c) {
    const init: ChainState = { network: 'polygon', token: 'USDT', wallets: {}, memo: '', amount: '', client: '', log: [] };
    try {
setChainSlice(init);
    } catch (e) {
safeCatchDirect(e, 'ops');
    }
    return init;
  }
  return c;
}

export interface PayNoteForm {
network?: string;
token?: string;
wallet?: string;
amount?: string;
client?: string;
memo?: string;
}

export function payNoteText(p?: PayNoteForm): string {
  const labels: Record<string, string> = { polygon: 'Polygon', eth: 'Ethereum', bsc: 'BNB Smart Chain', tron: 'TRON', sol: 'Solana' };
  const net = (p && p.network) || 'polygon';
  const tok = (p && p.token) || 'USDT';
  const wallet = (p && p.wallet) || '';
  const amount = (p && p.amount) || '[importe]';
  const client = (p && p.client) || '';
  const memo = (p && p.memo) || '';
  return 'Pago MiaLike' + (client ? ' · ' + client : '') + '\n' +
'Importe: ' + amount + (tok ? ' ' + tok : '') + '\n' +
'Red: ' + (labels[net] || net) + '\n' +
'Dirección:\n' + (wallet || '[pega wallet]') + '\n' +
    (memo ? 'Memo: ' + memo + '\n' : '') +
'Confirma el hash de la tx cuando esté minada.';
}

export function previewPayNote(form?: PayNoteForm): string {
  const c = bcStateData();
  const net = (form && form.network) || c.network || 'polygon';
  const tok = (form && form.token) || c.token || 'USDT';
  const wallet = (form && form.wallet && String(form.wallet).trim()) || (c.wallets && c.wallets[net]) || '';
  const amount = (form && form.amount && String(form.amount).trim()) || c.amount || '[importe]';
  const client = (form && form.client && String(form.client).trim()) || c.client || '';
  const memo = (form && form.memo && String(form.memo).trim()) || c.memo || '';
  const text = payNoteText({ network: net, token: tok, wallet, amount, client, memo });
  try {
setBcPayNoteSlice(text);
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  return text;
}

export function bcOnNetworkData(network?: string) {
  const c = Object.assign({}, bcStateData());
c.network = network || 'polygon';
  try {
setChainSlice(c);
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  return c;
}

export function bcSaveData(form?: PayNoteForm) {
  const c = Object.assign({}, bcStateData());
c.network = (form && form.network) || 'polygon';
c.token = (form && form.token) || 'USDT';
c.memo = (form && form.memo) || '';
c.amount = (form && form.amount) || '';
c.client = (form && form.client) || '';
  if (!c.wallets) c.wallets = {};
c.wallets[c.network] = (form && form.wallet && String(form.wallet).trim()) || '';
  try {
setChainSlice(c);
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
persistNow();
  return c;
}

export async function bcSha256Data(str?: string): Promise<string> {
  const s = String(str == null ? '' : str);
  try {
    const cryptoObj = (globalThis).crypto;
    if (cryptoObj && cryptoObj.subtle) {
      const buf = new TextEncoder().encode(s);
      const hash = await cryptoObj.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {
safeCatchDirect(e, 'ops');
  }

  try {
    const cryptoObj = (globalThis).crypto;
    if (cryptoObj && cryptoObj.subtle) throw new Error('retry');
  } catch {
    /* noop */
  }
  let h = 0;
  for (let i = 0; i < s.length; i++) {
h = (h << 5) - h + s.charCodeAt(i);
h |= 0;
  }
  return 'local-' + Math.abs(h).toString(16) + '-' + s.length;
}

export async function sealCore(text?: string, client?: string): Promise<{ ok: boolean; hash?: string; warn?: string }> {
  const t = String(text || '');
  if (!t.trim()) {
toastDirect('Pega contenido o carga desde Taller', 'warn');
    return { ok: false, warn: 'empty' };
  }
  const hash = await bcSha256Data(t.trim());
  try {
setBcHashSlice(hash);
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
  const c = Object.assign({}, bcStateData());
c.log = c.log || [];
c.log.unshift({ at: Date.now(), hash, n: t.trim().length, client: client || '' });
c.log = c.log.slice(0, 20);
  try {
setChainSlice(c);
  } catch (e) {
safeCatchDirect(e, 'ops');
  }
persistNow();
toastDirect('Hash calculado');
  return { ok: true, hash };
}
