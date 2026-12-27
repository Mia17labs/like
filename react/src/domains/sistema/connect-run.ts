import { getConn, setConnSlice, syncConnFromS } from '../../store/slices/conn';

import { getAiKeys, setAiKeySlice, syncAiKeysFromS } from '../../store/slices/aiKeys';
import { hasServerKey as hasServerKeyDirect } from '../../lib/ai-edge';
import { getAws, setAwsSlice, syncAwsFromS } from '../../store/slices/aws';
import { syncAdminFromS } from '../../store/slices/admin';
import { getCustomCities, setCustomCitiesSlice, syncCustomCitiesFromS } from '../../store/slices/commerce';
import type { GeoPanelData } from '../captura/zone-types';

import { getView, syncViewFromS } from '../../store/slices/view';

import { toast as toastDirect } from '../../lib/dom';
import { persistKeys as persistKeysDirect, persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { auditServerFire as auditServerFireDirect } from '../../lib/audit-log';
import { resolveAct } from '../../lib/events';

import { AIP } from '../../core/catalog';

function syncApiGateUIDirect(...a: unknown[]): void {
  try {

    const f = resolveAct('syncApiGateUI');
    if (typeof f === 'function') f(...a);
  } catch { /* sin mpick: noop */ }
}

function toast(msg: string, type?: string, extra?: string): void {
  try {
toastDirect(msg, type, extra);
  } catch {
    /* noop */
  }
}

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

function persistKeysNow(): void {
  try {
persistKeysDirect();
  } catch {
    /* noop */
  }
}

export function effectivePlacesKeyData(): string {
syncAdminFromS();
syncConnFromS();
syncAiKeysFromS();
  const conn = getConn() || {};
  const keys = getAiKeys() || {};
  
  return String(keys.places || conn.places || conn.google || '').trim();
}

export function effectiveQwenKeyData(): string {
syncAiKeysFromS();
syncConnFromS();
syncAdminFromS();
  const keys= getAiKeys() || {};
  const conn = getConn() || {};
  
  return String(keys.qwen || conn.qwen || '').trim();
}

export function geoPlacesKeyData(): string {
  try {
    return effectivePlacesKeyData() || '';
  } catch (e) {
safeCatchDirect(e, 'connect');
    return '';
  }
}

export function placesKeyPresentData(): boolean {
  try {
    if (geoPlacesKeyData()) return true;
    return hasServerKeyDirect('places');
  } catch {
    return !!geoPlacesKeyData();
  }
}

export function geoSourceOnData(id: string): boolean {
syncConnFromS();
  const conn = getConn() || {};
  if (id === 'openmeteo') return conn.geoOpenMeteo === true;
  if (id === 'nominatim') return conn.geoNominatim === true;
  if (id === 'places') return conn.geoPlaces === true && placesKeyPresentData();
  return false;
}

export function toggleGeoSourceData(id: string, on?: boolean): { ok: boolean } {
syncConnFromS();
  if (id === 'places' && on && !placesKeyPresentData()) {
toast('Add Google Places key in Connections first', 'warn');
    try {

      const g = resolveAct('openMapConnections');
      if (typeof g === 'function') g();
    } catch (e) {
safeCatchDirect(e, 'connect');
    }
    return { ok: false };
  }
  if (id === 'openmeteo') setConnSlice({ geoOpenMeteo: !!on });
  if (id === 'nominatim') setConnSlice({ geoNominatim: !!on });
  
  if (id === 'places') setConnSlice({ geoPlaces: !!on, geoPlacesOff: on ? false : true });
persistNow();
  return { ok: true };
}

export function serverProvForApi(id: string): string {
  if (id === 'gemini') return 'google';
  if (id === 'google') return 'places';
  
  if (id === 'places') return 'places';
  if (id === 'aws' || id === 'voice' || id === 'shopify' || id === 'woo' || id === 'pollinations' || id === 'opencode') return '';
  return String(id || '');
}
function srvHas(id: string): boolean {
  try {
    const p = serverProvForApi(id);
    return !!p && hasServerKeyDirect(p);
  } catch { return false; }
}

export function apiIsConnectedData(id: string): boolean {
syncConnFromS();
syncAiKeysFromS();
  const conn = getConn() || {};
  const keys= getAiKeys() || {};
  const trim = (v: unknown): string => (v == null ? '' : String(v).trim());
  if (id === 'openrouter') return !!((conn.openrouter || keys.openrouter) || srvHas(id));
  if (id === 'orcarouter') return !!((conn.orcarouter || keys.orcarouter) || srvHas(id));
  if (id === 'mistral') return !!((conn.mistral || keys.mistral) || srvHas(id));
  if (id === 'gemini') return !!((conn.gemini || keys.google) || srvHas(id));
  if (id === 'qwen') return !!((conn.qwen || keys.qwen) || srvHas(id));
  if (id === 'google') return !!((conn.google && trim(conn.google)) || srvHas(id));
  if (id === 'hunter') return !!((conn.hunter && trim(conn.hunter)) || srvHas(id));
  if (id === 'anymail') return !!((conn.anymail && trim(conn.anymail)) || srvHas(id));
  if (id === 'builtwith') return !!((conn.builtwith && trim(conn.builtwith)) || srvHas(id));
  if (id === 'wappalyzer') return !!((conn.wappalyzer && trim(conn.wappalyzer)) || srvHas(id));
  if (id === 'clearbit') return !!((conn.clearbit && trim(conn.clearbit)) || srvHas(id));
  if (id === 'apollo') return !!((conn.apollo && trim(conn.apollo)) || srvHas(id));
  if (id === 'foursquare') return !!((conn.foursquare && trim(conn.foursquare)) || srvHas(id));
  if (id === 'yelp') return !!((conn.yelp && trim(conn.yelp)) || srvHas(id));
  if (id === 'brandfetch') return !!((conn.brandfetch && trim(conn.brandfetch)) || srvHas(id));
  if (id === 'tripadvisor') return !!((conn.tripadvisor && trim(conn.tripadvisor)) || srvHas(id));
  if (id === 'aws') {
syncAwsFromS();
    const a = getAws() || {};
    
    return !!((a.accessKey && a.secretKey) || srvHas('bedrock'));
  }
  if (id === 'iplogger') return !!((conn.iplogger && trim(conn.iplogger)) || srvHas(id));
  if (id === 'shopify') return !!((conn.shopifyShop && (trim(conn.shopifyToken) || srvHas(id))));
  if (id === 'woo') return !!((conn.wooUrl && ((conn.wooKey && trim(conn.wooKey)) || srvHas(id))));
  if (id === 'elevenlabs') return !!((conn.elevenKey && trim(conn.elevenKey)) || srvHas(id));
  if (id === 'voice') return !!((conn.elevenKey && trim(conn.elevenKey)) || (conn.openaiTtsKey && trim(conn.openaiTtsKey)) || srvHas('elevenlabs') || srvHas('openai_tts'));
  if (id === 'pollinations') return conn.pollinationsEnabled === true;
  if (id === 'opencode') return conn.opencodeOn === true && !!(conn.opencodeUrl && trim(conn.opencodeUrl));
  if (keys[id] && trim(keys[id])) return true;
  if (conn[id] && trim(conn[id])) return true;
  
  if (srvHas(id)) return true;
  return false;
}

export function disconnectApiData(id: string, confirmed?: boolean): { ok: boolean } {
  if (!id) return { ok: false };
  if (!confirmed) {
    try {
      if (typeof confirm === 'function' && !confirm('¿Desconectar «' + id + '» y borrar su clave en este navegador?')) {
        return { ok: false };
      }
    } catch (e) {
safeCatchDirect(e, 'connect');
    }
  }
syncConnFromS();
syncAiKeysFromS();
  const clearBoth = (k: string): void => {
setConnSlice({ [k]: '' });
setAiKeySlice(k, '');
  };
  const replaceAip = (k: string): void => {
    try {

      for (let i = AIP.length - 1; i >= 0; i--) {
        if (AIP[i][1] === k && AIP[i][0] !== 'puter-auto') AIP.splice(i, 1);
      }
    } catch (e) {
safeCatchDirect(e, 'connect');
    }
  };
  if (id === 'openrouter') clearBoth('openrouter');
  else if (id === 'orcarouter') {
clearBoth('orcarouter');
replaceAip('orcarouter');
  } else if (id === 'mistral') clearBoth('mistral');
  else if (id === 'gemini') {
setConnSlice({ gemini: '' });
setAiKeySlice('google', '');
  } else if (id === 'qwen') {
setConnSlice({ qwen: '' });
setAiKeySlice('qwen', '');
  } else if (id === 'google') setConnSlice({ google: '' });
  else if (id === 'hunter') setConnSlice({ hunter: '' });
  else if (id === 'anymail') setConnSlice({ anymail: '' });
  else if (id === 'builtwith') setConnSlice({ builtwith: '' });
  else if (id === 'wappalyzer') setConnSlice({ wappalyzer: '' });
  else if (id === 'clearbit') setConnSlice({ clearbit: '' });
  else if (id === 'apollo') setConnSlice({ apollo: '' });
  else if (id === 'foursquare') setConnSlice({ foursquare: '' });
  else if (id === 'yelp') setConnSlice({ yelp: '' });
  else if (id === 'brandfetch') setConnSlice({ brandfetch: '' });
  else if (id === 'tripadvisor') setConnSlice({ tripadvisor: '' });
  else if (id === 'azuremaps') setConnSlice({ azuremaps: '' });
  else if (id === 'openmart') setConnSlice({ openmart: '' });
  else if (id === 'outscraper') setConnSlice({ outscraper: '' });
  else if (id === 'custom') {
setConnSlice({ custom: '' });
setConnSlice({ customBaseUrl: '' });
setConnSlice({ customModel: '' });
replaceAip('custom');
  } else if (id === 'aws') {
syncAwsFromS();
setAwsSlice({ accessKey: '', secretKey: '', sessionToken: '' });
  } else if (id === 'iplogger') setConnSlice({ iplogger: '' });
  else if (id === 'shopify') {
setConnSlice({ shopifyShop: '' });
setConnSlice({ shopifyToken: '' });
  } else if (id === 'woo') {
setConnSlice({ wooUrl: '' });
setConnSlice({ wooKey: '' });
setConnSlice({ wooSecret: '' });
  } else if (id === 'elevenlabs' || id === 'voice') {
setConnSlice({ elevenKey: '' });
setConnSlice({ openaiTtsKey: '' });
setConnSlice({ elevenlabs: '' });
    try {
setAiKeySlice('elevenlabs', '');
    } catch (e) {
safeCatchDirect(e, 'connect');
    }
  } else if (id === 'pollinations') setConnSlice({ pollinationsEnabled: false });
  else if (id === 'opencode') {
setConnSlice({ opencodeOn: false });
setConnSlice({ opencodePass: '' });
setConnSlice({ opencodeUser: '' });
  }
persistKeysNow();
persistNow();
  
  try {
    if (srvHas(id as string)) toast('Sigue la clave del equipo en Servidor; quítala con «Quitar servidor» si quieres cortar el acceso', 'warn');
  } catch (e) {
safeCatchDirect(e, 'connect');
  }
  try {
syncApiGateUIDirect(id);
  } catch (e) {
safeCatchDirect(e, 'connect');
  }
toast('Disconnected · ' + id, 'ok', id);
  
  try {
    auditServerFireDirect('connect', 'API desconectada (este navegador): ' + String(id || ''));
  } catch { /* noop */ }
  return { ok: true };
}

export function disconnectExtKeyData(prov: string): { view: string } {
syncAiKeysFromS();
setAiKeySlice(prov, '');
syncConnFromS();
setConnSlice({ [prov]: '' });
persistKeysNow();
persistNow();
toast(prov + ' desconectado');
  
  try {
    auditServerFireDirect('connect', 'Desconectada (este navegador): ' + String(prov || ''));
  } catch { /* noop */ }
  let view = '';
  try {

syncViewFromS();
view = getView() || '';
  } catch {
view = '';
  }
  return { view };
}

export function resolveGeoPanelData(): GeoPanelData {
  const om = geoSourceOnData('openmeteo');
  const nom = geoSourceOnData('nominatim');
  const pl = geoSourceOnData('places');
  const hasKey = placesKeyPresentData();
syncConnFromS();
  const conn = getConn() || {};
  const has = (k: string): boolean => !!(conn[k] && String(conn[k]).trim());
  const fsq = has('foursquare');
  const yelp = has('yelp');
  const ta = has('tripadvisor');
  const brand = has('brandfetch');
  return {
rowsA: [
      { title: 'Open-Meteo', sub: 'Free geocoding · no key', connected: om, act: 'toggleGeoSource', argsJson: '["openmeteo",' + !om + ']', brand: 'openmeteo' },
      { title: 'Nominatim (OSM)', sub: 'OpenStreetMap · no key', connected: nom, act: 'toggleGeoSource', argsJson: '["nominatim",' + !nom + ']', brand: 'openstreetmap' },
      { title: 'Google Places', sub: hasKey ? 'Key saved in Connections' : 'Needs key in Connections', connected: pl, act: 'connectPlacesOrOpen', argBool: !pl, brand: 'google' },
    ],
rowsB: [
      { title: 'Foursquare', sub: fsq ? 'Key OK' : 'POI discovery', connected: fsq, act: 'openMapConnections', brand: 'foursquare' },
      { title: 'Yelp Fusion', sub: yelp ? 'Key OK' : 'Reputation', connected: yelp, act: 'openMapConnections', brand: 'yelp' },
      { title: 'TripAdvisor', sub: ta ? 'Key OK' : 'Hospitality (partner key)', connected: ta, act: 'openMapConnections', brand: 'tripadvisor' },
      { title: 'Brandfetch', sub: brand ? 'Key OK' : 'Logo / brand', connected: brand, act: 'openMapConnections', brand: 'brandfetch' },
    ] };
}

export function rememberCityData(row?: { name?: string; cc?: string; lat?: number; lon?: number; source?: string } | null): { ok: boolean } {
  if (!row || !row.name) return { ok: false };
syncCustomCitiesFromS();
  const cur = (getCustomCities() || []).filter((c?) => c && c.name !== row.name);
cur.unshift({
name: row.name,
cc: row.cc || 'OTHER',
lat: row.lat != null ? row.lat : 0,
lon: row.lon != null ? row.lon : 0,
source: row.source || 'api' });
  if (cur.length > 80) cur.length = 80;
  try {
setCustomCitiesSlice(cur);
  } catch (e) {
safeCatchDirect(e, 'connect');
    return { ok: false };
  }
persistNow();
  return { ok: true };
}
