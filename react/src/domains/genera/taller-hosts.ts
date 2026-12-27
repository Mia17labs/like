import { TALLER_PACKS } from './tallerpacks';
import { AIP } from './taller-helpers';
import { setTallerModelLabelSlice, pushTallerCorrectMsg } from '../../store/slices/tallerUi';
import { getTaller, syncTallerFromS, setTallerSlice } from '../../store/slices/taller';
import { tallerCtx, tallerSetStatus } from '../sistema/ops';
import { cleanModelTitle } from './models';
import type { AipRow } from '../../store/types';
import type { TallerCtx, TallerPackView, TallerHistEntry } from './taller-run';
import { showIco } from '../sistema/misc';

import { dsGo } from '../sistema/misc';
import { setAppsExportSlice } from '../../store/slices/appstate';
import { tallerPackData as tallerPack } from '../comercial/services-run';

import { tallerSaveHistData, tallerLoadHistData, tallerSetLangData, tallerSetToneData, tallerPickModelData, tallerSetBizData, tallerBizOptionsData, tallerResolveModelData, tallerFallbackData, tallerBuildAIPromptData, tallerAITimeoutData, tallerGenerateData, tallerRefineData, tallerCorrectSendData } from './taller-run';
import { openPreview } from './preview';

import { termCloseAllFlyouts } from './win98menu';
import { googleReviewUrl, qrImgUrl } from '../sistema/urls';
import { waMeLink } from '../comercial/wa';
import { esc, safeUrl, $, openExternal, toast, copyText, downloadBlob } from '../../lib/dom';
import type { TallerPreviewState, AtTool, TallerCardData, TallerFormData, TallerBizOpt } from './genera';
import { setTallerPreviewViewSlice as _setTallerPreviewViewSlice, setTallerBizViewSlice as _setTallerBizViewSlice, setTallerCardViewSlice as _setTallerCardViewSlice, setTallerFormViewSlice as _setTallerFormViewSlice, setTallerToolsViewSlice as _setTallerToolsViewSlice, setTallerQrViewSlice as _setTallerQrViewSlice } from '../../store/slices/misc';
import { registerAct } from '../../lib/events';
import { publishHarness } from '../../core/harness';
import { BRAND_LABEL } from '../sistema/brands';

import { safeCatch, printHtmlBlob } from '../../lib/utils';

import { persistDebounced } from '../../lib/persist';

import { logActivity } from '../sistema/adminview';

type _TallerPack = (typeof TALLER_PACKS)[number];

type _TallerMenu = HTMLElement & { __mmT?: ReturnType<typeof setTimeout>; __mmCloser?: (e: MouseEvent) => void };

import { tallerState } from './taller-states';
export { dsChipState, tallerPreviewState, tallerBizState, tallerCardState, tallerFormState, tallerToolsState, tallerQrState, tallerState } from './taller-states';

export function showTallerPreview(box: Element | null, state: TallerPreviewState): void {
  if (!box) return;
_setTallerPreviewViewSlice(state);
}
export function showTallerBizOptions(sel: Element | null, first: string, opts: TallerBizOpt[]): void {
  if (!sel) return;
_setTallerBizViewSlice({ first, opts: Array.isArray(opts) ? opts.filter((o) => !!o && typeof o === 'object') : [] });
}
export function showTallerCard(card: Element | null, c: TallerCardData): void {
  if (!card) return;
_setTallerCardViewSlice(c);
}
export function showTallerForm(form: Element | null, d: TallerFormData): void {
  if (!form) return;
_setTallerFormViewSlice(d);
}
export function showAtTools(t: AtTool): void {
_setTallerToolsViewSlice(t);
}
export function showQrOut(url: string, data: string): void {
_setTallerQrViewSlice({ url, data });
}
export function showQrPrev(url: string, data: string): void {

_setTallerPreviewViewSlice({ kind: 'qr', url, data });
}

export function readTallerFields() {
    const v = (id: string) => { const el = ($('#' + id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null); return (el && el.value) || ''; };
    return {
offer: v('tallerOffer'), notes: v('tallerNotes'), menu: v('tallerMenu'), hours: v('tallerHours'),
strengths: v('tallerStrengths'), services: v('tallerServices'), reviewGoal: v('tallerReviewGoal'),
postThemes: v('tallerPostThemes'), photoNotes: v('tallerPhotoNotes'), keywords: v('tallerKeywords'),
lsaZones: v('tallerLsaZones'), slotNotes: v('tallerSlotNotes'), deliverables: v('tallerDeliverables'),
nap: v('tallerNap'), waMsg: v('tallerWaMsg'), name: v('tallerName'), city: v('tallerCity'),
phone: v('tallerPhone'), sector: v('tallerSector')
    };
}

export function tallerUpdateLivePreview() {
    const t = tallerState();
    const box = $('#tallerLivePreview');
    if (!box)
        return;
    const menuHtml = t.menuHtml;
    const html = t.lastHtml;
    const plain = t.lastPlain;
    if (menuHtml) {
showTallerPreview(box, { kind: 'frame', html: String(menuHtml) });
        return;
    }
    if (html) {
showTallerPreview(box, { kind: 'frame', html: String(html) });
        return;
    }
    if (plain) {
showTallerPreview(box, { kind: 'pre', plain: String(plain) });
        return;
    }
showTallerPreview(box, { kind: 'empty' });
}
export function tallerOpenPreview() {
    const t = tallerState();
    const html = (t.lastHtml) || '';
    const plain = (t.lastPlain) || (($('#tallerPlain') as HTMLTextAreaElement | null)?.value) || '';
    if (!html && !plain) {
toast('Genera un pack antes', 'warn');
        return;
    }
    const pack = tallerPack();

    const mode = (html || (t.menuHtml)) ? 'iframe' : 'html';
    const bodyHtml = (t.menuHtml) || html || '';
openPreview({
title: (pack && pack.title ? pack.title : 'Entregable') + ' · preview',
html: bodyHtml,
plain: plain,
mode: mode,
downloadName: 'mialike-' + (pack && pack.id || 'pack') + '.html'
    });
}
export function tallerRefreshToolsLive() {
    const box = $('#tallerToolsLive');
    if (!box)
        return;
    try {
        const pack = tallerPack();
        const c = tallerCtx();
showAtTools((function () {
            const id = pack && pack.id;
            const url = googleReviewUrl(c.b || { name: c.name, city: c.city });
            const waMsg = ((($('#tallerWaMsg') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value)) || ('Hola, escribo por ' + (c.name || ''));

            const wa = waMeLink(c.phone ?? null, waMsg);
            if (id === 'pack-ficha' || id === 'pack-resenas') {
                return { kind: 'qr', qr: qrImgUrl(url, 120), url: url };
            }
            if (id === 'pack-wa' && c.phone) {
                return { kind: 'wa', qr: qrImgUrl(wa, 120), waHref: (/^https?:/i.test(String(wa || '')) ? safeUrl(wa) : '#'), waText: wa };
            }
            return { kind: 'none' };
        })());
    }
    catch {
        /* */
    }
}
export function tallerMakeQr() {
    const data = (($('#tallerQrInput') as HTMLInputElement | null)?.value || '').trim();
    if (!data) {
toast('Escribe una URL o texto', 'warn');
        return;
    }
    const url = qrImgUrl(data, 280);
    const out = $('#tallerQrOut');
    if (out)
showQrOut(url, data);
    const prev = $('#tallerLivePreview');
    if (prev)
showQrPrev(url, data);
toast('QR generado');
}
export function tallerQrFromReview() {
    const c = tallerCtx();
    const link = googleReviewUrl(c.b || { name: c.name, city: c.city });
    const inp = $('#tallerQrInput') as HTMLInputElement | null;
    if (inp)
inp.value = link;
tallerMakeQr();
}
export function tallerQrFromWa() {
    const c = tallerCtx();
    if (!c.phone) {
toast('Selecciona un negocio con teléfono o rellénalo', 'warn');
        return;
    }
    const msg = (($('#tallerWaMsg') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || ('Hola, escribo por ' + c.name);
    const link = waMeLink(c.phone, msg);
    const inp = $('#tallerQrInput') as HTMLInputElement | null;
    if (inp)
inp.value = link;
tallerMakeQr();
}

export function tallerSaveHist(entry?: unknown) {
tallerSaveHistData(entry as TallerHistEntry);
tallerRenderHist();
}

export function tallerRenderHist() {
    return;
}

export function tallerLoadHist(i?: unknown) {
tallerLoadHistData(i as number);
}

export function tallerSetLang(v?: unknown) {
tallerSetLangData(v as string);
}
export function tallerSetTone(v?: unknown) {
tallerSetToneData(v as string);
}
export function tallerSyncLangToneUI() {
    /* */
}

export function tallerFillModels() {
    const cur = tallerResolveModelData();

    const hid = $('#tallerModel') as HTMLInputElement | null;
    if (hid)
hid.value = cur;
tallerUpdateModelBtn(cur);

tallerBindMenuOnce();
    const menu = $('#tallerModelMenu') as HTMLElement | null;
    if (!menu)
        return;
}

export function tallerBindMenuOnce() {
    const menu = $('#tallerModelMenu') as HTMLElement | null;
    if (!menu || menu.dataset.bound === '1')
        return;
menu.dataset.bound = '1';
}
export function tallerUpdateModelBtn(id?: string) {
    let p: AipRow | null | undefined = null;
    try {

p = AIP.find(function (x: AipRow) { return x[0] === id; });
    }
    catch (e) {
safeCatch(e, "taller");
    }
    const prov = (p ? p[1] : 'puter') as string;
    const label = p ? cleanModelTitle(p[3] || p[0]) : (id || 'Choose model…');
    const brand = (typeof BRAND_LABEL !== 'undefined' && BRAND_LABEL[prov]) || prov;
    const icoEl = $('#tallerModelIco');
    if (icoEl)
showIco(icoEl, prov);

setTallerModelLabelSlice(label + (brand ? ' · ' + brand : ''));
    const hid = $('#tallerModel') as HTMLInputElement | null;
    if (hid)
hid.value = id || '';
}
export function tallerToggleModelMenu(ev?: unknown) {
    const evE = ev as Event | null | undefined;
    if (evE) {
        try {
evE.preventDefault();
evE.stopPropagation();
        }
        catch (e) {
            if (typeof safeCatch === "function")
safeCatch(e, "taller");
        }
    }
    const menu = document.getElementById('tallerModelMenu') as _TallerMenu | null;
    if (!menu)
        return;
    const open = menu.classList.contains('is-open') || !menu.hidden;

    try {
        if (menu.__mmT) clearTimeout(menu.__mmT);
        if (menu.__mmCloser) document.removeEventListener('mousedown', menu.__mmCloser);
    } catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'taller:menu-cancel', { forceLog: false });
    }
    try {
termCloseAllFlyouts();
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "taller");
    }
    if (open) {
menu.classList.remove('is-open');
menu.hidden = true;
        return;
    }
tallerFillModels();
menu.classList.add('is-open');
menu.hidden = false;
menu.style.zIndex = '100060';
    const closer = function (e: MouseEvent) {
        const t = e.target as Element | null;
        if (!t || !t.closest)
            return;
        if (t.closest('#tallerModelPick') || t.closest('.win98-flyout-portal') || t.closest('#tallerModelMenu'))
            return;
termCloseAllFlyouts();
menu.classList.remove('is-open');
menu.hidden = true;
document.removeEventListener('mousedown', closer);
    };
menu.__mmCloser = closer;
menu.__mmT = setTimeout(function () { document.addEventListener('mousedown', closer); }, 0);
}

export function tallerPickModel(id?: unknown) {
tallerPickModelData(id as string);
tallerUpdateModelBtn(id as string);
termCloseAllFlyouts();
    const menu = $('#tallerModelMenu') as HTMLElement | null;
    if (menu) {
menu.classList.remove('is-open');
menu.hidden = true;
    }
}

export function tallerFillBizSel() {
    const sel = $('#tallerBiz') as HTMLSelectElement | null;
    if (!sel)
        return;
showTallerBizOptions(sel, '— Datos manuales —', tallerBizOptionsData());
}

export function tallerSetBiz(id?: unknown) {
tallerSetBizData(id as string);
}
export function tallerBizCardHtml() {
    const c = tallerCtx();
    const card = $('#tallerBizCard') as HTMLElement | null;
    if (!card)
        return;
    if (!c.b && !c.name) {
card.hidden = true;
        return;
    }
card.hidden = false;

showTallerCard(card, { name: c.name ?? '', sector: c.sector || '', city: c.city ?? '', rating: c.rating || '', reviews: c.reviews || '', phone: c.phone ?? '', lang: c.lang ?? '' });
}
export function tallerFormHtml() {
    const pack: _TallerPack = tallerPack();
    const c = tallerCtx();
    const form = $('#tallerForm');
    if (!form)
        return;
    const id = pack.id;
showTallerForm(form, {
id: id, cat: pack.cat, title: pack.title, desc: pack.desc, ai: !!pack.ai,
hasB: !!c.b,

name: c.name === 'Vuestro negocio' ? '' : (c.name ?? ''),
city: c.city ?? '', phone: c.phone ?? '',
sector: c.sector === 'negocio local' ? '' : (c.sector ?? '')
    });
}

export function tallerFallback(pack?: unknown, c?: unknown) {
    return tallerFallbackData(pack as TallerPackView, c as TallerCtx, readTallerFields());
}

export function tallerBuildAIPrompt(pack?: unknown, c?: unknown) {
    return tallerBuildAIPromptData(pack as TallerPackView, c as TallerCtx, readTallerFields());
}

export function tallerAITimeout(p?: unknown, ms?: unknown) {
    return tallerAITimeoutData(p as Promise<string>, ms as number);
}

export async function tallerGenerate(useAI?: unknown) {
    const btn = $('#tallerBtnAI') as HTMLButtonElement | null;
    if (btn)
btn.disabled = true;
    try {
        await tallerGenerateData({ useAI: !!useAI, fields: readTallerFields() });
    }
    finally {
        if (btn)
btn.disabled = false;
    }
}

export async function tallerRefineAI() {
    const t = tallerState();
    const plain = (($('#tallerPlain') as HTMLTextAreaElement | null)?.value) || (t.lastPlain) || '';
    await tallerRefineData(plain);
}

export function tallerCorrectAppend(role?: unknown, text?: unknown) {
pushTallerCorrectMsg(role, text);
}

export async function tallerCorrectSend() {
    const t = tallerState();
    const input = $('#tallerCorrectInput') as HTMLInputElement | null;
    const instr = (input && input.value || '').trim();
    const plain = (($('#tallerPlain') as HTMLTextAreaElement | null)?.value) || (t.lastPlain) || '';
    const menuItems = (($('#tallerMenu') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || '';
    if (!instr || !plain) {
        await tallerCorrectSendData(instr, plain, menuItems);
        return;
    }
pushTallerCorrectMsg('user', instr);
    if (input)
input.value = '';
    const r = await tallerCorrectSendData(instr, plain, menuItems);
pushTallerCorrectMsg('assistant', r.ok ? 'Borrador actualizado' : 'Error: ' + r.error);
}
export function tallerCopyPlain() {
    const st = tallerState();
    const t = (($('#tallerPlain') as HTMLTextAreaElement | null)?.value) || (st.lastPlain) || '';
    if (!t) {
toast('Nada que copiar', 'warn');
        return;
    }
    copyText(t).then(function () { toast('Copiado al portapapeles'); }).catch(function () { toast('No se pudo copiar', 'warn'); });
}
export function tallerDownloadHTML() {
    const t = tallerState();
    let page = (t.menuHtml) || '';
    if (!page) {
        const plain = (($('#tallerPlain') as HTMLTextAreaElement | null)?.value) || '';
        const c = tallerCtx();
page = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + esc(c.name) + ' · MiaLike</title><style>body{font-family:system-ui,sans-serif;max-width:720px;margin:32px auto;padding:0 16px;line-height:1.5}pre{white-space:pre-wrap}</style></head><body><h1>' + esc(c.name) + '</h1><pre>' + esc(plain) + '</pre></body></html>';
    }
    const dlName = 'mialike-' + (tallerPack().id || 'pack') + '.html';
    downloadBlob(dlName, [page], 'text/html');
    try {

logActivity('Descarga taller · ' + dlName, 'download');
    }
    catch (eLA) {
        if (typeof safeCatch === "function")
safeCatch(eLA, "taller");
    }
toast('HTML descargado');
}
export function tallerBuildPrintableHtml() {
    const t = tallerState();
    const pack: _TallerPack = tallerPack();
    const c = tallerCtx();
    const plain = (($('#tallerPlain') as HTMLTextAreaElement | null)?.value) || (t.lastPlain) || '';
    const bodyHtml = (t.menuHtml) || '';
    if (bodyHtml && bodyHtml.indexOf('<html') >= 0) {

        return bodyHtml.replace('</head>', '<style>@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}@page{margin:12mm}</style></head>');
    }
    const rich = (t.lastHtml) || '';
    const title = (pack.title || 'Entregable') + ' · ' + (c.name || 'MiaLike');
    const inner = rich || ('<pre class="u-presys">' + esc(plain) + '</pre>');
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title>' +
'<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:800px;margin:0 auto;padding:24px;line-height:1.5;color:#111;background:#fff}' +
'h1,h2,h3{margin:0 0 12px}pre{white-space:pre-wrap;font-family:inherit}img{max-width:240px}' +
'.taller-tools,.ds-export-row,.taller-correct-box,button,.btn{display:none!important}' +
'@page{margin:14mm}@media print{body{padding:0}}</style></head><body>' +
'<h1>' + esc(title) + '</h1>' +
        (c.city || c.phone ? ('<p class="u-dark-fs14">' + (c.city ? esc(c.city) : '') + (c.phone ? (' · ' + esc(c.phone)) : '') + '</p>') : '') +
'<div>' + inner + '</div>' +
        (plain && rich ? ('<hr class="u-hrddd"><h2 class="u-fs14-grey">Texto plano</h2><pre>' + esc(plain) + '</pre>') : '') +
'</body></html>';
}
export function tallerExportPDF() {
    const t = tallerState();
    const plain = (($('#tallerPlain') as HTMLTextAreaElement | null)?.value) || (t.lastPlain) || '';
    const html = (t.menuHtml || t.lastHtml) || '';
    if (!plain && !html) {
toast('Genera un pack antes', 'warn');
        return;
    }
    const page = tallerBuildPrintableHtml();
    if (typeof printHtmlBlob === 'function') {
printHtmlBlob(page, { delay: 350, features: 'noopener,width=900,height=700' });
toast('Elige «Guardar como PDF» en el diálogo de impresión');
    }
    else {
toast('Visor de impresión no disponible', 'warn');
    }
}
export function tallerMarkDelivered() {

    const st = tallerState();
    if (!st.hist || !st.hist.length) {
toast('Genera un pack antes', 'warn');
        return;
    }
    try {
setTallerSlice({ hist: st.hist.map(function (h: TallerHistEntry, i: number) { return i === 0 ? { ...h, delivered: true } : h; }) });
    } catch (e0) {
        if (typeof safeCatch === 'function')
safeCatch(e0, 'taller');
    }
    const c = tallerCtx();
    if (c.b) {

        const bb = c.b as unknown as { delivery?: { lastPack?: unknown; at?: number } };
bb.delivery = bb.delivery || {};
bb.delivery.lastPack = (tallerState().hist?.[0] || {}).title;
bb.delivery.at = Date.now();
    }
    try {
        if (typeof persistDebounced === 'function')
persistDebounced();
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'taller');
    }
tallerRenderHist();
tallerSetStatus('Marcado como entregado' + (c.name ? ' · ' + c.name : ''));
toast('Entrega registrada');
}
export function tallerDownloadMenu() { tallerDownloadHTML(); }
export function buildTaller() { void tallerGenerate(false); }
export function tallerExportApp(dest?: string) {
    const t = tallerState();
    const plain = (($('#tallerPlain') as HTMLTextAreaElement | null)?.value) || (t.lastPlain) || '';
    const html = (t.menuHtml || t.lastHtml) || '';
    const pack: _TallerPack = tallerPack();
    const c = tallerCtx();
    const title = (pack.title || 'Entregable') + ' · ' + (c.name || 'MiaLike');
    if (!plain && !html) {
toast('Genera un pack antes de exportar', 'warn');
        return;
    }
setAppsExportSlice({ title: title, plain: plain, html: html, packId: pack.id, at: Date.now(), source: 'taller' });
    try {
persistDebounced();
    }
    catch (e) {
safeCatch(e, "taller");
    }
    if (dest === 'whatsapp') {
        const msg = plain.slice(0, 1500);
        const url = 'https://wa.me/?text=' + encodeURIComponent(msg);

openExternal(url);
toast('WhatsApp abierto con el texto');
        return;
    }
    if (dest === 'gmail') {
        const g = 'https://mail.google.com/mail/?view=cm&fs=1&su=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(plain.slice(0, 1800));

openExternal(g);
toast('Gmail redactar abierto');
        return;
    }
    if (dest === 'canva') {
        const brief = 'BRIEF CANVA — ' + title + '\n\nCopia esto en Canva (texto / notas del diseño):\n\n' + plain.slice(0, 2000);
        copyText(brief).then(function () {

openExternal('https://www.canva.com/');
toast('Brief copiado · Canva abierto');
            }, function (e: unknown) {
safeCatch(e, 'taller:clip');

openExternal('https://www.canva.com/');
toast('Abre Canva y pega el texto del borrador');
            });
        return;
    }
    if (dest === 'drive' || dest === 'notion' || dest === 'googleAds') {
        const dlName = 'mialike-' + (pack.id || 'pack') + '.txt';
        downloadBlob(dlName, [plain || html], 'text/plain;charset=utf-8');
        try {

logActivity('Descarga taller · ' + dlName, 'download');
        }
        catch (eLA) {
            if (typeof safeCatch === "function")
safeCatch(eLA, "taller");
        }
        const openMap: Record<string, string> = { drive: 'https://drive.google.com/', notion: 'https://www.notion.so/', googleAds: 'https://ads.google.com/' };
        if (openMap[dest])

openExternal(openMap[dest]);
toast('Archivo descargado · sube a ' + dest);
        return;
    }
tallerCopyPlain();
}

export function tallerFillBizSelect() {
    return;
}
export function renderTaller() {
syncTallerFromS();
    if (getTaller().step == null)
setTallerSlice({ step: 1 });
    if (!Array.isArray(getTaller().hist))
setTallerSlice({ hist: [] });

    const step = getTaller().step === 2 && getTaller().pack ? 2 : 1;
setTallerSlice({ step: step });
    if (step === 1)
        return;
    {
        const pack: _TallerPack = tallerPack();

tallerFormHtml();
tallerRefreshToolsLive();
        const qrApp = $('#tallerQrApp') as HTMLElement | null;
        if (qrApp)
qrApp.hidden = !((['pack-ficha', 'pack-resenas', 'pack-wa', 'pack-carta'].indexOf(pack.id) >= 0));
        try {
tallerRenderHist();
        }
        catch (e) {
safeCatch(e, "taller");
        }
        try {
            if (typeof dsGo === 'function') dsGo(2);
        }
        catch (e) {
safeCatch(e, "taller");
        }
    }
}
export function tallerBackToPick() {
setTallerSlice({ step: 1 });
renderTaller();
}
export function tallerEnterMotor(id?: unknown) {
syncTallerFromS();

setTallerSlice({ pack: id as string | null, step: 2 });
        try {
            if (typeof persistDebounced === 'function') persistDebounced();
    }
    catch (e) {
safeCatch(e, "taller");
    }
renderTaller();
}
export function tallerToggleCatFilter(_cat?: unknown, _on?: unknown) {
renderTaller();
}
export {};

publishHarness({ tallerLoadHist });

registerAct('tallerEnterMotor', tallerEnterMotor);
registerAct('tallerGenerate', tallerGenerate);

registerAct('tallerBizCardHtml', tallerBizCardHtml);
registerAct('tallerFormHtml', tallerFormHtml);
registerAct('tallerRefreshToolsLive', tallerRefreshToolsLive);
registerAct('tallerUpdateLivePreview', tallerUpdateLivePreview);

registerAct('tallerFillBizSel', () => { tallerFillBizSel(); });
registerAct('tallerFillModels', () => { tallerFillModels(); });
registerAct('tallerSyncLangToneUI', () => { tallerSyncLangToneUI(); });
registerAct('tallerRenderHist', () => { tallerRenderHist(); });

registerAct('tallerPickModel', (...a: unknown[]) => { tallerPickModel(a[0]); });

registerAct('tallerCopyPlain', () => { tallerCopyPlain(); });
registerAct('tallerCorrectSend', () => { void tallerCorrectSend(); });
registerAct('tallerBackToPick', () => { tallerBackToPick(); });
registerAct('tallerToggleModelMenu', (...a: unknown[]) => { tallerToggleModelMenu(a[0]); });
registerAct('tallerQrFromWa', () => { tallerQrFromWa(); });
registerAct('tallerQrFromReview', () => { tallerQrFromReview(); });
registerAct('tallerOpenPreview', () => { tallerOpenPreview(); });
registerAct('tallerMarkDelivered', () => { tallerMarkDelivered(); });
registerAct('tallerMakeQr', () => { tallerMakeQr(); });
registerAct('tallerExportPDF', () => { tallerExportPDF(); });
registerAct('tallerExportApp', (...a: unknown[]) => { tallerExportApp(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('tallerDownloadHTML', () => { tallerDownloadHTML(); });
registerAct('tallerSetTone', (...a: unknown[]) => { tallerSetTone(a[0]); });
registerAct('tallerSetLang', (...a: unknown[]) => { tallerSetLang(a[0]); });
registerAct('tallerSetBiz', (...a: unknown[]) => { tallerSetBiz(a[0]); });

registerAct('renderTaller', () => { renderTaller(); });
registerAct('tallerLoadHist', tallerLoadHist);
registerAct('tallerOpenPreview', tallerOpenPreview);
