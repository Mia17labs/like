import type { ActName } from '../../lib/actNames';
import type { SealEntry } from '../../store/slices/appstate';

import { resolveAct } from '../../lib/events';
import { noteBizMove } from '../../lib/team-leads';
import { dateTimeEs, dateEs } from './dates';

import { bizById } from '../intel/domain';

import { trackContact } from '../comercial/contact-log';

import { showView } from './hub-run';

import { createPortal } from 'react-dom';
import { setDiagViewSlice, getDiagView, useDiagView } from '../../store/slices/misc';
function validDiagGaps(v: unknown): DiagGap[] {
  if (!Array.isArray(v)) return [];
  return v.filter((g): g is DiagGap => !!g && typeof g === 'object');
}
function validDiag(d: unknown): DiagData | null {
  if (!d || typeof d !== 'object') return null;
  const v = d as Partial<DiagData>;
  if (typeof v.ag !== 'string' || typeof v.name !== 'string') return null;
  return {
ag: v.ag, gapsN: typeof v.gapsN === 'number' ? v.gapsN : 0, plural: v.plural === true,
gaps: validDiagGaps(v.gaps), noGaps: v.noGaps === true, name: v.name,
meta: typeof v.meta === 'string' ? v.meta : '', offerName: typeof v.offerName === 'string' ? v.offerName : '',
offerPitch: typeof v.offerPitch === 'string' ? v.offerPitch : '', price: typeof v.price === 'string' ? v.price : '',
includes: typeof v.includes === 'string' ? v.includes : '', cta: typeof v.cta === 'string' ? v.cta : '',
foot: typeof v.foot === 'string' ? v.foot : '',
  };
}
export function DiagModalPortal(): React.JSX.Element | null {
  const st = useDiagView() as { open?: unknown; data?: unknown } | null;
  if (typeof document === 'undefined' || !st) return null;
  const open = st.open === true;
  const d = validDiag(st.data);
  if (!open && !d) return null;
  return createPortal(
    <div id="diagModal" className={'diag-modal' + (open ? ' open' : '')}>
<DiagModal sheet={d ? <DiagSheet d={d} /> : null} />
</div>,
document.body,
  );
}
function callDiag(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

export type HashState = { kind: 'idle' } | { kind: 'calc' } | { kind: 'hash'; hash: string };

export function BcHash({ state }: { state: HashState }): React.JSX.Element {
  if (state.kind === 'calc') {
    return <span className="dim">Calculando…</span>;
  }
  if (state.kind === 'hash') {
    return <span className="mono">sha256:{state.hash}</span>;
  }
  return <></>;
}

export function BcLog({ log }: { log: SealEntry[] }): React.JSX.Element {
  if (!log.length) {
    return <p className="empty">Sin sellos aún</p>;
  }
  return (
    <>
{log.map((e, i) => (
        <div key={i} className="bc-log-item">
<b className="mono">{(e.hash || '').slice(0, 18)}…</b>
<span className="dim small">
{dateTimeEs(e.at || 0)} · {e.n || 0} chars{e.client ? ' · ' + e.client : null}
</span>
</div>
      ))}
</>
  );
}

export function DiagModal({ sheet }: { sheet?: React.JSX.Element | null }): React.JSX.Element {
  return (
    <>
<div className="diag-modal-bg" onClick={() => callDiag('closeDiagnosis')}></div>
<div className="diag-modal-card">
<div className="diag-toolbar">
<button type="button" className="btn btn-mini" onClick={() => callDiag('closeDiagnosis')}>
Cerrar
          </button>
<button type="button" className="btn btn-mini" data-act="printDiagnosis">
Imprimir / PDF
          </button>
<button type="button" className="btn btn-mini btn-primary" data-act="copyDiagnosisWA">
Copiar WA
          </button>
<button type="button" className="btn btn-mini btn-primary" data-act="sendDiagnosisWA">
Enviar WA
          </button>
</div>
<div id="diagMount">{sheet || null}</div>
</div>
</>
  );
}

export interface DiagGap {
title: string;
why: string;
pitch: string;
}

export interface DiagData {
ag: string;
gapsN: number;
plural: boolean;
gaps: DiagGap[];
noGaps: boolean;
name: string;
meta: string;
offerName: string;
offerPitch: string;
price: string;
includes: string;
cta: string;
foot: string;
}

export function DiagSheet({ d }: { d: DiagData }): React.JSX.Element {
  return (
    <>
<div className="diag-sheet" id="diagSheet">
<header className="diag-head">
<div>
<b>{d.ag}</b>
<span>Diagnóstico · 1 página</span>
</div>
<div className="diag-score">
{d.gapsN}
<small>
{' '}
fallo{d.plural ? 's detectados' : ' detectado'}
</small>
</div>
</header>
<h2>{d.name}</h2>
<p className="diag-meta">{d.meta}</p>
<h3>3 fallos que te restan clientes</h3>
{d.noGaps ? (
          <p className="dim">Sin fallos críticos detectados · mantén presencia local.</p>
        ) : (
d.gaps.map((g, i) => (
            <div key={i} className="diag-gap">
<span className="diag-n">{i + 1}</span>
<div>
<b>{g.title}</b>
<p>{g.why}</p>
<em>{g.pitch}</em>
</div>
</div>
          ))
        )}
<div className="diag-offer">
<b>{d.offerName}</b>
<p>{d.offerPitch}</p>
<div className="diag-price">{d.price}</div>
<p className="dim small">Incluye: {d.includes}</p>
<p className="diag-cta">{d.cta}</p>
</div>
<footer className="diag-foot">{d.foot}</footer>
</div>
</>
  );
}

import { diagnosisWaText, type DiagData as DiagStore } from './diag';

import { svcById } from '../comercial/svcatalog';

import { getLastDiag, syncLastDiagFromS, getBcPayNote, syncBcPayNoteFromS, getBcHash, syncBcHashFromS } from '../../store/slices/misc';
import { getTaller, setTallerSlice, syncTallerFromS, type TallerState } from '../../store/slices/taller';

import { getAdmin, syncAdminFromS, type AdminState } from '../../store/slices/admin';
import { getPropBiz, syncPropBizFromS } from '../../store/slices/propBiz';
import { getAnaSel, syncAnaSelFromS } from '../../store/slices/anaSel';
import { getBiz, syncBizFromS, type BizItem } from '../../store/slices/biz';
import { getTerm, syncTermFromS, type TermState } from '../../store/slices/term';

function opsSnap(): { adm: AdminState; pb: string | null; an: string | null; t: TallerState; tm: TermState; bz: BizItem[] } {
    let adm: AdminState = {}, pb: string | null = null, an: string | null = null, t: TallerState = {}, tm: TermState = {}, bz: BizItem[] = [];
    try { syncAdminFromS(); adm = getAdmin() || {}; } catch { /* noop */ }
    try { syncPropBizFromS(); pb = getPropBiz(); } catch { /* noop */ }
    try { syncAnaSelFromS(); an = getAnaSel(); } catch { /* noop */ }
    try { syncTallerFromS(); t = getTaller() || {}; } catch { /* noop */ }
    try { syncTermFromS(); tm = getTerm() || {}; } catch { /* noop */ }
    try { syncBizFromS(); bz = getBiz() || []; } catch { /* noop */ }
    return { adm, pb, an, t, tm, bz };
}

import { ensureBizOpsData, scheduleFollowData, completeFollowData, snoozeFollowData, followsDueData, followsUpcomingData, buildDiagnosisData, resolveDiagData, openDiagCore, bcStateData, bcOnNetworkData, bcSaveData, bcSha256Data, sealCore, type BizOpsExtra, type DiagInput } from './ops-run';
import { TALLER_PACKS } from '../genera/tallerpacks';
import type { TallerCtx, TallerPackView } from '../genera/taller-run';
import { TALLER_SKILLS } from '../genera/tallerskills';
import { bizLang } from './lang';
import { isVideoModel, isImageModel } from '../genera/models';
import { googleReviewUrl, qrImgUrl } from './urls';
import { waMeLink } from '../comercial/wa';
import { esc, safeUrl, eur, $ } from '../../lib/dom';

import { renderAll as renderAllDue } from '../../boot-init';
function renderTaller(...a: unknown[]): void {
  try {
    const f = resolveAct('renderTaller');
    if (typeof f === 'function') (f as (...a: unknown[]) => void)(...a);
  } catch { /* sin vista: noop */ }
}

export function ensureBizOps(b?: (BizItem & BizOpsExtra) | null) {
ensureBizOpsData(b);
}
export function scheduleFollow(bizId?: string, days?: number, note?: string) {
scheduleFollowData(bizId, days, note);
}
export function completeFollow(bizId?: string) {
completeFollowData(bizId);
}
export function snoozeFollow(bizId?: string, days?: number) {
snoozeFollowData(bizId, days);
}
export function followsDue() {
    return followsDueData();
}
export function followsUpcoming(hours?: number) {
    return followsUpcomingData(hours);
}

export function buildDiagnosis(b?: BizItem | null) {
    return buildDiagnosisData(b);
}
export function resolveDiag(d?: DiagInput | null) {
    return resolveDiagData(d);
}
export function diagnosisHtml(d?: DiagInput | null) {
    const os = opsSnap();
    if (!d)
        return '';
    const b = d.biz;
    const L = typeof bizLang === 'function' ? bizLang(b) : 'es';
    const gaps = d.gaps.map(function (g, i) {
        return '<div class="diag-gap"><span class="diag-n">' + (i + 1) + '</span><div><b>' + esc(g.title) + '</b><p>' + esc(g.why) + '</p><em>' + esc(g.pitch || '') + '</em></div></div>';
    }).join('') || '<p class="dim">Sin fallos críticos detectados · mantén presencia local.</p>';
    const packNames = d.packs.map(function (id) {
        const s = svcById(id);
        return s ? s[1] : id;
    }).join(' · ');
    const ag = (os.adm && os.adm.agencyName) || 'MiaLike';

    return '<div class="diag-sheet" id="diagSheet">' +
'<header class="diag-head"><div><b>' + esc(ag) + '</b><span>Diagnóstico · 1 página</span></div>' +
'<div class="diag-score">' + d.gaps.length + '<small> fallo' + (d.gaps.length === 1 ? '' : 's') + ' detectado' + (d.gaps.length === 1 ? '' : 's') + '</small></div></header>' +
'<h2>' + esc(b.name) + '</h2>' +
'<p class="diag-meta">' + esc(b.sector || '') + ' · ' + esc(b.city || '') + ' · ' + (b.rating || '—') + '★ · ' + (b.reviews || 0) + ' reseñas · ' + esc(b.phone || 'sin tel') + '</p>' +
'<h3>3 fallos que te restan clientes</h3>' + gaps +
'<div class="diag-offer"><b>' + esc(d.offer.name) + '</b>' +
'<p>' + esc(d.offer.pitch) + '</p>' +
'<div class="diag-price">' + eur(d.setup) + ' setup' + (d.mrr ? (' + ' + eur(d.mrr) + '/mes') : '') + '</div>' +
'<p class="dim small">Incluye: ' + esc(packNames || d.offer.includes.join(', ')) + '</p>' +
'<p class="diag-cta">' + esc(d.offer.cta) + '</p></div>' +
'<footer class="diag-foot">Generado con MiaLike OS · datos recopilados de fuentes reales · ' + dateEs(new Date()) + ' · idioma ' + (L || 'es').toUpperCase() + '</footer></div>';
}

export function openDiagnosis(bizId?: unknown) {
    const os = opsSnap();
    const r = openDiagCore(bizId as string | null, os.pb, os.an);
    if (!r.ok)
        return;
setDiagViewSlice({ open: true, data: r.resolved });
}
export function closeDiagnosis() {
    const cur = getDiagView() as { data?: unknown } | null;
setDiagViewSlice({ open: false, data: (cur && cur.data) || null });
}
export function printDiagnosis() {

    const html = ($('#diagMount') as HTMLElement | null)?.outerHTML ?? '';
    const page = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Diagnóstico MiaLike</title><style>body{font-family:system-ui,sans-serif;padding:24px;color:#111;max-width:720px;margin:auto}.diag-gap{display:flex;gap:12px;margin:12px 0;padding:12px;border:1px solid #ddd;border-radius:8px}.diag-n{font-weight:700;font-size:20px}.diag-offer{margin-top:20px;padding:16px;background:#f6f6f6;border-radius:8px}.diag-price{font-size:22px;font-weight:700;margin:8px 0}.diag-head{display:flex;justify-content:space-between;align-items:center}.diag-score{font-size:32px;font-weight:700}</style></head><body>' + html + '</body></html>';
    if (typeof printHtmlBlob === 'function') {
printHtmlBlob(page, { delay: 300 });
    }
    else {
toast('Visor de impresión no disponible', 'warn');
    }
}
export function copyDiagnosisWA() {
syncLastDiagFromS();
    const d = getLastDiag() as DiagStore | null;
    if (!d)
        return;
    const t = diagnosisWaText(d);
    copyText(t).then(function () {
toast('Diagnóstico copiado para WhatsApp');
        }).catch(function () {
toast('Copia manual: ' + t.slice(0, 80) + '…', 'warn');
        });
}
export function sendDiagnosisWA() {
syncLastDiagFromS();

    const d = getLastDiag() as (DiagStore & { biz: BizItem }) | null;
    if (!d || !d.biz)
        return;
    const t = diagnosisWaText(d);
    const phone = d.biz.phone ? String(d.biz.phone).replace(/[^0-9+]/g, '') : '';
    if (phone) {
openExternal('https://wa.me/' + phone.replace(/^\+/, '') + '?text=' + encodeURIComponent(t));
        
        try { trackContact(d.biz, 'whatsapp', 'Diagnóstico por WhatsApp'); } catch { /* noop */ }
    } else {
copyDiagnosisWA();
toast('Sin teléfono · texto copiado');
    }
scheduleFollow(d.biz.id, 2, 'Post diagnóstico');
    if (d.biz.stage === 'nuevo')
d.biz.stage = 'contactado';
noteBizMove(d.biz);
persistDebounced();

    { renderAllDue(); }
}
export function openTaller(svcId?: unknown, bizId?: unknown) {
    const os = opsSnap();
    if (!getTaller() || !Object.keys(getTaller()).length)
syncTallerFromS();
    let pack = null;
    if (svcId) {
        const found = TALLER_PACKS.find(function (p) {
            return (p.svc || []).indexOf(svcId as string) >= 0;
        });
        if (found)
pack = found.id;
    }
    if (pack) {
setTallerSlice({ pack: pack, step: 2 });
    }
    else {
setTallerSlice({ step: 1 });
    }

setTallerSlice({ biz: (bizId as string | null) || os.pb || os.an || os.t.biz || null });
showView('taller');
renderTaller();
}
export function tallerBiz(): BizItem | null | undefined {
    const os = opsSnap();
    const id = os.t && os.t.biz;
    return id ? bizById(id) : null;
}
export function tallerLangCode(): string {
    const os = opsSnap();
    let v = (os.t && os.t.lang) || 'auto';

    try {
syncTallerFromS();
        const tl = (getTaller() || {}).lang;
        if (tl) v = tl;
    } catch {
        /* noop */
    }
    if (v && v !== 'auto')
        return v;
    const b = tallerBiz();
    if (b && b.lang)
        return b.lang;
    if (b)

        return isoLang(b.country);
    return 'es';
}
export function tallerTone(): string {
    const os = opsSnap();

    try {
syncTallerFromS();
        const tt = (getTaller() || {}).tone;
        if (tt) return tt;
    } catch {
        /* noop */
    }
    return (os.t && os.t.tone) || 'profesional';
}
export function tallerModelId() {
    const os = opsSnap();
    const s = $('#tallerModel') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    const cands = [(s && s.value), os.t && os.t.model, os.tm && os.tm.model];
    for (let i = 0; i < cands.length; i++) {
        const m = cands[i];
        if (!m)
            continue;
        const row = (typeof aipById === 'function') ? aipById(m) : null;

        if (row && typeof isVideoModel === 'function' && (isVideoModel(row) || isImageModel(row)))
            continue;
        return m;
    }
    return 'puter-auto';
}
export function tallerCtx(): TallerCtx {
    const b = tallerBiz();
    const name = (b && b.name) || (($('#tallerName') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || '';
    const city = (b && b.city) || (($('#tallerCity') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || '';
    const phone = (b && b.phone) || (($('#tallerPhone') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || '';
    const sector = (b && b.sector) || (($('#tallerSector') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || 'negocio local';
    const rating = b && b.rating ? b.rating : 0;
    const reviews = b && b.reviews ? b.reviews : 0;
    const address = (b && (b.address || (b as { vicinity?: string }).vicinity)) || '';
    return {
b: b,
name: name || 'Vuestro negocio',
city: city,
phone: phone,
sector: sector,
rating: rating,
reviews: reviews,
address: address,
lang: tallerLangCode(),
tone: tallerTone()
    };
}
export function tallerSkillFor(pack?: TallerPackView | null) {
    if (!pack || !pack.id)
        return null;
    return TALLER_SKILLS[pack.id] || null;
}
export function tallerToolsPanel(pack?: TallerPackView | null, c?: TallerCtx | null) {

    const cc = c as TallerCtx;
    const id = pack && pack.id;
    const url = googleReviewUrl(cc.b || {
name: cc.name,
city: cc.city
    });
    const waMsg = (($('#tallerWaMsg') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || ('Hola, escribo por ' + (cc.name || ''));
    const wa = waMeLink(cc.phone || null, waMsg);
    if (id === 'pack-ficha' || id === 'pack-resenas') {
        return '<div class="at-tool"><img src="' + qrImgUrl(url, 120) + '" width="120" height="120" alt="QR reseñas"><div><div class="atelier-field-label">QR reseñas</div><p class="mono small u-breakall" >' + esc(url) + '</p></div></div>';
    }
    if (id === 'pack-wa' && cc.phone) {
        return '<div class="at-tool"><img src="' + qrImgUrl(wa, 120) + '" width="120" height="120" alt="QR WhatsApp"><div><div class="atelier-field-label">WhatsApp</div><p class="mono small u-breakall" ><a href="' + (/^https?:/i.test(String(wa || '')) ? safeUrl(wa) : '#') + '" target="_blank" rel="noopener">' + esc(wa) + '</a></p></div></div>';
    }
    return '';
}
export function tallerSetStatus(msg?: string) {

setTallerSlice({ status: msg || '' });
}
export function tallerOutput(html?: string, plain?: string, meta?: { label?: string }) {
syncTallerFromS();
setTallerSlice({ lastHtml: html, lastPlain: plain || '', lastMeta: meta || {} });

    { const f = resolveAct('tallerUpdateLivePreview'); if (typeof f === 'function') f(); }
}

export function bcState() {
    return bcStateData();
}
export function bcOnNetwork() {
    const c = bcOnNetworkData((($('#bcNetwork') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || 'polygon');
    const w = $('#bcWallet') as HTMLInputElement | null;
    if (w)
w.value = (c.wallets && c.wallets[c.network]) || '';
bcUpdatePayPreview();
}
export function bcSave() {
bcSaveData({
network: (($('#bcNetwork') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || 'polygon',
token: (($('#bcToken') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || 'USDT',
memo: (($('#bcMemo') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || '',
amount: (($('#bcAmount') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || '',
client: (($('#bcClient') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || '',
wallet: (($('#bcWallet') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value.trim()) || '',
    });
bcUpdatePayPreview();
toast('Blockchain guardado');
}
export function bcUpdatePayPreview() {
    /* */
}
export function bcCopyPayNote() {
bcSave();
bcUpdatePayPreview();
syncBcPayNoteFromS();
    const t = getBcPayNote() || '';
    if (!t) {
toast('Nada que copiar', 'warn');
        return;
    }
    copyText(t).then(function () {
toast('Nota de cobro copiada');
        }, function (e: unknown) {
safeCatch(e, 'ops:clip');
        });
}

export async function bcSha256(str?: string) {
    return await bcSha256Data(str);
}

export async function bcSeal() {
    const text = (($('#bcSealText') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || '';
    if (!text.trim()) return;
    try {
        const r = await sealCore(text, (($('#bcClient') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || '');
        if (!r.ok)
            return;
    }
    catch (e) {
        const em = (e as { message?: unknown })?.message || e;
toast(String(em), 'err');
    }
}
export function bcFromTaller() {
    const os = opsSnap();
    const plain = (os.t && os.t.lastPlain) || (($('#tallerPlain') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || '';
    const html = (os.t && (os.t.menuHtml || os.t.lastHtml)) || '';
    const t = plain || html || '';
    if (!t) {
toast('No hay entregable en Taller', 'warn');
        return;
    }
    const ta = $('#bcSealText') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    if (ta)
ta.value = t.slice(0, 50000);
toast('Contenido de Taller cargado');
}
export function bcCopyHash() {
syncBcHashFromS();
    const h = getBcHash() || '';
    if (!h) {
toast('Calcula un hash antes', 'warn');
        return;
    }
    copyText(h).then(function () {
toast('Hash copiado');
        }, function (e: unknown) {
safeCatch(e, 'ops:clip');
        });
}

publishHarness({ scheduleFollow, completeFollow, openDiagnosis, tallerBiz });

import { registerAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';

import { toast, openExternal, copyText } from '../../lib/dom';

import { persistDebounced } from '../../lib/persist';

import { isoLang, printHtmlBlob, safeCatch } from '../../lib/utils';

import { aipById } from '../../core/catalog';
registerAct('tallerCtx', tallerCtx);
registerAct('tallerModelId', tallerModelId);
registerAct('tallerOutput', (...a: unknown[]) => {
tallerOutput(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined, (a[2] ?? undefined) as { label?: string } | undefined);
});
registerAct('tallerSetStatus', (...a: unknown[]) => {
tallerSetStatus(typeof a[0] === 'string' ? a[0] : undefined);
});
registerAct('tallerSkillFor', (...a: unknown[]) => tallerSkillFor((a[0] ?? null) as TallerPackView | null));

registerAct('bcUpdatePayPreview', () => { bcUpdatePayPreview(); });
registerAct('tallerToolsPanel', (...a: unknown[]) => tallerToolsPanel((a[0] ?? null) as TallerPackView | null, (a[1] ?? null) as TallerCtx | null));
registerAct('scheduleFollow', (...a: unknown[]) => {
scheduleFollow(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'number' ? a[1] : undefined, typeof a[2] === 'string' ? a[2] : undefined);
});

registerAct('snoozeFollow', (...a: unknown[]) => { snoozeFollow(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'number' ? a[1] : undefined); });

registerAct('openDiagnosis', (...a: unknown[]) => { openDiagnosis(a[0]); });

registerAct('closeDiagnosis', () => { closeDiagnosis(); });

registerAct('sendDiagnosisWA', () => { sendDiagnosisWA(); });

registerAct('printDiagnosis', () => { printDiagnosis(); });
registerAct('copyDiagnosisWA', () => { copyDiagnosisWA(); });
registerAct('openTaller', (...a: unknown[]) => { openTaller(a[0] as string | undefined, (a[1] ?? undefined) as string | undefined); });
