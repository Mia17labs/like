import { useEffect } from 'react';

import { store } from '../../store';
import { useView } from '../../store/slices/view';

import { useRouting } from '../../store/slices/routing';
import { useLeadsMo, setLeadsMoSlice } from '../../store/slices/leadsMo';
import { AiProvidersCta, AiCost, AiRoutes, RoutingError, type AiRoute, type CostRow } from './genera';
import type { MpickShellData } from './mpickshell';
import { callHelpToggle, HelpDot } from '../sistema/help';
import { cleanModelTitle } from './models';
import type { AipRow } from '../../store/types';

import { AIT } from '../sistema/brands';

type _AiTask = [string, string];

function clamp(n: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, n));
}

export function IaView(): React.JSX.Element {
  const view = useView();
  const routing = useRouting();
  const leadsMo = useLeadsMo();

  let routeRows: AiRoute[] | null = null;
  let routeErr = false;
  try {
routeRows = AIT.map((t, i: number) => {
      const cur = (routing && routing[t[0]]) || t[1];
      const curP = AIP.find((p) => p[0] === cur) || AIP.find((p) => p[0] === 'puter-auto') || AIP[0] || null;
      const prov = curP ? curP[1] : 'puter';
      const company = curP ? String(curP[2]) : '—';
      const label = curP ? cleanModelTitle(curP[3]) : String(cur || '—');
      let hasKey = false;
      try {

hasKey = !!isProviderReadyData(prov);
      } catch {
hasKey = false;
      }
      const uid = 'route_' + i;

      const hasPicker = true;

      const shell: MpickShellData | null = hasPicker ? resolveMpickShell(uid, cur, true, { compact: true }) as MpickShellData | null : null;
      return {
task: t[0],
company: company,
label: label,
statusOk: hasKey,
shell: shell,
fallback: label,
      };
    });
  } catch {
routeErr = true;
  }
  const leads: number = clamp(leadsMo || 120, 10, 2000);

useEffect(() => {
    try {
      const ts: _AiTask[] = AIT;
ts.forEach(function (t: _AiTask, i: number) {
        if (typeof onModelPick === 'function') {
onModelPick('route_' + i, function (id: string) {
setRouting(t[0], id);
          });
        }
      });
      if (typeof bindModelPickersOnce === 'function') bindModelPickersOnce();
    } catch {
      /* noop */
    }
  }, []);
  let total = 0;
  const rows: CostRow[] = AIT.map((t) => {
    const modelId = (routing && routing[t[0]]) || t[1];
    const p = AIP.find((x) => x[0] === modelId) || AIP.find((x) => x[0] === 'puter-auto') || AIP[0];
    const costPerLead = p ? (((p[4] as number) || 0) + ((p[5] as number) || 0)) / 1000000 * 2200 : 0;
    const monthly = costPerLead * leads;
total += monthly;
    return {
task: t[0], model: p ? cleanModelTitle(p[3]) : String(modelId || '—'),
cost: monthly ? '$' + monthly.toFixed(2) : p && p[1] === 'bedrock' ? 'Según cuenta AWS' : 'Free',
    };
  });
  return (
    <section className={view === 'ia' ? 'view active' : 'view'} id="view-ia">
<div className="view-head">
<h2>
AI models{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="ia-models"
data-help-key="ia-models"
aria-label="Ayuda: AI Models"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>Conecta tus claves y asigna el modelo adecuado a cada tarea. Las claves se guardan solo en este navegador.</p>
</div>
<div className="card card-pad u-mb16">
<div className="card-title">Proveedores y claves<HelpDot hk="ia.providers" /></div>
<div className="card-sub">Las claves viven en Connections. Desde aquí solo enrutas tareas a modelos ya conectados.</div>
<div className="ai-grid" id="aiProviders"><AiProvidersCta /></div>
</div>
<div className="card card-pad u-mb16">
<div className="card-title">Enrutado de tareas<HelpDot hk="ia.routing" /></div>
<div className="card-sub">Qué modelo hace qué · agrupados por compañía</div>
<div id="aiRouting">
{routeErr ? (
            <RoutingError />
          ) : routeRows ? (

            <AiRoutes key={AIT.map((t) => (routing && routing[t[0]]) || t[1]).join('|')} rows={routeRows} />
          ) : null}
</div>
</div>
<div className="card card-pad">
<div className="card-title">Estimador de coste mensual<HelpDot hk="ia.cost-estimator" /></div>
<div className="prop-field u-maxw220">
<label htmlFor="leadsMo">leads/mes</label>
<input type="number" id="leadsMo" className="input" value={leads} min={10} max={2000} onChange={(e) => setLeadsMoSlice(clamp(parseInt((e.target as HTMLInputElement).value, 10) || 120, 10, 2000))} />
</div>
<div id="aiCostBody"><AiCost rows={rows} total={total.toFixed(2)} /></div>
</div>
</section>
  );
}

import { getTerm, setTermSlice } from '../../store/slices/term';
import type { OcTurn } from './ai-run';

import { getAiKeys, syncAiKeysFromS, type AiKeys } from '../../store/slices/aiKeys';
import { getConn, syncConnFromS, type Conn } from '../../store/slices/conn';

import { setSaveKeysOptIn as setSaveKeysOptInDirect, persistDebounced, persistKeys, storeDel, keysKey } from '../../lib/persist';

function aiKeySnap(): { k: AiKeys; c: Conn } {
    let k: AiKeys = {}, c: Conn = {};
    try { syncAiKeysFromS(); k = getAiKeys() || {}; } catch { /* noop */ }
    try { syncConnFromS(); c = getConn() || {}; } catch { /* noop */ }
    return { k, c };
}

import { keyOfData, isProviderReadyData, anyAiProviderReadyData, googleGeminiKeyData, modelDisplayNameData, apiModelIdData, callAIData, opencodeCfgData, opencodeReadyData, opencodeTestData, opencodeChatData, type CallAIOpts } from './ai-run';

import { AIP as AIP_CATALOG } from '../../core/catalog';

const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];
import type { ChatMsg } from '../../store/slices/term';
export function keyOf(prov?: string | number) {
    return keyOfData(prov);
}
export function isProviderReady(prov?: string | number) {
    return isProviderReadyData(prov);
}
export function anyAiProviderReady() {
    return anyAiProviderReadyData();
}
export function googleGeminiKey() {
    return googleGeminiKeyData();
}
export function modelDisplayName(id?: string | number) {
    return modelDisplayNameData(id);
}

import { apiIsConnectedData as apiIsConnected } from '../sistema/connect-run';

export function apiModelId(mp?: AipRow | null) {
    return apiModelIdData(mp);
}

export async function callAI(modelId?: string, system?: string, messages?: ChatMsg[], opts?: CallAIOpts) {
    return callAIData(modelId, system, messages, opts);
}

export function opencodeCfg() {
    return opencodeCfgData();
}
export function opencodeReady() {
    return opencodeReadyData();
}
export function opencodeHeaders(): Record<string, string> {
    const c = opencodeCfgData();
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (c.pass)
h["Authorization"] = "Basic " + btoa(c.user + ":" + c.pass);
    return h;
}
export function opencodeTest() {
    return opencodeTestData();
}
export function opencodeChat(prompt?: string) {
    return opencodeChatData(prompt);
}
export function termOpenCodeSend() {
    const inp = document.getElementById("termInput") as HTMLInputElement | null;
    const q = (inp && inp.value.trim()) || '';
    if (!q) {
        if (typeof toast === "function")
toast("Escribe un mensaje para el agente", "warn");
        return;
    }

    if (!opencodeReady()) {
        if (typeof toast === "function")
toast("OpenCode no conectado: arranca `opencode serve` o envía normal con Enter", "warn");
        return;
    }
    if (inp)
inp.value = "";

    const ocId = 'oc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    function ocPatch(txt?: unknown, err?: unknown) {
        try {
setTermSlice({
ocTurns: ((getTerm().ocTurns || []) as OcTurn[]).map(function (t: OcTurn) {
                    if (!t || t.id !== ocId)
                        return t;
                    return { id: t.id, q: t.q, txt: txt !== undefined ? txt : t.txt, err: err !== undefined ? err : t.err };
                })
            });
        }
        catch (e2) {
safeCatch(e2, "ai");
        }
    }
    try {
setTermSlice({ ocTurns: [...(getTerm().ocTurns || []), { id: ocId, q: q, txt: null, err: null }] });
    }
    catch (e0) {
safeCatch(e0, "ai");
    }
opencodeChat(q).then(function (txt: string) {
ocPatch(txt, null);
    }).catch(function (e: unknown) {
ocPatch(null, ((e as { message?: unknown })?.message) || "error");
        if (typeof toast === "function")
toast("OpenCode: " + (((e as { message?: unknown })?.message) || "error"), "err");
    });
}

import { mistralApiBaseData, mistralQuotaOfData, toggleMistralEuData, mistralProbeModelData, detectMistralModelsData } from './ai-run';

import { setConnSlice } from '../../store/slices/conn';
export interface MistralBoxState { okN: number; quotaN: number; total: number; raw: number; eu: boolean; items: string[]; error?: string; loading?: boolean }

export function mistralApiBase() {
    return mistralApiBaseData();
}
export function mistralQuotaOf(id?: string) {
    return mistralQuotaOfData(id);
}
export function toggleMistralEu(on?: boolean) {
toggleMistralEuData(on);

}
export async function mistralProbeModel(key?: string, modelId?: string) {
    return mistralProbeModelData(key, modelId);
}

export async function detectMistralModels() {
    const { k: kk, c: cc } = aiKeySnap();
    const k = ((($('#connMistralKey') as HTMLInputElement | null)?.value?.trim() || (kk && kk.mistral) || (cc && cc.mistral) || '').trim());

    const setM = (text: string, cls: string) => setAiConnStatus('mistral', text, cls);
    if (!k) {
        await detectMistralModelsData('');
        return;
    }
setM('Detectando…', 'pill pill-media');
setConnSlice({ mistralCurated: { okN: 0, quotaN: 0, total: 0, raw: 0, eu: false, items: [], loading: true } as MistralBoxState });
    const r = await detectMistralModelsData(k);
    if (r.error && r.error !== 'no-key') {
setM('Error', 'pill pill-baja');
setConnSlice({ mistralCurated: { okN: 0, quotaN: 0, total: 0, raw: 0, eu: false, items: [], error: r.error } as MistralBoxState });
        return;
    }
setM(r.okN + ' free OK' + (r.quotaN ? ' · ' + r.quotaN + ' sin cuota' : ''), 'key-status ok');
setConnSlice({ mistralCurated: { okN: r.okN, quotaN: r.quotaN, total: r.curatedN, raw: r.rawN, eu: r.eu, items: r.items } as MistralBoxState });
}
export {};

publishHarness({ anyAiProviderReady, termOpenCodeSend });

import { getAws } from '../../store/slices/aws';
import type { TranslateOpts } from './ai-run';
import { modelTierData, modelSupportsEffortData, puterReadyData, togglePuterData, togglePollinationsData, testPollinationsData, testMediaProviderData, puterSignInData, testPuterData, saveAwsData, detectBedrockModelsData, testGoogleKeyData, testGeminiKeyData, geminiQuotaOfData, geminiProbeModelData, detectGeminiModelsData, setRoutingData, saveKeyData, pickTranslateModelData, aiTranslateTextData, saveExtKeyData, detectExtModelsData, testExtKeyData } from './ai-run';
import { bindModelPickersOnce } from './mpick-bind';
import { onModelPick } from './mpick-models';

import { resolveMpickShell } from './mpick';
import { geoPlacesKey } from '../sistema/connect-base';

export function modelTier(p?: AipRow | string | null) {
    return modelTierData(p);
}
export function modelSupportsEffort(modelId?: string) {
    return modelSupportsEffortData(modelId);
}

export function puterReady() {
    return puterReadyData();
}

import { setAiConnStatus } from '../../store/slices/aiUi';
export function togglePuter(on?: unknown) {
togglePuterData(on as boolean);
    if (on) {
        if (puterReady())
setAiConnStatus('puter', 'Puter activo', 'pill pill-alta');
        else
setAiConnStatus('puter', 'Activado · cargando SDK…', 'pill pill-media');
    }
    else
setAiConnStatus('puter', 'Desactivado', 'pill pill-baja');
}

export async function testPollinations() {

setAiConnStatus('pollinations', 'Testing…', 'pill pill-media');
    const ok = await testPollinationsData();
setAiConnStatus('pollinations', ok ? 'Test OK' : 'Fail', ok ? 'key-status ok' : 'pill pill-baja');
}

export async function testMediaProvider(prov?: string) {
    return testMediaProviderData(prov);
}

export function togglePollinations(on?: unknown) {
togglePollinationsData(on as boolean);

    if (on)
setAiConnStatus('pollinations', 'Activo en Fotos', 'pill pill-alta');
    else
setAiConnStatus('pollinations', 'Desactivado', 'dim small');
}

export async function puterSignIn() {
    return puterSignInData();
}

export async function testPuter() {

setAiConnStatus('puter', 'Probando…', 'pill pill-media');
    const r = await testPuterData();
setAiConnStatus('puter', r.ok ? 'Puter OK · ' + r.text : 'Error', r.ok ? 'key-status ok' : 'pill pill-baja');
}

export function saveAws() {

saveAwsData({
accessKey: (($('#awsAccessKey') as HTMLInputElement | null)?.value?.trim() ?? ''),
secretKey: (($('#awsSecretKey') as HTMLInputElement | null)?.value?.trim() ?? ''),
sessionToken: (($('#awsSessionToken') as HTMLInputElement | null)?.value?.trim() ?? ''),
region: (($('#awsRegion') as HTMLInputElement | HTMLSelectElement | null)?.value ?? 'eu-south-2'),
    });

setAiConnStatus('aws', 'Credenciales guardadas', 'key-status ok');
}

export async function detectBedrockModels() {

    let region = 'eu-south-2';
    try {
region = getAws().region || region;
    }
    catch (e) {
safeCatch(e, "ai-ui");
    }
setAiConnStatus('aws', 'Detectando modelos en ' + region + '…', 'pill pill-media');
    await detectBedrockModelsData();
}

export async function testGoogleKey() {
    const inp = $('#connGoogleKey') as HTMLInputElement | null;
    const k = ((inp && inp.value ? inp.value.trim() : '') || (geoPlacesKey() || '')) || '';

    const setP = (text: string, cls: string) => setAiConnStatus('places', text, cls);
    if (!k) {
        await testGoogleKeyData('');
        return;
    }
setP('Probando Places…', 'pill pill-media');
    const r = await testGoogleKeyData(k);
    if (r.ok && r.probe === 'nearby')
setP('Places OK · ' + r.n + ' en ' + r.zone, 'key-status ok');
    else if (r.ok)
setP('Places key OK · ' + (r.zone || 'elige zona en el Radar para el conteo'), 'key-status ok');
    else
setP('Error: ' + r.error, 'pill pill-baja');
}

export async function testGeminiKey() {
    const inp = $('#connGeminiKey') as HTMLInputElement | null;
    const k = ((inp ? inp.value.trim() : '') || (typeof googleGeminiKey === 'function' ? googleGeminiKey() : '')) || '';

    const setG = (text: string, cls: string) => setAiConnStatus('gemini', text, cls);
    if (!k) {
        await testGeminiKeyData('');
        return;
    }
setG('Probando Gemini…', 'pill pill-media');
    const r = await testGeminiKeyData(k);
    if (r.ok) {
        if (inp)
inp.value = k;
setG('Gemini OK · ' + r.mid, 'key-status ok');
    }
    else {
        if (r.invalid)
setG('Clave inválida', 'pill pill-baja');
        else if (r.net)
setG('Error de red', 'pill pill-baja');
        else
setG('Error', 'pill pill-baja');
    }
}

export function geminiQuotaOf(id?: string) {
    return geminiQuotaOfData(id);
}
export async function geminiProbeModel(k?: string, mid?: string) {
    return geminiProbeModelData(k, mid);
}

export async function detectGeminiModels() {
    const inp = $('#connGeminiKey') as HTMLInputElement | null;
    const k = ((inp && inp.value.trim()) || (typeof googleGeminiKey === 'function' ? googleGeminiKey() : '')) || '';

    if (!k) {
        await detectGeminiModelsData('');
        return;
    }
setAiConnStatus('gemini', 'Detectando + probando cuota…', 'pill pill-media');
setAiConnStatus('geminiBox', '1/2 Listando modelos…', '');
    const r = await detectGeminiModelsData(k);
    if (r.error && r.error !== 'no-key') {
setAiConnStatus('gemini', 'Error al listar', 'pill pill-baja');
setAiConnStatus('geminiBox', r.error, '');
        return;
    }
    if (r.okId) {
setAiConnStatus('gemini', 'Cuota OK · ' + r.okId, 'key-status ok');
setAiConnStatus('geminiBox', '', '');
    }
    else if (!r.error) {
setAiConnStatus('gemini', 'Sin cuota free ahora', 'pill pill-baja');
setAiConnStatus('geminiBox', '', '');
    }
}

export function setRouting(task: string, modelId: string) {
setRoutingData(task, modelId);
}
export function renderAI() {

    try {
        const routing = $('#aiRouting');
        if (routing) {

            const tasks: _AiTask[] = AIT;
tasks.forEach(function (t: _AiTask, i: number) {
                if (typeof onModelPick === 'function') {
onModelPick('route_' + i, function (id: string) {
setRouting(t[0], id);
                    });
                }
            });
            if (typeof bindModelPickersOnce === 'function')
bindModelPickersOnce();
        }

    }
    catch (eR) {
        if (typeof safeCatch === 'function')
safeCatch(eR, 'renderAI');
    }
}
export function renderAICost() {
    /* */
}

export function saveKey(prov?: unknown) {
    const grid = $('#aiProviders');
    const input = (grid ? grid.querySelector('input[data-prov="' + prov + '"]') : null) as HTMLInputElement | null;
    if (!input)
        return;
saveKeyData(prov as string, input.value.trim());
}

export function pickTranslateModel() {
    return pickTranslateModelData();
}
export async function aiTranslateText(text?: string, targetLang?: string, opts?: TranslateOpts) {
    return aiTranslateTextData(text, targetLang, opts);
}
export function openApiGate(id?: unknown) {
    const { c } = aiKeySnap();
    const g = $('#apiGate-' + id) as HTMLElement | null, p = $('#apiPanel-' + id) as HTMLElement | null, o = $('#apiOn-' + id) as HTMLElement | null;
    const card = g && g.closest ? g.closest('.conn-card') : null;
    if (card)
card.classList.add('is-open');
    if (g)
g.hidden = true;
    if (o)
o.hidden = true;
    if (id === 'shopify') {
        const s = $('#connShopifyShop') as HTMLInputElement | null;
        const tk = $('#connShopifyToken') as HTMLInputElement | null;
        if (s && c.shopifyShop)
s.value = c.shopifyShop;
        if (tk && c.shopifyToken)
tk.value = c.shopifyToken;
    }
    if (id === 'woo') {
        const u = $('#connWooUrl') as HTMLInputElement | null;
        const k = $('#connWooKey') as HTMLInputElement | null;
        const sc = $('#connWooSecret') as HTMLInputElement | null;
        if (u && c.wooUrl)
u.value = c.wooUrl;
        if (k && c.wooKey)
k.value = c.wooKey;
        if (sc && c.wooSecret)
sc.value = c.wooSecret;
    }
    if (id === 'voice' || id === 'elevenlabs') {
        const e1 = $('#connElevenKey') as HTMLInputElement | null;
        const e2 = $('#connElevenlabsKey') as HTMLInputElement | null;
        const o1 = $('#connOpenAiTtsKey') as HTMLInputElement | null;
        if (e1 && c.elevenKey)
e1.value = c.elevenKey;
        if (e2 && c.elevenKey)
e2.value = c.elevenKey;
        if (o1 && c.openaiTtsKey)
o1.value = c.openaiTtsKey;
    }
    if (id === 'pollinations') {
        const pe = $('#connPollinationsEnabled') as HTMLInputElement | null;
        if (pe)
pe.checked = c.pollinationsEnabled === true;
    }
    if (p) {
p.hidden = false;
        const inp = p.querySelector('input');
        if (inp)
setTimeout(function () {
                try {
inp.focus();
                }
                catch (e) {
safeCatch(e, "ai-ui");
                }
            }, 40);
    }
}
export function closeApiGate(id?: unknown) {
    const g = $('#apiGate-' + id) as HTMLElement | null, p = $('#apiPanel-' + id) as HTMLElement | null, o = $('#apiOn-' + id) as HTMLElement | null;
    const card = (g && g.closest ? g.closest('.conn-card') : null) || (p && p.closest ? p.closest('.conn-card') : null);
    if (card)
card.classList.remove('is-open');
    if (p)
p.hidden = true;
    if (apiIsConnected(id as string)) {
        if (o)
o.hidden = false;
        if (g)
g.hidden = true;
    }
    else {
        if (g)
g.hidden = false;
        if (o)
o.hidden = true;
    }
}

export function saveExtKey(prov?: unknown) {
    const input = ($('#extKey_' + prov) as HTMLInputElement | null);
    if (!input) {
        if (typeof toast === 'function')
toast('Abre el panel de ' + prov + ' para guardar su clave', 'warn');
        return;
    }
    const k = saveExtKeyData(prov as string, input.value.trim());

setAiConnStatus('ext:' + String(prov || ''), k ? 'Guardado ' : 'Clave eliminada', k ? 'pill pill-alta' : 'pill pill-baja');
}

export function toggleSaveKeysFromEl(this: unknown) {
    const el = this as HTMLInputElement | null;
    const on = !!el?.checked;
setSaveKeysOptInDirect(on);
persistDebounced();
    if (on) {
persistKeys();
    }
    else {

        try {

storeDel(keysKey()); 
        }
        catch (eDel) {
safeCatch(eDel, "ai-ui");
        }
        try {

            const __ad = store.adapter() as unknown as { kind?: unknown; clearKeys?: (keys: string[]) => unknown } | null;
            if (__ad && __ad.kind === 'http' && typeof __ad.clearKeys === 'function')
__ad.clearKeys(Object.keys((aiKeySnap().k) || {}));
        }
        catch (eClr) {
safeCatch(eClr, "ai-ui");
        }
    }
    if (typeof toast === 'function')
toast(on ? 'Claves: se recordarán en este equipo' : 'Claves: solo esta sesión (no se guardan)', on ? 'ok' : 'warn');
}

export async function detectExtModels(id?: unknown) {
    return detectExtModelsData(id as string);
}

export async function testExtKey(prov?: unknown) {
    const input = ($('#extKey_' + prov) as HTMLInputElement | null);
    if (!input) {
        if (typeof toast === 'function')
toast('Abre el panel de ' + prov + ' para probar su clave', 'warn');
        return;
    }
    const k = input.value.trim();

    const setE = (text: string, cls: string) => setAiConnStatus('ext:' + String(prov || ''), text, cls);
    if (!k) {
        await testExtKeyData(prov as string, '');
        return;
    }
setE('Probando…', 'pill pill-media');
    const r = await testExtKeyData(prov as string, k);
    if (r.ok)
setE((r.detail || 'OK') + ' ', 'pill pill-alta');
    else
setE('Error', 'pill pill-baja');
}

publishHarness({ modelTier, saveAws, setRouting, pickTranslateModel, aiTranslateText });

import { registerAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';

import { safeCatch } from '../../lib/utils';

import { toast, $ } from '../../lib/dom';
registerAct('termOpenCodeSend', termOpenCodeSend);
registerAct('saveKey', saveKey);
registerAct('saveExtKey', saveExtKey);
registerAct('testExtKey', testExtKey);
registerAct('detectExtModels', detectExtModels);
registerAct('openApiGate', openApiGate);
registerAct('closeApiGate', closeApiGate);
registerAct('testPuter', testPuter);
registerAct('puterSignIn', puterSignIn);
registerAct('togglePuter', togglePuter);

registerAct('renderAI', renderAI);
registerAct('renderAICost', renderAICost);
registerAct('detectGeminiModels', detectGeminiModels);
registerAct('detectMistralModels', detectMistralModels);

registerAct('testMediaProvider', (...a: unknown[]) => testMediaProvider(typeof a[0] === 'string' ? a[0] : undefined));
registerAct('testPollinations', () => { void testPollinations(); });
registerAct('testGoogleKey', () => { void testGoogleKey(); });
registerAct('testGeminiKey', () => { void testGeminiKey(); });

registerAct('toggleMistralEu', (...a: unknown[]) => { toggleMistralEu(typeof a[0] === 'boolean' ? a[0] : undefined); });
registerAct('puterReady', () => { puterReady(); });
registerAct('togglePollinations', (...a: unknown[]) => { togglePollinations(a[0]); });
registerAct('toggleSaveKeysFromEl', function (this: unknown) { toggleSaveKeysFromEl.call(this); });
registerAct('saveAws', () => { saveAws(); });
registerAct('detectBedrockModels', () => { void detectBedrockModels(); });
