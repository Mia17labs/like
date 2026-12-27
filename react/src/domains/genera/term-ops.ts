import { setTermSlice, getTerm } from '../../store/slices/term';
import type { AipRow } from '../../store/types';
import type { Win98Prov, Win98Fam, Win98Series } from './win98menu';

import { termProjectSystemData, termProjectData, termModelsByProviderData, termSendData } from './term-run';
import { exitChatIA, applyTermChatMode } from '../sistema/misc';
import { cleanModelTitle, modelSeriesOf, isMediaModel, modelProviderLabel, modelFamilyBrand } from './models';
import { modelDisplayNameData } from './ai-run';
import { mpFn, termCloseAllFlyouts, showWin98Menu } from './win98menu';
import { termBuildUserContentData, termActiveSkillsData, termToggleSkillData, termSkillsSystemExtraData, termEffortConfigData, termSetEffortData, termRemoveFileData, termTryImageGenData, termClearData, termStopData } from './term-run';
import { registerAct } from '../../lib/events';
import { publishHarness } from '../../core/harness';
import { PROVIDER_LABELS, BRAND_ICO, BRAND_LABEL } from '../sistema/brands';
import { brandLogo } from '../sistema/brands';
import { showView } from '../sistema/hub-run';
import { safeCatch } from '../../lib/utils';
import { $, toast } from '../../lib/dom';
import { persistDebounced } from '../../lib/persist';

import { AIP, callTermArt, openWchatFull, pruneChatArts, showArtPanel, termBindFilesPanelOnce, termCloseArtPanel, termCloseFilesPanel, termDeleteChat, termDownloadArtifact, termExtractArtifacts, termLoadChat, termNewChat, termOpenArtifact, termOpenFilesPanel, termRenderFilesPanel, termSaveCurrentChat, termSelectFile, termSnap, termToggleFilesExpand, termToggleFilesPanel, termToggleProjects, termUid, termUseArtInWeb } from './term-ops-chat';
export { AIP, callTermArt, openWchatFull, pruneChatArts, showArtPanel, termBindFilesPanelOnce, termCloseArtPanel, termCloseFilesPanel, termDeleteChat, termDownloadArtifact, termExtractArtifacts, termLoadChat, termNewChat, termOpenArtifact, termOpenFilesPanel, termRenderFilesPanel, termSaveCurrentChat, termSelectFile, termToggleFilesExpand, termToggleFilesPanel, termToggleProjects, termUid, termUseArtInWeb };
export type { ArtPanelData } from './term-ops-chat';
export interface TermFilesEv { target?: { files?: ArrayLike<File> | null; value?: unknown } | null; dataTransfer?: { files?: ArrayLike<File> | null } | null }
export type WiredEl = HTMLElement & { _termWired?: boolean; _termDrop?: boolean; _termPaste?: boolean };

interface _PlusMenu extends HTMLElement { __plusT?: ReturnType<typeof setTimeout>; __plusCloser?: (e?: Event) => void }

if (typeof document !== 'undefined') {
setTimeout(function () {
        try {
termBindComposerMedia();
        }
        catch (e) {
            if (typeof safeCatch === "function")
safeCatch(e, "term");
        }
    }, 0);
}

export function termSetStatus(_left?: unknown, _right?: unknown) {
  void _left;
  void _right;
}
export function termSuggest(t?: unknown) {
    const inp = $('#termInput') as HTMLTextAreaElement | null;
    if (inp) {
inp.value = String(t ?? '');
inp.focus();
inp.style.height = 'auto';
inp.style.height = Math.min(inp.scrollHeight, 180) + 'px';
    }
}

export function termProjectSystem() {
    return termProjectSystemData();
}

export function termProject(id?: string) {
    return termProjectData(id);
}
export function termBindSideOnce() {
    const tm = termSnap();
    const side = $('#claudeSide') as HTMLElement | null;
    if (!side || side.dataset.bound === '1')
        return;
side.dataset.bound = '1';
side.addEventListener('click', function (e: Event) {
        const t = (e.target as HTMLElement | null)?.closest('[data-action]');
        if (!t || !side.contains(t))
            return;
        const act = t.getAttribute('data-action');
e.preventDefault();
e.stopPropagation();
        if (act === 'project')
termProject(t.getAttribute('data-project') || 'ventas');
        else if (act === 'load-chat')
termLoadChat(t.getAttribute('data-chat'));
        else if (act === 'del-chat')
termDeleteChat(t.getAttribute('data-chat'), e);
        else if (act === 'open-art')
termOpenArtifact(t.getAttribute('data-art'));
        else if (act === 'dl-art')
termDownloadArtifact(t.getAttribute('data-art'));
        else if (act === 'new-chat')
termNewChat();
        else if (act === 'toggle-files')
termToggleFilesPanel();
        else if (act === 'toggle-projects')
termToggleProjects();
        else if (act === 'exit')
exitChatIA();
        else if (act === 'search-chats') {

            const curOpen = !!(tm.chatSearchOpen);
setTermSlice({ chatSearchOpen: !curOpen });
            if (!curOpen) {
setTermSlice({ chatSearchQ: '' });
setTimeout(function () {
                    try {

                        if (!document.querySelector('#view-term.active')) return;
                        const si = $('#termChatSearch') as HTMLInputElement | null;
                        if (si)
si.focus();
                    }
                    catch (e) {
safeCatch(e, "term");
                    }
                }, 30);
            }
        }
        else if (act === 'go-imagine') {
            try {
showView('media');
            }
            catch {
toast('Media', 'info');
            }
        }
        else if (act === 'go-auto') {
            try {
showView('auto');
            }
            catch {
                try {
showView('connect');
                }
                catch (x) {
safeCatch(x, "term");
                }
            }
        }
        else if (act === 'toggle-skills') {
            try {

                const btn = $('#termPlusBtn');
                if (btn)
termTogglePlusMenu({
stopPropagation: function () { },
preventDefault: function () { }
                    });
                else
toast('Abre + para skills', 'info');
            }
            catch {
toast('Skills en el menú +', 'info');
            }
        }
    });

}
export function renderTermSide() {
termBindSideOnce();

}

let __termMediaBound = false;
export function termBindComposerMedia() {
    if (__termMediaBound)
        return;
__termMediaBound = true;
    function wireInput(id?: string, kind?: string) {
        const el = document.getElementById(id || '') as WiredEl | null;
        if (!el || el._termWired)
            return;
el._termWired = true;
el.addEventListener('change', function (ev: Event) {
termOnFiles(ev, kind);
        });
    }
wireInput('termFileInputImg', 'image');
wireInput('termFileInputVideo', 'video');
wireInput('termFileInputText', 'text');
wireInput('termFileInputAudio', 'audio');
    const composer = (document.querySelector('.claude-composer-wrap') || document.querySelector('.claude-composer')) as WiredEl | null;
    if (composer && !composer._termDrop) {
composer._termDrop = true;
composer.addEventListener('dragover', function (e: Event) {
e.preventDefault();
composer.classList.add('term-drop-hover');
        });
composer.addEventListener('dragleave', function () {
composer.classList.remove('term-drop-hover');
        });
composer.addEventListener('drop', function (e: DragEvent) {
e.preventDefault();
composer.classList.remove('term-drop-hover');
            if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
termOnFiles({ dataTransfer: e.dataTransfer }, 'image');
            }
        });
    }
    const inp = document.getElementById('termInput') as (HTMLTextAreaElement & { _termPaste?: boolean }) | null;
    if (inp && !inp._termPaste) {
inp._termPaste = true;
inp.addEventListener('paste', function (e: ClipboardEvent) {
            const items = e.clipboardData && e.clipboardData.items;
            if (!items)
                return;
            const files: File[] = [];
            for (let i = 0; i < items.length; i++) {
                if (items[i].type && items[i].type.indexOf('image') === 0) {
                    const f = items[i].getAsFile();
                    if (f)
files.push(f);
                }
            }
            if (files.length) {
e.preventDefault();
termOnFiles({ dataTransfer: { files: files } }, 'image');
            }
        });
    }
}
export function termTogglePlusMenu(ev?: Event | { stopPropagation(): void; preventDefault(): void }) {
    try {
termBindComposerMedia();
    }
    catch (eB) {
        if (typeof safeCatch === "function")
safeCatch(eB, "term");
    }
    try {
termRenderSkillsUI();
    }
    catch (e) {
safeCatch(e, "term");
    }
    try {
termRenderPlusModels();
    }
    catch (e) {
safeCatch(e, "term");
    }
    if (ev)
ev.stopPropagation();
    const m = $('#termPlusMenu') as _PlusMenu | null;
    if (!m)
        return;
    const open = m.hidden;

    try {
        if (m.__plusT) clearTimeout(m.__plusT);
        if (m.__plusCloser) document.removeEventListener('mousedown', m.__plusCloser);
    } catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'term:flyout-cancel', { forceLog: false });
    }
    if (!open) {
termCloseAllFlyouts();
m.hidden = true;
        return;
    }
m.hidden = false;
    const closer = function (e?: Event) {
        const ct = (e as Event).target as HTMLElement | null;
        if ((ct && ct.closest('.term-plus-wrap')) || (ct && ct.closest('.win98-flyout-portal')))
            return;
termCloseAllFlyouts();
m.hidden = true;
document.removeEventListener('mousedown', closer);
    };
m.__plusCloser = closer;
m.__plusT = setTimeout(function () {
document.addEventListener('mousedown', closer);
    }, 0);
}

export function termModelsByProvider() {
    return termModelsByProviderData();
}

export async function termSend() {
    const inp = $('#termInput') as HTMLTextAreaElement | null;
    if (!inp)
        return;
    const text = (inp.value || '').trim();
    const btn = $('#termSendBtn') as HTMLButtonElement | null;
    await termSendData(text, {
setBusy: function (v?: boolean) { if (btn) btn.disabled = !!v; },
clearInput: function () { inp.value = ''; inp.style.height = 'auto'; },
focusInput: function () {
            try {
inp.focus();
            }
            catch (e) {
safeCatch(e, "term");
            }
        }
    });
}

export function termRenderPlusModels() {
    const tm = termSnap();
    const box = $('#termPlusModels');
    if (!box)
        return;
termCloseAllFlyouts();
    const by = termModelsByProvider();
    const order: string[] = ['puter', 'openrouter', 'google', 'anthropic', 'openai', 'xai', 'meta', 'qwen', 'deepseek', 'mistral', 'cohere', 'perplexity', 'together', 'bedrock'];
    const keys: string[] = Object.keys(by).sort(function (a: string, b: string) {
        const ia = order.indexOf(a), ib = order.indexOf(b);
        if (ia >= 0 || ib >= 0)
            return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
        return a.localeCompare(b);
    });
    const cur = tm.model || '';
    if (!keys.length) {
showWin98Menu(box, { kind: 'empty' });
        return;
    }
    function modelBtnOf(p: AipRow) {
        const free = (p[7] === 'free' || /:free$/i.test(String(p[0])) || /gratis/i.test(String(p[3] || '')));
        return { id: String(p[0]), selected: p[0] === cur, title: cleanModelTitle(p[3] || p[0]), free: !!free };
    }
    function seriesGroupsOf(items?: AipRow[]): Win98Series[] {

        const list = items || [];
        const byS: Record<string, AipRow[]> = {};
list.forEach(function (p: AipRow) {
            const s = (typeof modelSeriesOf === 'function' ? modelSeriesOf(p) : null) || 'General';
            (byS[s] = byS[s] || []).push(p);
        });
        const sKeys: string[] = Object.keys(byS).sort(function (a: string, b: string) {
            if (a === 'Otros' || a === 'General')
                return 1;
            if (b === 'Otros' || b === 'General')
                return -1;
            return a.localeCompare(b);
        });
        if (sKeys.length <= 1)
            return [{ head: null, n: list.length, btns: list.map(modelBtnOf) }];
        return sKeys.map(function (sk: string) {
            const arr = byS[sk];
            return { head: (sk !== 'General' && sk !== 'Otros') ? sk : null, n: arr.length, btns: arr.map(modelBtnOf) };
        });
    }
    function icoOf(url?: string, brand?: string) {
        return { img: url || '', brand: url ? '' : (brand || '') };
    }
showWin98Menu(box, {
kind: 'menu', wrap: null, provs: keys.map(function (prov: string, ci: number): Win98Prov | null {
            const models: AipRow[] = (by[prov] || []).filter(function (p: AipRow) {
                return !(typeof isMediaModel === 'function' && isMediaModel(p));
            });
            if (!models.length)
                return null;
            const hasCur = models.some(function (p: AipRow) {
                return p[0] === cur;
            });
            const label = (typeof modelProviderLabel === 'function' ? modelProviderLabel(models[0]) : null) || BRAND_LABEL[prov] || prov;
            const _lg = (typeof brandLogo === 'function' && (brandLogo((PROVIDER_LABELS && PROVIDER_LABELS[prov]) || prov) || brandLogo(prov))) || '';
            const ico = icoOf(_lg, BRAND_ICO[prov] ? prov : 'openrouter');

            const fams: Record<string, AipRow[]> = {};
models.forEach(function (p: AipRow) {
                const f = (typeof modelFamilyBrand === 'function' ? modelFamilyBrand(p) : 'Otros') || 'Otros';
                (fams[f] = fams[f] || []).push(p);
            });
            const famKeys: string[] = Object.keys(fams).sort(function (a: string, b: string) {
                if (a === 'Otros')
                    return 1;
                if (b === 'Otros')
                    return -1;
                return a.localeCompare(b);
            });
            const multiFam = famKeys.length > 1;
            let famList: Win98Fam[] | null = null, flat: Win98Series[] | null = null;
            if (multiFam) {
famList = famKeys.map(function (fk: string) {
                    const items = fams[fk];
                    const famLogo = (typeof brandLogo === 'function' && brandLogo(fk)) || '';
                    return { fk: fk, ico: icoOf(famLogo, ''), n: items.length, series: seriesGroupsOf(items) };
                });
            }
            else {
flat = seriesGroupsOf(fams[famKeys[0]] || models);
            }
            return { ci: ci, on: !!hasCur, prov: prov, ico: ico, label: label, n: models.length, fams: famList, flat: flat };
        }).filter((x): x is Win98Prov => x !== null)
    });

}

export function termPickKind(kind?: string) {
    const m = $('#termPlusMenu') as _PlusMenu | null;
    if (m)
m.hidden = true;
    const map: Record<string, string> = {
image: '#termFileInputImg',
video: '#termFileInputVideo',
text: '#termFileInputText',
audio: '#termFileInputAudio'
    };
    const inp = ($(map[kind || ''] || '#termFileInputImg') as HTMLInputElement | null);
    if (!inp) {
toast('File input missing — reload app', 'err');
        return;
    }

inp.classList.add('file-picker-hack');
    try {
        if (typeof inp.showPicker === 'function') {
inp.showPicker();
        }
        else {
inp.click();
        }
    }
    catch {
        try {
inp.click();
        }
        catch (e2) {
            if (typeof safeCatch === 'function')
safeCatch(e2, 'term');
toast('Could not open file picker — try drag & drop on the chat box', 'warn');
        }
    }
}
export function termPasteHint() {
    const m = $('#termPlusMenu') as _PlusMenu | null;
    if (m)
m.hidden = true;
toast('Pega el texto largo en el cuadro (Ctrl+V) y envía');
    const inp = $('#termInput') as HTMLTextAreaElement | null;
    if (inp)
inp.focus();
}
export function termPickFiles() {
termPickKind('text');
}
export function termOnFiles(ev?: unknown, kind?: unknown) {
    const tm = termSnap();
    const kindStr = typeof kind === 'string' ? kind : undefined;
    const t = ev as TermFilesEv | null;
    const files = (t && t.target && t.target.files) || (t && t.dataTransfer && t.dataTransfer.files);
    if (!files || !files.length)
        return;
setTermSlice({ pendingFiles: tm.pendingFiles || [] });
    let added = 0;
Array.from(files).slice(0, 6).forEach(function (f: File) {
        if (f.size > 12 * 1024 * 1024) {
toast('Too large: ' + f.name + ' (max 12MB)', 'warn');
            return;
        }
        const reader= new FileReader();
        const isImg = kindStr === 'image' || /^image\//.test(f.type) || /\.(png|jpe?g|webp|gif|bmp)$/i.test(f.name || '');
        const isVid = kindStr === 'video' || /^video\//.test(f.type) || /\.(mp4|webm|mov|mkv)$/i.test(f.name || '');
        const isAud = kindStr === 'audio' || /^audio\//.test(f.type);
reader.onload = function () {
            const cur = getTerm().pendingFiles || [];
setTermSlice({
pendingFiles: [...cur, {
name: f.name || (isImg ? 'image.png' : 'file'),
type: f.type || (isImg ? 'image/png' : 'application/octet-stream'),
size: f.size,
data: reader.result,
isImg: isImg,
isVid: isVid,
isAud: isAud,
kind: kindStr || (isImg ? 'image' : isVid ? 'video' : isAud ? 'audio' : 'text')
                }]
            });

        };
reader.onerror = function () {
toast('Could not read ' + (f.name || 'file'), 'err');
        };
reader.readAsDataURL(f);
added++;
    });
    if (added)
toast(added === 1 ? 'File attached' : added + ' files attached');
    if (t && t.target && (t.target as { value?: unknown }).value !== undefined)
        (t.target as { value?: unknown }).value = '';
}

export function termRenderAttachBar() {
    return;
}

export function termRemoveFile(i?: number) {
termRemoveFileData(i);
}

export function termBuildUserContent(text?: string) {
    return termBuildUserContentData(text);
}

export function termActiveSkills() {
    return termActiveSkillsData();
}

export function termToggleSkill(id?: string) {
termToggleSkillData(id);
}

export function termSkillsSystemExtra() {
    return termSkillsSystemExtraData();
}
export function termToggleSkillsPanel() {
    const bar = $('#termSkillsBar') as HTMLElement | null;
    if (!bar)
        return;
    const open = bar.hidden;
bar.hidden = !(open);
termRenderSkillsUI();
}
export function termRenderSkillsUI() {

    const box = ($('#termPlusSkills') as HTMLElement | null) || ($('#termSkillsBar') as HTMLElement | null);
    if (box) {
        if (!box.dataset.bound) {
box.dataset.bound = '1';
box.addEventListener('click', function (e: Event) {
                const btn = (e.target as HTMLElement | null)?.closest('[data-skill]');
                if (!btn)
                    return;
e.preventDefault();
e.stopPropagation();
termToggleSkill(btn.getAttribute('data-skill') || '');
            });
        }
    }
}
export function termApplyEffortVisibility() {
    /* */
}

export function termEffortConfig() {
    return termEffortConfigData();
}

export function termSetEffort(level?: string) {
termSetEffortData(level);
}
export function termSyncEffortUI() {
    /* */
}
export function renderTermModelSel() {
    const tm = termSnap();
    const wrap = $('#termModelWrap');
    if (!wrap)
        return;

    const prefs = (function (): { work?: string; tier?: string; brand?: string; defaults?: Record<string, string> } { const f = mpFn('getMpickPrefs'); return f ? f() as { work?: string; tier?: string; brand?: string; defaults?: Record<string, string> } : { work: 'all', tier: 'all', brand: '' }; })();
    let cur = tm.model || (prefs.defaults && prefs.defaults.term) || 'puter-auto';
    const curMp: AipRow | undefined = AIP.find(function (p: AipRow) {
        return p[0] === cur;
    });
    if (curMp && typeof isMediaModel === 'function' && isMediaModel(curMp)) {
cur = 'puter-auto';
setTermSlice({ model: cur });
            try {
persistDebounced();
            }
        catch (e) {
safeCatch(e, "term");
        }
    }
    { const f = mpFn('onModelPick'); if (f) f('term', function (id: string) {
        const mp: AipRow | undefined = AIP.find(function (p: AipRow) {
            return p[0] === id;
        });
        if (mp && typeof isMediaModel === 'function' && isMediaModel(mp)) {
toast('Modelo de imagen/vídeo no válido en chat. Usa Fotos/Vídeo.', 'warn');
            return;
        }
setTermSlice({ model: id });

termSetStatus(null, modelDisplayNameData(id));
persistDebounced();
termApplyEffortVisibility();
    }); }
    { const f = mpFn('bindModelPickersOnce'); if (f) f(); }
}
export function renderTerm() {
    { const f = mpFn('bindModelPickersOnce'); if (f) f(); }
    try {
applyTermChatMode();
    }
    catch (e) {
safeCatch(e, "term");
    }
    try {
termBindFilesPanelOnce();
    }
    catch (e) {
safeCatch(e, "term");
    }
renderTermModelSel();

    try {
termBindSideOnce();
renderTermSide();
termRenderAttachBar();
termRenderSkillsUI();
    }
    catch (e) {
safeCatch(e, "term");
    }
    const inp = $('#termInput') as HTMLTextAreaElement | null;
    if (inp && !inp.dataset.bound) {
inp.dataset.bound = '1';
inp.addEventListener('keydown', function (e: KeyboardEvent) {
                if (e.key === 'Enter' && !e.shiftKey) {
e.preventDefault();
                    void termSend();
                }
        });
inp.addEventListener('input', function () {
inp.style.height = 'auto';
inp.style.height = Math.min(inp.scrollHeight, 180) + 'px';
        });
    }
setTimeout(function () {

        if (!document.querySelector('#view-term.active')) return;
        if (inp)
inp.focus();
    }, 80);
}

export function termClear() {
termClearData();
    const inp = $('#termInput') as HTMLTextAreaElement | null;
    if (inp) {
inp.value = '';
inp.style.height = 'auto';
inp.focus();
    }
}
export function termSetStopVisible(_on?: unknown) {
    return;
}

export function termStop() {
    const btn = $('#termSendBtn') as HTMLButtonElement | null;
termStopData({ setBusy: function (v?: boolean) { if (btn) btn.disabled = !!v; } });
}

export async function termTryImageGen(prompt?: string) {
    return termTryImageGenData(prompt);
}

publishHarness({ termNewChat, termLoadChat, termDownloadArtifact, termSend, termSetEffort, renderTerm, termStop });

registerAct('termSend', termSend);
registerAct('termStop', termStop);
registerAct('termSuggest', termSuggest);

registerAct('termSetStatus', (...a: unknown[]) => { termSetStatus(a[0], a[1]); });
registerAct('renderTermSide', () => { renderTermSide(); });
registerAct('termApplyEffortVisibility', () => { termApplyEffortVisibility(); });
registerAct('termRenderAttachBar', () => { termRenderAttachBar(); });
registerAct('termRenderSkillsUI', () => { termRenderSkillsUI(); });
registerAct('termSetStopVisible', (...a: unknown[]) => { termSetStopVisible(a[0]); });
registerAct('termSyncEffortUI', () => { termSyncEffortUI(); });
registerAct('termBindSideOnce', () => { termBindSideOnce(); });
registerAct('renderTerm', () => { renderTerm(); });

registerAct('renderTermModelSel', () => { renderTermModelSel(); });

registerAct('termRenderPlusModels', () => { termRenderPlusModels(); });

registerAct('termDownloadArtifact', (...a: unknown[]) => { termDownloadArtifact(a[0]); });
registerAct('termRemoveFile', (...a: unknown[]) => { termRemoveFile(typeof a[0] === 'number' ? a[0] : undefined); });
registerAct('termSelectFile', (...a: unknown[]) => { termSelectFile(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'boolean' ? a[1] : undefined); });
registerAct('termCloseArtPanel', () => { termCloseArtPanel(); });
registerAct('termUseArtInWeb', (...a: unknown[]) => { termUseArtInWeb(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('termCloseFilesPanel', () => { termCloseFilesPanel(); });
registerAct('termPasteHint', () => { termPasteHint(); });
registerAct('termPickKind', (...a: unknown[]) => { termPickKind(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('termTogglePlusMenu', (...a: unknown[]) => { termTogglePlusMenu((a[0] ?? undefined) as Event | { stopPropagation(): void; preventDefault(): void } | undefined); });
registerAct('termToggleFilesExpand', termToggleFilesExpand);
registerAct('termDownloadArtifact', termDownloadArtifact);
registerAct('termOpenArtifact', termOpenArtifact);
registerAct('termOnFiles', termOnFiles);
