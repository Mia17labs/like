export * from './mpick-view';

import { uidOf, mpickUidOf, fillMpickList, fillMpickBrandFilters } from './mpick-mount';
export { mpickUidOf };
export {
MpickListView, uidOf, onFam, onProv,
showMpickBrands, showMpickChips, showMpickList,
MpickShellHost, MpickShellDirect, MpickSlotsHost,
showMpickShell, mpickInner, showMpickSlots,
MpickBrandsHost, MpickChipsHost, MpickListHost,
mpickDropEl, updateMpickActiveFilters, fillMpickBrandFilters,
fillMpickList, resolveFamGroups, AIP,
} from './mpick-mount';
export type { MpickFam, MpickProv, MpickCasc, MpickListState } from './mpick-mount';

import { resolveMpickShellData, mpickItemOfData } from './models-run';
import { tierRank, shortModelTitle, modelWorkRoles, modelWorkScore, isBizAnalysisModel, tierMeta, getMultiVals, setMultiVals, cleanModelTitle } from './models';

export function mpickRootFromNode(node?: Element | null): HTMLElement | null {
    if (!node || !node.closest)
        return null;
    const drop = node.closest('.mpick-drop');
    if (drop && (drop as unknown as Record<string, unknown>).__mpickRoot)
        return (drop as unknown as Record<string, unknown>).__mpickRoot as HTMLElement | null;
    return node.closest('.mpick') as HTMLElement | null;
}

import { modelTierData as modelTier } from './ai-run';
import { modelDisplayNameData as modelDisplayName } from './ai-run';
import { WORK_ROLES } from './workroles';
import { esc } from '../../lib/dom';
import { safeCatch } from '../../lib/utils';
import type { AipRow } from '../../store/types';
import { getMpickSelected, setMpickSelected, setMpickOpen, setMpickQ, flashMpickSaved } from '../../store/slices/mpickUi';
import { setBodyFlag } from '../../store/slices/bodyFlags';

import { getAiKeys, syncAiKeysFromS } from '../../store/slices/aiKeys';
import { getConn, syncConnFromS } from '../../store/slices/conn';
import { getGeminiQuota, syncGeminiQuotaFromS } from '../../store/slices/sysstate';

export function mpickSnap() {
    let k: Record<string, unknown> = {}, c: Record<string, unknown> = {}, qm: Record<string, unknown> = {};
    try { syncAiKeysFromS(); k = (getAiKeys() as unknown as Record<string, unknown>) || {}; } catch { /* noop */ }
    try { syncConnFromS(); c = (getConn() as unknown as Record<string, unknown>) || {}; } catch { /* noop */ }
    try { syncGeminiQuotaFromS(); qm = (getGeminiQuota() as unknown as Record<string, unknown>) || {}; } catch { /* noop */ }
    return { k, c, qm };
}

export function resolveMpickShell(uid?: string, selectedId?: string, onlyReady?: boolean, opts?: { compact?: boolean; className?: string } & Record<string, unknown>) {
    return resolveMpickShellData(uid as unknown as string, selectedId as unknown as string, onlyReady as unknown as boolean, opts as unknown as Record<string, unknown>);
}
export function modelPickerHtml(uid?: string, selectedId?: string, onlyReady?: boolean, opts?: { compact?: boolean; className?: string } & Record<string, unknown>) {
opts = opts || {};
    const label = cleanModelTitle(modelDisplayName(selectedId)) || 'Elegir modelo';
    const cls = 'mpick' + (opts.compact ? ' compact' : '') + (opts.className ? ' ' + opts.className : '');
    const workBtns = WORK_ROLES.map(function (w: (typeof WORK_ROLES)[number], i?: number) {
        return '<button type="button" class="mpick-work' + (i === 0 ? ' on' : '') + '" data-work="' + w.id + '" title="' + esc(w.hint) + '">' + esc(w.label) + '</button>';
    }).join('');
    return '<div class="' + cls + '" data-mpick="' + esc(uid) + '" data-value="' + esc(selectedId || '') + '" data-onlyready="' + (onlyReady !== false ? '1' : '0') + '" data-tier="all" data-brand="" data-work="all">' +
'<button type="button" class="mpick-btn" aria-haspopup="listbox">' +
'<span class="mpick-label">' + esc(label) + '</span><span class="mpick-chev">▾</span>' +
'</button>' +
'<div class="mpick-drop mpick-fan" role="listbox">' +
'<div class="mpick-head">' +
'<div class="mpick-head-row"><div class="mpick-head-title">MiaLike — Agency</div>' +
'<button type="button" class="mpick-vista-toggle" data-mpick-vista title="Cambiar vista">Clásico</button>' +
'<button type="button" class="mpick-close" data-mpick-close title="Close" aria-label="Cerrar">✕</button></div>' +
'<div class="mpick-search-wrap">' +
'<svg class="mpick-search-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3-3"/></svg>' +
'<input type="search" class="mpick-search" placeholder="Search: claude, gemini, free, code, analysis…" autocomplete="off" spellcheck="false">' +
'</div>' +
'<div class="mpick-active-filters" data-mpick-active></div>' +
'<div class="mpick-work-row mpick-work-top">' + workBtns + '</div>' +
'<div class="mpick-seg mpick-tier-filters" role="tablist">' +
'<button type="button" class="mpick-seg-btn on" data-tier="all">Todos</button>' +
'<button type="button" class="mpick-seg-btn" data-tier="free">Free</button>' +
'<button type="button" class="mpick-seg-btn" data-tier="limited">Limited</button>' +
'<button type="button" class="mpick-seg-btn" data-tier="cheap">Cheap</button>' +
'<button type="button" class="mpick-seg-btn" data-tier="puter">Puter</button>' +
'</div>' +
'</div>' +
'<div class="mpick-agent-strip" data-mpick-agent title="Use free agent">' +
'<div class="mpick-agent-ico"><img src="assets/icons/line/bolt.svg" width="18" height="18" alt="" /></div>' +
'<div class="mpick-agent-txt"><b>Agente gratis MiaLike</b><span>Puter Auto / OpenRouter free</span></div>' +
'<button type="button" class="mpick-agent-btn" data-mpick-agent-go>Use</button>' +
'</div>' +
'<div class="mpick-fan-body">' +
'<aside class="mpick-rail"><div class="mpick-rail-label">Providers</div><div class="mpick-brands mpick-brand-filters"></div></aside>' +
'<div class="mpick-fan-main">' +
'<div class="mpick-list"></div>' +
'</div></div>' +
'<div class="mpick-foot"><span class="mpick-count"></span><div class="mpick-foot-actions"><button type="button" class="mpick-save-pref" data-mpick-save>Save preferences</button></div></div>' +
'</div></div>';
}
export function mpickItemHtml(p?: unknown, selected?: string, workFilter?: string) {
    const pp = p as unknown as string[];
    const tier = modelTier(pp);
    const tm = tierMeta(tier);
    const title = shortModelTitle(pp);
    const roles = modelWorkRoles(pp);
    const roleHints = roles.slice(0, 3).map(function (r: string) {
        const w = WORK_ROLES.find(function (x) {
            return x.id === r;
        });
        return w ? w.label : r;
    }).join(' · ');
    const biz = isBizAnalysisModel(pp);
    let recBadge = '';
    if (biz >= 3)
recBadge = '<em class="mpick-badge rec">Agente gratis</em>';
    else if (workFilter === 'biz' && biz >= 2)
recBadge = '<em class="mpick-badge rec">Top análisis</em>';
    else if (workFilter === 'biz' && biz >= 1)
recBadge = '<em class="mpick-badge rec-soft">Análisis</em>';
    else if (workFilter !== 'all' && modelWorkScore(pp, workFilter as string) >= 15)
recBadge = '<em class="mpick-badge rec">Recomendado</em>';
    else if (workFilter !== 'all' && modelWorkScore(pp, workFilter as string) >= 10)
recBadge = '<em class="mpick-badge rec-soft">Encaja</em>';
    return '<div class="mpick-item' + (pp[0] === selected ? ' on' : '') + (recBadge ? ' mpick-rec' : '') + '" data-id="' + esc(pp[0]) + '" role="option">' +
'<div class="mpick-item-main"><span class="mpick-item-name">' + esc(title) + '</span><span class="mpick-item-badges">' + recBadge + '<em class="mpick-badge ' + tm.cls + '">' + tm.label + '</em></span></div>' +
'<div class="mpick-item-sub"><span class="mpick-roles">' + esc(roleHints) + '</span><code title="' + esc(pp[0]) + '">' + esc(pp[0]) + '</code></div></div>';
}

export function famModelsHtml(seriesMap?: Record<string, unknown[]>, selected?: string, workFilter?: string) {
    let out = '';
    let cnt = 0;
    const seriesKeys = Object.keys(seriesMap || {}).sort(function (a: string, b: string) {
        if (a === 'Otros' || a === 'General')
            return 1;
        if (b === 'Otros' || b === 'General')
            return -1;
        return a.localeCompare(b);
    });
    const showSeries = seriesKeys.length > 1;
seriesKeys.forEach(function (series: string) {
        const items = (seriesMap as Record<string, unknown[]>)[series].slice().sort(function (a: unknown, b: unknown) {
            try {
                const tr = tierRank(modelTier(a as AipRow)) - tierRank(modelTier(b as AipRow));
                if (tr)
                    return tr;
                return shortModelTitle(a as AipRow).localeCompare(shortModelTitle(b as AipRow));
            }
            catch {
                return 0;
            }
        });
        if (showSeries && series !== 'General' && series !== 'Otros') {
out += '<div class="mpick-series mpick-series-sub"><span>' + esc(series) + '</span><em>' + items.length + '</em></div>';
        }
items.forEach(function (p: unknown) {
cnt++;
out += mpickItemHtml(p, selected, workFilter);
        });
    });
    return { html: out || '<div class="mpick-empty">Sin modelos</div>', count: cnt };
}

export function mpickItemOf(p?: unknown, selected?: string, workFilter?: string) {
    return mpickItemOfData(p as unknown, selected as unknown, workFilter as unknown);
}
export {};

import { getMpickVistaData, applyMpickVistaData, toggleMpickVistaData, readyModelsByCompanyData, bestFreeAgentModelData, getMpickPrefsData, saveMpickPrefsData, mpickDispatchData } from './models-run';

export function getMpickVista() {
    return getMpickVistaData();
}
export function applyMpickVista(v?: string) {

    const style = applyMpickVistaData(v);
    return style;
}
export function toggleMpickVista() {

toggleMpickVistaData();
}

export function readyModelsByCompany(onlyReady?: boolean, tierFilter?: string) {
    return readyModelsByCompanyData(onlyReady, tierFilter);
}
export function bestFreeAgentModel() {
    return bestFreeAgentModelData();
}
export function setMpickValue(root?: HTMLElement | null, id?: string, silent?: boolean) {
    if (!root)
        return;

    const uid = uidOf(root);
    let label = 'Elegir modelo';
    try {
label = cleanModelTitle(modelDisplayName(id)) || 'Elegir modelo';
    } catch {
        /* noop */
    }
setMpickSelected(uid, id || '', label);

    try {
closeAllMpick();
    }
    catch {

setMpickOpen(null);
setBodyFlag('mpick-open', false);
    }

    if (!silent && uid && uid !== 'x')
mpickDispatchData(uid, id);
}
export function positionMpickDrop(root?: Element | null) {
    if (!root)
        return;

setMpickOpen(uidOf(root));
setBodyFlag('mpick-open', true);
}

export function getMpickPrefs() {
    return getMpickPrefsData();
}

export function saveMpickPrefsFromRoot(root?: HTMLElement | null) {
    if (!root)
        return;
saveMpickPrefsData({
uid: root.dataset.mpick || '',

modelId: getMpickSelected(uidOf(root)).id || root.dataset.value || '',

work: getMultiVals(root, 'work').join(',') || 'all',
tier: getMultiVals(root, 'tier').join(',') || 'all',
brand: getMultiVals(root, 'brand').join(',') || '',
    });

flashMpickSaved(uidOf(root));

}
export function closeAllMpick() {

setMpickOpen(null);
setBodyFlag('mpick-open', false);
}
export function openMpick(root?: HTMLElement | null) {
    if (!root)
        return;
closeAllMpick();

    let prefWork = 'all', prefTier = 'all', prefBrand = '';
    try {
        const prefs = getMpickPrefs();
prefWork = prefs.work || 'all';
prefTier = prefs.tier || 'all';
prefBrand = prefs.brand || '';
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'models:open-prefs', { forceLog: false });
    }
setMultiVals(root as unknown as HTMLElement, 'work', prefWork !== 'all' ? [prefWork] : []);
setMultiVals(root as unknown as HTMLElement, 'tier', prefTier !== 'all' ? [prefTier] : []);
setMultiVals(root as unknown as HTMLElement, 'brand', prefBrand ? [prefBrand] : []);

setMpickQ(uidOf(root), '');
positionMpickDrop(root);
fillMpickBrandFilters(root as unknown as HTMLElement);
fillMpickList(root as unknown as HTMLElement, '');
    try {
applyMpickVista(getMpickVista());
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'models:open-vista', { forceLog: false });
    }
}
