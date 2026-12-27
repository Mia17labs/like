import { useConnUserExpanded, useOrcaView, useGeminiView } from '../../store/slices/misc';
import { useConnSecOpen, toggleConnSecOpenSlice } from '../../store/slices/connSec';
import { useAiKeys } from '../../store/slices/aiKeys';
import { apiIsConnected } from './connect-keys';
import { orcaBoxState, geminiBoxState, mistralBox, MistralBox, ExtProvidersGridView } from './connect-cards';
import { OrcaBox, GeminiBox } from '../genera/mpick';
import { togglePuter, toggleMistralEu } from '../genera/iaview';
import { callHelpToggle, HelpDot } from './help';
import { deleteServerKey, hasServerKey, refreshServerKeys, saveServerKey } from '../../lib/ai-edge';
import { supabaseReady } from '../../lib/supabase';
import { toast } from '../../lib/dom';
import { getDomainFavicon } from './brands';
import { BrandImg } from './icons';
import { callConnGate } from './connect-cards';
import type { ConnSecProps } from './connect-sec-shared';
import { ConnStatePill } from './connect-sec-shared';

export function ConnSecIa(p: ConnSecProps): React.JSX.Element {
  const { aiT, aiC, gateHidden, onHidden, openPanel, closePanel, savePanel, disconnectPanel, d, setD, conn, openIds } = p;

  const secOpen = useConnSecOpen('ia');

useAiKeys();
  const isOn = (id: string): boolean => apiIsConnected(id);
  const userExpanded = useConnUserExpanded();

  const orca = orcaBoxState(useOrcaView());
  const gemini = geminiBoxState(useGeminiView());
  const puterOn = conn.puterEnabled === true;
  const euOn = !!(conn && conn.mistralEu);
  
  const srvSave = (prov: string, field: string) => {
    if (!supabaseReady()) {
      toast('Servidor no configurado: falta .env Supabase', 'warn');
      return;
    }
    const v = String(((d as unknown as Record<string, unknown>)[field]) || '');
    if (v.length < 8) {
      toast('Pega primero la clave en el campo', 'warn');
      return;
    }
    void saveServerKey(prov, v).then(function (r) {
      if (r.ok) {
        try { setD(field)({ target: { value: '' } }); } catch { /* noop */ }
        toast('Clave guardada en el servidor (Vault)', 'ok');
        void refreshServerKeys(true);
      } else toast('No se guardó: ' + (r.error || 'error'), 'err');
    });
  };
  const srvDel = (prov: string) => {
    void deleteServerKey(prov).then(function (r) {
      toast(r.ok ? 'Clave borrada del servidor' : 'No se borró: ' + (r.error || 'error'), r.ok ? 'ok' : 'err');
      void refreshServerKeys(true);
    });
  };
  const srvChip = (prov: string) =>
    supabaseReady() && hasServerKey(prov) ? <span className="chip">En servidor</span> : null;
  return (
<>
<div className={'conn-sec' + (secOpen ? '' : ' is-collapsed')} id="conn-sec-ia">
<div className="conn-sec-head" onClick={() => toggleConnSecOpenSlice('ia')}>
<span className="conn-sec-num" title="Inteligencia"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2a4 4 0 0 1 4 4v1.1a4.1 4.1 0 0 1 2.9 3.9v1a4 4 0 0 1-1.2 2.9L16 17v2a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2l-1.7-2.1A4 4 0 0 1 5 12v-1a4.1 4.1 0 0 1 2.9-3.9V6a4 4 0 0 1 4-4z"/><path d="M9 21h6"/></svg></span>
<div>
<h3>Inteligencia (chat / texto) <button type="button" className="help-dot help-dot--sm" onClick={(e) => callHelpToggle(e.currentTarget as Element, e)} data-arg="conn.inteligencia" data-help-key="conn.inteligencia" data-stop aria-label="Ayuda: Inteligencia" aria-expanded="false">?</button></h3>
<p>AI Chat, Webs, Analysis 360 · modelos de texto y razonamiento</p>
</div>
<button type="button" className="btn btn-mini conn-fold-btn conn-fold-btn-lg" title="Expandir / plegar" aria-label="Expandir / plegar sección" aria-expanded={secOpen} onClick={(e) => { e.stopPropagation(); toggleConnSecOpenSlice('ia'); }}>▾</button>
</div>

<div className="card card-pad conn-card u-bd-vi2" data-api="opencode">
<div className="card-title"><BrandImg brand="opencode" size={20} className="ai-logo" /> OpenCode · agente <span className="chip">Servidor HTTP v2</span><ConnStatePill id="opencode" on={isOn('opencode')} /></div>
<div className="card-sub">Agente open-source. Arranca un servidor con <code>opencode serve</code> (127.0.0.1:4096 por defecto) y conecta MiaLike a su API real — health, sesiones y mensajes con el agente desde AI Chat. Docs: opencode.ai/docs/server</div>
<div className="api-gate" id="apiGate-opencode" hidden={gateHidden("opencode")}><button type="button" className="btn btn-primary" data-arg="opencode" onClick={() => openPanel("opencode")}>Connect</button><span id="connStatusOpencode" className={aiC('opencode')}>{aiT('opencode')}</span></div>
<div className="api-panel" id="apiPanel-opencode" hidden={!openIds.includes("opencode")}>
<div className="grid g2">
<div className="prop-field"><label htmlFor="connOpencodeUrl">URL del servidor</label><input type="text" id="connOpencodeUrl" className="input" placeholder="http://127.0.0.1:4096" autoComplete="off" aria-label="URL servidor OpenCode" /></div>
<div className="prop-field"><label htmlFor="connOpencodeUser">Usuario (si pusiste OPENCODE_SERVER_USERNAME)</label><input type="text" id="connOpencodeUser" className="input" placeholder="opencode" autoComplete="off" aria-label="Usuario OpenCode" /></div>
</div>
<div className="prop-field"><label htmlFor="connOpencodePass">Contraseña (si pusiste OPENCODE_SERVER_PASSWORD)</label><input type="password" id="connOpencodePass" className="input" placeholder="vacío si no hay" autoComplete="off" aria-label="Contraseña OpenCode" /></div>
<div className="api-panel-actions">
<button type="button" className="btn" onClick={() => callConnGate('testOpencode')}>Test</button>
<button type="button" className="btn btn-primary" data-arg="opencode" onClick={() => savePanel("opencode")}>Save</button>
<button type="button" className="btn btn-mini" data-arg="opencode" onClick={() => closePanel("opencode")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-opencode" hidden={onHidden("opencode")}><button type="button" className="btn btn-danger btn-mini" data-arg="opencode" onClick={() => disconnectPanel("opencode")}>Disconnect</button></div>
</div>

<div className="card card-pad conn-card u-bd-cy" >
<div className="card-title"><BrandImg brand="puter" size={20} className="ai-logo" /> Puter.js <span className="chip">Sin API key propia</span></div>
<div className="card-sub">GPT, Claude, Gemini, Grok… User-Pays from the browser.</div>
<div className="u-frow10c">
<label className="adm-toggle u-m0" ><input type="checkbox" id="connPuterEnabled" checked={puterOn} onChange={(e) => togglePuter((e.target as HTMLInputElement).checked)} /> Activar Puter</label>
<button className="btn btn-primary" type="button" onClick={() => callConnGate('testPuter')}>Probar</button>
<button className="btn" type="button" data-arg="false" onClick={() => callConnGate('syncPuterModels', false)}>Sincronizar modelos</button>
<button className="btn" type="button" onClick={() => callConnGate('puterSignIn')}>Iniciar sesión</button>
<span id="connStatusPuter" className={aiC('puter')}>{aiT('puter')}</span>
</div>
</div>

<div className="conn-intel-grid">
<div className="card card-pad conn-card u-bd-tq35" data-api="openrouter" >
<div className="card-title"><BrandImg brand="openrouter" size={20} className="ai-logo" /> OpenRouter <span className="chip">Free · :free</span>{srvChip("openrouter")}<HelpDot hk="conn.openrouter" /><ConnStatePill id="openrouter" on={isOn('openrouter')} /></div>
<div className="card-sub">Free models · openrouter.ai/keys</div>
<div className="api-gate" id="apiGate-openrouter" hidden={gateHidden("openrouter")}><button type="button" className="btn btn-primary" data-arg="openrouter" onClick={() => openPanel("openrouter")}>Connect</button><span id="connStatusOpenRouter" className={aiC('openRouter')}>{aiT('openRouter')}</span></div>
<div className="api-panel" id="apiPanel-openrouter" hidden={!openIds.includes("openrouter")}>
<div className="prop-field"><label htmlFor="connOpenRouterKey">API Key</label><input type="password" id="connOpenRouterKey" className="input" placeholder="sk-or-v1-..." autoComplete="off" aria-label="sk-or-v1-..."  value={d.openRouterKey} onChange={setD("openRouterKey")}/></div>
<div className="api-panel-actions">
<button type="button" className="btn" onClick={() => callConnGate('testOpenRouter')}>Test</button>
<button type="button" className="btn btn-primary" data-arg="openrouter" onClick={() => savePanel("openrouter")}>Save</button>
<button type="button" className="btn" data-arg="openrouter" onClick={() => srvSave("openrouter", "openRouterKey")}>Servidor</button>
<button type="button" className="btn" data-arg="false" onClick={() => callConnGate('syncOpenRouterModels', false)}>Detect models</button>
<button type="button" className="btn btn-mini" data-arg="openrouter" onClick={() => closePanel("openrouter")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-openrouter" hidden={onHidden("openrouter")}>

<button type="button" className="btn" onClick={() => callConnGate('testOpenRouter')}>Test</button>
<button type="button" className="btn" data-arg="false" onClick={() => callConnGate('syncOpenRouterModels', false)}>Detect models</button>
<button type="button" className="btn btn-danger btn-mini" data-arg="openrouter" onClick={() => disconnectPanel("openrouter")}>Disconnect</button>
<button type="button" className="btn btn-mini" data-arg="openrouter" onClick={() => srvDel("openrouter")}>Quitar servidor</button>
</div>
</div>

<div className="card card-pad conn-card u-bd-cy" data-api="orcarouter" >
<div className="card-title"><BrandImg brand="orcarouter" size={22} className="ai-logo" /> OrcaRouter <span className="chip">Gateway · multi</span>{srvChip("orcarouter")}<HelpDot hk="conn.orcarouter" /><ConnStatePill id="orcarouter" on={isOn('orcarouter')} /></div>
<div className="card-sub">OpenAI-compatible · orcarouter.ai · sk-orca-…</div>
<div className="api-gate" id="apiGate-orcarouter" hidden={gateHidden("orcarouter")}><button type="button" className="btn btn-primary" data-arg="orcarouter" onClick={() => openPanel("orcarouter")}>Connect</button><span id="connStatusOrcaRouter" className={aiC('orcaRouter')}>{aiT('orcaRouter')}</span></div>
<div className="api-panel" id="apiPanel-orcarouter" hidden={!openIds.includes("orcarouter")}>
<div className="prop-field"><label htmlFor="connOrcaRouterKey">API Key</label><input type="password" id="connOrcaRouterKey" className="input" placeholder="sk-orca-..." autoComplete="off" aria-label="sk-orca-..."  value={d.orcaRouterKey} onChange={setD("orcaRouterKey")}/></div>
<div className="api-panel-actions">
<button type="button" className="btn" onClick={() => callConnGate('testOrcaRouter')}>Test</button>
<button type="button" className="btn btn-primary" data-arg="orcarouter" onClick={() => savePanel("orcarouter")}>Save</button>
<button type="button" className="btn" data-arg="orcarouter" onClick={() => srvSave("orcarouter", "orcaRouterKey")}>Servidor</button>
<button type="button" className="btn" onClick={() => callConnGate('syncOrcaRouterModels')}>Detect models</button>
<button type="button" className="btn btn-mini" data-arg="orcarouter" onClick={() => closePanel("orcarouter")}>Cancel</button>
</div>
<div id="orcaModelsBox" className="dim small u-mt10">{aiT('orcaBox') ? aiT('orcaBox') : (orca ? <OrcaBox n={orca.n} apiTotal={orca.apiTotal} freeN={orca.freeN} /> : null)}</div>
</div>
<div className="api-on" id="apiOn-orcarouter" hidden={onHidden("orcarouter")}>

<button type="button" className="btn" onClick={() => callConnGate('syncOrcaRouterModels')}>Detect models</button>
<button type="button" className="btn btn-danger btn-mini" data-arg="orcarouter" onClick={() => disconnectPanel("orcarouter")}>Disconnect</button>
<button type="button" className="btn btn-mini" data-arg="orcarouter" onClick={() => srvDel("orcarouter")}>Quitar servidor</button>
</div>
</div>

<div className="card card-pad conn-card" data-api="mistral">
<div className="card-title">
<BrandImg brand="mistral" size={20} className="ai-logo" /> Mistral AI <span className="chip">Europa · Experiment free</span>{srvChip("mistral")}
<HelpDot hk="conn.inteligencia" />
<ConnStatePill id="mistral" on={isOn('mistral')} />
</div>
<div className="card-sub">Clave en <b>console.mistral.ai</b> (SMS, sin tarjeta). Endpoint EU opcional: <span className="mono">api.eu.mistral.ai</span>
</div>
<div className="api-gate" id="apiGate-mistral" hidden={gateHidden("mistral")}>
<button type="button" className="btn btn-primary" data-arg="mistral" onClick={() => openPanel("mistral")}>Connect</button>
<span id="connStatusMistral" className={aiC('mistral')}>{aiT('mistral')}</span>
</div>
<div className="api-panel" id="apiPanel-mistral" hidden={!openIds.includes("mistral")}>
<div className="prop-field">
<label htmlFor="connMistralKey">API Key</label>
<input type="password" id="connMistralKey" className="input" placeholder="…" autoComplete="off" aria-label="…"  value={d.mistralKey} onChange={setD("mistralKey")}/>
</div>
<label className="chk">
<input type="checkbox" id="connMistralEu" checked={euOn} onChange={(e) => toggleMistralEu((e.target as HTMLInputElement).checked)} />
<span>EU only</span>
</label>
<div className="api-panel-actions">
<button type="button" className="btn" onClick={() => callConnGate('detectMistralModels')}>Detect models</button>
<button type="button" className="btn btn-primary" data-arg="mistral" onClick={() => savePanel("mistral")}>Save</button>
<button type="button" className="btn" data-arg="mistral" onClick={() => srvSave("mistral", "mistralKey")}>Servidor</button>
<button type="button" className="btn btn-mini" data-arg="mistral" onClick={() => closePanel("mistral")}>Cancel</button>
</div>
<div id="mistralModelsBox" className="dim small u-mt10" >
<MistralBox state={mistralBox(conn)} />
</div>
</div>
<div className="api-on" id="apiOn-mistral" hidden={onHidden("mistral")}>
<button type="button" className="btn" onClick={() => callConnGate('detectMistralModels')}>Detect models</button>
<button type="button" className="btn btn-danger btn-mini" data-arg="mistral" onClick={() => disconnectPanel("mistral")}>Disconnect</button>
<button type="button" className="btn btn-mini" data-arg="mistral" onClick={() => srvDel("mistral")}>Quitar servidor</button>
</div>
</div>

<div
className="card card-pad conn-card"
data-api="gemini"><div
className="card-title"><BrandImg
brand="gemini"
size={20}
className="ai-logo" /> Google AI Studio · Gemini <span
className="chip">Chat · Fotos · Vídeo</span><HelpDot
hk="conn.gemini" />{srvChip("google")}<ConnStatePill id="gemini" on={isOn('gemini')} /></div><div
className="card-sub">aistudio.google.com/apikey · No es la clave de Places</div><div
className="api-gate"
id="apiGate-gemini"
hidden={gateHidden("gemini")}><button
type="button"
className="btn btn-primary"
data-arg="gemini"
onClick={() => openPanel("gemini")}>Connect</button><span
id="connStatusGemini"
className={aiC('gemini')}>{aiT('gemini')}</span></div><div
className="api-panel"
id="apiPanel-gemini"
hidden={!openIds.includes("gemini")}><div
className="prop-field"><label htmlFor="connGeminiKey">API Key</label><input
type="password"
id="connGeminiKey"
className="input"
placeholder="AIzaSy… o AQ…"
autoComplete="off"
aria-label="AIzaSy… o AQ…"
value={d.geminiKey}
onChange={setD("geminiKey")}/></div><div
className="api-panel-actions"><button
type="button"
className="btn"
onClick={() => callConnGate('testGeminiKey')}>Test</button><button
type="button"
className="btn btn-primary"
data-arg="gemini"
onClick={() => savePanel("gemini")}>Save</button><button
type="button"
className="btn"
data-arg="gemini"
onClick={() => srvSave("google", "geminiKey")}>Servidor</button><button
type="button"
className="btn"
onClick={() => callConnGate('detectGeminiModels')}>Detect models</button><button
type="button"
className="btn btn-mini"
data-arg="gemini"
onClick={() => closePanel("gemini")}>Cancel</button></div><div
id="geminiModelsBox"
className="dim small u-mt10">{aiT('geminiBox') ? aiT('geminiBox') : (gemini ? <GeminiBox
d={gemini} /> : null)}</div></div><div
className="api-on"
id="apiOn-gemini"
hidden={onHidden("gemini")}><button
type="button"
className="btn"
onClick={() => callConnGate('detectGeminiModels')}>Detect models</button><button
type="button"
className="btn btn-danger btn-mini"
data-arg="gemini"
onClick={() => disconnectPanel("gemini")}>Disconnect</button>
<button type="button" className="btn btn-mini" data-arg="gemini" onClick={() => srvDel("google")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card"
data-api="qwen"><div
className="card-title"><BrandImg
brand="qwen"
size={22}
className="ai-logo" /> Qwen <span
className="chip">DashScope</span>{srvChip("qwen")}<HelpDot
hk="conn.inteligencia" /><ConnStatePill id="qwen" on={isOn('qwen')} /></div><div
className="card-sub">Engine Alibaba · copy y prototipos</div><div
className="api-gate"
id="apiGate-qwen"
hidden={gateHidden("qwen")}><button
type="button"
className="btn btn-primary"
data-arg="qwen"
onClick={() => openPanel("qwen")}>Connect</button><span
id="connStatusQwen"
className={aiC('qwen')}>{aiT('qwen')}</span></div><div
className="api-panel"
id="apiPanel-qwen"
hidden={!openIds.includes("qwen")}><div
className="prop-field"><label htmlFor="connQwenKey">API Key</label><input
type="password"
id="connQwenKey"
className="input"
placeholder="sk-..."
autoComplete="off"
aria-label="sk-..."
value={d.qwenKey}
onChange={setD("qwenKey")}/></div><div
className="api-panel-actions"><button
type="button"
className="btn btn-primary"
data-arg="qwen"
onClick={() => savePanel("qwen")}>Save</button><button
type="button"
className="btn"
data-arg="qwen"
onClick={() => srvSave("qwen", "qwenKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="qwen"
onClick={() => closePanel("qwen")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-qwen"
hidden={onHidden("qwen")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="qwen"
onClick={() => disconnectPanel("qwen")}>Disconnect</button><button
type="button"
className="btn btn-mini"
data-arg="qwen"
onClick={() => srvDel("qwen")}>Quitar servidor</button></div></div>

<div className="card card-pad conn-card" data-api="custom">
<div className="card-title"><img className="ai-logo" data-brand="custom-router" data-domain="openai.com" width="20" height="20" alt="" data-img-fallback src={getDomainFavicon("openai.com", { size: 64 })} /> Conexión libre <span className="chip">OpenAI-compatible</span><ConnStatePill id="custom" on={isOn('custom')} /></div>
<div className="card-sub">CUALQUIER router OpenAI-compatible: tu URL base + API key + modelo exacto (Groq, Together, vLLM, LM Studio…). Aparece en los selectores al conectar.</div>
<div className="api-gate" id="apiGate-custom" hidden={gateHidden("custom")}><button type="button" className="btn btn-primary" data-arg="custom" onClick={() => openPanel("custom")}>Connect</button><span id="connStatusCustom" className={aiC('custom')}>{aiT('custom')}</span></div>
<div className="api-panel" id="apiPanel-custom" hidden={!openIds.includes("custom")}>
<div className="prop-field"><label htmlFor="connCustomBaseUrl">URL base (…/v1)</label><input type="text" id="connCustomBaseUrl" className="input" placeholder="https://api.proveedor.com/v1" autoComplete="off" aria-label="URL base" value={d.customBaseUrl} onChange={setD("customBaseUrl")} /></div>
<div className="prop-field"><label htmlFor="connCustomKey">API Key</label><input type="password" id="connCustomKey" className="input" placeholder="sk-…" autoComplete="off" aria-label="API key router externo" value={d.customKey} onChange={setD("customKey")} /></div>
<div className="prop-field"><label htmlFor="connCustomModel">Modelo exacto (opcional · si no, usa /models)</label><input type="text" id="connCustomModel" className="input" placeholder="gpt-6.2-sol · mistral-large-4…" autoComplete="off" aria-label="Modelo exacto" value={d.customModel} onChange={setD("customModel")} /></div>
<div className="api-panel-actions">
<button type="button" className="btn" onClick={() => callConnGate('testCustomRouter')}>Test</button>
<button type="button" className="btn btn-primary" data-arg="custom" onClick={() => savePanel("custom")}>Save</button>
<button type="button" className="btn btn-mini" data-arg="custom" onClick={() => closePanel("custom")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-custom" hidden={onHidden("custom")}><span className="key-status ok">Conectada</span><span className="dim mono small" id="connCustomMeta">{(conn.customBaseUrl || '') + (conn.customModel ? ' · ' + conn.customModel : '')}</span><button type="button" className="btn btn-danger btn-mini" data-arg="custom" onClick={() => disconnectPanel("custom")}>Disconnect</button></div>
</div>

<div className="card card-pad conn-card" data-api="aws">
<div className="card-title"><BrandImg brand="aws" size={20} className="ai-logo" /> AWS Bedrock<HelpDot hk="conn.aws-bedrock" /><ConnStatePill id="aws" on={isOn('aws')} /></div>
<div className="card-sub">Models from your AWS account</div>
<div className="api-gate" id="apiGate-aws" hidden={gateHidden("aws")}><button type="button" className="btn btn-primary" data-arg="aws" onClick={() => openPanel("aws")}>Connect</button><span id="connStatusAws" className={aiC('aws')}>{aiT('aws')}</span></div>
<div className="api-panel" id="apiPanel-aws" hidden={!openIds.includes("aws")}>
<div className="grid g2 u-mb12" >
<div className="prop-field u-m0" ><label htmlFor="awsAccessKey">Access Key ID</label><input type="text" id="awsAccessKey" className="input" placeholder="AKIA..." autoComplete="off" aria-label="AKIA..."  value={d.awsAccessKey} onChange={setD("awsAccessKey")}/></div>
<div className="prop-field u-m0" ><label htmlFor="awsSecretKey">Secret Access Key</label><input type="password" id="awsSecretKey" className="input" placeholder="••••••••" autoComplete="off" aria-label="••••••••"  value={d.awsSecretKey} onChange={setD("awsSecretKey")}/></div>
<div className="prop-field u-m0" ><label htmlFor="awsSessionToken">Session Token (optional)</label><input type="password" id="awsSessionToken" className="input" placeholder="Optional" autoComplete="off" aria-label="Optional"  value={d.awsSessionToken} onChange={setD("awsSessionToken")}/></div>
<div className="prop-field u-m0" ><label htmlFor="awsRegion">Region</label><select id="awsRegion" className="input" value={d.awsRegion} onChange={setD('awsRegion')}>
<option value="eu-south-2">eu-south-2 · Madrid</option>
<option value="eu-west-1">eu-west-1 · Ireland</option>
<option value="eu-central-1">eu-central-1 · Frankfurt</option>
<option value="us-east-1">us-east-1 · N. Virginia</option>
<option value="us-west-2">us-west-2 · Oregon</option>
</select></div>
</div>
<div className="api-panel-actions"><button type="button" className="btn" onClick={() => callConnGate('detectBedrockModels')}>Detect models</button><button type="button" className="btn btn-primary" onClick={() => callConnGate('saveAws')}>Save</button><button type="button" className="btn btn-mini" data-arg="aws" onClick={() => closePanel("aws")}>Cancel</button></div>
</div>
<div className="api-on" id="apiOn-aws" hidden={onHidden("aws")}><button type="button" className="btn" onClick={() => callConnGate('detectBedrockModels')}>Detect models</button><button type="button" className="btn btn-danger btn-mini" data-arg="aws" onClick={() => disconnectPanel("aws")}>Disconnect</button></div>
</div>
</div>

<div className="card card-pad conn-card" id="connOtrosCard">
<div className="conn-otros-head">
<div>
<div className="card-title u-m0" >Otros proveedores <span className="chip">Opcional</span></div>
<div className="card-sub u-m400b">OpenAI, Anthropic, DeepSeek, xAI, Meta, Cohere…</div>
</div>
<button type="button" className="btn btn-mini btn-primary" id="btnToggleOtros" data-act="toggleOtrosProviders">{userExpanded ? 'Ocultar proveedores ▴' : 'Mostrar proveedores ▾'}</button>
</div>
<div className={'ai-grid conn-otros-body u-mt14' + (userExpanded ? ' is-open' : '')} id="extProvidersGrid" hidden={!userExpanded}><ExtProvidersGridView /></div>
</div>
</div>
</>
  );
}
