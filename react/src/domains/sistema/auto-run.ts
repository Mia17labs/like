import { getAuto, setAutoSlice, syncAutoFromS } from '../../store/slices/auto';
import { getRadar, setRadarSlice, syncRadarFromS } from '../../store/slices/radar';
import { getBiz, syncBizFromS, pushBizSlice } from '../../store/slices/biz';
import { pushProspectosSlice, getProspectos as getProspectosDirect } from '../../store/slices/prospectos';

import { getCity } from '../../core/cities';

import type { BizItem, BizSignals } from '../../store/slices/biz';

import { visibleList } from '../captura/map-run';
import { cityGet as cityGetData } from '../captura/city-parts';
import { mkBizFromGoogle as mkBizFromGoogleDirect, mkBizFromOSM as mkBizFromOSMDirect, recalc as recalcDirect, type GooglePlace, type OsmElement } from '../intel/domain';
import { renderNavUser as renderNavUserData } from '../sistema/misc';
import { logActivity as logActivityData } from '../sistema/adminview';
import { googleTextSearch as googleTextSearchData } from '../sistema/misc';

import {
radarLog as radarLogView,
fetchGooglePlaces as fetchGooglePlacesView,
fetchOverpass as fetchOverpassView,
overpassDown as overpassDownView } from '../captura/geoscan';

import { resolveAct } from '../../lib/events';
import { addRadarBlip as addRadarBlipView } from '../mount';
import { applyPlaceContactRoute, isContactable, mergeOsmIntoGoogle, placeItemsMatch, rescueOsmEmailOnSameName, type PlaceLike } from '../captura/contactability';

function scanZoneView(): void {
  try {

    const f = resolveAct('scanZone') as (() => void) | null;
    if (f) f();
  } catch { /* sin radarbox: noop */ }
}
function cityGetView(name?: string): unknown {
  try {
    return cityGetData(name);
  } catch { /* */ }
  return undefined;
}

import { toast as toastDirect, esc as escDirect, clamp as clampDirect, sleep as sleepDirect, hms as hmsDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect, errText } from '../../lib/utils';

import { effectivePlacesKeyData, placesKeyPresentData } from '../sistema/connect-run';

import { applyAutoInterval as applyAutoIntervalDirect } from '../sistema/topbarview';

function renderTopbarDirect(): void {
  try {

    const f = resolveAct('renderTopbar');
    if (f) f();
  } catch { /* sin vista: noop */ }
}
function renderNavUserDirect(): void {
  try {
renderNavUserData();
  } catch { /* sin misc: noop */ }
}
function logActivityDirect(msg?: unknown, cat?: string): void {
  try {
logActivityData(msg, cat);
  } catch { /* sin admin: noop */ }
}
function googleTextSearchDirect(...a: [apiKey?: string, textQuery?: string, lat?: number | null, lng?: number | null, radiusM?: number | null]): Promise<unknown> {
  try {
    return googleTextSearchData(...a);
  } catch { /* */ }
  return Promise.resolve([]);
}

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

function autoState() {
syncAutoFromS();
  return getAuto() || {};
}

export { dispatchLead, scheduleOnProposal } from './auto-dispatch';

import { locateErrorText, resolveGpsRow } from '../captura/gps-locate';
export { locateErrorText, resolveGpsRow };

export function autoLogData(msg?: string, kind?: string): void {
syncAutoFromS();
  const a = getAuto() || {};
  const log = (a.log || []).slice();
  let ts = '';
  try {
ts = hmsDirect();
  } catch (e) {
safeCatchDirect(e, 'auto');
  }
log.unshift({ msg, kind, ts });
  try {
setAutoSlice({ log: log.slice(0, 60) });
  } catch (e) {
safeCatchDirect(e, 'auto');
  }
}

export function toggleAutoData(): { on: boolean } {
syncAutoFromS();
  const next = !getAuto().on;
setAutoSlice({ on: next });
  if (next) {
autoLogData('Piloto automático activado', 'ok');
    try {
applyAutoIntervalDirect();
    } catch (e) {
safeCatchDirect(e, 'auto');
    }

    try {
runAutoCycleData(false);
    } catch (e) {
safeCatchDirect(e, 'auto');
    }
  } else {
    try {
      const t = getAuto().timer;
      if (t) {
clearInterval(t);
setAutoSlice({ timer: null });
      }
    } catch (e) {
safeCatchDirect(e, 'auto');
    }
autoLogData('Piloto automático stopped', 'warn');
  }
persistNow();
  return { on: next };
}

export function runAutoCycleData(manual?: boolean): { ok: boolean } {
syncRadarFromS();
  let scanning = false;
  try {
    const r= getRadar() || {};
scanning = !!r.scanning;
  } catch (e) {
safeCatchDirect(e, 'auto');
  }
  if (scanning) {
    if (manual) toastDirect('Ya hay un barrido en curso', 'warn');
    return { ok: false };
  }
  if (manual) autoLogData('Ciclo manual solicitado', 'hi');

  try {
scanZoneView();
  } catch (e) {
safeCatchDirect(e, 'auto');
  }
  return { ok: true };
}

export async function scanOneZoneData(zone?: string, radius?: number, useGoogle?: boolean, useOSM?: boolean, depth?: number, onProgress?: ((done: number, total: number) => void) | null): Promise<{ added: number; newIds: string[]; detail?: string }> {
  let added = 0;
  const newIds: string[] = [];

  let gNote = '';
  let oNote = '';
syncRadarFromS();
  const radar= getRadar() || {};
  if (radar.stop) return { added, newIds };
  const rlog = (m: string, k?: string): void => {
    try {
radarLogView(m, k);
    } catch (e) {
safeCatchDirect(e, 'auto');
    }
  };
  
  const gItems: BizItem[] = [];
  const gPlaces: GooglePlace[] = [];
  const oItems: BizItem[] = [];
  let oMerged = 0;
  let oEnriched = 0;
  
  let gFound = 0;
  let gKnown = 0;
  let oFound = 0;
  let oKnown = 0;
  let gDrop = 0;
  let oDrop = 0;
  let gError = '';
syncBizFromS();
  
  const seen = new Set<string>((getBiz() || []).concat(getProspectosDirect() as unknown as BizItem[]).map((x) => (x.name || '') + '|' + (x.city || '')));
  const volcar = function (items: BizItem[], zoneQ?: string): number {
    let n = 0;
    items.forEach((nb) => {
      
pushProspectosSlice(Object.assign({}, nb, { zone: String(zoneQ || zone || ''), addedAt: Date.now() }) as never);
newIds.push(nb.id as string);
      try {
addRadarBlipView(nb.name);
      } catch (e) {
safeCatchDirect(e, 'auto');
      }
n++;
    });
    return n;
  };
  
  const vuelaGoogle = function (): number {
    if (!gItems.length) return 0;
    const gKeepF = gItems.filter((x) => isContactable(x));
    gDrop = gItems.length - gKeepF.length;
    const n = volcar(gKeepF, zone);
    gNote = 'Google +' + gKeepF.length + (gDrop ? ' (−' + gDrop + ' sin contacto)' : '');
rlog('Contacto: contactables ' + gKeepF.length + (gDrop ? ' · descartados sin contacto ' + gDrop : ''), 'ok');
    const autoF = autoState();
    try {
setAutoSlice({ captured: (autoF.captured || 0) + n });
    } catch (e) {
safeCatchDirect(e, 'auto');
    }
    if (useGoogle && !gError) autoLogData('Google Places OK · ' + gKeepF.length + ' negocios contactables de ' + zone, 'ok');
    return n;
  };
  if (useGoogle) {
rlog('Consultando Google Places (New) · ' + zone + '…', 'ok');
    try {
      const places: unknown = await fetchGooglePlacesView(zone, radius, effectivePlacesKeyData(), depth, (cat: string) => rlog('Buscando: ' + String(cat) + ' (' + zone + ')…'), onProgress ?? undefined);
syncRadarFromS();
      if ((getRadar() || {}).stop) {
        
        added = vuelaGoogle();
        gNote = gNote + ' · parada';
        return { added, newIds, detail: gNote };
      }
      const plist = (Array.isArray(places) ? places : []) as unknown[];
      gFound = plist.length;
plist.forEach((pel) => {
        const p = pel as GooglePlace;
        const nm = ((p.displayName && p.displayName.text) || '') as string;
        if (!nm) return;
        const kk = nm + '|' + zone;
        if (seen.has(kk)) { gKnown++; return; }
seen.add(kk);
        gItems.push(mkBizFromGoogleDirect(p, zone as string) as BizItem);
gPlaces.push(p);
      });
    } catch (e) {
      let msg = '';
      try {
msg = escDirect(errText(e));
      } catch (e2) {
safeCatchDirect(e2, 'auto');
      }
gError = msg;
gNote = 'Google error (' + msg + ')';
autoLogData('Google Places sin respuesta en ' + zone + ' (' + msg + ')', 'baja');
    }
  }
  if (useGoogle && !useOSM) {
    added = vuelaGoogle();
    return { added, newIds, detail: gNote };
  }
syncRadarFromS();
  if ((getRadar() || {}).stop) {
    added = vuelaGoogle();
    gNote = gNote + ' · parada';
    return { added, newIds, detail: gNote };
  }
  if (useOSM) {
rlog('Consultando Overpass (OpenStreetMap) · ' + zone + '…', 'ok');
    try {
      const els: unknown = await fetchOverpassView(zone, radius, undefined);
syncBizFromS();
      const elist = (Array.isArray(els) ? els : []) as unknown[];
      oFound = elist.length;
elist.forEach((elel) => {
        const el = elel as OsmElement;
        const t = el.tags || {};
        const nm = t.name || t['name:es'] || t['name:it'];
        const kk = (nm || '') + '|' + zone;
        if (!nm || seen.has(kk)) {
          if (nm) oKnown++;
          
          if (nm) {
            const gi = gItems.find(function (g) {
              return ((g.name || '') + '|' + (g.city || '')) === kk;
            });
            if (gi) rescueOsmEmailOnSameName(gi, t, el.type && el.id != null ? el.type + ':' + el.id : undefined);
          }
          return;
        }
seen.add(kk);
oItems.push(mkBizFromOSMDirect(el, zone as string) as BizItem);
      });
      
      for (let i = oItems.length - 1; i >= 0; i--) {
        const oi = oItems[i];
        let mi = -1;
        for (let j = 0; j < gPlaces.length; j++) {
          if (placeItemsMatch(gPlaces[j], oi)) {
mi = j;
            break;
          }
        }
        if (mi < 0) continue;
mergeOsmIntoGoogle(gItems[mi], oi);
oItems.splice(i, 1);
oMerged++;
      }
      
      if (useGoogle) {
        const need = oItems.filter((x) => !isContactable(x));
        const capN = Math.min(need.length, 20);
        if (capN > 0) {
rlog('Enriqueciendo hasta ' + capN + ' OSM sin contacto vía Google (Places searchText · tope por barrido)…', 'warn');
          const keyPlaces = effectivePlacesKeyData();
          let used = 0;
          for (const oi of need) {
            if (used >= capN || (getRadar() || {}).stop) break;
            used++;
            try {
              const places = (await googleTextSearchDirect(keyPlaces, String(oi.name || '') + ' ' + (zone as string), oi.lat != null ? oi.lat : null, oi.lng != null ? oi.lng : null, 3000)) as unknown;
              const plist2 = (Array.isArray(places) ? places : []) as unknown[];
              const hit = plist2.find((x) => placeItemsMatch(x as PlaceLike | null, oi));
              if (hit && applyPlaceContactRoute(oi, hit as { nationalPhoneNumber?: string; internationalPhoneNumber?: string; rating?: number | null; userRatingCount?: number | null; googleMapsUri?: string; location?: { latitude?: number; longitude?: number } | null })) oEnriched++;
            } catch (eE) {
safeCatchDirect(eE, 'enrich');
            }
            try {
              await sleepDirect(200);
            } catch (eS) {
safeCatchDirect(eS, 'auto');
            }
          }
        }
      }
      
      const gKeep = gItems.filter((x) => isContactable(x));
      const oKeep = oItems.filter((x) => isContactable(x));
      gDrop = gItems.length - gKeep.length;
      oDrop = oItems.length - oKeep.length;
      added = volcar(gKeep, zone) + volcar(oKeep, zone);
      gNote = 'Google +' + gKeep.length + (gFound ? ' de ' + gFound : '') + (gKnown ? ' (' + gKnown + ' ya vistos)' : '') + (gDrop ? ' (−' + gDrop + ' sin contacto)' : '');
      
      let osmDown = false;
      try {
        osmDown = overpassDownView();
      } catch (e) {
        safeCatchDirect(e, 'auto');
      }
      const osmNada = oItems.length === 0;
      oNote = 'OSM +' + oKeep.length
        + (oFound ? ' de ' + oFound : '')
        + (oKnown ? ' (' + oKnown + ' ya vistos)' : '')
        + (oDrop ? ' (−' + oDrop + ' sin contacto)' : '')
        + (oMerged ? ' · ' + oMerged + ' fusionados con Google' : '')
        + (osmNada ? (osmDown ? ' · sin respuesta (red/mirrors)' : ' · sin negocios sin web en la zona') : '');
      const auto = autoState();
      try {
setAutoSlice({ captured: (auto.captured || 0) + added });
      } catch (e) {
safeCatchDirect(e, 'auto');
      }
if (useGoogle) autoLogData('Google Places OK · ' + gKeep.length + ' negocios contactables de ' + zone, 'ok');
      autoLogData((osmDown ? 'Overpass sin respuesta en ' : 'Overpass OK · ') + oKeep.length + ' negocios contactables de ' + zone + (oMerged ? ' (' + oMerged + ' ya vistos por Google)' : ''), osmDown ? 'baja' : 'ok');
rlog('Contacto: contactables ' + (gKeep.length + oKeep.length) + (oMerged ? ' · fusionados ' + oMerged : '') + (oEnriched ? ' · enriquecidos con Google ' + oEnriched : '') + (gDrop + oDrop ? ' · descartados sin contacto ' + (gDrop + oDrop) : ''), 'ok');
    } catch (e) {
      let msg = '';
      try {
msg = escDirect(errText(e));
      } catch (e2) {
safeCatchDirect(e2, 'auto');
      }
oNote = 'OSM error (' + msg + ')';
autoLogData('Overpass sin respuesta en ' + zone + ' (' + msg + ')', 'baja');
      
      added = vuelaGoogle();
    }
  }
  const detail = [gNote, oNote].filter(function (s) { return !!s; }).join(' · ');
  return { added, newIds, detail };
}

export async function importDatosCore(params?: { city?: string; radius?: number; depth?: number; onlyNoWeb?: boolean; onMsg?: (m: string) => void }): Promise<{ ok: boolean; added?: number; fatal?: string }> {
  const city = (params && params.city) || '';
  const radius = (params && params.radius) || 5000;
  const depth = (params && params.depth) || 10;
  const onlyNoWeb = !(params && params.onlyNoWeb === false);
  const key = effectivePlacesKeyData();
  
  if (!placesKeyPresentData()) {
toastDirect('Conecta Google Places (personal o clave global del admin)', 'warn');
    return { ok: false, fatal: 'nokey' };
  }
  if (!city || !cityGetView(city)) {
toastDirect('Select a city', 'warn');
    return { ok: false, fatal: 'nocity' };
  }
  try {
    const places: unknown = await fetchGooglePlacesView(city, radius, key, depth, (msg: string) => {
      try {
        if (params && params.onMsg) params.onMsg(msg);
      } catch (e) {
safeCatchDirect(e, 'auto');
      }
    }, undefined);
    const list = Array.isArray(places) ? places : [];
    let added = 0;
    let dropI = 0;
    const newIds: string[] = [];
syncBizFromS();
    const biz = getBiz() || [];
list.forEach((p) => {
      const nm = (p.displayName && p.displayName.text) || '';
      if (!nm) return;
      if (biz.some((b) => b && b.name === nm && b.city === city)) return;
      if (onlyNoWeb && p.websiteUri) return;
      const nb = mkBizFromGoogleDirect(p, city) as BizItem;
      
      if (!isContactable(nb)) {
dropI++;
        return;
      }
pushBizSlice(nb);
newIds.push(nb.id as string);
added++;
    });
    try {
syncRadarFromS();
      const r= getRadar() || {};
setRadarSlice({ lastAdded: newIds.concat(r.lastAdded || []).slice(0, 40) });
    } catch (e) {
safeCatchDirect(e, 'auto');
    }
    const auto = autoState();
    try {
setAutoSlice({ captured: (auto.captured || 0) + added });
    } catch (e) {
safeCatchDirect(e, 'auto');
    }
    try {
recalcDirect();
    } catch (e) {
safeCatchDirect(e, 'auto');
    }
persistNow();

    try {
renderTopbarDirect();
    } catch (e) {
safeCatchDirect(e, 'auto');
    }
    try {
renderNavUserDirect();
    } catch (e) {
safeCatchDirect(e, 'auto');
    }
    try {
logActivityDirect('Import Google Places · ' + added + ' · ' + (city || ''), 'data');
    } catch (e) {
safeCatchDirect(e, 'auto');
    }
toastDirect(added ? 'Google Places: +' + added + ' negocios en ' + city + (dropI ? ' · ' + dropI + ' descartados sin contacto' : '') : 'No se encontraron negocios nuevos' + (dropI ? ' · ' + dropI + ' descartados sin contacto' : ''), 'warn');
    return { ok: true, added };
  } catch (e) {
toastDirect('Google Places: ' + errText(e), 'err');
    return { ok: false, fatal: errText(e) };
  }
}

interface PlaceHit {
displayName?: { text?: string } | null;
location?: { latitude?: number; longitude?: number } | null;
}
interface BizPos {
name?: string | null;
lat?: number | null;
lng?: number | null;
}
export function placeMatchesBiz(place: PlaceHit | null | undefined, biz: BizPos): boolean {
  
  return placeItemsMatch(place, biz);
}
export async function enrichWeakCore(): Promise<{ ok: boolean; done?: number; total?: number; warn?: string }> {
  const key = effectivePlacesKeyData();
  if (!placesKeyPresentData()) {
toastDirect('Conecta Google Places (personal o clave global del admin)', 'warn');
    return { ok: false, warn: 'nokey' };
  }
syncBizFromS();
  const weak: BizItem[] = visibleList().filter((b) => b && (!b.phone || !b.rating || (typeof b.reviews === 'number' && b.reviews < 3))).slice(0, 12);
  if (!weak.length) {
toastDirect('No hay leads débiles (sin teléfono/reseñas) en el mercado actual', 'warn');
    return { ok: false, warn: 'nowak' };
  }
toastDirect('Enriqueciendo ' + weak.length + ' leads con Google Places…');
  let ok = 0;
  for (const b of weak) {
    try {
      let c = null;
      try {

c = (b.city ? getCity(b.city) : undefined) || null;
      } catch {
c = null;
      }
      const places: unknown = await googleTextSearchDirect(key, b.name + ' ' + (b.city || ''), c ? c[1] as number : null, c ? c[2] as number : null, 3000);
      const plist = Array.isArray(places) ? places : [];

      const p = plist.find((x) => placeMatchesBiz(x, b));
      if (!p) continue;
      if (p.nationalPhoneNumber || p.internationalPhoneNumber) b.phone = p.nationalPhoneNumber || p.internationalPhoneNumber;
      if (p.rating) b.rating = p.rating;
      if (p.userRatingCount != null) b.reviews = p.userRatingCount;
      if (p.googleMapsUri) b.mapsUri = p.googleMapsUri;
      if (p.location) {
b.lat = p.location.latitude;
b.lng = p.location.longitude;
      }
b.source = b.source || 'google';
      const rating = b.rating || 0;
      const reviews = b.reviews || 0;
      const raw = Math.round((rating / 5) * 55 + (Math.min(reviews, 150) / 150) * 45);
b.signals = b.signals || ({} as BizSignals);
b.signals.resenas = clampDirect(raw, 3, 98);
      if (typeof b.signals.ficha !== 'number' || b.signals.ficha == null) b.signals.ficha = null;
ok++;
    } catch (e) {
safeCatchDirect(e, 'enrich');
    }
    try {
      await sleepDirect(200);
    } catch (e) {
safeCatchDirect(e, 'auto');
    }
  }
  try {
recalcDirect();
  } catch (e) {
safeCatchDirect(e, 'auto');
  }
persistNow();

  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'auto');
  }
  try {
renderNavUserDirect();
  } catch (e) {
safeCatchDirect(e, 'auto');
  }
toastDirect('Enriquecidos ' + ok + ' de ' + weak.length + ' leads con datos de Google');
  return { ok: true, done: ok, total: weak.length };
}

export { briefingData } from './briefing';

import { registerAct } from '../../lib/events';
registerAct('runAutoCycleData', (...a: unknown[]) => runAutoCycleData(typeof a[0] === 'boolean' ? a[0] : false));
