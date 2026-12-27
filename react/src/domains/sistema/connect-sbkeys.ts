import { closeApiGate, syncApiGateUI } from './connect-panel';
import { setConnSlice } from '../../store/slices/conn';
import { supabaseReady } from '../../lib/supabase';
import { persistDebounced } from '../../lib/persist';
import { safeCatch } from '../../lib/utils';
import { $, toast } from '../../lib/dom';
import { saveServerKey as saveServerKeyDirect, refreshServerKeys as refreshServerKeysDirect } from '../../lib/ai-edge';
import { autoConnectPlacesData } from './connect-places-auto';

export function saveConnToVault(prov: string, value: string, inputEl?: HTMLInputElement | null, uiId?: string): void {
    void (async function () {
        try {
            const r = await saveServerKeyDirect(prov, value);
            if (r.ok) {
                try {
                    if (inputEl) inputEl.value = '';
                } catch { /* noop */ }
                try {
                    await refreshServerKeysDirect(true);
                } catch { /* noop */ }
                const ui = uiId || prov;
                try {
syncApiGateUI(ui);
closeApiGate(ui);
                } catch (eG) {
safeCatch(eG, 'connect');
                }
                
                if (ui === 'google' || prov === 'places') {
                    try {
autoConnectPlacesData();
                    } catch (eP) {
safeCatch(eP, 'connect');
                    }
                }
toast('Clave guardada en el servidor (Vault)', 'ok');
            } else toast('No se guardó: ' + (r.error || 'error'), 'err');
        } catch (e) {
safeCatch(e, 'connect');
toast('No se guardó en el servidor', 'err');
        }
    })();
}

const SB_MAP: Record<string, { prov: string; input: string; ui?: string }> = {
openai: { prov: 'openai', input: 'connOpenaiKey' },
huggingface: { prov: 'huggingface', input: 'connHuggingfaceKey' },
stability: { prov: 'stability', input: 'connStabilityKey' },
fal: { prov: 'fal', input: 'connFalKey' },
elevenlabs: { prov: 'elevenlabs', input: 'connElevenlabsKey' },
orcarouter: { prov: 'orcarouter', input: 'connOrcaRouterKey' },
gemini: { prov: 'google', input: 'connGeminiKey', ui: 'gemini' },
mistral: { prov: 'mistral', input: 'connMistralKey' },
qwen: { prov: 'qwen', input: 'connQwenKey' },
foursquare: { prov: 'foursquare', input: 'connFoursquareKey' },
yelp: { prov: 'yelp', input: 'connYelpKey' },
brandfetch: { prov: 'brandfetch', input: 'connBrandfetchKey' },
tripadvisor: { prov: 'tripadvisor', input: 'connTripadvisorKey' },
azuremaps: { prov: 'azure', input: 'connAzureMapsKey', ui: 'azuremaps' },
openmart: { prov: 'openmart', input: 'connOpenmartKey' },
outscraper: { prov: 'outscraper', input: 'connOutscraperKey' },
hunter: { prov: 'hunter', input: 'connHunterKey' },
anymail: { prov: 'anymail', input: 'connAnymailKey' },
builtwith: { prov: 'builtwith', input: 'connBuiltWithKey' },
wappalyzer: { prov: 'wappalyzer', input: 'connWappalyzerKey' },
clearbit: { prov: 'clearbit', input: 'connClearbitKey' },
apollo: { prov: 'apollo', input: 'connApolloKey' },
iplogger: { prov: 'iplogger', input: 'connIploggerKey' },
telegram: { prov: 'telegram', input: 'connTgBotToken' },
emailjs: { prov: 'emailjs', input: 'connEmailJsKey', ui: 'webhooks' },
shopify: { prov: 'shopify', input: 'connShopifyToken' },
woo: { prov: 'woo', input: 'connWooKey' },
voice: { prov: 'elevenlabs', input: 'connElevenKey', ui: 'voice' },
};

export function saveConnSb(type?: string): boolean {
    if (!supabaseReady()) return false;
    const hit = (type && SB_MAP[type]) || null;
    if (hit) {
        const el = (document.getElementById(hit.input) as HTMLInputElement | null);
        const kv = el ? String(el.value || '').trim() : '';
        if (!kv) {
toast('Pega primero la clave en el campo', 'warn');
            return true;
        }
        if (type === 'woo') {
            const sec = ((document.getElementById('connWooSecret') as HTMLInputElement | null)?.value || '').trim();
            const wurl = ((document.getElementById('connWooUrl') as HTMLInputElement | null)?.value || '').trim().replace(/\/$/, '');
            if (!sec) {
toast('Falta el secret de WooCommerce', 'warn');
                return true;
            }
            if (wurl) setConnSlice({ wooUrl: wurl });
            persistDebounced();
            saveConnToVault('woo', JSON.stringify({ key: kv, secret: sec }), el);
            try {
                (document.getElementById('connWooSecret') as HTMLInputElement | null)!.value = '';
            } catch { /* noop */ }
        } else if (type === 'telegram') {
            const chat = ((document.getElementById('connTgChat') as HTMLInputElement | null)?.value || '').trim();
            if (chat) setConnSlice({ tgDefaultChat: chat });
            persistDebounced();
            saveConnToVault('telegram', kv, el);
        } else if (type === 'shopify') {
            const shop = ((document.getElementById('connShopifyShop') as HTMLInputElement | null)?.value || '').trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
            if (shop) setConnSlice({ shopifyShop: shop });
            persistDebounced();
            saveConnToVault('shopify', kv, el);
        } else if (type === 'voice') {
            const tts = ((document.getElementById('connOpenAiTtsKey') as HTMLInputElement | null)?.value || '').trim();
            saveConnToVault('elevenlabs', kv, el, 'voice');
            if (tts) {
                const ttsEl = (document.getElementById('connOpenAiTtsKey') as HTMLInputElement | null);
                saveConnToVault('openai_tts', tts, ttsEl, 'voice');
            }
        } else if (type === 'mistral') {
            try {
                const euEl = (document.getElementById('connMistralEu') as HTMLInputElement | null);
                if (euEl) setConnSlice({ mistralEu: euEl.checked });
                persistDebounced();
            } catch { /* noop */ }
            saveConnToVault(hit.prov, kv, el, hit.ui || type);
        } else {
            saveConnToVault(hit.prov, kv, el, hit.ui || type);
        }
        return true;
    }
    if (type === 'webhooks') {
        const jk = ((document.getElementById('connEmailJsKey') as HTMLInputElement | null)?.value || '').trim();
        const jkEl = (document.getElementById('connEmailJsKey') as HTMLInputElement | null);
setConnSlice({ emailUrl: ((document.getElementById('connEmailUrl') as HTMLInputElement | null)?.value || '').trim() });
setConnSlice({ waUrl: ((document.getElementById('connWaUrl') as HTMLInputElement | null)?.value || '').trim() });
setConnSlice({ emailJsService: ((document.getElementById('connEmailJsService') as HTMLInputElement | null)?.value || '').trim() });
setConnSlice({ emailJsTemplate: ((document.getElementById('connEmailJsTemplate') as HTMLInputElement | null)?.value || '').trim() });
persistDebounced();
        if (jk) saveConnToVault('emailjs', jk, jkEl);
        else toast('Webhooks guardados (sin key EmailJS)', 'ok');
        return true;
    }
    if (type === 'custom') {
        const cu = (($('#connCustomBaseUrl') as HTMLInputElement | null)?.value || '').trim().replace(/\/+$/, '');
        const ck = (($('#connCustomKey') as HTMLInputElement | null)?.value || '').trim();
        const cm = (($('#connCustomModel') as HTMLInputElement | null)?.value || '').trim();
        if (!cu || !ck) {
toast('Falta la URL base o la API key del router', 'warn');
            return true;
        }
setConnSlice({ customBaseUrl: cu });
setConnSlice({ customModel: cm });
persistDebounced();
        saveConnToVault('custom', ck, $('#connCustomKey') as HTMLInputElement | null);
        return true;
    }
    if (type === 'google') {
        const gk = (($('#connGoogleKey') as HTMLInputElement | null)?.value || '').trim();
        if (!gk) {
toast('API Key de Google Places (Maps) — no la de Gemini/AI Studio', 'warn');
            return true;
        }
        const csk = (($('#connCsKey') as HTMLInputElement | null)?.value || '').trim();
        const csc = (($('#connCsCx') as HTMLInputElement | null)?.value || '').trim();
        if (csc) setConnSlice({ csCx: csc });
        persistDebounced();
        saveConnToVault('places', gk, $('#connGoogleKey') as HTMLInputElement | null, 'google');
        if (csk) saveConnToVault('customsearch', csk, $('#connCsKey') as HTMLInputElement | null, 'google');
        return true;
    }
    return false;
}
