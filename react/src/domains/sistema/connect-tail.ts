import { geoPlacesKey, geoSourceOn, placesKeyPresent } from './connect-base';
import { geoPickAndSetCity, geoPickAndSetZone, geoResetLocateBtns, geoSearchAll, geoSearchOpenMeteo, openMapConnections, reverseGeocodeClient, reverseGeocodeNominatim } from './connect-geo';
import type { _GeoRow } from './connect-geo';
import { apiIsConnected, disconnectApi, saveConn, toggleGeoSource } from './connect-keys';
import { connSnap, providerCardHtml, renderAI, resolveProviderCard, scrollConnTop, syncApiGateUI } from './connect-panel';
import { setConnSlice } from '../../store/slices/conn';

import { setAiConnStatus } from '../../store/slices/aiUi';
import { setConnUserExpandedSlice, getConnUserExpanded, getAwsModels, setExtProvidersViewSlice } from '../../store/slices/misc';
import { setConnSecOpenSlice } from '../../store/slices/connSec';
import { effectivePlacesKeyData, effectiveQwenKeyData, disconnectExtKeyData } from './connect-run';
import { testExtKeyData, puterReadyData, googleGeminiKeyData, opencodeTestData } from '../genera/ai-run';
import { ensureMediaProviderModelsData as ensureMediaProviderModels } from '../genera/media-run';
import { type ProvCard } from '../genera/genera';
import { opencodeTest } from '../genera/iaview';
import { registerAct } from '../../lib/events';

import { companiesOfData as companiesOf } from '../genera/models-run';
import { publishHarness } from '../../core/harness';
import { errText as errTextH } from '../../lib/utils';
import { PROVIDER_META } from '../genera/providermeta';
import { safeCatch } from '../../lib/utils';
import { toast, $ } from '../../lib/dom';
interface _Company { keyId: string; company: string; logo?: string; color?: string; placeholder?: string; hint?: string }
let draftRefresher: (() => void) | null = null;

export function setDraftRefresher(f: (() => void) | null): void {
draftRefresher = f;
}
export function refreshConnectDraft(): void {
  if (draftRefresher) draftRefresher();
}
export function disconnectExtKey(prov?: unknown) {
    const r = disconnectExtKeyData(prov as string);
    if (r.view === 'connect')
renderConnectView();
    if (r.view === 'ia')
renderAI();
}

export async function toggleOtrosProviders(ev?: unknown) {
    try {
        await import('../genera/mpick');
    } catch {
        /* sin mpick: se intenta igual con lo que haya */
    }
    const evo = ev as { stopPropagation?: () => void } | null | undefined;
    if (evo && evo.stopPropagation)
evo.stopPropagation();
    const grid = (document.getElementById('extProvidersGrid') as HTMLElement);
    if (!grid) {
toast('Grid Otros no encontrado', 'err');
        return;
    }

setConnSecOpenSlice('ia', true);
    const isHidden = !getConnUserExpanded();
    if (isHidden) {
        let count = 1;
        try {
            const skip = ['qwen', 'bedrock', 'google', 'puter', 'openrouter', 'orcarouter', 'mistral', 'pollinations', 'gemini', 'huggingface', 'stability', 'fal', 'elevenlabs'];
            let list: _Company[] = (() => { try { return companiesOf() as _Company[]; } catch { return []; } })();

            const meta0 = { logo: '', color: '', placeholder: '', hint: '' };
list = list.filter(function (c) { return skip.indexOf(c.keyId) < 0; }).map(function (c) {
                const meta = PROVIDER_META[c.keyId] || meta0;
                if (!c.logo && meta.logo)
c.logo = meta.logo;
                if (!c.color && meta.color)
c.color = meta.color;
                return c;
            });
            if (!list.length) {

list = ['openai', 'anthropic', 'deepseek', 'xai', 'cohere', 'together', 'perplexity', 'meta'].map(function (id) {
                    const meta = PROVIDER_META[id] || meta0;
                    const names: Record<string, string> = { openai: 'OpenAI', anthropic: 'Anthropic', deepseek: 'DeepSeek', xai: 'xAI', cohere: 'Cohere', together: 'Together', perplexity: 'Perplexity', meta: 'Meta / Llama' };
                    return { keyId: id, company: names[id] || id, placeholder: meta.placeholder || 'API key', hint: meta.hint || '', color: meta.color || '#3d9bff', logo: meta.logo || '' };
                });
            }
            if (typeof providerCardHtml === 'function') {
                const cards = list.map(function (c) { return resolveProviderCard(c, { withTest: true }) as ProvCard; });
count = cards.length || 1;
setExtProvidersViewSlice({ kind: 'cards', cards });
            }
            else {
                const fb = list.map(function (c) { return { keyId: String(c.keyId == null ? '' : c.keyId), company: String((c.company || c.keyId) == null ? '' : (c.company || c.keyId)) }; });
count = fb.length || 1;
setExtProvidersViewSlice({ kind: 'fallback', list: fb });
            }
        }
        catch (e) {
safeCatch(e, 'connect');
setExtProvidersViewSlice({ kind: 'error', message: String(errTextH(e)) });
        }
setConnUserExpandedSlice(true);
toast('Otros proveedores: ' + count + ' cards');
    }
    else {
setConnUserExpandedSlice(false);
    }
}
export function renderConnectView() {
    const { c, k } = connSnap();

setAiConnStatus('pollinations', c.pollinationsEnabled ? 'Activo en Fotos' : 'Desactivado', c.pollinationsEnabled ? 'key-status ok' : 'dim small');
    try {
        if (typeof ensureMediaProviderModels === 'function')
ensureMediaProviderModels();

        ['openai', 'huggingface', 'stability', 'fal'].forEach(function (id) {
            try {
                if (typeof syncApiGateUI === 'function')
syncApiGateUI(id);
            }
            catch (e) {
                if (typeof safeCatch === "function")
safeCatch(e, "connect");
            }
        });

        if ((k.openai || c.openai))
setAiConnStatus('openaiMedia', 'Key lista · DALL·E/Sora', 'key-status ok');
        else
setAiConnStatus('openaiMedia', 'Sin key OpenAI', 'dim small');

        if ((k.openrouter || c.openrouter))
setAiConnStatus('orcaMedia', 'OpenRouter OK · puedes registrar MJ/Seedance', 'key-status ok');
        else
setAiConnStatus('orcaMedia', 'Requiere OpenRouter conectado', 'dim small');
    }
    catch (eCat) {
safeCatch(eCat, 'connect');
    }

    if (c.puterEnabled === true) {
        if (puterReadyData())
setAiConnStatus('puter', 'SDK listo', 'key-status ok');
        else
setAiConnStatus('puter', 'Cargando SDK…', 'pill pill-media');
    }
    else
setAiConnStatus('puter', 'Desactivado', 'pill pill-baja');
    if (c.openrouter || k.openrouter) {

setAiConnStatus('openrouter', 'Conectado', 'key-status ok');
    }
    if (c.orcarouter || k.orcarouter) {

setAiConnStatus('orcarouter', 'Conectado', 'key-status ok');
    }
    if (c.mistral || k.mistral) {

setAiConnStatus('mistral', 'Mistral' + (c.mistralEu ? ' · EU' : ''), 'key-status ok');
    }
    if (c.hunter) {

setAiConnStatus('hunter', 'Conectado', 'key-status ok');
    }
    if (c.anymail) {

setAiConnStatus('anymail', 'Conectado', 'key-status ok');
    }
    if (c.builtwith) {

setAiConnStatus('builtwith', 'Conectado', 'key-status ok');
    }
    if (c.wappalyzer) {

setAiConnStatus('wappalyzer', 'Conectado', 'key-status ok');
    }
    if (c.clearbit) {

setAiConnStatus('clearbit', 'Conectado', 'key-status ok');
    }
    if (c.apollo) {

setAiConnStatus('apollo', 'Conectado', 'key-status ok');
    }
    if (c.tgBotToken) {

setAiConnStatus('tg', 'Bot configurado', 'key-status ok');
    }

    if (c.qwen)
setAiConnStatus('qwen', 'Conectado', 'key-status ok');
    if (c.google && String(c.google).trim()) {

setAiConnStatus('google', '', '');
    }
    else {

setAiConnStatus('google', '', '');
        if (c.geoPlaces) {
setConnSlice({ geoPlaces: false });
        }
    }
    if (googleGeminiKeyData()) {

setAiConnStatus('gemini', 'Gemini listo', 'key-status ok');
    }

    if (getAwsModels() && getAwsModels().length)
setAiConnStatus('aws', getAwsModels().length + ' modelos disponibles en la cuenta', 'key-status ok');

    try { refreshConnectDraft(); } catch { /* noop */ }
}
export function expandConnSec(id?: string) {
    if (!id)
        return;

    const key = id.replace(/^conn-sec-/, '');
setConnSecOpenSlice(key, true);
setConnUserExpandedSlice(true);
    try {
        const sec = (document.getElementById(id) as HTMLElement);
        if (sec)
sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "connect");
    }
}
export function effectivePlacesKey() {
    return effectivePlacesKeyData();
}
export function effectiveQwenKey() {
    return effectiveQwenKeyData();
}

export function bindConnJumpLinks() {
    return;
}

export function testOpenaiKey() {
    const ke = $('#connOpenaiKey') as HTMLInputElement | null;
    const key = ((ke && ke.value) || '').trim();

    const setO = (text: string, cls: string) => setAiConnStatus('openaiMedia', text, cls);
setO('Probando…', 'pill pill-media');
    try {
testExtKeyData('openai', key).then(function (r) {
setO((r && (r.detail || r.error)) || '', (r && r.ok) ? 'key-status ok' : 'pill pill-baja');
        }).catch(function (e) {
setO('Error', 'pill pill-baja');
toast('OpenAI: ' + String(errTextH(e)).slice(0, 160), 'err');
        });
    }
    catch (eT) {
        if (typeof safeCatch === "function")
safeCatch(eT, "connect");
    }
}
export function testCustomRouter() {

    const bu = $('#connCustomBaseUrl') as HTMLInputElement | null;
    const ke = $('#connCustomKey') as HTMLInputElement | null;
    const base = ((bu && bu.value) || '').trim();
    const key = ((ke && ke.value) || '').trim();

    const setC = (text: string, cls: string) => setAiConnStatus('custom', text, cls);
    if (!base) {
setC('Falta URL', 'pill pill-baja');
toast('Introduce la URL base del router primero', 'warn');
        return;
    }
    if (!key) {
setC('Falta clave', 'pill pill-baja');
toast('Introduce la clave del router primero', 'warn');
        return;
    }
setC('Probando…', 'pill pill-media');
    try {
testExtKeyData('custom', key, base).then(function (r) {
setC((r && (r.detail || r.error)) || '', (r && r.ok) ? 'key-status ok' : 'pill pill-baja');
        }).catch(function (e) {
setC('Error', 'pill pill-baja');
toast('Router: ' + String(errTextH(e)).slice(0, 160), 'err');
        });
    }
    catch (eTR) {
        if (typeof safeCatch === "function")
safeCatch(eTR, "connect");
    }
}
export function testOpencode() {
    if (typeof opencodeTest !== 'function') {
toast('Módulo AI no cargado', 'warn');
        return;
    }

setAiConnStatus('opencode', 'Probando…', 'pill pill-media');

    const urlEl = $('#connOpencodeUrl') as HTMLInputElement | null;
    const passEl = $('#connOpencodePass') as HTMLInputElement | null;
    const userEl = $('#connOpencodeUser') as HTMLInputElement | null;
    if (urlEl && urlEl.value.trim()) {
setConnSlice({ opencodeUrl: urlEl.value.trim() });
    }
    if (userEl) {
setConnSlice({ opencodeUser: userEl.value.trim() });
    }
    if (passEl) {
setConnSlice({ opencodePass: passEl.value });
    }
opencodeTestData().then(function () {
setAiConnStatus('opencode', 'Servidor OK', 'key-status ok');
toast('OpenCode: servidor responde', 'ok', 'opencode');
    }).catch(function (e) {
setAiConnStatus('opencode', 'Sin respuesta', 'pill pill-baja');
toast('OpenCode: ' + (e instanceof Error && e.message ? e.message : 'sin respuesta') + ' · ¿arrancaste `opencode serve`?', 'err');
    });
}

publishHarness({ toggleOtrosProviders, geoSourceOn, toggleGeoSource, openMapConnections });

registerAct('scrollConnTop', scrollConnTop);
registerAct('toggleOtrosProviders', toggleOtrosProviders);
registerAct('disconnectExtKey', disconnectExtKey);
registerAct('geoPlacesKey', geoPlacesKey);
registerAct('placesKeyReady', placesKeyPresent);
registerAct('openMapConnections', openMapConnections);
registerAct('toggleGeoSource', toggleGeoSource);

registerAct('geoSearchAll', (...a: unknown[]) => geoSearchAll(typeof a[0] === 'string' ? a[0] : undefined, (a[1] ?? null) as AbortSignal | null));
registerAct('geoSearchOpenMeteo', (...a: unknown[]) => geoSearchOpenMeteo(typeof a[0] === 'string' ? a[0] : undefined, (a[1] ?? null) as AbortSignal | null));
registerAct('geoPickAndSetZone', (...a: unknown[]) => geoPickAndSetZone((a[0] ?? undefined) as _GeoRow | undefined));
registerAct('geoPickAndSetCity', (...a: unknown[]) => geoPickAndSetCity(typeof a[0] === 'string' ? a[0] : undefined, (a[1] ?? undefined) as _GeoRow | undefined));
registerAct('reverseGeocodeClient', (...a: unknown[]) => reverseGeocodeClient(typeof a[0] === 'number' ? a[0] : undefined, typeof a[1] === 'number' ? a[1] : undefined));
registerAct('reverseGeocodeNominatim', (...a: unknown[]) => reverseGeocodeNominatim(typeof a[0] === 'number' ? a[0] : undefined, typeof a[1] === 'number' ? a[1] : undefined));
registerAct('geoResetLocateBtns', () => { geoResetLocateBtns(); });

registerAct('saveConn', (...a: unknown[]) => { saveConn(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('disconnectApi', (...a: unknown[]) => { disconnectApi(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('testOpencode', () => { void testOpencode(); });
registerAct('testCustomRouter', () => { void testCustomRouter(); });

registerAct('renderConnectView', () => { renderConnectView(); });

registerAct('apiIsConnected', (...a: unknown[]) => apiIsConnected(a[0]));
registerAct('effectivePlacesKey', () => effectivePlacesKey());
