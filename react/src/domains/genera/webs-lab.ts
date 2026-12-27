import { __webGenActive, setWebGenActive, closeProtoApple, closeWchatFull, closeWebPreview, generateRealWebProtos, getWebProtosForMode, goWebsFor, initWebChatboxEvents, onWebBizChange, onWebBizProChange, openProtoApple, openProtoFullscreen, openWchatFull, openWebInMarketingChat, openWebPreview, renderProtos, renderWebs, runWebChat, setWebGenMode, showWebChatPreview, wchatAddMsg, webChatMaximize, webChatSuggest, webGenHeartbeat, webGenHideStop, webGenLog, webGenSetProgress, webGenShow, webGenShowStop, webGenStop, webMktOnFiles, webMktPickFile, webMktRenderAttach, webMultiLog, webMultiLogBackupBtn } from './webs-core';
import { showWchatState, webSnap } from './webs-core';
import type { BizWeb } from './webs-core';
import { bizById } from '../intel/domain';
import { setWebSkillsViewSlice, setWebMultiSlotsViewSlice } from '../../store/slices/misc';
import { showView } from '../sistema/hub-run';
import type { BizItem } from '../../store/slices/biz';
import type { AipRow } from '../../store/types';
import { bindModelPickersOnce } from './mpick-bind';

import { webGenNewRun } from './webs-base';
import { openMpick } from './mpick';
import { setWgMultiViewSlice } from '../../store/slices/misc';

import { setConnSecOpenSlice } from '../../store/slices/connSec';
import { setWebGenAbortSlice } from '../../store/slices/websGen';
import { importScoreToWebData, wc } from './webs-run';
import { genDnaFor } from '../sistema/misc';

import { logActivity } from '../sistema/adminview';
import type { WchatState } from './genera';
import type { WebSkillItem } from './webs-run';
import { getWebMulti, setWebSkillSlice, setWebMultiSlice, syncWebMultiFromS } from '../../store/slices/websGen';

import { getWebGenUi, setWebGenUiSlice } from '../../store/slices/webgenUi';
import { parseGithubRepo } from './repoparse';
import { getWebSkillsListData, ensureWebSkillStateData, getActiveWebSkillsData, buildWebGenContextBlockData, webSkillPromptBlockData, webProBackupModelData, webMultiGenerateRunData, webMultiModelsData, setWebMultiCountData, setWebSkillFromElData, toggleWebSkillIdData, saveWebBriefData, clearWebBriefData, loadWebBriefFileData, setWebRepoUrlData } from './webs-run';
import { registerAct } from '../../lib/events';
import { publishHarness } from '../../core/harness';
import { fetchWithTimeout, safeCatch } from '../../lib/utils';
import { toast, $, downloadBlob } from '../../lib/dom';
import { persistDebounced } from '../../lib/persist';
export function importScoreToWeb() {
    const wb = webSnap();
    const id = (($('#webBizPro') as HTMLSelectElement | null)?.value) || (($('#webBiz') as HTMLSelectElement | null)?.value) || wb.ps;
    const r = importScoreToWebData(id);
    if (!r.ok)
        return;
    try {
        const b = bizById(id);

        if (!b) return;

setWebGenUiSlice({ scoreBadge: 'Score ' + (b.score != null ? b.score : '✓') + ' importado' });
    }
    catch (eB) {
        if (typeof safeCatch === "function")
safeCatch(eB, "webs");
    }
}
export function downloadWebProto(bizId?: unknown, idx?: unknown) {
    try {

logActivity('Descarga web prototipo · ' + (bizId || '') + ' #' + idx, 'download');
    }
    catch (eLA) {
        if (typeof safeCatch === "function")
safeCatch(eLA, "webs");
    }
    const b = bizById(typeof bizId === 'string' ? bizId : null) as BizWeb | null;
    const list = typeof getWebProtosForMode === 'function' ? getWebProtosForMode(b) : (b && b.webProtos);
    if (idx == null || !b || !list || !list[idx as number] || !list[idx as number].html) {
toast('No HTML to download', 'warn');
        return;
    }
    const ix = idx as number;
    let name = (b.name || 'proto') + '-' + (list[ix].name || ix) + '.html';
name = String(name).replace(/[^\w.\-]+/g, '_');
    downloadBlob(name, [list[ix].html || ''], 'text/html;charset=utf-8');
toast('Downloaded ' + name);
}
export function setWebGenModeNav(mode?: string) {
    if (typeof showView === 'function')
showView('webs');
setTimeout(function () {
        try {
setWebGenMode(mode === 'pro' ? 'pro' : 'standard');
        }
        catch (e) {
            if (typeof safeCatch === 'function')
safeCatch(e, 'webs');
        }
    }, 40);
}

export function downloadWebChatHtml() {
    const wb = webSnap();
    let html = wc().lastHtml || '';
    if (!html) {

        const id = (($('#webBizPro') as HTMLSelectElement | null)?.value) || (($('#webBiz') as HTMLSelectElement | null)?.value) || wb.ps;
        const b = bizById(id) as BizWeb | null;
        if (b && b.webProtos && b.webProtos.length)
html = b.webProtos[b.webProtos.length - 1].html || '';
    }
    if (!html) {
toast('No hay web generada para descargar', 'warn');
        return;
    }
    let name = 'mialike-web.html';
    try {
        const id2 = (($('#webBizPro') as HTMLSelectElement | null)?.value) || (($('#webBiz') as HTMLSelectElement | null)?.value) || wb.ps;
        const b2 = bizById(id2);
        if (b2 && b2.name)
name = String(b2.name).replace(/[^\w.\-]+/g, '_') + '-web.html';
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "webs");
    }
    downloadBlob(name, [html], 'text/html;charset=utf-8');
toast('Descargado ' + name);
}

export function webProOpenBackupPicker(slotIdx?: unknown) {
    const idx = parseInt(String(slotIdx ?? ''), 10);
    if (isNaN(idx))
        return;
    const uid = 'webMulti' + idx;
    const root = document.querySelector('[data-mpick="' + uid + '"]');
    if (!root) {

        try {
            if (typeof renderWebMultiSlots === 'function')
renderWebMultiSlots();
        }
        catch (eR) {
            if (typeof safeCatch === "function")
safeCatch(eR, "webs");
        }

setTimeout(function () {
            const late = document.querySelector('[data-mpick="' + uid + '"]');
            if (late && typeof openMpick === 'function') {
openMpick(late as HTMLElement);
toast('Elige modelo para el slot ' + (idx + 1), 'ok');
            } else {
backupPickerMissing(idx);
            }
        }, 80);
        return;
    }
    if (root && typeof openMpick === 'function') {
openMpick(root as HTMLElement);
toast('Elige modelo para el slot ' + (idx + 1), 'ok');
    }
    else {
backupPickerMissing(idx);
    }
}

function backupPickerMissing(idx: number): void {
toast('No se encontró el selector del slot ' + (idx + 1) + ' — ábrelo arriba en Web PRO', 'warn');
    try {
        const slots = (document.getElementById('webMultiSlots') as HTMLElement);
        if (slots)
slots.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    catch (eS) {
        if (typeof safeCatch === "function")
safeCatch(eS, "webs");
    }
}

export async function webProBackupModel(slotIdx?: unknown) {
    const wb = webSnap();
    const idx = parseInt(String(slotIdx ?? ''), 10);
    if (isNaN(idx))
        return;
    const id = ((($('#webBizPro') as HTMLSelectElement | null)?.value) || wb.ps) ?? undefined;
    await webProBackupModelData(idx, { bizId: id });
}
export function webMultiProgress(pct?: number) {
pct = Math.max(0, Math.min(100, Math.round(pct ?? 0)));

setWebGenUiSlice({ multiPct: pct });
}

export function listWebSkills() { return getWebSkillsListData(); }

export function getWebSkillsList() {
    return getWebSkillsListData();
}

export function ensureWebSkillState() {
    return ensureWebSkillStateData();
}

export function getActiveWebSkills() {
    return getActiveWebSkillsData();
}

export function buildWebGenContextBlock(b?: BizItem) {
    return buildWebGenContextBlockData(b);
}

export function webSkillPromptBlock(b?: BizItem) {
    return webSkillPromptBlockData(b || null);
}
export function fillWebSkillSelects() {
    const wb = webSnap();
ensureWebSkillState();
    const list = getWebSkillsList();
    const ids = wb.ws.ids || [];
    const set: Record<string, number> = {};
ids.forEach(function (id: string) { set[id] = 1; });
    function paint(panelId: string, toggleId: string) {

        void panelId;
        void toggleId;
setWebSkillsViewSlice({ list: list.map(function (s: WebSkillItem) {
            return { id: s.id || '', name: s.name || '', prompt: s.prompt || '', on: !!set[s.id as string] };
        }) });
    }
paint('webSkillPanel', 'webSkillToggle');
paint('webProSkillPanel', 'webProSkillToggle');

}
export function toggleWebSkillPanel(which?: unknown) {

    const id = which === 'pro' ? 'pro' : 'std';
    let cur: string | null = null;
    try {
cur = getWebGenUi().skillPanel || null;
    } catch {
cur = null;
    }
    try {
setWebGenUiSlice({ skillPanel: cur === id ? null : (id as 'std' | 'pro') });
    } catch {
        /* noop */
    }
    if (cur !== id)
fillWebSkillSelects();
}

export function toggleWebSkillId(this: Element | undefined, arg?: unknown) {
    const a = arg as { target?: Element | null; getAttribute?: (n: string) => string | null } | null | undefined;
    const el = ((a && a.target) || (a && typeof a.getAttribute === 'function' ? (a as unknown as Element) : this) || null) as Element | null;
    if (!el || typeof el.getAttribute !== 'function')
        return;
    const id = el.getAttribute('data-skill-id') || (el as HTMLElement).dataset?.skillId;
    if (!id)
        return;
toggleWebSkillIdData(id, (el as HTMLInputElement).checked);
}
export async function fetchRepoContext(force?: boolean) {

    const REPO_FILES = ['README.md', 'readme.md', 'index.html', 'package.json', 'styles.css', 'css/styles.css', 'assets/css/main.css', 'src/styles.css'];
    const wb = webSnap();
ensureWebSkillState();
    const url = wb.ws.repoUrl || '';
    const gh = parseGithubRepo(url);
    if (!gh)
        return null;
    const ctx = wb.ws.repoCtx;
    if (!force && ctx && ctx.url === url && ctx.files && Object.keys(ctx.files).length)
        return ctx;
    const branches: string[] = [gh.branch, 'main', 'master'].filter((b): b is string => !!b).filter(function (b: string, i: number, a: string[]) { return a.indexOf(b) === i; });
    const base = 'https://raw.githubusercontent.com/' + gh.owner + '/' + gh.repo + '/';
    const files: Record<string, string> = {};
    for (let bi = 0; bi < branches.length; bi++) {
        for (let fi = 0; fi < REPO_FILES.length; fi++) {
            const name = REPO_FILES[fi];
            if (files[name])
                continue;
            try {

                const r = await fetchWithTimeout(base + branches[bi] + '/' + name, undefined, 10000);
                if (r.ok) {
                    const txt = await r.text();
                    if (txt && txt.length > 40 && !/^\s*404/.test(txt))
files[name] = String(txt).slice(0, 6000);
                }
            }
            catch (eF) {
                if (typeof safeCatch === "function")
safeCatch(eF, "webs");
            }
        }
        if (Object.keys(files).length >= 3)
            break; 
    }
setWebSkillSlice({ repoCtx: { url: url, fetchedAt: Date.now(), files: files } });
persistDebounced();
webGenLog('repo ' + gh.owner + '/' + gh.repo + ': ' + Object.keys(files).length + ' archivos cargados', 'info');
    return wb.ws.repoCtx;
}
export function syncWebRepoFields() {
    /* */
}

export function setWebRepoUrl(this: Element | undefined) {

    const self = this as unknown as { value?: unknown } | null | undefined;
    const src: HTMLInputElement | null = (self && typeof self.value === 'string' ? (this as unknown as HTMLInputElement) : null);
setWebRepoUrlData(src?.value);
}
export function toggleWebBrief(arg?: unknown) {

ensureWebSkillState();
    let open = false;
    try {
open = getWebGenUi().briefOpen === true;
    } catch {
open = false;
    }
    if (arg === 'close' || (arg !== 'std' && arg !== 'pro' && open)) {
        try {
setWebGenUiSlice({ briefOpen: false });
        } catch {
            /* noop */
        }
        return;
    }
    try {
setWebGenUiSlice({ briefOpen: true });
    } catch {
        /* noop */
    }

}

export function loadWebBriefFile(arg?: unknown) {
    const a = arg as { target?: HTMLInputElement | null; files?: FileList | null } | null | undefined;
    const el = ((a && a.target) || (a && a.files ? (a as unknown as HTMLInputElement) : null) || (document.getElementById('webBriefFile') as HTMLInputElement | null));
    if (!el || !el.files || !el.files.length)
        return;
    const files: File[] = Array.prototype.slice.call(el.files);

setWebGenUiSlice({ briefNames: files.map(function (f: File) { return f.name; }).join(', ') });
    let pending = files.length;
    const chunks: string[] = [];
files.forEach(function (f: File) {
        const reader= new FileReader();
reader.onload = function () {
            const text= String(reader.result || '');
            if (text) {
chunks.push('<!-- file: ' + f.name + ' -->\n' + text);
            }
pending--;
            if (pending <= 0) {
                const ta = document.getElementById('webBriefText') as HTMLTextAreaElement | null;
                const out = loadWebBriefFileData(chunks, files.length, ta ? String(ta.value || '') : '', !!ta);
                if (ta)
ta.value = out;
            }
        };
reader.onerror = function () {
pending--;
toast('No se pudo leer ' + f.name, 'err');
        };
reader.readAsText(f);
    });
}

export function saveWebBrief() {
    const ta = document.getElementById('webBriefText') as HTMLTextAreaElement | null;
    const out = saveWebBriefData(ta ? String(ta.value || '') : '');
    if (ta)
ta.value = out;
}

export function clearWebBrief() {
    const ta = document.getElementById('webBriefText') as HTMLTextAreaElement | null;
    if (ta)
ta.value = '';
clearWebBriefData();
}

export function setWebSkillFromEl(el?: HTMLInputElement | null) {
    if (!el || !el.value)
        return;
setWebSkillFromElData(el.value);
}

export function setWebMultiCount(n?: string | number) {
setWebMultiCountData(n);
renderWebMultiSlots();
}
export function setWebMultiCountFromEl(this: Element | undefined, arg?: unknown) {
    const a = arg as { target?: HTMLInputElement | null; value?: unknown } | null | undefined;
    const el = ((a && a.target) || (a && a.value != null ? (a as unknown as HTMLInputElement) : this) || null) as HTMLInputElement | null;
setWebMultiCount(el?.value);
}
export function renderWebMultiSlots() {

syncWebMultiFromS();
    const _rwm = Object.assign({ models: [], synth: '', count: 4 }, getWebMulti() || {});
    if (!Array.isArray(_rwm.models))
_rwm.models = [];
    let count = parseInt(String(_rwm.count ?? 4), 10) || 4;
    if (count < 2)
count = 2;
    if (count > 10)
count = 10;
_rwm.count = count;
    while (_rwm.models.length < count)
_rwm.models.push('');
setWebMultiSlice(_rwm);

setWebMultiSlotsViewSlice({ count });
    if (typeof bindModelPickersOnce === 'function')
bindModelPickersOnce();

fillWebSkillSelects();
}

export function openModelsMenuFromWeb() {
    try {
        if (typeof showView === 'function')
showView('connect');
setTimeout(function () {
            try {

setConnSecOpenSlice('ia', true);
                const el = (document.getElementById('conn-sec-ia') as HTMLElement);
                if (el)
el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } catch (eS) {
                if (typeof safeCatch === "function")
safeCatch(eS, "webs");
            }
        }, 80);
toast('Connections · Inteligencia — conecta o revisa modelos');
    }
    catch {
toast('Abre Connections → Inteligencia', 'warn');
    }
}

export function webMultiGenerate() {
    const wb = webSnap();
    if (__webGenActive) {
toast('Ya hay una generación web en curso · espera o pula Parar', 'warn');
        return Promise.resolve();
    }
    const id = (($('#webBizPro') as HTMLSelectElement | null)?.value) || (($('#webBiz') as HTMLSelectElement | null)?.value) || wb.ps;
    const b = bizById(id);
    if (!b) {
toast('Elige un negocio', 'warn');
        return;
    }
    if (!b.dna)
genDnaFor(b);
    const models = webMultiModelsData();
    if (models.length < 2) {
toast('Selecciona de 2 a 8 modelos', 'warn');
        return;
    }

setWebGenUiSlice({ multiPanel: true });
setWgMultiViewSlice([]);
webMultiProgress(0);
    try {
setWebGenAbortSlice(false);
webGenNewRun();
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "webs");
    }
webGenShowStop('multi');
setWebGenActive(true);
    return webMultiGenerateRunData(b).finally(function () { setWebGenActive(false); });
}

publishHarness({ goWebsFor });

registerAct('runWebChat', runWebChat);
registerAct('downloadWebChatHtml', downloadWebChatHtml);
registerAct('downloadWebProto', downloadWebProto);
registerAct('openProtoApple', openProtoApple);
registerAct('openProtoFullscreen', openProtoFullscreen);
registerAct('closeProtoApple', closeProtoApple);
registerAct('openWebPreview', openWebPreview);
registerAct('goWebsFor', goWebsFor);

registerAct('setWebGenModeNav', (...a: unknown[]) => { setWebGenModeNav(typeof a[0] === 'string' ? a[0] : undefined); });

registerAct('openWchatFull', () => { openWchatFull(); });

registerAct('renderWebs', () => { renderWebs(); });
registerAct('initWebChatboxEvents', () => { initWebChatboxEvents(); });
registerAct('importScoreToWeb', () => { importScoreToWeb(); });

registerAct('webMktPickFile', () => { webMktPickFile(); });
registerAct('webChatSuggest', (...a: unknown[]) => { webChatSuggest(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('webChatMaximize', () => { webChatMaximize(); });
registerAct('openWebInMarketingChat', () => { openWebInMarketingChat(); });

registerAct('closeWchatFull', () => { closeWchatFull(); });
registerAct('closeWebPreview', () => { closeWebPreview(); });

registerAct('fetchRepoContext', (...a: unknown[]) => fetchRepoContext(typeof a[0] === 'boolean' ? a[0] : undefined));
registerAct('fillWebSkillSelects', () => { fillWebSkillSelects(); });
registerAct('generateRealWebProtos', (...a: unknown[]) => generateRealWebProtos((a[0] ?? undefined) as BizItem | undefined, typeof a[1] === 'string' ? a[1] : undefined, (a[2] ?? undefined) as AipRow | undefined));
registerAct('renderProtos', (...a: unknown[]) => { renderProtos((a[0] ?? undefined) as BizItem | undefined); });
registerAct('renderWebMultiSlots', () => { renderWebMultiSlots(); });
registerAct('showWchatState', (...a: unknown[]) => { showWchatState(a[0], (a[1] ?? {}) as WchatState); });
registerAct('showWebChatPreview', (...a: unknown[]) => { showWebChatPreview(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined); });
registerAct('wchatAddMsg', (...a: unknown[]) => { wchatAddMsg(typeof a[0] === 'string' ? a[0] : undefined, a[1], typeof a[2] === 'boolean' ? a[2] : undefined); });
registerAct('webGenHeartbeat', (...a: unknown[]) => webGenHeartbeat(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'function' ? a[1] as (msg?: string, kind?: string) => void : undefined));
registerAct('webGenHideStop', () => { webGenHideStop(); });
registerAct('webGenLog', (...a: unknown[]) => { webGenLog(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined); });
registerAct('webGenSetProgress', (...a: unknown[]) => { webGenSetProgress(typeof a[0] === 'number' ? a[0] : undefined, typeof a[1] === 'boolean' ? a[1] : undefined); });
registerAct('webGenShow', () => { webGenShow(); });
registerAct('webGenShowStop', (...a: unknown[]) => { webGenShowStop(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('webMktRenderAttach', () => { webMktRenderAttach(); });
registerAct('webMultiLog', (...a: unknown[]) => { webMultiLog(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined); });
registerAct('webMultiLogBackupBtn', (...a: unknown[]) => { webMultiLogBackupBtn(typeof a[0] === 'string' || typeof a[0] === 'number' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined); });
registerAct('webMultiProgress', (...a: unknown[]) => { webMultiProgress(typeof a[0] === 'number' ? a[0] : undefined); });
registerAct('saveWebBrief', saveWebBrief);
registerAct('clearWebBrief', clearWebBrief);
registerAct('loadWebBriefFile', loadWebBriefFile);
registerAct('onWebBizChange', onWebBizChange);
registerAct('onWebBizProChange', onWebBizProChange);
registerAct('setWebMultiCountFromEl', setWebMultiCountFromEl);

registerAct('setWebMultiCount', (v?: unknown) => { setWebMultiCount(v as string | number | undefined); });
registerAct('webMktOnFiles', webMktOnFiles);
registerAct('toggleWebSkillId', toggleWebSkillId);
registerAct('webProOpenBackupPicker', webProOpenBackupPicker);
registerAct('webProBackupModel', webProBackupModel);
registerAct('toggleWebBrief', toggleWebBrief);
registerAct('toggleWebSkillPanel', toggleWebSkillPanel);
registerAct('webMultiGenerate', webMultiGenerate);
registerAct('webGenStop', webGenStop);
