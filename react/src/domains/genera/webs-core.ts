import { bizById } from '../intel/domain';
import { hmsEs } from '../sistema/dates';

import { getProtoSel, setProtoSelSlice, syncProtoSelFromS } from '../../store/slices/protoSel';
import { getRouting, syncRoutingFromS, type RoutingMap } from '../../store/slices/routing';
import { getWebGenMode, syncWebGenModeFromS, getWebGenAbort, syncWebGenAbortFromS, getWebSkill, syncWebSkillFromS, getWebMulti, syncWebMultiFromS, type WebSkill, type WebMulti } from '../../store/slices/websGen';
import type { WchatState } from './genera';
import { setWebIdentityViewSlice, setWebPreviewViewSlice, setWebProtosViewSlice } from '../../store/slices/misc';
import { getWchatMsgsView, setWchatMsgsViewSlice, setWchatFilesViewSlice } from '../../store/slices/misc';
import { showView } from '../sistema/hub-run';
import type { BizItem } from '../../store/slices/biz';
import type { AipRow } from '../../store/types';
import type { TermState } from '../../store/slices/term';
import { bindModelPickersOnce } from './mpick-bind';

import { webGenAbortRun } from './webs-base';

import { firstReadyModelIdData } from './ai-base';

let wchatSeq = 0;
export function setWebGenActive(v: boolean): void {
__webGenActive = v;
}
import { resolveMpickShell } from './mpick';
import { onModelPick } from './mpick-models';
import { showMpickShell } from './mpick';
import { getWgTermView, setWgTermViewSlice, getWgMultiView, setWgMultiViewSlice } from '../../store/slices/misc';

import { setWebGenUiSlice } from '../../store/slices/webgenUi';

import { setWebsModalSlice } from '../../store/slices/websModal';
import { setWebGenAbortSlice } from '../../store/slices/websGen';
import { setRoutingTask } from '../../store/slices/routing';
import { getTerm, setTermSlice, syncTermFromS } from '../../store/slices/term';
import { webGenResolveModelData, webGenWithTimeoutData, generateRealWebProtosRunData, getWebProtosForModeData, buildProtosHtmlData, buildProtosStateData, runWebChatData, wchatUsePropData, setWebGenModeData, goWebsForData, wc } from './webs-run';
import { genDnaFor, renderIdentity } from '../sistema/misc';
import { renderTerm as renderTermDirect } from './termview';
import { registerAct, resolveAct } from '../../lib/events';
import { safeCatch } from '../../lib/utils';
import { toast, $, copyText } from '../../lib/dom';
import { persistDebounced } from '../../lib/persist';
export function renderWebs() {
    const wb = webSnap();

    const id = getProtoSel() || wb.ps;
    const b = bizById(id);
    const hid = $('#webAiModel') as HTMLInputElement | null;
    const wrap = $('#webAiModelWrap');
    if (wrap) {
onModelPick('webAi', function (id: string) {
setRoutingTask('Prototipos web', id);
                if (hid)
hid.value = id;
                try {
persistDebounced();
                }
            catch (e) {
                if (typeof safeCatch === "function")
safeCatch(e, "webs");
            }

        });
bindModelPickersOnce();
    }

    if (!b || !b.dna) {
setWebIdentityViewSlice({ empty: true });
setWebProtosViewSlice(null);
        return;
    }
renderIdentity(b);
renderProtos(b);
    try {
setWebGenMode(wb.md === "pro" ? "pro" : "standard");
    }
    catch (e0) {
        if (typeof safeCatch === "function")
safeCatch(e0, "webs");
    }

    try {
        const fSk = resolveAct('fillWebSkillSelects');
        if (typeof fSk === 'function') fSk();
    }
    catch (eSk) {
        if (typeof safeCatch === "function")
safeCatch(eSk, "webs");
    }

    try {
        const fMs = resolveAct('renderWebMultiSlots');
        if (typeof fMs === 'function') fMs();
    }
    catch (e) {
safeCatch(e, "webs");
    }
setTimeout(initWebChatboxEvents, 0);
}
export function webGenStop() {
    try {
setWebGenAbortSlice(true);
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "webs");
    }

    try {
webGenAbortRun();
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "webs");
    }
webGenLog('STOP requested — cancelando la llamada en vuelo…', 'warn');
    try {
webMultiLog('STOP requested…', 'warn');
    }
    catch (e2) {
        if (typeof safeCatch === "function")
safeCatch(e2, "webs");
    }
toast('Parando… (corta el paso actual)', 'warn');
}
export function webGenShowStop(which?: string) {

    const w = which === 'main' || which === 'multi' || which === 'both' ? which : null;
setWebGenUiSlice({ stop: w as 'main' | 'multi' | 'both' | null });
}
export function webGenHideStop() {

setWebGenUiSlice({ stop: null });
}
export function webGenShow() {

setWebGenUiSlice({ panel: true });
webGenSetProgress(0, true);
setWgTermViewSlice([]);
}
export function webGenSetProgress(pct?: number, _force?: boolean) {
pct = Math.max(0, Math.min(100, Math.round(pct ?? 0)));

setWebGenUiSlice({ genPct: pct });
}
export function webGenHeartbeat(label?: string, logFn?: (msg?: string, kind?: string) => void) {
logFn = logFn || webGenLog;
    const t0 = Date.now();
    const iv = setInterval(function () {

        let ab = false;
        try {
syncWebGenAbortFromS();
ab = getWebGenAbort();
        }
        catch {
            /* noop */
        }
        if (ab) {
clearInterval(iv);
            return;
        }
        const sec = Math.round((Date.now() - t0) / 1000);
logFn('API · ' + (label || 'request') + ' · ' + sec + 's…', 'info');
    }, 15000);
    return function () { clearInterval(iv); };
}
export function webGenLog(msg?: string, kind?: string) {
    const term = (document.getElementById('webGenTerm') as HTMLElement);
    if (!term)
        return;
    const ts = hmsEs();

    const cur = wgRows(getWgTermView());
cur.push({ time: ts, msg: msg || '', cls: 'wg-line' + (kind ? (' wg-' + kind) : '') });
setWgTermViewSlice(cur);
}

export function webGenResolveModel(modelId?: string, mp?: AipRow) {
    return webGenResolveModelData(modelId, mp);
}

export function webGenWithTimeout(promise?: Promise<string>, ms?: number, label?: string) {
    return webGenWithTimeoutData(promise, ms, label);
}

export let __webGenActive = false;
export function generateRealWebProtos(b?: BizItem, modelId?: string, mp?: AipRow) {
    if (__webGenActive) {
toast('Ya hay una generación web en curso · espera o pula Parar', 'warn');
        return Promise.resolve();
    }
__webGenActive = true;
    return generateRealWebProtosRunData(b, modelId, mp).finally(function () { __webGenActive = false; });
}

export function getWebProtosForMode(b?: BizItem | null) {
    return getWebProtosForModeData(b);
}

export function buildProtosHtml(b?: BizItem, forModal?: boolean) {
    return buildProtosHtmlData(b, forModal);
}
export function showProtoInSandbox(bizId?: string, idx?: number, fullscreen?: boolean) {
    const b: BizWeb | null = bizById(bizId || '') as BizWeb | null;
    const list = getWebProtosForMode(b || undefined);
    if (idx == null || !b || !list || !list[idx]) {
toast('Prototipo no disponible', 'warn');
        return;
    }

    const title = (b.name || 'Web') + ' · ' + (list[idx].name || ('Proto ' + (idx + 1))) +
        (fullscreen ? ' · Pantalla completa' : '');
setWebsModalSlice({ proto: { open: true, fs: !!fullscreen, title: title, html: list[idx].html || '<p>Empty</p>' } });
}
export function openProtoApple(bizId?: unknown, idx?: unknown) {
showProtoInSandbox(bizId as string | undefined, idx as number | undefined, false);
}
export function closeProtoApple() {

setWebsModalSlice({ proto: { open: false, fs: false, title: 'Prototipo', html: '' } });
}

export function openProtoFullscreen(bizId?: unknown, idx?: unknown) {
showProtoInSandbox(bizId as string | undefined, idx as number | undefined, true);
}

export function buildProtosState(b?: BizItem) {
    return buildProtosStateData(b);
}
export function renderProtos(b?: BizItem) {
    const el = $('#webProtos');
    if (!el)
        return;

setWebProtosViewSlice(buildProtosState(b));
}
export function openWebPreview(id?: unknown) {
    const b: BizWeb | null = bizById(String(id || '')) as BizWeb | null;
    if (!b || !b.dna) {
toast('Este negocio aún no tiene un prototipo generado', 'warn');
        return;
    }

setWebPreviewViewSlice({ dna: b.dna, protos: buildProtosState(b) });

}
export function closeWebPreview() {

    try {
setWebPreviewViewSlice(null);
    } catch (e) {
safeCatch(e, "webs");
    }
}

export function goWebsFor(id?: unknown) {
goWebsForData(id as string | undefined);
}

registerAct('renderWebChatModelSel', () => { renderWebChatModelSel(); });

registerAct('webMktRemoveFile', (i) => { webMktRemoveFile(typeof i === 'string' || typeof i === 'number' ? i : undefined); });
export function renderWebChatModelSel() {
    const wb = webSnap();
    const cur = firstReadyModelIdData(wc().modelId || wb.rt['Prototipos web'] || 'puter-auto');
    const hid = $('#webChatModel') as HTMLInputElement | null;
    if (hid)
hid.value = cur;
    const wrap = $('#webChatModelWrap');
    if (wrap) {
showMpickShell(wrap, resolveMpickShell('webChat', cur, true, {
compact: true
        }));
onModelPick('webChat', function (id: string) {
wc().modelId = id;
            if (hid)
hid.value = id;
        });
bindModelPickersOnce();
    }
}
export function webChatSuggest(text?: string) {
    const inp = $('#webChatInput') as HTMLTextAreaElement | null;
    if (inp) {
inp.value = text as string;
inp.focus();
    }
}
export function wchatAddMsg(role?: string, content?: unknown, loading?: boolean) {
    const box = $('#webChatMsgs');
    if (!box)
        return null;
    const label = role === 'user' ? 'Tú' : loading ? 'IA · generating…' : 'IA';

    const id = 'wchat@' + ++wchatSeq;
    const cur = wchatRows(getWchatMsgsView());
cur.push({ id, role: role || 'ai', label, loading: !!loading, content: String(content ?? '') });
setWchatMsgsViewSlice(cur);
    return id;
}
export function showWebChatPreview(htmlCode?: string, modelLabel?: string) {

wc().lastHtml = htmlCode ?? '';
setWebsModalSlice({ preview: { show: true, html: htmlCode ?? '', label: '✦ ' + (modelLabel || '') } });
}
export function openWchatFull() {
    if (!wc().lastHtml) {
toast('Genera primero una web', 'warn');
        return;
    }

setWebsModalSlice({ wchat: { open: true, html: wc().lastHtml } });
}
export function closeWchatFull() {

setWebsModalSlice({ wchat: { open: false, html: '' } });
}
export function webMktPickFile() {
    const inp = (document.getElementById('webMktFileInput') as HTMLElement);
    if (inp)
inp.click();
}
export function webMktOnFiles() {
    const inp = document.getElementById('webMktFileInput') as HTMLInputElement | null;
    if (!inp || !inp.files)
        return;
wc().pendingFiles = wc().pendingFiles || [];
Array.prototype.forEach.call(inp.files, function (f: File) {
        if (!f.type || f.type.indexOf('image/') !== 0)
            return;
        const reader= new FileReader();
reader.onload = function () {
            (wc().pendingFiles || []).push({ name: f.name, type: f.type, dataUrl: reader.result });
webMktRenderAttach();
        };
reader.readAsDataURL(f);
    });
inp.value = '';
}
export function webMktRenderAttach() {

    const files: Array<{ name?: string }> = (wc().pendingFiles || []) as Array<{ name?: string }>;

    if (!files.length) {
setWchatFilesViewSlice({ hidden: true, files: [] });
        return;
    }
setWchatFilesViewSlice({
hidden: false,
files: files.map(function (f: { name?: string }, i: number) {
            return { name: f.name || ('img' + i), idx: i };
        }),
    });
}
export function webMktRemoveFile(i?: string | number) {
i = parseInt(String(i ?? ''), 10);
    if (!wc().pendingFiles)
        return;
wc().pendingFiles.splice(i, 1);
webMktRenderAttach();
}

export async function runWebChat() {
    const inp = $('#webChatInput') as HTMLTextAreaElement | null;
    const prompt = inp ? inp.value.trim() : '';
    if (!prompt) {
toast('Escribe un prompt primero', 'warn');
        return;
    }
    const bizSel = ($('#webBizPro') as HTMLSelectElement | null) || ($('#webBiz') as HTMLSelectElement | null);
    const bizId = bizSel ? bizSel.value : null;
    const modelId = (($('#webChatModel') as HTMLInputElement | null)?.value) || null;
    if (inp)
inp.value = '';

    const setStep = (_n: number) => {};
    const btn = $('#btnWebChat') as HTMLButtonElement | null;
    await runWebChatData(prompt, { bizId: bizId, modelId: modelId }, {
setStep: setStep,
setBusy: function (v?: boolean) { if (btn) btn.disabled = !!v; }
    });
}
export function wchatCopyHtml() {
    if (!wc().lastHtml) {
toast('No hay HTML generado todavía', 'warn');
        return;
    }
    const done = () => toast('HTML copiado al portapapeles');
    copyText(wc().lastHtml || '').then(done, function (e?: unknown) {
safeCatch(e, 'webs:clip');
    });
}
export function wchatRefine() {
    const inp = $('#webChatInput') as HTMLTextAreaElement | null;
    if (inp) {
inp.focus();
inp.placeholder = 'Describe los cambios que quieres hacer en la web generada…';
    }
}

export function wchatUseProp() {
    const bizSel = ($('#webBizPro') as HTMLSelectElement | null) || ($('#webBiz') as HTMLSelectElement | null);
wchatUsePropData(bizSel ? bizSel.value : null);
}
export function initWebChatboxEvents() {

    const inp = $('#webChatInput') as HTMLTextAreaElement | null;
    if (inp && !inp.dataset.bound) {
inp.dataset.bound = '1';
inp.addEventListener('keydown', (e: KeyboardEvent) => {
                if (e.key === 'Enter' && !e.shiftKey) {
e.preventDefault();
                    void runWebChat();
                }
        });
    }
    const btnFull = $('#btnWebChatFullscreen') as HTMLButtonElement | null;
    if (btnFull && !btnFull.dataset.bound) {
btnFull.dataset.bound = '1';
btnFull.addEventListener('click', openWchatFull);
    }
    const btnCopy = $('#btnWebChatCopyHtml') as HTMLButtonElement | null;
    if (btnCopy && !btnCopy.dataset.bound) {
btnCopy.dataset.bound = '1';
btnCopy.addEventListener('click', wchatCopyHtml);
    }
    const btnRefine = $('#btnWebChatRefine') as HTMLButtonElement | null;
    if (btnRefine && !btnRefine.dataset.bound) {
btnRefine.dataset.bound = '1';
btnRefine.addEventListener('click', wchatRefine);
    }
    const btnUse = $('#btnWebChatUseProp') as HTMLButtonElement | null;
    if (btnUse && !btnUse.dataset.bound) {
btnUse.dataset.bound = '1';
btnUse.addEventListener('click', wchatUseProp);
    }
renderWebChatModelSel();
}

export function setWebGenMode(mode?: string) {
    const wb = webSnap();

    const id = (getProtoSel() || wb.ps) ?? undefined;
setWebGenModeData(mode, id);
}
export function openWebInMarketingChat() {
    const wb = webSnap();
    const id = (($('#webBizPro') as HTMLSelectElement | null)?.value) || (($('#webBiz') as HTMLSelectElement | null)?.value) || wb.ps;

    const b = bizById(id) as BizWeb | null;
syncTermFromS();
setTermSlice({ mode: 'agency' });
setTermSlice({ project: 'webs' });
    if (b) {
setProtoSelSlice(b.id);
        if (!b.dna && typeof genDnaFor === 'function')
genDnaFor(b);

        const dna = (b.dna || {}) as { colors?: string[]; tagline?: string; briefFromScore?: string; city?: string };
        const ctx = [
'Proyecto: web / landing para negocio local.',
'Negocio: ' + (b.name || ''),
'Sector: ' + (b.sector || ''),
'Ciudad: ' + (b.city || dna.city || ''),
'Rating: ' + (b.rating ? b.rating : 'N/D') + ' (' + (b.reviews ?? 0) + ' reseñas)',
'Paleta: ' + ((dna.colors || []).join(', ')),
'Claim: ' + (dna.tagline || ''),
'Brief Score: ' + (dna.briefFromScore || b.webBriefFromScore || ''),
'',
'Objetivo: genera HTML5 completo autocontenido (CSS en <style>) de landing mobile-first con hero, servicios, CTA y contacto. Devuelve el HTML listo para cliente.'
        ].filter(Boolean).join('\n');
setTermSlice({ pendingPrefill: ctx });

    }
persistDebounced();
    if (typeof showView === 'function')
showView('term');
setTimeout(function () {

        let wbtm: TermState = {};
        try {
syncTermFromS();
wbtm = getTerm() || {};
        } catch { /* noop */ }
        try {
            if (wbtm)
setTermSlice({ mode: 'agency' });
            let inp = (document.getElementById('termInput') as HTMLTextAreaElement | null) || document.querySelector('#view-term textarea, #view-term .term-input, #termComposer input, #termComposer textarea') as HTMLTextAreaElement | null;
            if (!inp)
inp = document.querySelector('[data-term-input], #termText, .term-compose-input');
            if (inp && wbtm.pendingPrefill) {
inp.value = wbtm.pendingPrefill;
inp.focus();
            }
            if (typeof renderTermDirect === 'function')
renderTermDirect();
        }
        catch (e2) {
safeCatch(e2, 'webs');
        }
toast('MiaLike Chat · Marketing · contexto web cargado');
    }, 120);
}

export function webChatMaximize() {
setWebsModalSlice({ apple: { open: true, min: false } });
}

export function webChatMinimize() {
setWebsModalSlice({ apple: { open: false, min: true } });
}
export function webChatMaximizeClose() {
setWebsModalSlice({ apple: { open: false, min: false } });
}
export function onWebBizChange() {
    const sel = document.getElementById('webBiz') as HTMLSelectElement | null;
    const v = sel ? sel.value : '';
    if (v)
setProtoSelSlice(v);

        try {
persistDebounced();
        }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'webs');
    }
    try {
renderWebs();
    }
    catch (e2) {
        if (typeof safeCatch === 'function')
safeCatch(e2, 'webs');
    }
}
export function onWebBizProChange() {
    const sel = document.getElementById('webBizPro') as HTMLSelectElement | null;
    const v = sel ? sel.value : '';
    if (v)
setProtoSelSlice(v);

        try {
persistDebounced();
        }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'webs');
    }
    try {
renderWebs();
    }
    catch (e2) {
        if (typeof safeCatch === 'function')
safeCatch(e2, 'webs');
    }
}

export function webMultiLog(msg?: string, kind?: string) {
    const term = (document.getElementById('webMultiTerm') as HTMLElement);
    if (!term)
        return;
    const d = new Date();
    const ts = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');

    const cur = wgRows(getWgMultiView());
cur.push({ time: ts, msg: msg || '', cls: 'wg-line' + (kind ? (' ' + kind) : '') });
setWgMultiViewSlice(cur);
}
export function webMultiLogBackupBtn(slotIdx?: string | number, failedModelId?: string) {
    const term = (document.getElementById('webMultiTerm') as HTMLElement);
    if (!term)
        return;

    const cur = wgRows(getWgMultiView());
cur.push({ time: '', msg: '', cls: 'wg-line warn', backup: { slot: String(slotIdx), failed: failedModelId || '' } });
setWgMultiViewSlice(cur);
}

export interface BizWeb extends BizItem { webProtos?: Array<{ name?: string; html?: string }>; webBriefFromScore?: string }

export interface WgRow { time: string; msg: string; cls: string; backup?: { slot: string; failed: string }; live?: boolean }
export function wgRows(v: unknown): WgRow[] {
  if (!Array.isArray(v)) return [];
  const out: WgRow[] = [];
  for (const r of v) {
    if (!r || typeof r !== 'object') continue;
    const m = r as Partial<WgRow>;
    const row: WgRow = { time: typeof m.time === 'string' ? m.time : '', msg: typeof m.msg === 'string' ? m.msg : '', cls: typeof m.cls === 'string' ? m.cls : '' };
    if (m.live === true) row.live = true;
    const b = m.backup as { slot?: unknown; failed?: unknown } | undefined;
    if (b && typeof b === 'object' && (typeof b.slot === 'string' || typeof b.slot === 'number')) {
row.backup = { slot: String(b.slot), failed: typeof b.failed === 'string' ? b.failed : '' };
    }
out.push(row);
  }
  return out;
}
export function webSnap() {
    let ps = null, rt: RoutingMap = {}, md = 'standard', ab = false, tm: TermState = {}, ws: WebSkill = {}, wm: WebMulti = {};
    try { syncProtoSelFromS(); ps = getProtoSel(); } catch { /* noop */ }
    try { syncRoutingFromS(); rt = getRouting() || {}; } catch { /* noop */ }
    try { syncWebGenModeFromS(); md = getWebGenMode() || 'standard'; } catch { /* noop */ }
    try { syncWebGenAbortFromS(); ab = getWebGenAbort(); } catch { /* noop */ }
    try { syncTermFromS(); tm = getTerm() || {}; } catch { /* noop */ }
    try { syncWebSkillFromS(); ws = getWebSkill() || {}; } catch { /* noop */ }
    try { syncWebMultiFromS(); wm = getWebMulti() || {}; } catch { /* noop */ }
    return { ps, rt, md, ab, tm, ws, wm };
}

export interface WchatMsgRow { id: string; role: string; label: string; loading: boolean; content: string; state?: WchatState }
export function wchatRows(v: unknown): WchatMsgRow[] {
  if (!Array.isArray(v)) return [];
  const out: WchatMsgRow[] = [];
  for (const r of v) {
    if (!r || typeof r !== 'object') continue;
    const m = r as Partial<WchatMsgRow>;
    if (typeof m.id !== 'string' || typeof m.role !== 'string') continue;
    const row: WchatMsgRow = {
id: m.id, role: m.role, label: typeof m.label === 'string' ? m.label : '',
loading: m.loading === true, content: typeof m.content === 'string' ? m.content : '',
    };
    const st = validWchatState(m.state);
    if (st) row.state = st;
out.push(row);
  }
  return out;
}
export function showWchatState(handle: unknown, state: WchatState): void {
  if (typeof handle !== 'string') return;
  const st = validWchatState(state);
  if (!st) return;
setWchatMsgsViewSlice(wchatRows(getWchatMsgsView()).map((m) => (m.id === handle ? { ...m, state: st } : m)));
}

function validWchatState(v: unknown): WchatState | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as { kind?: unknown; model?: unknown; message?: unknown; step?: unknown };
  if (typeof s.model !== 'string') return null;
  if (s.kind === 'steps' || s.kind === 'generated' || s.kind === 'text') {
    if (s.kind === 'steps') {
      const st: WchatState = { kind: s.kind, model: s.model };

      if (typeof s.step === 'number') st.step = s.step;
      return st;
    }
    return { kind: s.kind, model: s.model };
  }
  if (s.kind === 'error' && typeof s.message === 'string') {
    return { kind: 'error', model: s.model, message: s.message };
  }
  return null;
}
