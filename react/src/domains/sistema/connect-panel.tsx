import type { ActName } from '../../lib/actNames';
import { geoSourceOn, placesKeyPresent } from './connect-base';
import { getConn } from '../../store/slices/conn';
import { getAiKeys } from '../../store/slices/aiKeys';
import { getBrandIcon, renderBrandIcon } from './brands';
import type { Conn } from '../../store/slices/conn';
import type { AiKeys } from '../../store/slices/aiKeys';
import { resolveGeoPanelData } from './connect-run';
import { syncAiKeysFromS } from '../../store/slices/aiKeys';
import { syncConnFromS } from '../../store/slices/conn';
import { mpFn } from '../genera/win98menu';
import { closeApiGate as closeApiGateData, renderAI as renderAIData } from '../genera/iaview';
import { resolveAct } from '../../lib/events';
import { safeCatch } from '../../lib/utils';
export function resolveGeoPanel() {
    return resolveGeoPanelData();
}
export function geoConnectPanelHtml() {
    const { c } = connSnap();
    const om = geoSourceOn('openmeteo'), nom = geoSourceOn('nominatim'), pl = geoSourceOn('places');
    const hasKey = placesKeyPresent();
syncConnFromS();
    function row(brandKey: string, title: string, sub: string, connected: boolean, actAttrs: string) {
        let ico = '';
        try {

ico = renderBrandIcon(brandKey, { size: 16, className: 'zfan-geo-ico' });
            if (!ico)
ico = '<img class="zfan-geo-ico brand-icon" src="' + getBrandIcon(brandKey) + '" width="16" height="16" alt="" data-img-fallback>';
        }
        catch (eR) {
            if (typeof safeCatch === "function")
safeCatch(eR, "connect");
        }
        return '<div class="zfan-geo-row"><div class="zfan-geo-name">' + ico + '<div><b>' + title + '</b><em>' + sub + '</em></div></div>' +
'<button type="button" class="btn btn-mini ' + (connected ? 'btn-primary' : '') + '" ' + actAttrs + ' data-stop>' +
            (connected ? 'Connected' : 'Connect') + '</button></div>';
    }
    const fsq = !!(c.foursquare && String(c.foursquare).trim());
    const yelp = !!(c.yelp && String(c.yelp).trim());
    const ta = !!(c.tripadvisor && String(c.tripadvisor).trim());
    const brand = !!(c.brandfetch && String(c.brandfetch).trim());
    return '<div class="zfan-empty zfan-empty-scroll">' +
'<p>Map sources</p>' +
'<span class="zfan-hint-strong">① Connect a source → ② Type zone or city above</span>' +
'<div class="zfan-geo-connect">' +
row('openmeteo', 'Open-Meteo', 'Free geocoding · no key', om, 'data-act="toggleGeoSource" data-args=\'["openmeteo",' + (!om) + ']\'') +
row('openstreetmap', 'Nominatim (OSM)', 'OpenStreetMap · no key', nom, 'data-act="toggleGeoSource" data-args=\'["nominatim",' + (!nom) + ']\'') +
row('google', 'Google Places', hasKey ? 'Key saved in Connections' : 'Needs key in Connections', pl, 'data-act="connectPlacesOrOpen" data-arg="' + (!pl) + '"') +
'</div>' +
'<p class="u-mt14">Discovery / BI APIs</p>' +
'<span class="zfan-hint-strong">Keys in Connections · used by Radar scan &amp; Client Finder</span>' +
'<div class="zfan-geo-connect">' +
row('foursquare', 'Foursquare', fsq ? 'Key OK' : 'POI discovery', fsq, 'data-act="openMapConnections"') +
row('yelp', 'Yelp Fusion', yelp ? 'Key OK' : 'Reputation', yelp, 'data-act="openMapConnections"') +
row('tripadvisor', 'TripAdvisor', ta ? 'Key OK' : 'Hospitality (partner key)', ta, 'data-act="openMapConnections"') +
row('brandfetch', 'Brandfetch', brand ? 'Key OK' : 'Logo / brand', brand, 'data-act="openMapConnections"') +
'</div>' +
'<div class="zfan-empty-acts">' +
'<button type="button" class="btn btn-primary btn-mini" data-act="autoLocateZone" data-arg-event data-stop>Localizar por GPS</button>' +
'<button type="button" class="btn btn-mini" data-act="openMapConnections" data-stop>Open Connections</button>' +
'</div></div>';
}

export function connSnap() {
    let c: Conn = {}, k: AiKeys = {};
    try { syncConnFromS(); c = getConn() || {}; } catch { /* noop */ }
    try { syncAiKeysFromS(); k = getAiKeys() || {}; } catch { /* noop */ }
    return { c, k };
}

export function syncApiGateUI(...a: unknown[]): void { const f = mpFn('syncApiGateUI'); if (f) f(...a); }
export function syncCustomModels(...a: unknown[]): Promise<unknown> { const f = mpFn('syncCustomModels'); return f ? f(...a) as Promise<unknown> : Promise.resolve(0); }
export function syncOpenRouterModels(...a: unknown[]): Promise<unknown> { const f = mpFn('syncOpenRouterModels'); return f ? f(...a) as Promise<unknown> : Promise.resolve({ rows: 0 }); }
export function syncOrcaRouterModels(...a: unknown[]): Promise<unknown> { const f = mpFn('syncOrcaRouterModels'); return f ? f(...a) as Promise<unknown> : Promise.resolve({ rows: 0 }); }

export function providerCardHtml(...a: unknown[]): string { const f = mpFn('providerCardHtml'); return f ? f(...a) as string : ''; }
export function resolveProviderCard(...a: unknown[]) { const f = mpFn('resolveProviderCard'); return f ? f(...a) : null; }

function lkAi(name: ActName) {
  return resolveAct(name);
}
function lkMd(name: ActName) {
  return resolveAct(name);
}

export function closeApiGate(id?: string): void {
  try {
closeApiGateData(id);
  } catch { /* sin ia: noop */ }
}
export function renderAI(): void {
  try {
renderAIData();
  } catch { /* sin ia: noop */ }
}
export function detectGeminiModels(...a: unknown[]): Promise<unknown> { const f = lkAi('detectGeminiModels'); return f ? f(...a) as Promise<unknown> : Promise.resolve({}); }
export function detectMistralModels(...a: unknown[]): Promise<unknown> { const f = lkAi('detectMistralModels'); return f ? f(...a) as Promise<unknown> : Promise.resolve({}); }
export function detectMediaModels(...a: unknown[]): Promise<unknown> { const f = lkMd('detectMediaModels'); return f ? f(...a) as Promise<unknown> : Promise.resolve({}); }
export function scrollConnTop() {
    const content = (document.getElementById('content') as HTMLElement);
    if (content && content.scrollTo) {
content.scrollTo({ top: 0, behavior: 'smooth' });
    }
    else {
        const v = (document.getElementById('view-connect') as HTMLElement);
        if (v)
v.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
