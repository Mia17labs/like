import { mpickSnap, fillMpickList, showMpickSlots, showMpickShell, setMpickValue, resolveMpickShell, getMpickVista, getMpickPrefs, applyMpickVista, closeAllMpick, saveMpickPrefsFromRoot, AIP } from './mpick';
import { bindModelPickersOnce } from './mpick-bind';
import { MpickSlot, GeminiBoxData } from './mpick-view';
import type { MpickShellData } from './mpickshell';
import { $ } from '../../lib/dom';
import { esc } from '../../lib/dom';
import type { AipRow } from '../../store/types';
import type { ProviderCard, ProviderCardOpts, PuterModelEntry, BedrockApiSummary } from './models-run';
import type { GeminiModelRef } from './gemini';
import type { QuotaMap } from '../../store/slices/sysstate';
import { getGeminiQuota, syncGeminiQuotaFromS } from '../../store/slices/sysstate';
import { setOrcaViewSlice, setGeminiViewSlice } from '../../store/slices/misc';
import { isProviderReadyData as isProviderReady } from './ai-run';
import { puterReadyData as puterReady } from './ai-run';
import { brandLogo, logoFallbackDataUri } from '../sistema/brands';
import { resolveProviderCardData, companiesOfData, modelMatchesFiltersData, registerMpickHandlerData } from './models-run';

export function onModelPick(uid?: string, fn?: (id: string) => void) {

registerMpickHandlerData(uid as string, fn as (id: string) => void);
}

export function modelMatchesFilters(p?: AipRow, onlyReady?: boolean, tierFilter?: string, brandFilter?: string, workFilter?: string) {
    return modelMatchesFiltersData(p as AipRow, onlyReady, tierFilter, brandFilter, workFilter);
}
export function providerCardHtml(c: ProviderCard, opts?: ProviderCardOpts) {
    const mps = mpickSnap();
opts = opts || {};
    const models = AIP.filter((p) => p[1] === c.keyId);
    const has = isProviderReady(c.keyId);
    const status = has ? '<span class="key-status ok">Activado</span>' : '<span class="key-status no">Desactivado</span>';
    const chips = models.slice(0, 10).map((p: AipRow) => '<span class="ai-chip" title="' + esc(p[0]) + '">' + esc(p[3]) + '</span>').join('') + (models.length > 10 ? '<span class="ai-chip more">+' + (models.length - 10) + '</span>' : '');
    const logoSrc = c.logo || ((c.keyId && PROVIDER_META[c.keyId] && PROVIDER_META[c.keyId].logo) ? PROVIDER_META[c.keyId].logo : '') || (typeof brandLogo === 'function' ? brandLogo(c.company || c.keyId) : '');
    const brandIco = logoSrc ?
        ('<img class="ai-logo" src="' + logoSrc + '" alt="' + esc(c.company || '') + '" width="20" height="20" data-img-fallback>') :
        ('<img class="ai-logo" src="' + logoFallbackDataUri((c.company || 'AI').slice(0, 2), c.color || '#3d9bff') + '" alt="" width="20" height="20">');
    if (c.keyId === 'puter') {
        const on = mps.c.puterEnabled === true;
        const st = on && puterReady() ? '<span class="key-status ok">Activado</span>' : on ? '<span class="key-status">Sin sesión Puter</span>' : '<span class="key-status no">Desactivado</span>';
        const chipBlock = opts.noChips ? '' : ('<div class="ai-chips">' + chips + '</div>');
        return '<div class="ai-card ai-card-puter u-bd-cy" >' +
'<div class="ai-head"><div class="ai-brand"><img class="ai-logo" src="assets/branding/logo-768.png?v=7" alt="" width="18" height="18"><b>Puter</b></div><span class="mono dim">' + models.length + ' modelos sync</span></div>' +
'<div class="ai-hint">IA sin API key propia · User-Pays · js.puter.com</div>' +
chipBlock +
'<div class="ai-row">' +
'<button type="button" class="btn btn-primary btn-mini" data-act="testPuter">Probar Puter</button>' +
'<button type="button" class="btn btn-mini" data-act="syncPuterModels" data-arg="false">Sincronizar modelos</button>' +
'<button type="button" class="btn btn-mini" data-act="puterSignIn">Login Puter</button>' +
'<button type="button" class="btn btn-mini" data-act="togglePuter" data-arg="' + (!on) + '">' + (on ? 'Desactivar' : 'Activar') + '</button>' +
'</div><div class="ai-status">' + st + '</div></div>';
    }

    if (opts.withTest) {
        const id = c.keyId || '';
        const connected = !!(mps.k[id] || mps.c[id]);
        const gateDisp = connected ? 'none' : 'flex';
        const onDisp = connected ? 'flex' : 'none';
        const panelDisp = 'none';
        const border = c.color ? ('border-color:' + c.color + '55') : '';
        return '<div class="card card-pad conn-card" data-api="' + esc(id) + '" data-dyn="' + border + '">' +
'<div class="card-title">' + brandIco + ' ' + esc(c.company) + '</div>' +
'<div class="card-sub">' + esc(c.hint || c.placeholder || '') + '</div>' +
'<div class="api-gate" id="apiGate-' + esc(id) + '" ' + (gateDisp === 'none' ? 'hidden' : '') + '>' +
'<button type="button" class="btn btn-primary" data-act="openApiGate" data-arg="' + esc(id) + '">Connect</button>' +
'<span id="connStatus' + esc(id) + '"></span>' +
'</div>' +
'<div class="api-panel" id="apiPanel-' + esc(id) + '" ' + (panelDisp === 'none' ? 'hidden' : '') + '>' +
'<div class="ai-chips u-mb10" >' + chips + '</div>' +
'<div class="prop-field"><label>API Key</label>' +
'<input type="password" id="extKey_' + esc(id) + '" class="input" placeholder="' + esc(c.placeholder) + '" value="' + esc(mps.k[id] || mps.c[id] || '') + '" autocomplete="off" spellcheck="false">' +
'</div>' +
'<div class="api-panel-actions">' +
'<button type="button" class="btn btn-primary" data-act="saveExtKey" data-arg="' + esc(id) + '">Save</button>' +
'<button type="button" class="btn btn-primary" data-act="testExtKey" data-arg="' + esc(id) + '">Test</button>' +
'<button type="button" class="btn" data-act="detectExtModels" data-arg="' + esc(id) + '">Detect models</button>' +
'<button type="button" class="btn btn-mini" data-act="closeApiGate" data-arg="' + esc(id) + '">Cancel</button>' +
'</div>' +
'<div id="extStatus_' + esc(id) + '" class="ai-status u-mt8" ></div>' +
'</div>' +
'<div class="api-on" id="apiOn-' + esc(id) + '" ' + (onDisp === 'none' ? 'hidden' : '') + '>' +
'<span class="mono dim u-ml6" >' + models.length + ' modelo' + (models.length !== 1 ? 's' : '') + '</span>' +
'<button type="button" class="btn btn-mini" data-act="testExtKey" data-arg="' + esc(id) + '">Test</button>' +
'<button type="button" class="btn btn-mini" data-act="detectExtModels" data-arg="' + esc(id) + '">Detect models</button>' +
'<button type="button" class="btn btn-mini" data-act="openApiGate" data-arg="' + esc(id) + '">Edit</button>' +
'<button type="button" class="btn btn-danger btn-mini" data-act="disconnectExtKey" data-arg="' + esc(id) + '">Disconnect</button>' +
'</div>' +
'</div>';
    }
    return '<div class="ai-card">' +
'<div class="ai-head"><div class="ai-brand">' + brandIco + '<b>' + esc(c.company) + '</b></div><span class="mono dim">' + models.length + ' modelo' + (models.length !== 1 ? 's' : '') + '</span></div>' +
        (c.hint ? '<div class="ai-hint">' + esc(c.hint) + '</div>' : '') +
'<div class="ai-chips">' + chips + '</div>' +
'<div class="ai-row">' +
'<input type="password" class="input" placeholder="' + esc(c.placeholder) + '" value="' + esc((c.keyId && mps.k[c.keyId]) || '') + '" data-prov="' + (c.keyId || '') + '" autocomplete="off" spellcheck="false">' +
'<button type="button" class="btn btn-primary btn-mini" data-act="saveKey" data-arg="' + c.keyId + '">Guardar</button>' +
'</div><div class="ai-status">' + status + '</div></div>';
}

export function resolveProviderCard(c: ProviderCard, opts?: ProviderCardOpts) {
    return resolveProviderCardData(c, opts);
}
try {
    if (typeof document !== 'undefined') {
        const _initVista = function () {
            try {
applyMpickVista(getMpickVista());
            }
            catch (e) {
                if (typeof safeCatch === 'function')
safeCatch(e, 'models:init-vista', { forceLog: false });
            }
        };
        if (document.readyState === 'loading')
document.addEventListener('DOMContentLoaded', _initVista);
        else
_initVista();
    }
}
catch (e) {
    if (typeof safeCatch === 'function')
safeCatch(e, 'models:init', { forceLog: false });
}

export const companiesOf = () => {
    return companiesOfData();
};
export const modelsGroupedHtml = (selectedId?: string, onlyReady?: boolean) => {
onlyReady = onlyReady !== false;
    const byCompany: Record<string, AipRow[]> = {};
AIP.forEach((p) => {
        if (onlyReady && !isProviderReady(p[1]))
            return;
        (byCompany[p[2]] = byCompany[p[2]] || []).push(p);
    });
    const keys = Object.keys(byCompany).sort((a: string, b: string) => a.localeCompare(b));
    if (!keys.length)
        return '<option value="">— Conecta un proveedor en Conexiones —</option>';
    return keys.map((c: string) => '<optgroup label="' + c + '">' + byCompany[c].map((p: AipRow) => '<option value="' + p[0] + '"' + (p[0] === selectedId ? ' selected' : '') + '>' + esc(p[3]) + (p[7] ? ' · cuenta AWS' : '') + '</option>').join('') + '</optgroup>').join('');
};

export function showOrcaBox(n: number, apiTotal: number, freeN: number): void {

setOrcaViewSlice({ n, apiTotal, freeN });
}
export function showGeminiBox(d: GeminiBoxData): void {

setGeminiViewSlice(d);
}
import { syncPuterModelsData, rebuildAipFromListData, testOrcaRouterData, syncOrcaRouterModelsData, testOpenRouterData, syncOpenRouterModelsData, syncOpenCodeGoModelsData, syncCustomModelsData, registerBedrockModelsData, registerGeminiModelsData } from './models-run';

export async function syncPuterModels(silent?: unknown) {
    return syncPuterModelsData(silent as boolean);
}

export function rebuildAipFromList(list?: PuterModelEntry[]) {
    return rebuildAipFromListData(list);
}

export async function testOrcaRouter() {
    const mps = mpickSnap();
    const k = String((($('#connOrcaRouterKey') as HTMLInputElement | null)?.value) || (mps.c && mps.c.orcarouter) || (mps.k && mps.k.orcarouter) || '').trim();

    const setO = (text: string, cls: string) => setAiConnStatus('orcaRouter', text, cls);
    if (!k) {
        await testOrcaRouterData('');
        return;
    }
setO('Testing…', 'pill pill-media');
    const r = await testOrcaRouterData(k);
    if (r.ok)
setO('OK · ' + r.n + ' modelos', 'key-status ok');
    else
setO('Error', 'pill pill-baja');
}

export async function syncOrcaRouterModels(silent?: boolean) {
    const mps = mpickSnap();
    let key = (mps.k && mps.k.orcarouter) || (mps.c && mps.c.orcarouter) || '';
    try {
        const inp = $('#connOrcaRouterKey') as HTMLInputElement | null;
        if (inp && inp.value && inp.value.trim())
key = inp.value.trim();
    }
    catch (eK) {
        if (typeof safeCatch === "function")
safeCatch(eK, "models-sync");
    }
    if (!key) {
        await syncOrcaRouterModelsData('', silent);
        return 0;
    }
    try {

        if (!silent) {
setAiConnStatus('orcaRouter', 'Detectando modelos…', 'pill pill-media');
setAiConnStatus('orcaBox', 'Consultando api.orcarouter.ai/v1/models…', '');
        }
    }
    catch (ePre) {
        if (typeof safeCatch === "function")
safeCatch(ePre, "models-sync");
    }
    const r = await syncOrcaRouterModelsData(key, silent);
    if (r.error) {
setAiConnStatus('orcaRouter', 'Error Detect', 'pill pill-baja');
setAiConnStatus('orcaBox', 'Detect falló: ' + r.error, '');
        return 0;
    }
    const box = $('#orcaModelsBox');
    if (box)
showOrcaBox(r.rows, r.apiTotal, r.freeN);
    try {
document.querySelectorAll('[data-mpick]').forEach(function (root: Element) {
            if (typeof fillMpickList === 'function')
fillMpickList(root as HTMLElement);
        });
    }
    catch (e4) {
        if (typeof safeCatch === 'function')
safeCatch(e4, 'models-sync');
    }
    try {

        const f = resolveAct('renderTermModelSel');
        if (typeof f === 'function') (f as () => void)();
    }
    catch (e5) {
        if (typeof safeCatch === 'function')
safeCatch(e5, 'models-sync');
    }
setAiConnStatus('orcaRouter', r.rows + ' modelos · ' + r.freeN + ' free', 'key-status ok');
setAiConnStatus('orcaBox', '', '');
    return r.rows;
}

export async function testOpenRouter() {
    const mps = mpickSnap();
    const k = String((($('#connOpenRouterKey') as HTMLInputElement | null)?.value) || (mps.c && mps.c.openrouter) || (mps.k && mps.k.openrouter) || '').trim();

    const setO = (text: string, cls: string) => setAiConnStatus('openRouter', text, cls);
    if (!k) {
        await testOpenRouterData('');
        return;
    }
setO('Testing…', 'pill pill-media');
    const r = await testOpenRouterData(k);
    if (r.ok)
setO('OK · ' + r.n + ' modelos', 'key-status ok');
    else
setO('Error', 'pill pill-baja');
}

export async function syncOpenRouterModels(silent?: boolean) {
    return (await syncOpenRouterModelsData(undefined, silent)).rows;
}

export async function detectOpenRouterModels(): Promise<{ rows: number; freeN: number; error?: string }> {
    const r = await syncOpenRouterModelsData(undefined, false);
    return { rows: r.rows, freeN: r.freeN, error: r.error };
}

export async function syncOpenCodeGoModels(silent?: boolean) {
    return syncOpenCodeGoModelsData(undefined, silent);
}
export async function syncCustomModels(silent?: boolean) {
    return syncCustomModelsData(undefined, undefined, silent);
}

export function registerBedrockModels(sums?: BedrockApiSummary[], msg?: string, ok?: boolean) {
registerBedrockModelsData(sums, msg, ok);

setAiConnStatus('aws', msg || '', 'pill ' + (ok ? 'pill-alta' : 'pill-media'));

    { const f = resolveAct('renderAll'); if (typeof f === 'function') f(); }
}

import { setAiConnStatus } from '../../store/slices/aiUi';
export function registerGeminiModels(list?: GeminiModelRef[], msg?: string, quotaMap?: QuotaMap) {
    const r = registerGeminiModelsData(list, msg, quotaMap);

setAiConnStatus('gemini', r.okN + ' con cuota · ' + r.quotaN + ' agotados · ' + r.added + ' listados', 'pill ' + (r.okN ? 'pill-alta' : 'pill-media'));
    const box = $('#geminiModelsBox');
    if (box) {

        let qm = quotaMap || {};
        try {
            if (!quotaMap) {
syncGeminiQuotaFromS();
qm = getGeminiQuota() || {};
            }
        } catch { /* noop */ }
        const okIds = Object.keys(qm).filter(function (id: string) { return qm[id] === 'ok'; });
        const qIds = Object.keys(qm).filter(function (id: string) { return qm[id] === 'quota'; });
showGeminiBox({ added: r.added, okN: r.okN, quotaN: r.quotaN, txtN: r.txtN, imgN: r.imgN, msg: msg || '', okIds: okIds, qIds: qIds });
    }
}
export function syncApiGateUI(id?: unknown) {
    const g = ($('#apiGate-' + id) as HTMLElement | null), p = ($('#apiPanel-' + id) as HTMLElement | null), o = ($('#apiOn-' + id) as HTMLElement | null);
    if (!g && !p && !o)
        return;
    if (p)
p.hidden = true;

    const _apiIsConnected = resolveAct('apiIsConnected') as ((id?: unknown) => boolean) | null;
    const on = typeof _apiIsConnected === 'function' ? _apiIsConnected(id) : false;

    if (on) {
        if (g)
g.hidden = true;
        if (o)
o.hidden = false;
    }
    else {
        if (g)
g.hidden = false;
        if (o)
o.hidden = true;
    }
}
export function syncAllApiGates() {
    ['openrouter', 'mistral', 'gemini', 'qwen', 'google', 'hunter', 'anymail', 'builtwith', 'wappalyzer', 'clearbit', 'apollo', 'aws', 'iplogger', 'shopify', 'woo'].forEach(syncApiGateUI);
}
export {};

publishHarness({ saveMpickPrefsFromRoot });

import { registerAct, resolveAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';
import { PROVIDER_META } from './providermeta';

import { safeCatch } from '../../lib/utils';
registerAct('syncPuterModels', syncPuterModels);

registerAct('syncApiGateUI', syncApiGateUI);
registerAct('showMpickShell', (...a: unknown[]) => { showMpickShell((a[0] ?? null) as Element | null, (a[1] ?? {}) as MpickShellData); });
registerAct('showMpickSlots', (...a: unknown[]) => { showMpickSlots((a[0] ?? null) as Element | null, typeof a[1] === 'string' ? a[1] : '', typeof a[2] === 'string' ? a[2] : null, (Array.isArray(a[3]) ? a[3] : []) as MpickSlot[]); });
registerAct('resolveMpickShell', (...a: unknown[]) => resolveMpickShell(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined, typeof a[2] === 'boolean' ? a[2] : undefined, (a[3] ?? undefined) as { compact?: boolean; className?: string } & Record<string, unknown> | undefined));
registerAct('setMpickValue', (...a: unknown[]) => { setMpickValue((a[0] ?? null) as HTMLElement | null, typeof a[1] === 'string' ? a[1] : undefined, typeof a[2] === 'boolean' ? a[2] : undefined); });
registerAct('onModelPick', (...a: unknown[]) => { onModelPick(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'function' ? a[1] as (id: string) => void : undefined); });
registerAct('bindModelPickersOnce', () => { bindModelPickersOnce(); });
registerAct('closeAllMpick', () => { closeAllMpick(); });
registerAct('getMpickPrefs', () => getMpickPrefs());
registerAct('companiesOf', () => companiesOf());
registerAct('providerCardHtml', (...a: unknown[]) => providerCardHtml((a[0] ?? {}) as ProviderCard, (a[1] ?? undefined) as ProviderCardOpts | undefined));
registerAct('resolveProviderCard', (...a: unknown[]) => resolveProviderCard((a[0] ?? {}) as ProviderCard, (a[1] ?? undefined) as ProviderCardOpts | undefined));
registerAct('syncCustomModels', (...a: unknown[]) => syncCustomModels(typeof a[0] === 'boolean' ? a[0] : undefined));
registerAct('syncOpenRouterModels', (...a: unknown[]) => syncOpenRouterModels(typeof a[0] === 'boolean' ? a[0] : undefined));
registerAct('detectOpenRouterModels', () => detectOpenRouterModels());
registerAct('syncOrcaRouterModels', (...a: unknown[]) => syncOrcaRouterModels(typeof a[0] === 'boolean' ? a[0] : undefined));

registerAct('syncOpenCodeGoModels', (...a: unknown[]) => syncOpenCodeGoModels(typeof a[0] === 'boolean' ? a[0] : undefined));
registerAct('registerBedrockModels', (...a: unknown[]) => registerBedrockModels((a[0] ?? undefined) as BedrockApiSummary[] | undefined, typeof a[1] === 'string' ? a[1] : undefined, typeof a[2] === 'boolean' ? a[2] : undefined));
registerAct('registerGeminiModels', (...a: unknown[]) => registerGeminiModels((a[0] ?? undefined) as GeminiModelRef[] | undefined, typeof a[1] === 'string' ? a[1] : undefined, (a[2] ?? undefined) as QuotaMap | undefined));

registerAct('testOpenRouter', () => { void testOpenRouter(); });
registerAct('testOrcaRouter', () => { void testOrcaRouter(); });
