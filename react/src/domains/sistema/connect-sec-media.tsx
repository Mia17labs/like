import { togglePollinations } from '../genera/iaview';
import { useConnSecOpen, toggleConnSecOpenSlice } from '../../store/slices/connSec';
import { useAiKeys } from '../../store/slices/aiKeys';
import { apiIsConnected } from './connect-keys';
import { deleteServerKey, hasServerKey, refreshServerKeys, saveServerKey } from '../../lib/ai-edge';
import { supabaseReady } from '../../lib/supabase';
import { toast } from '../../lib/dom';
import { testOpenaiKey } from './connect-tail';
import { callHelpToggle, HelpDot } from './help';
import { BrandImg } from './icons';
import { callConnGate } from './connect-cards';
import type { ConnSecProps } from './connect-sec-shared';
import { ConnStatePill } from './connect-sec-shared';

export function ConnSecMedia(p: ConnSecProps): React.JSX.Element {
  const { aiT, aiC, gateHidden, onHidden, openPanel, closePanel, savePanel, disconnectPanel, d, setD, conn, openIds } = p;

  const secOpen = useConnSecOpen('media');

useAiKeys();
  const isOn = (id: string): boolean => apiIsConnected(id);
  
  const srvSave = (prov: string, field: string, domId?: string) => {
    if (!supabaseReady()) {
      toast('Servidor no configurado: falta .env Supabase', 'warn');
      return;
    }
    let v = String(((d as unknown as Record<string, unknown>)[field]) || '');
    if (!v && domId) {
      try { v = String((document.getElementById(domId) as HTMLInputElement | null)?.value || ''); } catch { /* noop */ }
    }
    if (v.length < 8) {
      toast('Pega primero la clave en el campo', 'warn');
      return;
    }
    void saveServerKey(prov, v).then(function (r) {
      if (r.ok) {
        try { setD(field)({ target: { value: '' } }); } catch { /* noop */ }
        try { if (domId) { const el = document.getElementById(domId) as HTMLInputElement | null; if (el) el.value = ''; } } catch { /* noop */ }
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
  const polOn = !!(conn && conn.pollinationsEnabled);
  return (
<>
<div className={'conn-sec' + (secOpen ? '' : ' is-collapsed')} id="conn-sec-media">
<div className="conn-sec-head" onClick={() => toggleConnSecOpenSlice('media')}>
<span className="conn-sec-num" title="Media"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg></span>
<div>
<h3>Media · Foto / Vídeo <button type="button" className="help-dot help-dot--sm" onClick={(e) => callHelpToggle(e.currentTarget as Element, e)} data-arg="conn.media" data-help-key="conn.media" data-stop aria-label="Ayuda: Media" aria-expanded="false">?</button></h3>
<p>Conecta cada proveedor aquí (Connect + Test). Luego el catálogo marca Listo.</p>
</div>
<button type="button" className="btn btn-mini conn-fold-btn conn-fold-btn-lg" title="Expandir / plegar" aria-label="Expandir / plegar sección" aria-expanded={secOpen} onClick={(e) => { e.stopPropagation(); toggleConnSecOpenSlice('media'); }}>▾</button>
</div>

<div className="conn-media-providers">

<div className="card card-pad conn-card u-bd-tq4" data-api="openai" >
<div className="card-title"><BrandImg brand="openai" size={20} className="ai-logo" /> OpenAI · Media <span className="chip">DALL·E · Sora</span>{srvChip("openai")}<HelpDot hk="conn.media" /><ConnStatePill id="openai" on={isOn('openai')} /></div>
<div className="card-sub">DALL·E 3/2 · GPT Image · Sora · misma key OpenAI</div>
<div className="media-model-tags"><span className="chip">DALL·E 3</span><span className="chip">DALL·E 2</span><span className="chip">GPT Image</span><span className="chip">Sora</span><span className="chip">Sora 2</span></div>
<div className="api-gate u-mt10" id="apiGate-openai"  hidden={gateHidden("openai")}>
<button type="button" className="btn btn-primary" data-arg="openai" onClick={() => openPanel("openai")}>Connect</button>
<button type="button" className="btn btn-mini" data-arg="openai" onClick={() => testOpenaiKey()}>Test</button>
<button type="button" className="btn btn-mini" onClick={() => callConnGate('seedOpenAiMediaModels')}>Detect models</button>
<span id="connStatusOpenaiMedia" className={aiC('openaiMedia')}>{aiT('openaiMedia')}</span>
</div>
<div className="api-panel" id="apiPanel-openai" hidden={!openIds.includes("openai")}>
<div className="prop-field"><label htmlFor="connOpenaiKey">OpenAI API Key</label><input type="password" id="connOpenaiKey" className="input" placeholder="sk-..." autoComplete="off" aria-label="sk-..."  value={d.openaiKey} onChange={setD("openaiKey")}/></div>
<div className="api-panel-actions">
<button type="button" className="btn btn-primary" data-arg="openai" onClick={() => savePanel("openai")}>Save</button>
<button type="button" className="btn" data-arg="openai" onClick={() => srvSave("openai", "openaiKey")}>Servidor</button>
<button type="button" className="btn btn-mini" data-arg="openai" onClick={() => testOpenaiKey()}>Test</button>
<button type="button" className="btn btn-mini" data-arg="openai" onClick={() => closePanel("openai")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-openai" hidden={onHidden("openai")}>

<button type="button" className="btn btn-mini" data-arg="openai" onClick={() => testOpenaiKey()}>Test</button>
<button type="button" className="btn btn-mini" onClick={() => callConnGate('seedOpenAiMediaModels')}>Detect models</button>
<button type="button" className="btn btn-danger btn-mini" data-arg="openai" onClick={() => disconnectPanel("openai")}>Disconnect</button>
<button type="button" className="btn btn-mini" data-arg="openai" onClick={() => srvDel("openai")}>Quitar servidor</button>
</div>
</div>

<div className="card card-pad conn-card u-bd-am" data-api="huggingface" >
<div className="card-title"><BrandImg brand="huggingface" size={20} className="ai-logo" /> Hugging Face <span className="chip">FLUX / SDXL</span>{srvChip("huggingface")}<ConnStatePill id="huggingface" on={isOn('huggingface')} /></div>
<div className="card-sub">Token gratis · huggingface.co/settings/tokens</div>
<div className="media-model-tags"><span className="chip">FLUX.1</span><span className="chip">SDXL</span></div>
<div className="api-gate u-mt10" id="apiGate-huggingface"  hidden={gateHidden("huggingface")}>
<button type="button" className="btn btn-primary" data-arg="huggingface" onClick={() => openPanel("huggingface")}>Connect</button>
<button type="button" className="btn btn-mini" data-arg="huggingface" onClick={() => callConnGate('testMediaProvider', "huggingface")}>Test</button>
<span id="connStatusHuggingface" className={aiC('huggingface')}>{aiT('huggingface')}</span>
</div>
<div className="api-panel" id="apiPanel-huggingface" hidden={!openIds.includes("huggingface")}>
<div className="prop-field"><label htmlFor="connHuggingfaceKey">HF Token</label><input type="password" id="connHuggingfaceKey" className="input" placeholder="hf_..." autoComplete="off" aria-label="hf_..." /></div>
<div className="api-panel-actions">
<button type="button" className="btn btn-primary" data-arg="huggingface" onClick={() => savePanel("huggingface")}>Save</button>
<button type="button" className="btn" data-arg="huggingface" onClick={() => srvSave("huggingface", "huggingfaceKey", "connHuggingfaceKey")}>Servidor</button>
<button type="button" className="btn btn-mini" data-arg="huggingface" onClick={() => callConnGate('testMediaProvider', "huggingface")}>Test</button>
<button type="button" className="btn btn-mini" data-arg="huggingface" onClick={() => closePanel("huggingface")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-huggingface" hidden={onHidden("huggingface")}>

<button type="button" className="btn btn-mini" data-arg="huggingface" onClick={() => callConnGate('testMediaProvider', "huggingface")}>Test</button>
<button type="button" className="btn btn-danger btn-mini" data-arg="huggingface" onClick={() => disconnectPanel("huggingface")}>Disconnect</button>
<button type="button" className="btn btn-mini" data-arg="huggingface" onClick={() => srvDel("huggingface")}>Quitar servidor</button>
</div>
</div>

<div className="card card-pad conn-card u-bd-vi" data-api="stability" >
<div className="card-title"><BrandImg brand="stability" size={20} className="ai-logo" /> Stability AI <span className="chip">SD 3.5</span>{srvChip("stability")}<ConnStatePill id="stability" on={isOn('stability')} /></div>
<div className="card-sub">platform.stability.ai/account/keys</div>
<div className="media-model-tags"><span className="chip">Core</span><span className="chip">Ultra</span><span className="chip">SD 3.5</span></div>
<div className="api-gate u-mt10" id="apiGate-stability"  hidden={gateHidden("stability")}>
<button type="button" className="btn btn-primary" data-arg="stability" onClick={() => openPanel("stability")}>Connect</button>
<button type="button" className="btn btn-mini" data-arg="stability" onClick={() => callConnGate('testMediaProvider', "stability")}>Test</button>
<span id="connStatusStability" className={aiC('stability')}>{aiT('stability')}</span>
</div>
<div className="api-panel" id="apiPanel-stability" hidden={!openIds.includes("stability")}>
<div className="prop-field"><label htmlFor="connStabilityKey">API Key</label><input type="password" id="connStabilityKey" className="input" placeholder="sk-..." autoComplete="off" aria-label="sk-..." /></div>
<div className="api-panel-actions">
<button type="button" className="btn btn-primary" data-arg="stability" onClick={() => savePanel("stability")}>Save</button>
<button type="button" className="btn" data-arg="stability" onClick={() => srvSave("stability", "stabilityKey", "connStabilityKey")}>Servidor</button>
<button type="button" className="btn btn-mini" data-arg="stability" onClick={() => callConnGate('testMediaProvider', "stability")}>Test</button>
<button type="button" className="btn btn-mini" data-arg="stability" onClick={() => closePanel("stability")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-stability" hidden={onHidden("stability")}>

<button type="button" className="btn btn-mini" data-arg="stability" onClick={() => callConnGate('testMediaProvider', "stability")}>Test</button>
<button type="button" className="btn btn-danger btn-mini" data-arg="stability" onClick={() => disconnectPanel("stability")}>Disconnect</button>
<button type="button" className="btn btn-mini" data-arg="stability" onClick={() => srvDel("stability")}>Quitar servidor</button>
</div>
</div>

<div className="card card-pad conn-card u-bd-cy" data-api="fal" >
<div className="card-title"><BrandImg brand="fal" size={20} className="ai-logo" /> fal.ai <span className="chip">Flux</span>{srvChip("fal")}<ConnStatePill id="fal" on={isOn('fal')} /></div>
<div className="card-sub">fal.ai/dashboard/keys</div>
<div className="media-model-tags"><span className="chip">Flux Schnell</span><span className="chip">Flux Dev</span></div>
<div className="api-gate u-mt10" id="apiGate-fal"  hidden={gateHidden("fal")}>
<button type="button" className="btn btn-primary" data-arg="fal" onClick={() => openPanel("fal")}>Connect</button>
<button type="button" className="btn btn-mini" data-arg="fal" onClick={() => callConnGate('testMediaProvider', "fal")}>Test</button>
<span id="connStatusFal" className={aiC('fal')}>{aiT('fal')}</span>
</div>
<div className="api-panel" id="apiPanel-fal" hidden={!openIds.includes("fal")}>
<div className="prop-field"><label htmlFor="connFalKey">API Key</label><input type="password" id="connFalKey" className="input" placeholder="..." autoComplete="off" aria-label="..." /></div>
<div className="api-panel-actions">
<button type="button" className="btn btn-primary" data-arg="fal" onClick={() => savePanel("fal")}>Save</button>
<button type="button" className="btn" data-arg="fal" onClick={() => srvSave("fal", "falKey", "connFalKey")}>Servidor</button>
<button type="button" className="btn btn-mini" data-arg="fal" onClick={() => callConnGate('testMediaProvider', "fal")}>Test</button>
<button type="button" className="btn btn-mini" data-arg="fal" onClick={() => closePanel("fal")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-fal" hidden={onHidden("fal")}>

<button type="button" className="btn btn-mini" data-arg="fal" onClick={() => callConnGate('testMediaProvider', "fal")}>Test</button>
<button type="button" className="btn btn-danger btn-mini" data-arg="fal" onClick={() => disconnectPanel("fal")}>Disconnect</button>
<button type="button" className="btn btn-mini" data-arg="fal" onClick={() => srvDel("fal")}>Quitar servidor</button>
</div>
</div>

<div className="card card-pad conn-card u-bd-tq3" data-api="openrouter-media" >
<div className="card-title"><BrandImg brand="openrouter-media" size={20} className="ai-logo" /> OpenRouter · Media <span className="chip">Midjourney · Seedance</span><ConnStatePill id="openrouter-media" on={isOn('openrouter-media')} /></div>
<div className="card-sub">Requiere OpenRouter en Inteligencia. Registra modelos media en el catálogo.</div>
<div className="media-model-tags"><span className="chip">Midjourney</span><span className="chip">Seedance</span></div>
<div className="api-gate u-mt10-frow8w">
<button type="button" className="btn btn-primary" onClick={() => callConnGate('seedOpenRouterMediaModels')}>Detect / Register</button>
<span id="connStatusOrMedia" className={aiC('orMedia') || 'dim small'}>{aiT('orMedia')}</span>
</div>
</div>

<div className="card card-pad conn-card u-bd-vi2" data-api="pollinations">
<div className="card-title"><BrandImg brand="pollinations" size={20} className="ai-logo" /> Pollinations <span className="chip">Imagen · gratis · sin key</span><HelpDot hk="conn.pollinations" /><ConnStatePill id="pollinations" on={isOn('pollinations')} /></div>
<div className="card-sub">Flux / Turbo · sin API key</div>
<div className="media-model-tags"><span className="chip">Flux</span><span className="chip">Turbo</span></div>
<div className="api-gate" id="apiGate-pollinations" hidden={gateHidden("pollinations")}><button type="button" className="btn btn-primary" data-arg="pollinations" onClick={() => openPanel("pollinations")}>Connect</button><span id="connStatusPollinations" className={aiC('pollinations') || 'dim small'}>{aiT('pollinations')}</span></div>
<div className="api-panel" id="apiPanel-pollinations" hidden={!openIds.includes("pollinations")}>
<label className="adm-toggle u-m0010-frowc" ><input type="checkbox" id="connPollinationsEnabled" checked={polOn} onChange={(e) => togglePollinations((e.target as HTMLInputElement).checked)} /> Activar (opt-in, sin key)</label>
<div className="api-panel-actions">
<button type="button" className="btn btn-mini btn-primary" onClick={() => callConnGate('testPollinations')}>Test</button>
<button type="button" className="btn btn-mini" data-arg="pollinations" onClick={() => closePanel("pollinations")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-pollinations" hidden={onHidden("pollinations")}>

<button type="button" className="btn btn-mini" onClick={() => callConnGate('testPollinations')}>Test</button>
<button type="button" className="btn btn-mini" data-arg="pollinations" onClick={() => openPanel("pollinations")}>Edit</button>
<button type="button" className="btn btn-danger btn-mini" data-arg="pollinations" onClick={() => disconnectPanel("pollinations")}>Off</button>
</div>
</div>

</div>
</div>
</>
  );
}
