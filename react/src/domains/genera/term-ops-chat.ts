import type { ActName } from '../../lib/actNames';
import { syncTermFromS, setTermSlice, getTerm } from '../../store/slices/term';
import type { ArtifactItem } from '../../store/slices/term';
import type { AipRow } from '../../store/types';
import { AIP as AIP_CATALOG } from '../../core/catalog';
import { termUidData, getChatArtData, setChatArtData, pruneChatArtsData, termSaveCurrentChatData, termNewChatData, termLoadChatData, termDeleteChatData, termExtractArtifactsData, termSelectFileData, termUseArtInWebData } from './term-run';
import { setTermArtViewSlice as _setTermArtViewSlice } from '../../store/slices/misc';
import { setBodyFlag, hasBodyFlag, toggleBodyFlag } from '../../store/slices/bodyFlags';
import { resolveAct } from '../../lib/events';
import { showView } from '../sistema/hub-run';
import { $, toast, downloadBlob } from '../../lib/dom';
import { persistDebounced } from '../../lib/persist';
import { safeCatch } from '../../lib/utils';

export function termSnap() {
    try { syncTermFromS(); } catch { /* noop */ }
    try { return getTerm() || {}; } catch { return {}; }
}

export function callTermArt(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (f) f(...args);
  } catch {
    /* noop */
  }
}
export interface ArtPanelData {
id: string;
title: string;
isHtml: boolean;
code: string;
preHtml: string; 
}

export function showArtPanel(d: ArtPanelData): void {
_setTermArtViewSlice(d);
}

export function termUid() {
    return termUidData();
}

export function pruneChatArts() {
pruneChatArtsData();
}

export function termSaveCurrentChat() {
termSaveCurrentChatData();
}

export function termNewChat() {
termNewChatData();
    const inp = $('#termInput') as HTMLTextAreaElement | null;
    if (inp) {
inp.value = '';
inp.style.height = 'auto';
inp.focus();
    }
}

export function termLoadChat(id?: string | null) {
termLoadChatData(id);
}

export function termDeleteChat(id?: string | null, ev?: Event) {
    if (ev) {
ev.preventDefault();
ev.stopPropagation();
    }
termDeleteChatData(id);
}

export function termExtractArtifacts(text?: string, modelLabel?: string) {
termExtractArtifactsData(text, modelLabel);
}
export function termOpenArtifact(id?: unknown) {
    const tm = termSnap();
    const a: ArtifactItem | undefined = (tm.artifacts || []).find(function (x: ArtifactItem) {
        return x.id === id;
    });
    const code = a ? a.content : getChatArtData(String(id || ''));
    if (!code) {
toast('Artefacto no encontrado', 'warn');
        return;
    }
    if (a)
setChatArtData(String(id || ''), code);

    const isHtml = a ? a.isHtml : (/<html[\s>]/i.test(code) || /<!DOCTYPE/i.test(code));
    const title = a ? (a.title ?? (isHtml ? 'Landing HTML' : 'Code')) : (isHtml ? 'Landing HTML' : 'Code');
showArtPanel({ id: String(id || ''), title: title, isHtml: !!isHtml, code: String(code), preHtml: String(code).slice(0, 12000) + (String(code).length > 12000 ? '\n…' : '') });
}
export function termCloseArtPanel() {

_setTermArtViewSlice(null);
}
export function termToggleProjects() {

    try {
syncTermFromS();
        const cur = !!termSnap().projectsCollapsed;
setTermSlice({ projectsCollapsed: !cur });
        if (typeof persistDebounced === 'function')
persistDebounced();
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "term");
    }
}
export function termToggleFilesPanel() {
    const open: boolean = hasBodyFlag('term-files-open');
    if (open)
termCloseFilesPanel();
    else
termOpenFilesPanel();
}
export function termOpenFilesPanel() {
    const tm = termSnap();

setBodyFlag('term-files-open', true);
setBodyFlag('term-files-wide', false);
setTermSlice({ _filesFolder: tm._filesFolder || 'all' });
termRenderFilesPanel();
}
export function termCloseFilesPanel() {

setBodyFlag('term-files-open', false);
setBodyFlag('term-files-wide', false);
}
export function termToggleFilesExpand() {

toggleBodyFlag('term-files-wide');
}

export function termRenderFilesPanel() {
    return;
}

export function termSelectFile(id?: string, keep?: boolean) {
termSelectFileData(id, keep);
}
export function termBindFilesPanelOnce() {
    const panel = $('#termFilesPanel') as HTMLElement | null;
    if (!panel || panel.dataset.bound === '1')
        return;
panel.dataset.bound = '1';
panel.addEventListener('click', function (e: Event) {
        const f = (e.target as HTMLElement | null)?.closest('[data-files-folder]');
        if (f) {
setTermSlice({ _filesFolder: f.getAttribute('data-files-folder') || 'all' });
setTermSlice({ _filesSel: null });
termRenderFilesPanel();
        }
    });
}
export function termDownloadArtifact(id?: unknown) {
    const tm = termSnap();
    const a: ArtifactItem | undefined = (tm.artifacts || []).find(function (x: ArtifactItem) {
        return x.id === id;
    });
    const code = a ? a.content : getChatArtData(String(id || ''));
    if (!code) {
toast('Artefacto no encontrado', 'warn');
        return;
    }
    const isHtml = a ? !!a.isHtml : (/<html[\s>]|<!DOCTYPE/i.test(code));
    const lang = (a && a.type) || (isHtml ? 'html' : 'code');
    const ext = isHtml ? 'html' : (/css/i.test(lang) ? 'css' : (/js|javascript|ts/i.test(lang) ? 'js' : (/json/i.test(lang) ? 'json' : (/py|python/i.test(lang) ? 'py' : 'txt'))));
    const name = 'mialike-' + (isHtml ? 'landing' : 'code') + '-' + Date.now() + '.' + ext;
    const mime = isHtml ? 'text/html' : (ext === 'json' ? 'application/json' : 'text/plain');
    try {
        downloadBlob(name, [code as BlobPart], mime + ';charset=utf-8');
toast('Descargado · ' + name);
    }
    catch {
toast('No se pudo descargar', 'warn');
    }
}

export function termUseArtInWeb(id?: string) {
    const r: { ok: boolean; code?: string } = termUseArtInWebData(id);
    if (!r.ok || !r.code)
        return;
    const code = r.code;
showView('webs');
setTimeout(function () {
        try {

            if (!document.querySelector('#view-webs.active')) return;
            const iframe = $('#webChatIframe') as HTMLIFrameElement | null;
            if (iframe)
iframe.srcdoc = code;
            const prev = $('#webChatPreviewCard') as HTMLElement | null;
            if (prev)
prev.hidden = false;
toast('HTML cargado en Webs');
        }
        catch {
openWchatFull();
        }
    }, 100);
}

export const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];
export function openWchatFull(): void {
  try {

    const f = resolveAct('openWchatFull');
    if (typeof f === 'function') (f as () => void)();
  } catch { /* sin webs: noop */ }
}
