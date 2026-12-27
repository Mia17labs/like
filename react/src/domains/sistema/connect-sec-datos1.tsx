import { StatusPair } from './status';
import { getDomainFavicon } from './brands';
import { testHunterKey, testAnymailKey } from '../intel/intel';
import { HelpDot } from './help';
import { BrandImg } from './icons';
import { callConnGate } from './connect-cards';
import { useAiKeys } from '../../store/slices/aiKeys';
import { apiIsConnected } from './connect-keys';
import { deleteServerKey, hasServerKey, refreshServerKeys, saveServerKey } from '../../lib/ai-edge';
import { supabaseReady } from '../../lib/supabase';
import { toast } from '../../lib/dom';
import type { ConnSecProps } from './connect-sec-shared';
import { ConnStatePill } from './connect-sec-shared';

export function ConnSecDatos1(p: ConnSecProps): React.JSX.Element {
  const { aiT, aiC, gateHidden, onHidden, openPanel, closePanel, savePanel, disconnectPanel, d, setD, conn, openIds } = p;

useAiKeys();
  const isOn = (id: string): boolean => apiIsConnected(id);
  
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
<div className="card card-pad conn-card" data-api="google">
<div className="card-title"><img className="ai-logo" data-brand="google" data-domain="maps.google.com" width="20" height="20" alt="" data-img-fallback src={getDomainFavicon("maps.google.com", { size: 64 })} /> Google Places API <span className="chip">Solo Radar</span>{srvChip("places")}<HelpDot hk="conn.google-places" /><ConnStatePill id="google" on={isOn('google')} /></div>
<div className="card-sub"><b>Clave Places (Maps/Places)</b> — distinta de Gemini. No uses la key de Google AI Studio aquí. Radar + enriquecimiento (reviews, horarios, foto de fachada, Street View, PageSpeed). Custom Search opcional para presencia web.</div>
<div className="api-gate" id="apiGate-google" hidden={gateHidden("google")}><button type="button" className="btn btn-primary" data-arg="google" onClick={() => openPanel("google")}>Connect</button><span id="connStatusGoogle" className={aiC('google')}>{aiT('google') || ((conn.google && String(conn.google).trim()) ? <StatusPair /> : null)}</span></div>
<div
className="api-panel"
id="apiPanel-google"
hidden={!openIds.includes("google")}><div
className="prop-field"><label htmlFor="connGoogleKey">API Key</label><input
type="password"
id="connGoogleKey"
className="input"
placeholder="AIza… (Places)"
autoComplete="off"
aria-label="AIza… (Places)"
value={d.googleKey}
onChange={setD("googleKey")}/></div><div
className="grid g2"><div
className="prop-field"><label htmlFor="connCsKey">Custom Search key (opcional)</label><input
type="password"
id="connCsKey"
className="input"
placeholder="AIza… (Custom Search)"
autoComplete="off"
aria-label="Custom Search key" /></div><div
className="prop-field"><label htmlFor="connCsCx">Custom Search cx (opcional)</label><input
type="text"
id="connCsCx"
className="input"
placeholder="cx del motor de búsqueda"
autoComplete="off"
aria-label="Custom Search cx" /></div></div><div
className="api-panel-actions"><button
type="button"
className="btn"
onClick={() => callConnGate('testGoogleKey')}>Test</button><button
type="button"
className="btn btn-primary"
data-arg="google"
onClick={() => savePanel("google")}>Save</button><button
type="button"
className="btn"
data-arg="google"
onClick={() => srvSave("places", "googleKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="google"
onClick={() => closePanel("google")}>Cancel</button></div></div>
<div className="api-on" id="apiOn-google" hidden={onHidden("google")}><button type="button" className="btn btn-danger btn-mini" data-arg="google" onClick={() => disconnectPanel("google")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="google" onClick={() => srvDel("places")}>Quitar servidor</button></div>
</div>

<div
className="card card-pad conn-card u-mt14"
data-api="hunter" ><div
className="card-title"><BrandImg brand="hunter" size={20} className="ai-logo" /> Hunter.io{srvChip("hunter")}<ConnStatePill id="hunter" on={isOn('hunter')} /></div><div
className="card-sub">Domain search y email finder · <a
href="https://hunter.io/api-keys"
target="_blank"
rel="noopener">hunter.io/api-keys</a></div><div
className="api-gate"
id="apiGate-hunter"
hidden={gateHidden("hunter")}><button
type="button"
className="btn btn-primary"
data-arg="hunter"
onClick={() => openPanel("hunter")}>Connect</button><span
id="connStatusHunter"
className={aiC('hunter')}>{aiT('hunter')}</span></div><div
className="api-panel"
id="apiPanel-hunter"
hidden={!openIds.includes("hunter")}><div
className="prop-field"><label htmlFor="connHunterKey">API Key</label><input
type="password"
id="connHunterKey"
className="input"
placeholder="API key Hunter"
autoComplete="off"
aria-label="API key Hunter"
value={d.hunterKey}
onChange={setD("hunterKey")}/></div><div
className="api-panel-actions"><button
type="button"
className="btn"
onClick={() => { void testHunterKey(); }}>Test</button><button
type="button"
className="btn btn-primary"
data-arg="hunter"
onClick={() => savePanel("hunter")}>Save</button><button type="button" className="btn" data-arg="hunter" onClick={() => srvSave("hunter", "hunterKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="hunter"
onClick={() => closePanel("hunter")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-hunter"
hidden={onHidden("hunter")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="hunter"
onClick={() => disconnectPanel("hunter")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="hunter" onClick={() => srvDel("hunter")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card u-mt14"
data-api="anymail" ><div
className="card-title"><BrandImg
brand="hunter"
size={20}
className="ai-logo" /> Anymail Finder{srvChip("anymail")}<ConnStatePill id="anymail" on={isOn('anymail')} /></div><div
className="card-sub">Email verificado por persona o dominio · <a
href="https://anymailfinder.com/email-finder-api/docs"
target="_blank"
rel="noopener">API docs</a></div><div
className="api-gate"
id="apiGate-anymail"
hidden={gateHidden("anymail")}><button
type="button"
className="btn btn-primary"
data-arg="anymail"
onClick={() => openPanel("anymail")}>Connect</button><span
id="connStatusAnymail"
className={aiC('anymail')}>{aiT('anymail')}</span></div><div
className="api-panel"
id="apiPanel-anymail"
hidden={!openIds.includes("anymail")}><div
className="prop-field"><label htmlFor="connAnymailKey">API Key</label><input
type="password"
id="connAnymailKey"
className="input"
placeholder="API key Anymail Finder"
autoComplete="off"
aria-label="API key Anymail Finder"
value={d.anymailKey}
onChange={setD("anymailKey")}/></div><div
className="api-panel-actions"><button
type="button"
className="btn"
onClick={() => { void testAnymailKey(); }}>Test</button><button
type="button"
className="btn btn-primary"
data-arg="anymail"
onClick={() => savePanel("anymail")}>Save</button><button type="button" className="btn" data-arg="anymail" onClick={() => srvSave("anymail", "anymailKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="anymail"
onClick={() => closePanel("anymail")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-anymail"
hidden={onHidden("anymail")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="anymail"
onClick={() => disconnectPanel("anymail")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="anymail" onClick={() => srvDel("anymail")}>Quitar servidor</button></div></div>
</>
  );
}
