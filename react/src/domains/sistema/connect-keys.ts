import { closeApiGate, connSnap, detectGeminiModels, detectMediaModels, detectMistralModels, syncApiGateUI, syncCustomModels, syncOpenRouterModels, syncOrcaRouterModels } from './connect-panel';
import { getConn } from '../../store/slices/conn';
import { setAiKeySlice, syncAiKeysFromS } from '../../store/slices/aiKeys';
import { setConnSlice, syncConnFromS } from '../../store/slices/conn';

import { setShopUiSlice } from '../../store/slices/shopUi';

import { setAiConnStatus } from '../../store/slices/aiUi';
import { toggleGeoSourceData, apiIsConnectedData, disconnectApiData } from './connect-run';
import { lockZonePanel, setZonePanelLock, keepZonePanelOpen, filterRadarZones } from '../captura/zonefan';

import { setZoneSlice } from '../../store/slices/zone';
import { mistralApiBaseData } from '../genera/ai-run';
import { ensureMediaProviderModelsData as ensureMediaProviderModels, refreshMediaModelsData as refreshMediaModels } from '../genera/media-run';
import { errText as errTextH, fetchWithTimeout } from '../../lib/utils';
import { safeCatch } from '../../lib/utils';
import { toast, $ } from '../../lib/dom';
import { supabaseReady } from '../../lib/supabase';
import { persistDebounced, persistKeys } from '../../lib/persist';
import { saveConnSb } from './connect-sbkeys';
export function toggleGeoSource(id?: unknown, on?: unknown) {
    const r = toggleGeoSourceData(id as string, on as boolean | undefined);
    if (!r.ok)
        return;
    const label = id === 'openmeteo' ? 'Open-Meteo' : (id === 'nominatim' ? 'Nominatim (OSM)' : 'Google Places');
toast((on ? 'Connected · ' : 'Off · ') + label);

    try {
setZoneSlice({ activeCc: '__src', forceSrc: true });
    }
    catch {
        /* noop */
    }

    try {
lockZonePanel(800);
    }
    catch {

setZonePanelLock(true);
    }
    try {
keepZonePanelOpen();
    }
    catch (eK) {
        if (typeof safeCatch === "function")
safeCatch(eK, "connect");
    }
    try {
filterRadarZones('');
    }
    catch (eF) {
        if (typeof safeCatch === "function")
safeCatch(eF, "connect");
    }
    try {
keepZonePanelOpen();
    }
    catch (eK2) {
        if (typeof safeCatch === "function")
safeCatch(eK2, "connect");
    }
setTimeout(function () {

        try {
setZoneSlice({ activeCc: '__src', forceSrc: true });
        }
        catch {
            /* noop */
        }
        try {
filterRadarZones('');
        }
        catch (eF2) {
            if (typeof safeCatch === "function")
safeCatch(eF2, "connect");
        }
        try {
keepZonePanelOpen();
        }
        catch (eK3) {
            if (typeof safeCatch === "function")
safeCatch(eK3, "connect");
        }

    }, 300);
    if (on) {

        try {
            const inp = $('#radarZoneSearch') as HTMLInputElement | null;
            if (inp)
inp.focus();
        }
        catch (eF) {
            if (typeof safeCatch === "function")
safeCatch(eF, "connect");
        }
    }
}
export function apiIsConnected(id?: unknown) {
    return apiIsConnectedData(id as string);
}
export function disconnectApi(id?: string) {
    if (!id)
        return;
    const r = disconnectApiData(id);
    if (!r.ok)
        return;

}
export function saveConn(type?: string) {
    
    if ((type === 'openrouter' || type === 'gemini') && supabaseReady()) {
toast('Modo servidor: usa el botón Servidor (la clave no se guarda en este navegador)', 'warn');
        return;
    }
    
    if (saveConnSb(type)) return;
    const { c } = connSnap();

    if (type === 'opencode') {
        const ocUrl = ($('#connOpencodeUrl') as HTMLInputElement | null)?.value?.trim() || 'http://127.0.0.1:4096';
setConnSlice({ opencodeUrl: ocUrl });
setConnSlice({ opencodeUser: ($('#connOpencodeUser') as HTMLInputElement | null)?.value?.trim() || '' });
setConnSlice({ opencodePass: ($('#connOpencodePass') as HTMLInputElement | null)?.value || '' });
setConnSlice({ opencodeOn: true });
persistDebounced();
setAiConnStatus('opencode', 'OpenCode guardado', 'key-status ok');
toast('OpenCode saved', 'ok', 'opencode');
        try {
syncApiGateUI('opencode');
closeApiGate('opencode');
        }
        catch (eOc) {
safeCatch(eOc, "connect");
        }
        return;
    }

    const mediaProvMap: Record<string, { input: string; label: string; id?: string; key?: string }> = {
openai: { input: 'connOpenaiKey', label: 'OpenAI' },
huggingface: { input: 'connHuggingfaceKey', label: 'Hugging Face' },
stability: { input: 'connStabilityKey', label: 'Stability AI' },
fal: { input: 'connFalKey', label: 'fal.ai' },
elevenlabs: { input: 'connElevenlabsKey', label: 'ElevenLabs' }
    };
    if (type && mediaProvMap[type]) {
        const mp = mediaProvMap[type];
        const el = (document.getElementById(mp.input) as HTMLInputElement | null);
        const k: string = el ? String(el.value || '').trim() : '';
        if (!k) {
toast('API key required for ' + mp.label, 'warn');
            return;
        }
syncConnFromS();
syncAiKeysFromS();
setConnSlice({ [type]: k });
setAiKeySlice(type, k);
        if (type === 'elevenlabs')
setConnSlice({ elevenKey: k });
persistKeys();
persistDebounced();
        try {
            if (typeof ensureMediaProviderModels === 'function')
ensureMediaProviderModels();
            if (typeof refreshMediaModels === 'function')
refreshMediaModels(true);

syncApiGateUI(type === 'openai' ? 'openai' : type);
closeApiGate(type === 'openai' ? 'openai' : type);
        }
        catch (e) {
safeCatch(e, 'connect');
        }
toast(mp.label + ' saved · media models registered', 'ok', mp.id || mp.key || '');
        return;
    }
    if (type === 'custom') {

        const cu = ($('#connCustomBaseUrl') as HTMLInputElement | null)?.value?.trim() || '';
        const ck = ($('#connCustomKey') as HTMLInputElement | null)?.value?.trim() || '';
        const cm = ($('#connCustomModel') as HTMLInputElement | null)?.value?.trim() || '';
        if (!cu) {
toast('Falta la URL base (ej. https://api.proveedor.com/v1)', 'warn');
            return;
        }
        if (!/^https?:\/\//i.test(cu)) {
toast('La URL base debe empezar por http(s)://', 'warn');
            return;
        }
        if (!ck) {
toast('Falta la API key del router', 'warn');
            return;
        }
setConnSlice({ customBaseUrl: cu.replace(/\/+$/, '') });
setConnSlice({ custom: ck });
setConnSlice({ customModel: cm });
persistDebounced();

setAiConnStatus('custom', 'Router guardado', 'key-status ok');
toast('Router externo guardado' + (cm ? ' · modelo ' + cm : ''), 'ok', 'custom');
        try {
syncApiGateUI('custom');
closeApiGate('custom');
                if (typeof syncCustomModels === 'function')
                    void syncCustomModels(true);
        }
        catch (eCu) {
            if (typeof safeCatch === "function")
safeCatch(eCu, "connect");
        }
        return;
    }
    if (type === 'foursquare' || type === 'yelp' || type === 'brandfetch' || type === 'tripadvisor' ||
type === 'azuremaps' || type === 'openmart' || type === 'outscraper') {
        const mapFs: Record<string, string> = {
foursquare: 'connFoursquareKey', yelp: 'connYelpKey', brandfetch: 'connBrandfetchKey', tripadvisor: 'connTripadvisorKey',
azuremaps: 'connAzureMapsKey', openmart: 'connOpenmartKey', outscraper: 'connOutscraperKey'
        };
        const elFs = (document.getElementById(mapFs[type]) as HTMLInputElement | null);
        const kFs = elFs ? String(elFs.value || '').trim() : '';
        if (!kFs) {
toast('API key required', 'warn');
            return;
        }
syncConnFromS();
setConnSlice({ [type]: kFs });
        try {
persistDebounced();
        }
        catch (eP) {
            if (typeof safeCatch === "function")
safeCatch(eP, "connect");
        }
        try {
syncApiGateUI(type);
closeApiGate(type);
        }
        catch (eS) {
            if (typeof safeCatch === 'function')
safeCatch(eS, 'connect');
        }
toast(type.charAt(0).toUpperCase() + type.slice(1) + ' saved', 'ok', type);
        return;
    }
    if (type === 'iplogger') {
        const ik = ((($('#connIploggerKey') as HTMLInputElement | null)?.value) ?? '').trim();
        if (!ik) {
toast('API key required', 'warn');
            return;
        }
setConnSlice({ iplogger: ik });
persistDebounced();
        try {
syncApiGateUI('iplogger');
closeApiGate('iplogger');
        }
        catch (e) {
safeCatch(e, "connect");
        }
toast('IPLogger API saved', 'ok');
        return;
    }

    if (type === 'qwen') {
        const k = ($('#connQwenKey') as HTMLInputElement).value.trim();
        if (!k) {
toast('Introduce la API Key de Qwen', 'warn');
            return;
        }
setConnSlice({ qwen: k });
setAiKeySlice('qwen', k);
persistKeys();
persistDebounced();
setAiConnStatus('qwen', 'Conectado y Guardado', 'key-status ok');
toast('Qwen conectado', 'ok', 'qwen');
    }
    else if (type === 'google') {
        const k = ($('#connGoogleKey') as HTMLInputElement).value.trim();
        if (!k) {
toast('API Key de Google Places (Maps) — no la de Gemini/AI Studio', 'warn');
            return;
        }
setConnSlice({ google: k });

        const csK = ($('#connCsKey') as HTMLInputElement | null)?.value?.trim() ?? '';
        const csC = ($('#connCsCx') as HTMLInputElement | null)?.value?.trim() ?? '';
        if (csK)
setConnSlice({ csKey: csK });
        if (csC)
setConnSlice({ csCx: csC });
persistDebounced();

        try {
toggleGeoSourceData('places', true);
        }
        catch (eG) {
safeCatch(eG, "connect");
        }
setAiConnStatus('google', 'Places guardado', 'key-status ok');
toast('Google Places saved' + (csK ? ' + Custom Search' : ''), 'ok', 'google');
        try {
syncApiGateUI('google');
closeApiGate('google');
        }
        catch (e) {
safeCatch(e, "connect");
        }
    }
    else if (type === 'hunter') {
        const k = ($('#connHunterKey') as HTMLInputElement | null)?.value?.trim() || '';
        if (!k) {
toast('Introduce la API Key de Hunter', 'warn');
            return;
        }
setConnSlice({ hunter: k });
persistDebounced();

setAiConnStatus('hunter', 'Hunter guardado', 'key-status ok');
toast('Hunter saved', 'ok', 'hunter');
        try {
syncApiGateUI('hunter');
closeApiGate('hunter');
        }
        catch (e) {
safeCatch(e, "connect");
        }
    }
    else if (type === 'anymail') {
        const k = ($('#connAnymailKey') as HTMLInputElement | null)?.value?.trim() || '';
        if (!k) {
toast('Introduce la API Key de Anymail Finder', 'warn');
            return;
        }
setConnSlice({ anymail: k });
persistDebounced();

setAiConnStatus('anymail', 'Anymail guardado', 'key-status ok');
toast('Anymail saved', 'ok', 'anymail');
        try {
syncApiGateUI('anymail');
closeApiGate('anymail');
        }
        catch (e) {
safeCatch(e, "connect");
        }
    }
    else if (type === 'builtwith') {
        const k: string = ($('#connBuiltWithKey') as HTMLInputElement | null)?.value?.trim() || '';
        if (!k) {
toast('API Key BuiltWith', 'warn');
            return;
        }
setConnSlice({ builtwith: k });
persistDebounced();

setAiConnStatus('builtWith', 'Guardado', 'key-status ok');
toast('BuiltWith saved', 'ok', 'builtwith');
        try {
syncApiGateUI('builtwith');
closeApiGate('builtwith');
        }
        catch (e) {
safeCatch(e, "connect");
        }
    }
    else if (type === 'wappalyzer') {
        const k: string = ($('#connWappalyzerKey') as HTMLInputElement | null)?.value?.trim() || '';
        if (!k) {
toast('API Key Wappalyzer', 'warn');
            return;
        }
setConnSlice({ wappalyzer: k });
persistDebounced();

setAiConnStatus('wappalyzer', 'Guardado', 'key-status ok');
toast('Wappalyzer saved', 'ok', 'wappalyzer');
        try {
syncApiGateUI('wappalyzer');
closeApiGate('wappalyzer');
        }
        catch (e) {
safeCatch(e, "connect");
        }
    }
    else if (type === 'clearbit') {
        const k: string = ($('#connClearbitKey') as HTMLInputElement | null)?.value?.trim() || '';
        if (!k) {
toast('API Key Clearbit', 'warn');
            return;
        }
setConnSlice({ clearbit: k });
persistDebounced();

setAiConnStatus('clearbit', 'Guardado', 'key-status ok');
toast('Clearbit saved', 'ok', 'clearbit');
        try {
syncApiGateUI('clearbit');
closeApiGate('clearbit');
        }
        catch (e) {
safeCatch(e, "connect");
        }
    }
    else if (type === 'apollo') {
        const k: string = ($('#connApolloKey') as HTMLInputElement | null)?.value?.trim() || '';
        if (!k) {
toast('API Key Apollo', 'warn');
            return;
        }
setConnSlice({ apollo: k });
persistDebounced();

setAiConnStatus('apollo', 'Guardado', 'key-status ok');
toast('Apollo saved', 'ok', 'apollo');
        try {
syncApiGateUI('apollo');
closeApiGate('apollo');
        }
        catch (e) {
safeCatch(e, "connect");
        }
    }
    else if (type === 'gemini') {
        const k = ($('#connGeminiKey') as HTMLInputElement | null)?.value?.trim() ?? '';
        if (!k) {
toast('Introduce la API Key de Google AI Studio', 'warn');
            return;
        }
setConnSlice({ gemini: k });
setAiKeySlice('google', k);
persistKeys();
persistDebounced();

setAiConnStatus('gemini', 'Gemini guardado', 'key-status ok');
toast('Gemini conectado', 'ok', 'gemini');
        try {
syncApiGateUI('gemini');
closeApiGate('gemini');
        }
        catch (e) {
safeCatch(e, "connect");
        }
        try {
detectGeminiModels().then(function () {
refreshMediaModels(true);
            }, function (e: unknown) {
safeCatch(e, 'conn:gemini-probe');
            });
        }
        catch {
refreshMediaModels(true);
        }
    }
    else if (type === 'webhooks') {
setConnSlice({ emailUrl: ($('#connEmailUrl') as HTMLInputElement).value.trim() });
setConnSlice({ waUrl: ($('#connWaUrl') as HTMLInputElement).value.trim() });
setConnSlice({ emailJsKey: ($('#connEmailJsKey') as HTMLInputElement | null)?.value?.trim() ?? '' });
setConnSlice({ emailJsService: ($('#connEmailJsService') as HTMLInputElement | null)?.value?.trim() ?? '' });
setConnSlice({ emailJsTemplate: ($('#connEmailJsTemplate') as HTMLInputElement | null)?.value?.trim() ?? '' });
persistDebounced();
toast('Webhooks y EmailJS guardados correctamente', 'ok');
    }
    else if (type === 'shopify') {
        let shop = ((($('#connShopifyShop') as HTMLInputElement | null)?.value) ?? '').trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
        const tok = ((($('#connShopifyToken') as HTMLInputElement | null)?.value) ?? '').trim();
        if (!shop || !tok) {
toast('Shop domain + token required', 'warn');
            return;
        }
        if (shop.indexOf('.') < 0)
shop = shop + '.myshopify.com';
setConnSlice({ shopifyShop: shop });
setConnSlice({ shopifyToken: tok });
persistDebounced();

        try {
setShopUiSlice({ liveText: 'Shopify saved', liveCls: 'key-status ok' });
        }
        catch (eS) {
safeCatch(eS, "connect");
        }
toast('Shopify conectado', 'ok', 'shopify');
        try {
syncApiGateUI('shopify');
closeApiGate('shopify');
        }
        catch (e) {
safeCatch(e, "connect");
        }
    }
    else if (type === 'woo') {
        const u = ((($('#connWooUrl') as HTMLInputElement | null)?.value) ?? '').trim().replace(/\/$/, '');
        const k: string = ((($('#connWooKey') as HTMLInputElement | null)?.value) ?? '').trim();
        const s = ((($('#connWooSecret') as HTMLInputElement | null)?.value) ?? '').trim();
        if (!u || !k || !s) {
toast('URL + key + secret required', 'warn');
            return;
        }
setConnSlice({ wooUrl: u });
setConnSlice({ wooKey: k });
setConnSlice({ wooSecret: s });
persistDebounced();

        try {
setShopUiSlice({ liveText: 'Woo saved', liveCls: 'key-status ok' });
        }
        catch (eS) {
safeCatch(eS, "connect");
        }
toast('WooCommerce connected', 'ok', 'woo');
        try {
syncApiGateUI('woo');
closeApiGate('woo');
        }
        catch (e) {
safeCatch(e, "connect");
        }
    }
    else if (type === 'telegram') {
setConnSlice({ tgBotToken: ($('#connTgBotToken') as HTMLInputElement | null)?.value?.trim() ?? '' });
setConnSlice({ tgDefaultChat: ($('#connTgChat') as HTMLInputElement | null)?.value?.trim() ?? '' });
persistDebounced();

        const cc = getConn() || {};

setAiConnStatus('tg', cc.tgBotToken ? 'Bot configurado' : '', 'key-status ok');
toast(cc.tgBotToken ? 'Telegram Bot guardado' : 'Telegram: token vacío', cc.tgBotToken ? 'ok' : 'warn', 'telegram');
    }
    else if (type === 'voice') {
setConnSlice({ elevenKey: ($('#connElevenKey') as HTMLInputElement | null)?.value?.trim() ?? '' });
setConnSlice({ openaiTtsKey: ($('#connOpenAiTtsKey') as HTMLInputElement | null)?.value?.trim() ?? '' });
persistDebounced();
toast('Claves de voz (TTS) guardadas', 'ok', 'elevenlabs');
    }
    else if (type === 'openrouter') {
        const k = ($('#connOpenRouterKey') as HTMLInputElement | null)?.value?.trim() ?? '';
        if (!k) {
toast('Introduce la API Key de OpenRouter', 'warn');
            return;
        }
setConnSlice({ openrouter: k });
setAiKeySlice('openrouter', k);
persistKeys();
persistDebounced();
            try {
                void syncOpenRouterModels(true);
            }
        catch (e) {
safeCatch(e, "connect");
        }

setAiConnStatus('openRouter', 'Probando…', 'pill pill-media');
        void (async () => {
            try {
                const r = await fetchWithTimeout('https://openrouter.ai/api/v1/models', {
headers: {
Authorization: 'Bearer ' + k
                    }
                }, 20000);
                if (!r.ok)
                    throw new Error('HTTP ' + r.status);
setAiConnStatus('openRouter', 'OpenRouter OK', 'key-status ok');
toast('OpenRouter conectado · modelos free disponibles en los desplegables', 'ok', 'openrouter');
                try {
                    await detectMediaModels();
                }
                catch {
refreshMediaModels(true);
                }
            }
            catch (e) {
setAiConnStatus('openRouter', 'Guardado', 'key-status ok');
toast('Clave guardada (prueba de modelos falló: ' + errTextH(e) + ')', 'warn');
refreshMediaModels(true);
            }
        })();
    }
    else if (type === 'orcarouter') {
        const k = ($('#connOrcaRouterKey') as HTMLInputElement | null)?.value?.trim() ?? '';
        if (!k) {
toast('Introduce la API Key de OrcaRouter (sk-orca-…)', 'warn');
            return;
        }
setConnSlice({ orcarouter: k });
setAiKeySlice('orcarouter', k);
persistKeys();
persistDebounced();
        try {
                if (typeof syncOrcaRouterModels === 'function')
                    void syncOrcaRouterModels(true);
        }
        catch (e) {
safeCatch(e, "connect");
        }

setAiConnStatus('orcaRouter', 'Probando…', 'pill pill-media');
        void (async () => {
            try {
                const r = await fetchWithTimeout('https://api.orcarouter.ai/v1/models', {
headers: { Authorization: 'Bearer ' + k }
                }, 20000);
                if (!r.ok)
                    throw new Error('HTTP ' + r.status);
                const d = await r.json().catch(function () { return {}; });
                const n = (d.data || d.models || []).length;
setAiConnStatus('orcaRouter', 'Orca OK · ' + n + ' modelos', 'key-status ok');
toast('OrcaRouter conectado · ' + n + ' modelos en el catálogo', 'ok', 'orcarouter');
                try {
                    if (typeof syncOrcaRouterModels === 'function')
                        await syncOrcaRouterModels(true);
                }
                catch (e2) {
safeCatch(e2, "connect");
                }
                try {
                    if (typeof syncApiGateUI === 'function')
syncApiGateUI('orcarouter');
                }
                catch (e3) {
                    if (typeof safeCatch === "function")
safeCatch(e3, "connect");
                }
            }
            catch (e) {
setAiConnStatus('orcaRouter', 'Guardado', 'key-status ok');
toast('Clave guardada (prueba de modelos falló: ' + errTextH(e) + ')', 'warn');
            }
        })();
    }
    else if (type === 'mistral') {
        const k = ($('#connMistralKey') as HTMLInputElement | null)?.value?.trim() ?? '';
        if (!k) {
toast('Introduce la API Key de Mistral', 'warn');
            return;
        }
        const euEl = $('#connMistralEu') as HTMLInputElement | null;
        const eu = euEl ? euEl.checked : !!(c.mistralEu);
setConnSlice({ mistral: k });
setConnSlice({ mistralEu: eu });
setAiKeySlice('mistral', k);
persistKeys();
persistDebounced();

setAiConnStatus('mistral', 'Probando…', 'pill pill-media');
        void (async () => {
            try {
                const r = await fetchWithTimeout(mistralApiBaseData() + '/models', {
headers: {
Authorization: 'Bearer ' + k
                    }
                });
                const d = await r.json().catch(function () {
                    return {};
                });
                if (!r.ok)
                    throw new Error((d.message || (d.error && d.error.message)) || ('HTTP ' + r.status));
setAiConnStatus('mistral', 'Mistral OK' + (eu ? ' · EU' : ''), 'key-status ok');
toast('Mistral conectado' + (eu ? ' (EU)' : '') + ' · Experiment free', 'ok', 'mistral');
                try {
                    await detectMistralModels();
                }
                catch (e2) {
safeCatch(e2, "connect");
                }
            }
            catch (e) {
setAiConnStatus('mistral', 'Guardado', 'key-status ok');
toast('Clave Mistral guardada (' + errTextH(e) + ')', 'warn');
            }
        })();
    }
}
