type _CityRow = [unknown, number, number];
import { closeApiGateDirect, detectGeminiModelsDirect, googleGeminiKeyData, httpGuard, keybag, netErrOf, persistKeysNow, persistNow, registerBedrockModelsDirect, registerGeminiModelsDirect, renderMediaDirect, renderTermDirect, safe, syncApiGateUIDirect, termRenderPlusModelsDirect, toast, viewNow } from './ai-base';
import type { BedrockSummary } from './ai-base';

import { BEDROCK_FALLBACK } from './providermeta';
import { geminiIsTextChatModel, geminiIsFreeTierId, GEMINI_FREE_PREF } from './gemini';

import { getCity } from '../../core/cities';
import { setAiKeySlice } from '../../store/slices/aiKeys';
import { setConnSlice } from '../../store/slices/conn';
import { getAws, syncAwsFromS, setAwsSlice } from '../../store/slices/aws';
import { syncTermFromS, setTermSlice } from '../../store/slices/term';
import type { QuotaMap } from '../../store/slices/sysstate';
import type { AwsState } from '../../store/slices/aws';
import type { GeminiModelRef } from './gemini';
import { getGeminiQuota, syncGeminiQuotaFromS, setGeminiQuotaSlice } from '../../store/slices/sysstate';
import { getRadar, syncRadarFromS } from '../../store/slices/radar';

import { googleSearchNearby, googleSearchText, placesErrorKind, isPlacesReferrerError } from '../captura/geoscan';

import { resolveScanCoordsAsync } from '../captura/ds-async';
import { errText as errTextDirect, awsSigV4 as awsSigV4Direct } from '../../lib/utils';
import { provFetch as provFetchDirect, sbOn as sbOnDirect } from '../../lib/prov-fetch';
import { saveServerKey as saveServerKeyDirect, refreshServerKeys as refreshServerKeysDirect } from '../../lib/ai-edge';
import { geoPlacesKeyData as geoPlacesKeyData } from '../sistema/connect-run';
export function saveAwsData(args?: { accessKey?: string; secretKey?: string; sessionToken?: string; region?: string }): string {
  let region = 'eu-south-2';
  
  if (sbOnDirect()) {
    try {
      const ak = String((args && args.accessKey) || '').trim();
      const sk = String((args && args.secretKey) || '').trim();
      region = String((args && args.region) || 'eu-south-2').trim() || 'eu-south-2';
      const st = String((args && args.sessionToken) || '').trim();
      if (!ak || !sk) {
toast('Introduce Access Key y Secret Key de AWS primero', 'warn');
        return region;
      }
      void (async function () {
        try {
          const r = await saveServerKeyDirect('bedrock', JSON.stringify({ accessKey: ak, secretKey: sk, region: region, sessionToken: st }));
          if (r.ok) {
toast('Credenciales AWS en el servidor (Vault) · región ' + region, 'ok');
            try {
              await refreshServerKeysDirect(true);
            } catch { /* noop */ }
          } else toast('No se guardó: ' + (r.error || 'error'), 'err');
        } catch (e) {
safe(e);
toast('No se guardó en el servidor', 'err');
        }
      })();
      return region;
    } catch (e) {
safe(e);
      return region;
    }
  }
  try {
setAwsSlice({
accessKey: ((args && args.accessKey) || '').trim(),
secretKey: ((args && args.secretKey) || '').trim(),
sessionToken: ((args && args.sessionToken) || '').trim(),
region: (args && args.region) || 'eu-south-2',
    });
region = (args && args.region) || 'eu-south-2';
  } catch (e) {
safe(e);
  }
persistNow();
  try {
syncApiGateUIDirect('aws');
closeApiGateDirect('aws');
  } catch (e) {
safe(e);
  }
toast('Credenciales AWS guardadas · región ' + region);
  return region;
}

export async function detectGeminiViaProxy(): Promise<{ okId?: string; error?: string }> {
  if (detectGeminiBusy) {
toast('Detección Gemini en curso…', 'warn');
    return { error: 'busy' };
  }
detectGeminiBusy = true;
  try {
    const models: GeminiModelRef[] = [];
    let pageToken = '';
    for (let page = 0; page < 8; page++) {
      const r = await provFetchDirect({ provider: 'google', method: 'GET', path: '/v1beta/models', query: { pageSize: 50, pageToken: pageToken } });
      const d = ((r && r.data) || {}) as { models?: GeminiModelRef[]; nextPageToken?: unknown; next_page_token?: unknown };
      ((d.models || []) as GeminiModelRef[]).forEach(function (m: GeminiModelRef) {
models.push(m);
      });
pageToken = String(d.nextPageToken || d.next_page_token || '');
      if (!pageToken) break;
    }
    const textModels = models.filter(geminiIsTextChatModel);
    const multiModels = models.filter(function (m: GeminiModelRef) {
      const id= String(m.name || '').replace(/^models\//, '').toLowerCase();
      if (geminiIsTextChatModel(m)) return false;
      const methods = m.supportedGenerationMethods || m.supported_generation_methods || [];
      const canGen = !methods.length || methods.some(function (x: string) {
        return /generatecontent|predict/i.test(String(x));
      });
      if (!canGen) return false;
      return /image|imagen|veo|lyria|tts|embed|gemma|computer|banana|flash-image|pro-image|nano/i.test(id);
    });
    const have: Record<string, number> = {};
textModels.concat(multiModels).forEach(function (m: GeminiModelRef) {
have[String(m.name || '').replace(/^models\//, '')] = 1;
    });
    const allForReg = textModels.concat(multiModels);
    const toProbe: string[] = [];
    const seenP: Record<string, number> = {};
    const pref = GEMINI_FREE_PREF || [];
pref.forEach(function (id: string) {
      if (have[id] && !seenP[id] && !/image|imagen/i.test(id)) {
toProbe.push(id);
seenP[id] = 1;
      }
    });
textModels.forEach(function (m: GeminiModelRef) {
      const id= String(m.name || '').replace(/^models\//, '');
      if (geminiIsFreeTierId(id) && !seenP[id]) {
toProbe.push(id);
seenP[id] = 1;
      }
    });
    const probeList = toProbe.slice(0, 12);
    const quotaMap: QuotaMap = {};
    for (let i = 0; i < probeList.length; i++) {
      const res = await geminiProbeModelData('', probeList[i]);
quotaMap[res.id] = res.status;
    }
    try {
setGeminiQuotaSlice(quotaMap);
    } catch (e) {
safe(e);
    }
    try {
persistNow();
    } catch (e) {
safe(e);
    }
    try {
registerGeminiModelsDirect(allForReg, 'API ' + models.length + ' · probes ' + probeList.length + ' (Servidor)', quotaMap);
    } catch (e) {
safe(e);
    }
    try {
renderMediaDirect();
    } catch (e) {
safe(e);
    }
    try {
termRenderPlusModelsDirect();
    } catch (e) {
safe(e);
    }
    const okId = probeList.find(function (id: string) {
      return quotaMap[id] === 'ok';
    });
    if (okId) {
      try {
syncTermFromS();
setTermSlice({ model: okId });
persistNow();
      } catch (e) {
safe(e);
      }
      if (viewNow() === 'term') {
        try {
renderTermDirect();
        } catch (e) {
safe(e);
        }
      }
toast('Gemini con cuota: ' + okId + ' (Servidor)');
detectGeminiBusy = false;
      return { okId };
    }
toast('Ningún modelo free respondió (cuota 0 o rate limit). Revisa Rate limits en AI Studio.', 'warn');
detectGeminiBusy = false;
    return { error: 'no-quota' };
  } catch (err) {
    const code = errTextDirect(err);
    if (code === 'sin-clave') toast('Gemini: fija la clave en Servidor (equipo)', 'warn');
    else if (code === 'edge-vieja') toast('Gemini: actualiza la función Edge (prov-fetch)', 'warn');
    else toast('Detectar Gemini: ' + code, 'err');
detectGeminiBusy = false;
    return { error: code };
  }
}

export async function detectBedrockModelsData(): Promise<{ ok: boolean; n?: number; error?: string }> {
  
  if (sbOnDirect()) {
    try {
      const r = await provFetchDirect({ provider: 'bedrock', method: 'GET', path: '/foundationModels' });
      const d = ((r && r.data) || {}) as { modelSummaries?: BedrockSummary[] };
      const sums = ((d.modelSummaries || []) as BedrockSummary[]).filter((m: BedrockSummary) => (m.outputModalities || []).indexOf('TEXT') >= 0 && (m.inputModalities || []).indexOf('TEXT') >= 0);
      if (!sums.length) throw new Error('La cuenta no tiene modelos de texto habilitados');
      try {
registerBedrockModelsDirect(sums, 'Cuenta AWS verificada (Servidor) · ' + sums.length + ' modelos de texto', true);
      } catch (e) {
safe(e);
      }
      return { ok: true, n: sums.length };
    } catch (e) {
      const code = errTextDirect(e);
      if (code === 'sin-clave') toast('Bedrock: fija el JSON {accessKey,secretKey,region} en Servidor', 'warn');
      else toast('Bedrock: ' + code, 'err');
      return { ok: false, error: code };
    }
  }
  let aws: AwsState = { accessKey: '', secretKey: '', region: '', sessionToken: '' };
  try {
syncAwsFromS();
aws = getAws() || {};
  } catch (e) {
safe(e);
  }
  const ak = aws.accessKey, sk = aws.secretKey, region = aws.region;
  if (!ak || !sk) {
toast('Introduce Access Key y Secret Key de AWS primero', 'warn');
    return { ok: false, error: 'no-keys' };
  }
  try {
    let subtle: SubtleCrypto | null = null;
    try {

      const g = typeof globalThis !== 'undefined' ? (globalThis as unknown as { crypto?: { subtle?: SubtleCrypto } }) : {};
subtle = (g.crypto && g.crypto.subtle) || null;
    } catch (e) {
safe(e);
    }
    if (!subtle) throw new Error('Web Crypto no disponible (requiere HTTPS)');
    const r: Response = await awsSigV4Direct({
method: 'GET',
url: 'https://bedrock.' + region + '.amazonaws.com/foundationModels',
region: region,
service: 'bedrock',
accessKey: ak,
secretKey: sk,
sessionToken: aws.sessionToken,
    });
    if (!r.ok) {
      const t = await r.text().catch(() => '');
      throw new Error('AWS HTTP ' + r.status + (t ? ' · ' + t.slice(0, 120) : ''));
    }
    const d = await r.json();
    const sums = (d.modelSummaries || []).filter((m: BedrockSummary) => (m.outputModalities || []).indexOf('TEXT') >= 0 && (m.inputModalities || []).indexOf('TEXT') >= 0);
    if (!sums.length) throw new Error('La cuenta no tiene modelos de texto habilitados en ' + region);
    try {
registerBedrockModelsDirect(sums, 'Cuenta AWS verificada · ' + sums.length + ' modelos de texto disponibles en ' + region, true);
    } catch (e) {
safe(e);
    }
    return { ok: true, n: sums.length };
  } catch (e) {
    try {
      const fb = BEDROCK_FALLBACK || [];
registerBedrockModelsDirect(fb, 'No se pudo consultar tu cuenta en vivo (' + String((e as { message?: unknown } | null | undefined)?.message) + '). Catálogo estándar de Bedrock cargado: la generación funciona vía API estándar.', false);
    } catch (e2) {
safe(e2);
    }
    return { ok: false, error: errTextDirect(e) };
  }
}

export async function testGoogleKeyData(key?: string): Promise<{ ok: boolean; zone?: string; n?: number; error?: string; probe?: 'text' | 'nearby' }> {
  const { conn } = keybag();
  let k = String(key || '').trim();
  if (!k) {
    try {
k = geoPlacesKeyData() || '';
    } catch (e) {
safe(e);
    }
  }
  if (!k) k = (conn && conn.google) || '';
  
  if (!sbOnDirect() && !k) {
toast('Introduce la API Key de Google Places', 'warn');
    return { ok: false, error: 'no-key' };
  }

  try {
    await googleSearchText(k, 'restaurante');
  } catch (e) {
    const kind = placesErrorKind(e);
    const exact = errTextDirect(e);
    const msg = kind === 'key'
? (isPlacesReferrerError(e)
? 'Key Places con restricción de origen: permite este origen en Console → Credentials (HTTP Referrers). Exacto: ' + exact
: 'Key inválida o Places API (New) sin habilitar en tu proyecto (API & Services → Enable). Exacto: ' + exact)
: kind === 'billing'
? 'Places responde pero el proyecto no tiene facturación (Billing → vincular tarjeta). Exacto: ' + exact
: kind === 'quota'
? 'Cuota de Places agotada (revisa Quotas en console). Exacto: ' + exact
: 'Google Places: ' + exact;
toast(msg, 'warn');
    return { ok: false, error: kind === 'net' ? errTextDirect(e) : kind, probe: 'text' };
  }

  let zone = '';
  try {
syncRadarFromS();
    const rd= getRadar() || {};
zone = (rd && rd.zone) || '';
  } catch (e) {
safe(e);
  }
  let lat: number | undefined;
  let lon: number | undefined;
  try {

    const c = (zone ? getCity(zone) : null) as _CityRow | null;
    if (c && c.length >= 3 && typeof c[1] === 'number' && typeof c[2] === 'number') {
lat = c[1];
lon = c[2];
    } else {

      const rd2= getRadar() || {};
      if (rd2 && rd2.lastGeo && rd2.lastGeo.lat != null) {
lat = rd2.lastGeo.lat;
lon = rd2.lastGeo.lon ?? undefined;
zone = rd2.lastGeo.name || zone;
      }
    }
  } catch (eC) {
safe(eC);
  }
  if (lat == null || lon == null) {

    if (zone) {
      try {
        const g = await resolveScanCoordsAsync(zone);
        if (g && g.lat != null && g.lon != null) {
lat = g.lat;
lon = g.lon;
        }
      } catch (eG) {
safe(eG);
      }
    }
  }
  if (lat == null || lon == null) {

toast('Key Places válida · elige zona en el Radar para el conteo Nearby', 'ok');
    return { ok: true, zone: zone || 'key OK', probe: 'text' };
  }

  try {
    const places = await googleSearchNearby(k, lat, lon, 1500, ['restaurant']);
toast('Google Places OK (' + zone + ')');
    return { ok: true, zone, n: (places && places.length) || 0, probe: 'nearby' };
  } catch (e) {
toast('Google Places: ' + errTextDirect(e), 'warn');
    return { ok: false, zone, error: errTextDirect(e) };
  }
}

export async function testGeminiKeyData(key?: string): Promise<{ ok: boolean; mid?: string; error?: string; invalid?: boolean; net?: boolean }> {
  const k = String(key || '').trim() || googleGeminiKeyData();
  if (!k) {
toast('Introduce la API Key de Google AI Studio', 'warn');
    return { ok: false, error: 'no-key' };
  }

  const models: string[] = ['gemini-4-neon', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite'];
  let last = '';
  try {
    for (let i = 0; i < models.length; i++) {
      const mid = models[i];
      const r = await httpGuard('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mid) + ':generateContent', {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Responde solo: ok' }] }], generationConfig: { maxOutputTokens: 8 } }),
      });
      const e = await r.json().catch(() => ({}));
      if (r.ok) {
        try {
setConnSlice({ gemini: k });
        } catch (e2) {
safe(e2);
        }
        try {
setAiKeySlice('google', k);
        } catch (e2) {
safe(e2);
        }
persistKeysNow();
persistNow();
toast('Gemini conectado · ' + mid, 'ok', 'gemini');
        try {
          await detectGeminiModelsDirect();
        } catch (e3) {
safe(e3);
        }
        return { ok: true, mid };
      }
last = (e.error && (e.error.message || e.error.status)) || 'HTTP ' + r.status;
      if (/API_KEY_INVALID|API key not valid|PERMISSION_DENIED|API_KEY_SERVICE_BLOCKED/i.test(String(last))) {
toast('Clave no válida para Gemini. Crea una en aistudio.google.com/apikey (no uses Places). ' + last, 'err');
        return { ok: false, mid, error: last, invalid: true };
      }
    }
toast('Gemini: ' + last, 'err');
    return { ok: false, error: last };
  } catch (err) {
toast('Gemini: ' + netErrOf(err, 'Google'), 'err');
    return { ok: false, error: netErrOf(err, 'Google'), net: true };
  }
}

export function geminiQuotaOfData(id?: string): string | null {
  let q: QuotaMap = {};
  try {
syncGeminiQuotaFromS();
q = getGeminiQuota() || {};
  } catch (e) {
safe(e);
  }
  const clean= String(id || '').replace(/^models\//, '');
  return (q && q[clean]) || null;
}

export async function geminiProbeModelData(k?: string, mid?: string): Promise<{ id: string; status: string; msg?: string }> {
  const id= String(mid || '').replace(/^models\//, '');
  
  if (sbOnDirect()) {
    try {
      const r = await provFetchDirect({ provider: 'google', method: 'POST', path: '/v1beta/models/' + encodeURIComponent(id) + ':generateContent', data: { contents: [{ parts: [{ text: 'ping' }] }], generationConfig: { maxOutputTokens: 1 } } });
      const d = (r.data || {}) as { error?: { message?: unknown; status?: unknown } };
      if (r.status === 200 && !d.error) return { id: id, status: 'ok' };
      const msg = String((d.error && (d.error.message || d.error.status)) || r.status);
      if (r.status === 429 || /quota|rate.?limit|exhausted|resource.?exhausted/i.test(msg)) return { id: id, status: 'quota', msg: msg };
      if (r.status === 403 || r.status === 401 || /permission|api key|billing|not available|not found|invalid/i.test(msg)) return { id: id, status: 'denied', msg: msg };
      return { id: id, status: 'error', msg: msg };
    } catch (e) {
      return { id: id, status: 'error', msg: errTextDirect(e) };
    }
  }
  try {
    const r = await httpGuard('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(id) + ':generateContent', {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k || '' },
body: JSON.stringify({ contents: [{ parts: [{ text: 'ping' }] }], generationConfig: { maxOutputTokens: 1 } }),
    });
    const d = await r.json().catch(function () {
      return {};
    });
    if (r.ok) return { id: id, status: 'ok' };
    const msg= String((d.error && d.error.message) || r.status);
    if (r.status === 429 || /quota|rate.?limit|exhausted|resource.?exhausted/i.test(msg)) return { id: id, status: 'quota', msg: msg };
    if (r.status === 403 || r.status === 401 || /permission|api key|billing|not available|not found|invalid/i.test(msg)) return { id: id, status: 'denied', msg: msg };
    return { id: id, status: 'error', msg: msg };
  } catch (e) {
    return { id: id, status: 'error', msg: errTextDirect(e) };
  }
}

let detectGeminiBusy = false;
export async function detectGeminiModelsData(key?: string): Promise<{ okId?: string; error?: string }> {
  
  if (sbOnDirect()) return detectGeminiViaProxy();
  const k = String(key || '').trim() || googleGeminiKeyData();
  if (!k) {
toast('Guarda primero la API Key de Gemini', 'warn');
    return { error: 'no-key' };
  }
  if (detectGeminiBusy) {
toast('Detección Gemini en curso…', 'warn');
    return { error: 'busy' };
  }
detectGeminiBusy = true;
  try {
    try {
setConnSlice({ gemini: k });
    } catch (e) {
safe(e);
    }
    try {
setAiKeySlice('google', k);
    } catch (e) {
safe(e);
    }
persistKeysNow();
persistNow();
    const models: GeminiModelRef[] = [];
    let pageToken = '';
    for (let page = 0; page < 8; page++) {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=50' + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');
      const r = await httpGuard(url, { headers: { 'x-goog-api-key': k } });
      const d = await r.json().catch(function () {
        return {};
      });
      if (!r.ok) throw new Error((d.error && d.error.message) || 'HTTP ' + r.status);
      (d.models || []).forEach(function (m: GeminiModelRef) {
models.push(m);
      });
pageToken = d.nextPageToken || d.next_page_token || '';
      if (!pageToken) break;
    }
    const textModels = models.filter(geminiIsTextChatModel);
    const multiModels = models.filter(function (m: GeminiModelRef) {
      const id= String(m.name || '').replace(/^models\//, '').toLowerCase();
      if (geminiIsTextChatModel(m)) return false;
      const methods = m.supportedGenerationMethods || m.supported_generation_methods || [];
      const canGen = !methods.length || methods.some(function (x: string) {
        return /generatecontent|predict/i.test(String(x));
      });
      if (!canGen) return false;
      return /image|imagen|veo|lyria|tts|embed|gemma|computer|banana|flash-image|pro-image|nano/i.test(id);
    });
    const have: Record<string, number> = {};
textModels.concat(multiModels).forEach(function (m: GeminiModelRef) {
have[String(m.name || '').replace(/^models\//, '')] = 1;
    });
    const allForReg = textModels.concat(multiModels);
    const toProbe: string[] = [];
    const seenP: Record<string, number> = {};
    const pref = GEMINI_FREE_PREF || [];
pref.forEach(function (id: string) {
      if (have[id] && !seenP[id] && !/image|imagen/i.test(id)) {
toProbe.push(id);
seenP[id] = 1;
      }
    });
textModels.forEach(function (m: GeminiModelRef) {
      const id= String(m.name || '').replace(/^models\//, '');
      if (geminiIsFreeTierId(id) && !seenP[id]) {
toProbe.push(id);
seenP[id] = 1;
      }
    });
    const probeList = toProbe.slice(0, 12);
    const quotaMap: QuotaMap = {};
    for (let i = 0; i < probeList.length; i++) {
      const res = await geminiProbeModelData(k, probeList[i]);
quotaMap[res.id] = res.status;
    }
    try {
setGeminiQuotaSlice(quotaMap);
    } catch (e) {
safe(e);
    }
    try {
persistNow();
    } catch (e) {
safe(e);
    }
    try {
registerGeminiModelsDirect(allForReg, 'API ' + models.length + ' · probes ' + probeList.length, quotaMap);
    } catch (e) {
safe(e);
    }
    try {
renderMediaDirect();
    } catch (e) {
safe(e);
    }
    try {
termRenderPlusModelsDirect();
    } catch (e) {
safe(e);
    }
    const okId = probeList.find(function (id: string) {
      return quotaMap[id] === 'ok';
    });
    if (okId) {
      try {
syncTermFromS();
setTermSlice({ model: okId });
persistNow();
      } catch (e) {
safe(e);
      }
      if (viewNow() === 'term') {
        try {
renderTermDirect();
        } catch (e) {
safe(e);
        }
      }
toast('Gemini con cuota: ' + okId);
detectGeminiBusy = false;
      return { okId };
    }
toast('Ningún modelo free respondió (cuota 0 o rate limit). Revisa Rate limits en AI Studio.', 'warn');
detectGeminiBusy = false;
    return { error: 'no-quota' };
  } catch (err) {
toast('Detectar Gemini: ' + errTextDirect(err), 'err');
detectGeminiBusy = false;
    return { error: errTextDirect(err) };
  }
}
