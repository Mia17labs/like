import { useEmailView } from '../../store/slices/misc';
import { emailFindState } from './connect-cards';
import { EmailResults } from '../intel/intel';
import { getDomainFavicon } from './brands';
import { BrandImg } from './icons';
import { callConnGate } from './connect-cards';
import { useAiKeys } from '../../store/slices/aiKeys';
import { apiIsConnected } from './connect-keys';
import { deleteServerKey, hasServerKey, refreshServerKeys, saveServerKey } from '../../lib/ai-edge';
import { supabaseReady } from '../../lib/supabase';
import { toast } from '../../lib/dom';
import type { ConnSecProps } from './connect-sec-shared';
import { ConnStatePill } from './connect-sec-shared';

export function ConnSecDatos2(p: ConnSecProps): React.JSX.Element {
  const { aiT, aiC, gateHidden, onHidden, openPanel, closePanel, savePanel, disconnectPanel, d, setD, openIds } = p;

  const emailFind = emailFindState(useEmailView());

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
  return (
<>
<div
className="card card-pad conn-card u-mt14"
data-api="builtwith" ><div
className="card-title"><BrandImg brand="builtwith" size={20} className="ai-logo" /> BuiltWith{srvChip("builtwith")}<ConnStatePill id="builtwith" on={isOn('builtwith')} /></div><div
className="card-sub">Tecnologías del dominio · <a
href="https://api.builtwith.com"
target="_blank"
rel="noopener">api.builtwith.com</a></div><div
className="api-gate"
id="apiGate-builtwith"
hidden={gateHidden("builtwith")}><button
type="button"
className="btn btn-primary"
data-arg="builtwith"
onClick={() => openPanel("builtwith")}>Connect</button><span
id="connStatusBuiltWith"
className={aiC('builtWith')}>{aiT('builtWith')}</span></div><div
className="api-panel"
id="apiPanel-builtwith"
hidden={!openIds.includes("builtwith")}><div
className="prop-field"><label htmlFor="connBuiltWithKey">API Key</label><input
type="password"
id="connBuiltWithKey"
className="input"
placeholder="KEY BuiltWith"
autoComplete="off"
aria-label="KEY BuiltWith"
value={d.builtwithKey}
onChange={setD("builtwithKey")}/></div><div
className="api-panel-actions"><button
type="button"
className="btn btn-primary"
data-arg="builtwith"
onClick={() => savePanel("builtwith")}>Save</button><button type="button" className="btn" data-arg="builtwith" onClick={() => srvSave("builtwith", "builtwithKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="builtwith"
onClick={() => closePanel("builtwith")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-builtwith"
hidden={onHidden("builtwith")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="builtwith"
onClick={() => disconnectPanel("builtwith")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="builtwith" onClick={() => srvDel("builtwith")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card u-mt14"
data-api="wappalyzer" ><div
className="card-title"><BrandImg
brand="wappalyzer"
size={20}
className="ai-logo" /> Wappalyzer{srvChip("wappalyzer")}<ConnStatePill id="wappalyzer" on={isOn('wappalyzer')} /></div><div
className="card-sub">Lookup de stack · header <code>x-api-key</code> · <a
href="https://www.wappalyzer.com/api/"
target="_blank"
rel="noopener">wappalyzer.com/api</a></div><div
className="api-gate"
id="apiGate-wappalyzer"
hidden={gateHidden("wappalyzer")}><button
type="button"
className="btn btn-primary"
data-arg="wappalyzer"
onClick={() => openPanel("wappalyzer")}>Connect</button><span
id="connStatusWappalyzer"
className={aiC('wappalyzer')}>{aiT('wappalyzer')}</span></div><div
className="api-panel"
id="apiPanel-wappalyzer"
hidden={!openIds.includes("wappalyzer")}><div
className="prop-field"><label htmlFor="connWappalyzerKey">API Key</label><input
type="password"
id="connWappalyzerKey"
className="input"
placeholder="x-api-key"
autoComplete="off"
aria-label="x-api-key"
value={d.wappalyzerKey}
onChange={setD("wappalyzerKey")}/></div><div
className="api-panel-actions"><button
type="button"
className="btn btn-primary"
data-arg="wappalyzer"
onClick={() => savePanel("wappalyzer")}>Save</button><button type="button" className="btn" data-arg="wappalyzer" onClick={() => srvSave("wappalyzer", "wappalyzerKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="wappalyzer"
onClick={() => closePanel("wappalyzer")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-wappalyzer"
hidden={onHidden("wappalyzer")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="wappalyzer"
onClick={() => disconnectPanel("wappalyzer")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="wappalyzer" onClick={() => srvDel("wappalyzer")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card u-mt14"
data-api="clearbit" ><div
className="card-title"><BrandImg
brand="clearbit"
size={20}
className="ai-logo" /> Clearbit{srvChip("clearbit")}<ConnStatePill id="clearbit" on={isOn('clearbit')} /></div><div
className="card-sub">Company enrich por dominio · <a
href="https://dashboard.clearbit.com"
target="_blank"
rel="noopener">dashboard.clearbit.com</a></div><div
className="api-gate"
id="apiGate-clearbit"
hidden={gateHidden("clearbit")}><button
type="button"
className="btn btn-primary"
data-arg="clearbit"
onClick={() => openPanel("clearbit")}>Connect</button><span
id="connStatusClearbit"
className={aiC('clearbit')}>{aiT('clearbit')}</span></div><div
className="api-panel"
id="apiPanel-clearbit"
hidden={!openIds.includes("clearbit")}><div
className="prop-field"><label htmlFor="connClearbitKey">API Key</label><input
type="password"
id="connClearbitKey"
className="input"
placeholder="sk_…"
autoComplete="off"
aria-label="sk_…"
value={d.clearbitKey}
onChange={setD("clearbitKey")}/></div><div
className="api-panel-actions"><button
type="button"
className="btn btn-primary"
data-arg="clearbit"
onClick={() => savePanel("clearbit")}>Save</button><button type="button" className="btn" data-arg="clearbit" onClick={() => srvSave("clearbit", "clearbitKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="clearbit"
onClick={() => closePanel("clearbit")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-clearbit"
hidden={onHidden("clearbit")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="clearbit"
onClick={() => disconnectPanel("clearbit")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="clearbit" onClick={() => srvDel("clearbit")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card u-mt14"
data-api="apollo" ><div
className="card-title"><BrandImg
brand="apollo"
size={20}
className="ai-logo" /> Apollo.io{srvChip("apollo")}<ConnStatePill id="apollo" on={isOn('apollo')} /></div><div
className="card-sub">Organization enrich · <a
href="https://app.apollo.io/#/settings/integrations/api"
target="_blank"
rel="noopener">Apollo → API keys</a></div><div
className="api-gate"
id="apiGate-apollo"
hidden={gateHidden("apollo")}><button
type="button"
className="btn btn-primary"
data-arg="apollo"
onClick={() => openPanel("apollo")}>Connect</button><span
id="connStatusApollo"
className={aiC('apollo')}>{aiT('apollo')}</span></div><div
className="api-panel"
id="apiPanel-apollo"
hidden={!openIds.includes("apollo")}><div
className="prop-field"><label htmlFor="connApolloKey">API Key</label><input
type="password"
id="connApolloKey"
className="input"
placeholder="Apollo API key"
autoComplete="off"
aria-label="Apollo API key"
value={d.apolloKey}
onChange={setD("apolloKey")}/></div><div
className="api-panel-actions"><button
type="button"
className="btn btn-primary"
data-arg="apollo"
onClick={() => savePanel("apollo")}>Save</button><button type="button" className="btn" data-arg="apollo" onClick={() => srvSave("apollo", "apolloKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="apollo"
onClick={() => closePanel("apollo")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-apollo"
hidden={onHidden("apollo")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="apollo"
onClick={() => disconnectPanel("apollo")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="apollo" onClick={() => srvDel("apollo")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card u-mt14"
data-api="foursquare" ><div
className="card-title"><BrandImg
brand="foursquare"
size={20}
className="ai-logo" /> Foursquare Places{srvChip("foursquare")}<ConnStatePill id="foursquare" on={isOn('foursquare')} /></div><div
className="card-sub">POI discovery · <a
href="https://location.foursquare.com/developer/"
target="_blank"
rel="noopener">Foursquare Developer</a></div><div
className="api-gate"
id="apiGate-foursquare"
hidden={gateHidden("foursquare")}><button
type="button"
className="btn btn-primary"
data-arg="foursquare"
onClick={() => openPanel("foursquare")}>Connect</button><span
id="connStatusFoursquare"
className={aiC('foursquare')}>{aiT('foursquare')}</span></div><div
className="api-panel"
id="apiPanel-foursquare"
hidden={!openIds.includes("foursquare")}><div
className="prop-field"><label htmlFor="connFoursquareKey">API Key</label><input
type="password"
id="connFoursquareKey"
className="input"
placeholder="foursquare API key"
autoComplete="off"
aria-label="foursquare API key" /></div><div
className="api-panel-actions"><button
type="button"
className="btn"
onClick={() => callConnGate('testFoursquareKey')}>Test</button><button
type="button"
className="btn btn-primary"
data-arg="foursquare"
onClick={() => savePanel("foursquare")}>Save</button><button type="button" className="btn" data-arg="foursquare" onClick={() => srvSave("foursquare", "foursquareKey", "connFoursquareKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="foursquare"
onClick={() => closePanel("foursquare")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-foursquare"
hidden={onHidden("foursquare")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="foursquare"
onClick={() => disconnectPanel("foursquare")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="foursquare" onClick={() => srvDel("foursquare")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card u-mt14"
data-api="yelp" ><div
className="card-title"><BrandImg
brand="yelp"
size={20}
className="ai-logo" /> Yelp Fusion{srvChip("yelp")}<ConnStatePill id="yelp" on={isOn('yelp')} /></div><div
className="card-sub">Reputación local · <a
href="https://www.yelp.com/developers"
target="_blank"
rel="noopener">yelp.com/developers</a></div><div
className="api-gate"
id="apiGate-yelp"
hidden={gateHidden("yelp")}><button
type="button"
className="btn btn-primary"
data-arg="yelp"
onClick={() => openPanel("yelp")}>Connect</button><span
id="connStatusYelp"
className={aiC('yelp')}>{aiT('yelp')}</span></div><div
className="api-panel"
id="apiPanel-yelp"
hidden={!openIds.includes("yelp")}><div
className="prop-field"><label htmlFor="connYelpKey">API Key</label><input
type="password"
id="connYelpKey"
className="input"
placeholder="Yelp API key"
autoComplete="off"
aria-label="Yelp API key" /></div><div
className="api-panel-actions"><button
type="button"
className="btn"
onClick={() => callConnGate('testYelpKey')}>Test</button><button
type="button"
className="btn btn-primary"
data-arg="yelp"
onClick={() => savePanel("yelp")}>Save</button><button type="button" className="btn" data-arg="yelp" onClick={() => srvSave("yelp", "yelpKey", "connYelpKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="yelp"
onClick={() => closePanel("yelp")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-yelp"
hidden={onHidden("yelp")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="yelp"
onClick={() => disconnectPanel("yelp")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="yelp" onClick={() => srvDel("yelp")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card u-mt14"
data-api="brandfetch" ><div
className="card-title"><BrandImg
brand="brandfetch"
size={20}
className="ai-logo" /> Brandfetch{srvChip("brandfetch")}<ConnStatePill id="brandfetch" on={isOn('brandfetch')} /></div><div
className="card-sub">Logo y marca por dominio · <a
href="https://developers.brandfetch.com/"
target="_blank"
rel="noopener">developers.brandfetch.com</a></div><div
className="api-gate"
id="apiGate-brandfetch"
hidden={gateHidden("brandfetch")}><button
type="button"
className="btn btn-primary"
data-arg="brandfetch"
onClick={() => openPanel("brandfetch")}>Connect</button><span
id="connStatusBrandfetch"
className={aiC('brandfetch')}>{aiT('brandfetch')}</span></div><div
className="api-panel"
id="apiPanel-brandfetch"
hidden={!openIds.includes("brandfetch")}><div
className="prop-field"><label htmlFor="connBrandfetchKey">API Key</label><input
type="password"
id="connBrandfetchKey"
className="input"
placeholder="Brandfetch API key"
autoComplete="off"
aria-label="Brandfetch API key" /></div><div
className="api-panel-actions"><button
type="button"
className="btn"
onClick={() => callConnGate('testBrandfetchKey')}>Test</button><button
type="button"
className="btn btn-primary"
data-arg="brandfetch"
onClick={() => savePanel("brandfetch")}>Save</button><button type="button" className="btn" data-arg="brandfetch" onClick={() => srvSave("brandfetch", "brandfetchKey", "connBrandfetchKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="brandfetch"
onClick={() => closePanel("brandfetch")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-brandfetch"
hidden={onHidden("brandfetch")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="brandfetch"
onClick={() => disconnectPanel("brandfetch")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="brandfetch" onClick={() => srvDel("brandfetch")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card u-mt14"
data-api="tripadvisor" ><div
className="card-title"><BrandImg
brand="tripadvisor"
size={20}
className="ai-logo" /> TripAdvisor Content API{srvChip("tripadvisor")}<ConnStatePill id="tripadvisor" on={isOn('tripadvisor')} /></div><div
className="card-sub">Hospitality / turismo · requiere key de partner · <a
href="https://developer-tripadvisor.com/content-api/"
target="_blank"
rel="noopener">developer-tripadvisor.com</a></div><div
className="api-gate"
id="apiGate-tripadvisor"
hidden={gateHidden("tripadvisor")}><button
type="button"
className="btn btn-primary"
data-arg="tripadvisor"
onClick={() => openPanel("tripadvisor")}>Connect</button><span
id="connStatusTripadvisor"
className={aiC('tripadvisor')}>{aiT('tripadvisor')}</span></div><div
className="api-panel"
id="apiPanel-tripadvisor"
hidden={!openIds.includes("tripadvisor")}><div
className="prop-field"><label htmlFor="connTripadvisorKey">API Key</label><input
type="password"
id="connTripadvisorKey"
className="input"
placeholder="TripAdvisor API key"
autoComplete="off"
aria-label="TripAdvisor API key" /></div><div
className="api-panel-actions"><button
type="button"
className="btn"
onClick={() => callConnGate('testTripadvisorKey')}>Test</button><button
type="button"
className="btn btn-primary"
data-arg="tripadvisor"
onClick={() => savePanel("tripadvisor")}>Save</button><button type="button" className="btn" data-arg="tripadvisor" onClick={() => srvSave("tripadvisor", "tripadvisorKey", "connTripadvisorKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="tripadvisor"
onClick={() => closePanel("tripadvisor")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-tripadvisor"
hidden={onHidden("tripadvisor")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="tripadvisor"
onClick={() => disconnectPanel("tripadvisor")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="tripadvisor" onClick={() => srvDel("tripadvisor")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card u-mt14"
data-api="azuremaps" ><div
className="card-title"><img
className="ai-logo"
data-brand="microsoft"
data-domain="azure.com"
width="20"
height="20"
alt="" data-img-fallback
src={getDomainFavicon("azure.com", { size: 64 })} /> Azure Maps · Search POI{srvChip("azuremaps")}<ConnStatePill id="azuremaps" on={isOn('azuremaps')} /></div><div
className="card-sub">Fuente ADITIVA del Radar (cadena de fallback: Places→Openmart→Azure→Foursquare→OSM; todo suma, nada se reemplaza) · <a
href="https://learn.microsoft.com/azure/maps/"
target="_blank"
rel="noopener">Azure Maps</a></div><div
className="api-gate"
id="apiGate-azuremaps"
hidden={gateHidden("azuremaps")}><button
type="button"
className="btn btn-primary"
data-arg="azuremaps"
onClick={() => openPanel("azuremaps")}>Connect</button><span
id="connStatusAzureMaps"
className={aiC('azureMaps')}>{aiT('azureMaps')}</span></div><div
className="api-panel"
id="apiPanel-azuremaps"
hidden={!openIds.includes("azuremaps")}><div
className="prop-field"><label htmlFor="connAzureMapsKey">Subscription key</label><input
type="password"
id="connAzureMapsKey"
className="input"
placeholder="subscription-key Azure Maps"
autoComplete="off"
aria-label="subscription-key Azure Maps" /></div><div
className="api-panel-actions"><button
type="button"
className="btn btn-primary"
data-arg="azuremaps"
onClick={() => savePanel("azuremaps")}>Save</button><button type="button" className="btn" data-arg="azuremaps" onClick={() => srvSave("azuremaps", "azuremapsKey", "connAzureMapsKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="azuremaps"
onClick={() => closePanel("azuremaps")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-azuremaps"
hidden={onHidden("azuremaps")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="azuremaps"
onClick={() => disconnectPanel("azuremaps")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="azuremaps" onClick={() => srvDel("azuremaps")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card u-mt14"
data-api="openmart" ><div
className="card-title"><BrandImg
brand="openmart"
size={20}
className="ai-logo" /> Openmart{srvChip("openmart")}<ConnStatePill id="openmart" on={isOn('openmart')} /></div><div
className="card-sub">Enriquecimiento SMB por place_id (email / teléfono / decisor verificados) + búsqueda local · <a
href="https://api.openmart.ai"
target="_blank"
rel="noopener">api.openmart.ai</a></div><div
className="api-gate"
id="apiGate-openmart"
hidden={gateHidden("openmart")}><button
type="button"
className="btn btn-primary"
data-arg="openmart"
onClick={() => openPanel("openmart")}>Connect</button><span
id="connStatusOpenmart"
className={aiC('openmart')}>{aiT('openmart')}</span></div><div
className="api-panel"
id="apiPanel-openmart"
hidden={!openIds.includes("openmart")}><div
className="prop-field"><label htmlFor="connOpenmartKey">X-API-Key</label><input
type="password"
id="connOpenmartKey"
className="input"
placeholder="Openmart API key"
autoComplete="off"
aria-label="Openmart API key" /></div><div
className="api-panel-actions"><button
type="button"
className="btn btn-primary"
data-arg="openmart"
onClick={() => savePanel("openmart")}>Save</button><button type="button" className="btn" data-arg="openmart" onClick={() => srvSave("openmart", "openmartKey", "connOpenmartKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="openmart"
onClick={() => closePanel("openmart")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-openmart"
hidden={onHidden("openmart")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="openmart"
onClick={() => disconnectPanel("openmart")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="openmart" onClick={() => srvDel("openmart")}>Quitar servidor</button></div></div>

<div
className="card card-pad conn-card u-mt14"
data-api="outscraper" ><div
className="card-title"><BrandImg
brand="outscraper"
size={20}
className="ai-logo" /> Outscraper{srvChip("outscraper")}<ConnStatePill id="outscraper" on={isOn('outscraper')} /></div><div
className="card-sub">Extracción Google Maps pay-per-use → listas por ciudad/nicho a escala para el Radar · <a
href="https://outscraper.com/docs/"
target="_blank"
rel="noopener">outscraper.com/docs</a></div><div
className="api-gate"
id="apiGate-outscraper"
hidden={gateHidden("outscraper")}><button
type="button"
className="btn btn-primary"
data-arg="outscraper"
onClick={() => openPanel("outscraper")}>Connect</button><span
id="connStatusOutscraper"
className={aiC('outscraper')}>{aiT('outscraper')}</span></div><div
className="api-panel"
id="apiPanel-outscraper"
hidden={!openIds.includes("outscraper")}><div
className="prop-field"><label htmlFor="connOutscraperKey">X-API-KEY</label><input
type="password"
id="connOutscraperKey"
className="input"
placeholder="Outscraper API key"
autoComplete="off"
aria-label="Outscraper API key" /></div><div
className="api-panel-actions"><button
type="button"
className="btn btn-primary"
data-arg="outscraper"
onClick={() => savePanel("outscraper")}>Save</button><button type="button" className="btn" data-arg="outscraper" onClick={() => srvSave("outscraper", "outscraperKey", "connOutscraperKey")}>Servidor</button><button
type="button"
className="btn btn-mini"
data-arg="outscraper"
onClick={() => closePanel("outscraper")}>Cancel</button></div></div><div
className="api-on"
id="apiOn-outscraper"
hidden={onHidden("outscraper")}><button
type="button"
className="btn btn-danger btn-mini"
data-arg="outscraper"
onClick={() => disconnectPanel("outscraper")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="outscraper" onClick={() => srvDel("outscraper")}>Quitar servidor</button></div></div>

<div className="card card-pad conn-card u-mt14" >
<div className="card-title"><BrandImg brand="hunter" size={20} className="ai-logo" /> Email finder</div>
<div className="card-sub">Usa Hunter (dominio) o Anymail (persona + dominio). Solo se llaman APIs que tengas guardadas.</div>
<div className="grid g2 u-mt10" >
<div className="prop-field u-m0" >
<label htmlFor="emailFindDomain">Dominio o web</label>
<input type="text" id="emailFindDomain" className="input" placeholder="empresa.com" aria-label="empresa.com" />
</div>
<div className="prop-field u-m0" >
<label htmlFor="emailFindName">Nombre completo (Anymail / Hunter finder)</label>
<input type="text" id="emailFindName" className="input" placeholder="Ana López" aria-label="Ana López" />
</div>
<div className="prop-field u-m0" >
<label htmlFor="emailFindProvider">Proveedor</label>
<select id="emailFindProvider" className="input">
<option value="auto">Auto (Hunter → Anymail)</option>
<option value="hunter">Solo Hunter</option>
<option value="anymail">Solo Anymail</option>
</select>
</div>
</div>
<div className="u-row-mt12c">
<button type="button" className="btn btn-primary" data-act="runEmailFind">Find emails</button>
<span id="emailFindStatus" className="dim small"></span>
</div>
<div id="emailFindOut" className="email-find-out u-mt12">{emailFind ? <EmailResults state={emailFind} /> : null}</div>
</div>
</>
  );
}
