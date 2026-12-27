import { zoneLabelOf as _zoneLabelOf } from './zone-run';
import { renderRadarResults } from './radar';
import { getRadar as _getRadar, setRadarSlice as _setRadarSlice, syncRadarFromS as _syncRadarFromS } from '../../store/slices/radar';
import { setScanUiSlice } from '../../store/slices/scanUi';
import { getAuto as _getAuto, setAutoSlice as _setAutoSlice, syncAutoFromS as _syncAutoFromS } from '../../store/slices/auto';
import { getBiz as _getBiz, syncBizFromS as _syncBizFromS, pushBizSlice as _pushBizSlice, touchBizSlice as _touchBizSlice, type BizItem as _BizItem } from '../../store/slices/biz';
import { syncConnFromS as _syncConnFromS } from '../../store/slices/conn';
import { getView as _getView } from '../../store/slices/view';
import { ensureHubs as ensureHubsDirect } from '../../core/cities';
import {
scanOneZone as scanOneZoneDirect,
autoLog as autoLogDirect,
autoDispatchLead as autoDispatchLeadDirect,
renderAuto as renderAutoDirect,
} from '../sistema/auto';
import { suggest as _suggest } from '../intel/suggest';
import type { SuggestBiz as _SuggestBiz } from '../intel/suggest';
import { canonicalBusinessKey as _canonicalBusinessKey } from '../intel/bizintel';
import { resolveScanCoords as _resolveScanCoords } from './geoscan';
import { radarLog as _radarLog } from './geoscan';
import { GOOGLE_TYPES as _GOOGLE_TYPES } from './geotypes';
import { cityGet as _cityGet } from './city-parts';
import {
scanAzureIntoZone as _scanAzureIntoZone,
scanOpenmartIntoZone as _scanOpenmartIntoZone,
scanOutscraperIntoZone as _scanOutscraperIntoZone,
} from './fuentes';
import { toggleZoneDd as _toggleZoneDd } from './zonefan';
import { toast as _toastDirect } from '../../lib/dom';
import { auditServerFire as _auditServerFire } from '../../lib/audit-log';
import { persist as _persistDirect, persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as _safeCatchDirect, errText as errTextH } from '../../lib/utils';
import { jobStart as _jobStartDirect, jobProgress as _jobProgressDirect, jobDone as _jobDoneDirect, jobFail as _jobFailDirect } from '../../lib/jobs';
import { mkBizFromCanonical as _mkBizFromCanonical, recalc as _recalc } from '../intel/domain';
import { accessKeyForData as _accessKeyForData, effectiveLeadLimit as _effectiveLeadLimit, enforceCarteraLimitData as _enforceCarteraLimitData } from '../../lib/access';
import { searchFoursquare as _searchFoursquare } from '../intel/adapters';
import { genDnaFor as _genDnaFor } from '../sistema/misc';
import { renderNavUser as _renderNavUser } from '../sistema/misc';
import { renderMapMarkers as _renderMapMarkers } from './mapviews';

import { resolveAct } from '../../lib/events';

type _ScanBiz = _BizItem & { recPack?: string[] };

function _renderHero(): void {
  try {
    const f = resolveAct('renderHero');
    if (typeof f === 'function') f();
  } catch { /* sin vista: noop */ }
}

function _renderInsights(): void {
  try {
    const f = resolveAct('renderInsights');
    if (typeof f === 'function') f();
  } catch { /* sin vista: noop */ }
}

function _renderPanel(): void {
  try {
    const f = resolveAct('renderPanel');
    if (typeof f === 'function') f();
  } catch { /* sin vista: noop */ }
}

function _renderTopbar(): void {
  try {
    const f = resolveAct('renderTopbar');
    if (f) f();
  } catch { /* sin vista: noop */ }
}

function _qs(sel: string): HTMLInputElement | null {
  try {
    return typeof document !== 'undefined' ? document.querySelector(sel) as HTMLInputElement | null : null;
  } catch {
    return null;
  }
}

export function zoneLabel(z?: string) {
  try {
    return _zoneLabelOf(z as string);
  } catch {
    return z;
  }
}

export function renderRadarView(): void {

_syncConnFromS();
_syncRadarFromS();
  const rd = _getRadar() || {};
  const srcSel = _qs('#radarSource');
  if (srcSel && srcSel.value !== rd.source) srcSel.value = rd.source || 'auto';

  if (typeof setRadarSourceUI === 'function') setRadarSourceUI();
  if (typeof renderRadarResults === 'function') renderRadarResults();
}

export async function scanFoursquareIntoZone(zone?: string, radiusM?: number): Promise<{ added: number; ids: string[] }> {
  let coords = null;
  try {
coords = _resolveScanCoords(zone);
  } catch (e) {
_safe(e);
  }
_syncRadarFromS();
  const lg0 = (_getRadar() || {}).lastGeo;
  if (!coords && lg0) {
coords = { lat: lg0.lat, lon: lg0.lon };
  }
  if (!coords || coords.lat == null) {
_radarLog('Foursquare: sin coordenadas de zona', 'warn');
    return { added: 0, ids: [] };
  }
  const rows = await _searchFoursquare({ lat: coords.lat, lng: coords.lon, radius: radiusM, query: '', limit: 30, city: zone });
  let added = 0;
  const ids: string[] = [];
_syncBizFromS();
  const seenKeys = new Set(
    (_getBiz() || []).map(function (x) {
      return _canonicalBusinessKey(x) || '';
    }),
  );
  (rows || []).forEach(function (rec: unknown) {
    try {
      const b = _mkBizFromCanonical(rec, zone as string) as _BizItem | null | undefined;
      if (!b || !b.name) return;
      const key = _canonicalBusinessKey(b);
      if (seenKeys.has(key || '')) return;
seenKeys.add(key || '');
_pushBizSlice(b);
added++;
ids.push(b.id as string);
    } catch (e1) {
_safe(e1, 'radar-fsq');
    }
  });
  if (added) {
    
    try {
      const cap = _enforceCarteraLimitData();
      if (cap.trimmed > 0) _toast('Cartera llena (tope ' + cap.limit + '): ' + cap.trimmed + ' no guardados', 'warn');
    } catch (eCap) {
_safe(eCap, 'radar');
    }
_setRadarSlice({ lastAdded: ((_getRadar().lastAdded || [])).concat(ids) });
    try {
_recalc();
    } catch (eR) {
_safe(eR, 'radar');
    }
    try {
_persist();
    } catch (eP) {
_safe(eP, 'radar');
    }
  }
_radarLog('Foursquare · +' + added + ' negocios', added ? 'ok' : 'warn');
  return { added: added, ids: ids };
}

function _safe(e: unknown, ctx = 'radar'): void {
  try {
_safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

function _toast(msg: string, type?: string): void {
  try {
_toastDirect(msg, type);
  } catch {
    /* noop */
  }
}

function _persist(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

export async function scanZone(): Promise<void> {
_syncRadarFromS();
_syncAutoFromS();
_syncConnFromS();
_syncBizFromS();
  if (_getRadar().scanning) {
_toast('Ya hay un barrido en curso', 'warn');
    return;
  }
  const R0 = _getRadar() || {};
  const zone = R0.zone,
radius = Math.min(50000, parseFloat(_qs('#radarRadius')?.value || '5') * 1000);
  if (!zone) {
_toast('Pick a zone: connect a geo source and search a city', 'warn');
    try {
_toggleZoneDd();
    } catch (e) {
_safe(e, 'radar');
    }
    return;
  }
  const srcSel = _qs('#radarSource') ? (_qs('#radarSource') as HTMLInputElement).value : 'auto';
  let depth = _qs('#radarDepth') ? parseInt((_qs('#radarDepth') as HTMLInputElement).value, 10) : 10;
  if (!(depth >= 4)) depth = 16;
  if (depth > _GOOGLE_TYPES.length) depth = _GOOGLE_TYPES.length;
_setRadarSlice({ depth: depth });
  try {
_persist();
  } catch (eD) {
_safe(eD, 'radar');
  }
  if (srcSel === 'google-manual') {
_toast('En modo manual, usa el panel «Captura manual desde Google Maps» de abajo', 'warn');
    return;
  }
  const epk = _accessKeyForData('places');
  const hasGoogle = !!epk;
  const hasFsq = !!_accessKeyForData('foursquare');
  const hasAzure = !!_accessKeyForData('azuremaps');
  const hasOpenmart = !!_accessKeyForData('openmart');
  const hasOutscraper = !!_accessKeyForData('outscraper');
  const useGoogle = srcSel === 'google' || (srcSel === 'auto' && hasGoogle);
  const useOSM = srcSel === 'osm' || srcSel === 'auto';
  const useFsq = srcSel === 'foursquare' || (srcSel === 'auto' && hasFsq);
  const useAzure = srcSel === 'azuremaps' || (srcSel === 'auto' && hasAzure);
  const useOpenmart = srcSel === 'openmart' || (srcSel === 'auto' && hasOpenmart);
  const useOutscraper = srcSel === 'outscraper' || (srcSel === 'auto' && hasOutscraper);
  if (srcSel === 'google' && !hasGoogle) {
_toast('Conecta Google Places (personal o clave global del admin)', 'warn');
    return;
  }
  if (!hasGoogle && useOSM) {
_toast('Sin Google Places: solo OSM (a menudo bloqueado por CORS en localhost). Recomendado: Connections → key Places.', 'warn');
  }
  if (srcSel === 'foursquare' && !hasFsq) {
_toast('Conecta Foursquare en Connections', 'warn');
    return;
  }
  if (srcSel === 'azuremaps' && !hasAzure) {
_toast('Conecta Azure Maps en Connections · 3·Datos', 'warn');
    return;
  }
  if (srcSel === 'openmart' && !hasOpenmart) {
_toast('Conecta Openmart en Connections · 3·Datos', 'warn');
    return;
  }
  if (srcSel === 'outscraper' && !hasOutscraper) {
_toast('Conecta Outscraper en Connections · 3·Datos', 'warn');
    return;
  }
_setRadarSlice({ scanning: true, stop: false });
  
  try {
    const ls: string[] = [];
    if (useGoogle) ls.push('google');
    if (useOSM) ls.push('osm');
    if (useFsq) ls.push('foursquare');
    if (useAzure) ls.push('azuremaps');
    if (useOpenmart) ls.push('openmart');
    if (useOutscraper) ls.push('outscraper');
_setRadarSlice({ lastSrc: ls });
  } catch (eLS) {
_safe(eLS, 'radar');
  }
  try {
    let jobId = null;
    try {
jobId = _jobStartDirect('Radar · scan', { view: 'radar' });
_setRadarSlice({ _jobId: jobId });
    } catch (eJ0) {
_safe(eJ0, 'radar');
    }
    try {
      const ac = _getRadar()._ac;
      if (ac) ac.abort();
    } catch (e0) {
_safe(e0, 'radar');
    }
_setRadarSlice({ _ac: typeof AbortController !== 'undefined' ? new AbortController() : null });
    const wrap = _qs('#radarWrap');
    if (wrap) wrap.classList.add('scanning');

setScanUiSlice({ badge: 'SCANNING', btnText: 'Scanning…', btnDis: true, stopDis: false, stopHid: false, title: 'Scanning…', hint: 'Fetching places for the selected zone', done: '0/0', pct: 5, loadOn: true });
    let added = 0;
    const newIds: string[] = [];
    let stopped = false;
    const jp = _jobProgressDirect;

    let knownCity = null;
    try {

knownCity = _cityGet(zone);
    } catch {
knownCity = _cityGet(zone);
    }
    if (!knownCity) {
      try {
_radarLog('Resolving coordinates · ' + zone + '…');
        await ensureHubsDirect([zone], '');
      } catch {
_radarLog('Geocode failed · ' + zone, 'warn');
      }
    }
_radarLog('Sweep iniciado · zona ' + zone + ' · radio ' + radius / 1000 + ' km · fuente ' + (useGoogle && useOSM ? 'Google+OSM' : useGoogle ? 'Google Places' : 'OpenStreetMap'));
    const r = (await scanOneZoneDirect(zone, radius, useGoogle, useOSM, depth, (done: number, total: number) => {

setScanUiSlice({ done: done + '/' + total, pct: 10 + (done / Math.max(1, total)) * 55 });
      try {
        if (jobId && jp) jp(jobId, Math.min(90, 10 + Math.round((done / Math.max(1, total)) * 75)), done + '/' + total);
      } catch (eJp3) {
_safe(eJp3, 'radar');
      }
    })) as { added?: number; newIds?: string[]; detail?: string };
added += r.added as number;
newIds.push(...(r.newIds as string[]));
    if (_getRadar().stop) stopped = true;

setScanUiSlice({ pct: stopped ? 40 : 95 });
_setRadarSlice({ lastAdded: newIds });
_recalc();
    let protos = 0,
sent = 0;
_syncAutoFromS();
_syncBizFromS();
    const biz: _BizItem[] = _getBiz() || [];
    if ((_getAuto() || {}).on && !stopped) {
      if ((_getAuto() || {}).doProto !== false) {
        for (const b of biz) {
          if (protos >= 3) break;
          if ((b.phone || b.email) && !(b.website || b.web) && (b.reviews || 0) >= ((_getAuto() || {}).threshold || 0) && !b.prototype) {
b.prototype = (b.rating ?? 0) >= 4.5 ? 'Editorial' : 'Líquido';
            if (!b.dna) {
              try {
_genDnaFor(b);
              } catch (e) {
_safe(e, 'radar');
              }
            }
protos++;
autoLogDirect('Prototipo ' + b.prototype + ' · ' + String(b.name), 'hi');
          }
        }
        try {
_touchBizSlice();
        } catch {
          /* noop */
        }
_setAutoSlice({ protos: ((_getAuto().protos || 0) as number) + protos });
      }
      const A2 = _getAuto() || {};
      if (A2.doSend !== false) {
        
        const cycCap = _effectiveLeadLimit('maxPerCycle');
        if ((A2.perCycle || 20) > cycCap) _toast('Tope de tu rol/usuario: ' + cycCap + ' por ciclo', 'warn');
        const hotList: _ScanBiz[] = biz
          .filter(
            (b) =>
              (b.phone || b.email) &&
              !(b.website || b.web) &&
              (b.reviews || 0) >= Math.min(95, (A2.threshold || 0) + 10) &&
              (b.stage === 'nuevo' || b.stage === 'contactado'),
          )
          .slice(0, Math.min(A2.perCycle || 20, cycCap));
        for (const b of hotList) {
          const packIds = (_suggest(b as _SuggestBiz) || []).map(function (s) {
            return s[0];
          }).slice(0, 3);
b.recPack = packIds;
          const rr = (await autoDispatchLeadDirect(b, { packIds: packIds, channel: (_getAuto() || {}).channel || 'wa' })) as { ok?: boolean; via?: string; status?: string; comercial?: { name?: string } | null };
sent++;
autoLogDirect((rr.ok ? '' : '·') + ' ' + String(b.name) + ' → ' + rr.via + ' · ' + rr.status + (rr.comercial ? ' · ' + rr.comercial.name : ''), rr.ok ? 'ok' : 'hi');
        }
        try {
_touchBizSlice();
        } catch {
          /* noop */
        }
_setAutoSlice({ sent: ((_getAuto().sent || 0) as number) + sent });
      }
_setAutoSlice({ cycles: ((_getAuto().cycles || 0) as number) + 1 });
autoLogDirect('Ciclo piloto #' + _getAuto().cycles + ' · +' + added + ' leads · ' + protos + ' prototipos · ' + sent + ' contactos', 'ok');
    }
    if (useFsq && !stopped) {
      try {
        if (jobId && jp) jp(jobId, 92, 'Foursquare…');
        const fsq = await scanFoursquareIntoZone(zone, radius);
added += (fsq && fsq.added) || 0;
      } catch (eFsq) {
_radarLog('Foursquare: ' + (errTextH(eFsq)), 'warn');
      }
    }
    if ((useAzure || useOpenmart || useOutscraper) && !stopped) {
      let extra: { added: number; ids?: string[] } | 0 = 0;
      if (useAzure) {
        try {
          if (jobId && jp) jp(jobId, 93, 'Azure Maps…');
extra = await _scanAzureIntoZone(zone, radius);
added += (extra && extra.added) || 0;
        } catch (eAz) {
_radarLog('Azure Maps: ' + (errTextH(eAz)), 'warn');
        }
      }
      if (useOpenmart) {
        try {
          if (jobId && jp) jp(jobId, 94, 'Openmart…');
extra = await _scanOpenmartIntoZone(zone);
added += (extra && extra.added) || 0;
        } catch (eOm) {
_radarLog('Openmart: ' + (errTextH(eOm)), 'warn');
        }
      }
      if (useOutscraper) {
        try {
          if (jobId && jp) jp(jobId, 95, 'Outscraper…');
extra = await _scanOutscraperIntoZone(zone);
added += (extra && extra.added) || 0;
        } catch (eOs) {
_radarLog('Outscraper: ' + (errTextH(eOs)), 'warn');
        }
      }
    }
    try {
      const jid = _getRadar()._jobId;
      if (jid) _jobDoneDirect(String(jid), stopped ? 'parado · +' + added : '+' + added + ' negocios');
      else if (jid && stopped) _jobFailDirect(String(jid), 'parado');
_setRadarSlice({ _jobId: null });
    } catch (eJ) {
_safe(eJ, 'radar');
    }
    if (wrap) wrap.classList.remove('scanning');

setScanUiSlice({ badge: 'STANDBY', btnText: 'Scan zone', btnDis: false, stopDis: true, stopHid: true, title: 'Done', hint: 'Idle — configure zone and press Scan', loadOn: false });
_persist();

    try {
_recalc();
    } catch (e) {
_safe(e, 'radar');
    }
    try {
_renderTopbar();
    } catch (e) {
_safe(e, 'radar');
    }
    try {
_renderNavUser();
    } catch (e) {
_safe(e, 'radar');
    }
    try {
      if (_getView() === 'mapa') _renderMapMarkers();
      else renderRadarView();
    } catch (e) {
_safe(e, 'radar');
    }
renderRadarResults();
    if (_getView() === 'auto') renderAutoDirect();
    if (_getView() === 'panel') {
_renderHero();
_renderInsights();
_renderPanel();
    }
    try {
      const cap = _enforceCarteraLimitData();
      if (cap.trimmed > 0) _toast('Cartera llena (tope ' + cap.limit + '): ' + cap.trimmed + ' no guardados', 'warn');
    } catch (eCap) {
_safe(eCap, 'radar');
    }
    if (stopped) _toast('Radar stopped · +' + added + ' businesses saved');
    else if (added === 0) {
      
      const det = String((r && r.detail) || '');
      const osmDead = det.indexOf('sin respuesta') >= 0;
      const yaVistos = det.indexOf('ya vistos') >= 0;
      const hubo = /\+?\d+ de \d+/.test(det);
      let msg = (hubo ? '0 nuevos en ' : '0 resultados en ') + zoneLabel(zone) + (det ? ' · ' + det : '');
      if (yaVistos) {
        msg += '. Los negocios encontrados ya estaban en la Cartera o en Leads.';
      } else if (osmDead) {
        msg += '. Overpass (OSM) no respondió (mirrors saturados o bloqueados).';
      } else if (!hasGoogle) {
        msg += '. Sin clave de Google Places el barrido depende solo de OSM.';
      } else {
        msg += '. Ningún negocio de la zona tiene vía real de contacto (teléfono, email o web).';
      }
      if (!hasGoogle) msg += ' Conecta Google Places en Conexiones para barrer con datos de contacto.';
      _toast(msg, 'warn');
    }
    else _toast('Radar: +' + added + ' negocios nuevos para revisar (Leads)' + (r && r.detail ? ' · ' + r.detail : '') + ((_getAuto() || {}).on ? ' · piloto procesó ' + sent + ' propuestas en cola' : ''));
    
    try {
      _auditServerFire('scan', 'Radar ' + zoneLabel(zone) + ' · +' + added + ' nuevos' + (stopped ? ' · detenido' : ''));
    } catch { /* noop */ }
  } finally {

_setRadarSlice({ scanning: false, stop: false, _ac: null });
_setAutoSlice({ running: false });

    try {
setScanUiSlice({ badge: 'STANDBY', btnText: 'Scan zone', btnDis: false, stopDis: true, stopHid: true, loadOn: false });
    } catch (eB) {
_safe(eB, 'radar');
    }
    try {
      const rw = _qs('#radarWrap');
      if (rw) rw.classList.remove('scanning');
    } catch (eRw) {
_safe(eRw, 'radar');
    }
  }
}

export function setRadarSourceUI(): void {
  const srcEl = _qs('#radarSource');
  const src = srcEl ? srcEl.value : 'auto';
_setRadarSlice({ source: src });
  const manual = src === 'google-manual';

  if (manual && !_cityGet(_getRadar().zone)) {
_toast('Manual capture: pick a specific city first', 'warn');
  }
  const mc = _qs('#manualCard');
  if (mc) mc.hidden = !manual;
  const dr = _qs('#radarDepthRow');
  if (dr) dr.hidden = manual;
  const btn = _qs('#btnScan');
  if (btn) btn.hidden = manual;
_persist();
}
