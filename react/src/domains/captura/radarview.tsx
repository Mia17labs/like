import { useEffect } from 'react';
import { useZone } from '../../store/slices/zone';
import { ScanPanel, RadiusSlider, DepthSlider, SectorSelect, SelectiveTypes } from './radar-scanpanel';
import { useScanUi } from '../../store/slices/scanUi';
import { RTOOLS, RTOOL_LBL, ZSCOPES, ZSORTS } from './radarview-meta';
import type { ActName } from '../../lib/actNames';
export { RTOOLS, RTOOL_LBL, ZSCOPES, ZSORTS };

import { useView } from '../../store/slices/view';

import { useBiz } from '../../store/slices/biz';
import { useRadar } from '../../store/slices/radar';
import { useConn } from '../../store/slices/conn';
import { accessKeyForData as accessKeyForDataDirect } from '../../lib/access';

import { getZone } from '../../store/slices/zone';
import { useMapCountry } from '../../store/slices/mapCountry';
import { useMarket } from '../../store/slices/market';

import { setRadarToolSlice, useRadarTool } from '../../store/slices/misc';

import { useRadarLogView } from '../../store/slices/misc';
import { LogRow } from '../sistema/misc';

import { appLocale } from '../../lib/dom';
function radarLogRows(v: unknown): { time: string; msg: string; cls: string }[] {
  if (!Array.isArray(v)) return [];
  const out: { time: string; msg: string; cls: string }[] = [];
  for (const r of v) {
    if (!r || typeof r !== 'object') continue;
    const m = r as { time?: unknown; msg?: unknown; cls?: unknown };
out.push({ time: typeof m.time === 'string' ? m.time : '', msg: typeof m.msg === 'string' ? m.msg : '', cls: typeof m.cls === 'string' ? m.cls : '' });
  }
  return out;
}

import { RadarFinderResults, type FinderRow, type RadarBoxState, type RadarFinderState } from './finder';
import { ToolRowItem, radarBoxText, type ToolRow, KeyHint } from './radar';

import { radarResultItems, RadarResultsCard, srcLabelText } from './radar-results';
import { useRadarClfView } from '../../store/slices/misc';
import { useRadarClfStatus } from '../../store/slices/misc';
function validToolRows(v: unknown): ToolRow[] {
  if (!Array.isArray(v)) return [];
  return v.filter((r): r is ToolRow => !!r && typeof r === 'object');
}
function validFinderRows(v: unknown): FinderRow[] {
  if (!Array.isArray(v)) return [];
  return v.filter((r): r is FinderRow => !!r && typeof r === 'object');
}
function radarBoxViewState(v: unknown): RadarBoxState | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as { kind?: unknown; text?: unknown; tool?: unknown; message?: unknown; rows?: unknown; state?: unknown };
  if (s.kind === 'clear') return { kind: 'clear' };
  if (s.kind === 'searching') return { kind: 'searching' };
  if (s.kind === 'message' && typeof s.text === 'string') return { kind: 'message', text: s.text };
  if (s.kind === 'tool-missing' && typeof s.tool === 'string') return { kind: 'tool-missing', tool: s.tool };
  if (s.kind === 'error') return { kind: 'error', message: typeof s.message === 'string' ? s.message : '' };
  if (s.kind === 'toolrows') return { kind: 'toolrows', rows: validToolRows(s.rows) };
  if (s.kind === 'finder-results' && s.state && typeof s.state === 'object') {
    const f = s.state as Partial<RadarFinderState>;
    if (f.kind === 'searching') return { kind: 'finder-results', state: { kind: 'searching' } };
    if (f.kind === 'error') return { kind: 'finder-results', state: { kind: 'error', message: typeof f.message === 'string' ? f.message : '' } };
    if (f.kind === 'results') return { kind: 'finder-results', state: { kind: 'results', rows: validFinderRows(f.rows) } };
  }

  if (s.kind === 'results') return { kind: 'finder-results', state: { kind: 'results', rows: validFinderRows(s.rows) } };
  return null;
}
function RadarClfResultsView(): React.JSX.Element {
  const st = radarBoxViewState(useRadarClfView());
  if (!st) return <></>;
  if (st.kind === 'finder-results') return <RadarFinderResults state={st.state} />;
  if (st.kind === 'toolrows') {
    if (!st.rows.length) return <p className="empty">{radarBoxText({ kind: 'message', text: 'No results.' })}</p>;
    return <>{(st.rows as ToolRow[]).map((x, i) => <ToolRowItem key={i} r={x} />)}</>;
  }
  if (st.kind === 'searching') return <RadarFinderResults state={{ kind: 'searching' }} />;
  if (st.kind === 'error') return <RadarFinderResults state={{ kind: 'error', message: st.message }} />;
  if (st.kind === 'clear') return <></>;
  return <p className="empty">{radarBoxText(st)}</p>;
}
import { isHotBiz } from '../sistema/bizpred';

import { callHelpToggle } from '../sistema/help';

import { ManualCatOptions } from '../sistema/team';
import { manualCatOpts } from '../sistema/team-run';

import { autoLocateZone } from './gps-locate';

import { cityGet } from './city-parts';
import { toggleZoneDd, ZoneSide, ZoneBoxView } from './zonefan';
import type { SideData, ZoneBox, GeoPanelData, ZoneRow } from './zone-types';

import { useZoneSideView, useZoneBoxView, useKeyHintsView } from '../../store/slices/misc';
function zoneSideState(v: unknown): SideData | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.recentN !== 'number' || typeof o.hitsN !== 'number' || typeof o.savedN !== 'number' ||
    typeof o.anySrc !== 'boolean' || typeof o.activeCc !== 'string' || !Array.isArray(o.countries)) return null;
  return {
recentN: o.recentN, hitsN: o.hitsN, savedN: o.savedN, anySrc: o.anySrc, activeCc: o.activeCc,
countries: o.countries.filter((c): c is SideData['countries'][number] => !!c && typeof c === 'object'),
  };
}
function zoneBoxState(v: unknown): ZoneBox | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; panel?: unknown; title?: unknown; sub?: unknown; rows?: unknown; label?: unknown; message?: unknown };
  if (o.kind === 'src' && o.panel && typeof o.panel === 'object') return { kind: 'src', panel: o.panel as GeoPanelData };
  if (o.kind === 'empty' && typeof o.title === 'string' && typeof o.sub === 'string') return { kind: 'empty', title: o.title, sub: o.sub };
  if (o.kind === 'rows' && Array.isArray(o.rows)) return { kind: 'rows', rows: o.rows.filter((r): r is ZoneRow => !!r && typeof r === 'object') };
  if (o.kind === 'searching' && typeof o.label === 'string') return { kind: 'searching', label: o.label };
  if (o.kind === 'search-error' && typeof o.message === 'string') return { kind: 'search-error', message: o.message };
  return null;
}
function keyHintsState(v: unknown): string[] | null {
  if (!Array.isArray(v)) return null;
  return v.filter((b): b is string => typeof b === 'string');
}

import { uiCompetenciaZona, CompetenciaCard } from '../intel/intel';

import { useCompetenciaView } from '../../store/slices/misc';
function competenciaState(v: unknown): { count: number; zone: string; radiusM: number; minRating: number } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { count?: unknown; zone?: unknown; radiusM?: unknown; minRating?: unknown };
  if (typeof o.count !== 'number' || typeof o.zone !== 'string' || typeof o.radiusM !== 'number' || typeof o.minRating !== 'number') return null;
  return { count: o.count, zone: o.zone, radiusM: o.radiusM, minRating: o.minRating };
}

import { resolveAct } from '../../lib/events';
function callGeo(name: ActName, ...args: unknown[]): void {
  try {

        if (name === 'autoLocateZone') {
          void autoLocateZone(...(args as [Event?]));
          return;
    }

    if (name === 'toggleZoneDd') {
      (toggleZoneDd)(...args);
      return;
    }
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

function fmtStat(n: number | null): string {
  try {

    const loc = appLocale();
    return n != null ? new Intl.NumberFormat(loc).format(Math.round(n)) : 'N/D';
  } catch {
    return String(Math.round(n || 0));
  }
}

function radarZoneLabel(z: string) {
  try {

    const hit = cityGet(z);
    if (hit) {
      const cc = hit[0];
      return cc ? z + ' · ' + cc : z;
    }
  } catch {
    /* noop */
  }
  return z;
}

export function RadarView(): React.JSX.Element {
  const view = useView();
  const biz = useBiz();
  const radar = useRadar();
  const conn = useConn();

  const radarItems = radarResultItems(radar);
  const radarDir = ((radar as { resultsSortDir?: unknown }).resultsSortDir === 'asc' ? 'asc' : 'desc') as 'asc' | 'desc';
  const mapCountry: string = useMapCountry();
  const market: string = useMarket();
  const rtool = useRadarTool() || 'places';

  const rlog = radarLogRows(useRadarLogView()).slice().reverse();

  const competencia = competenciaState(useCompetenciaView());

  const zoneSideV = useZoneSideView();
  const zoneBoxV = useZoneBoxView();
  const zoneSide = zoneSideState(zoneSideV);
  const zoneBox = zoneBoxState(zoneBoxV);
  const keyHints = keyHintsState(useKeyHintsView());

  const clfStatus = useRadarClfStatus();

  const zscopeNow = getZone().scope || 'all';
  const zsortNow = getZone().sort || 'name';

  const zoneUi = useZone();
useEffect(() => {
    try {
      const p = document.getElementById('radarZonePanel') as HTMLElement | null;
      if (p) {
p.classList.toggle('is-open', zoneUi.open);
p.hidden = !zoneUi.open;
      }
    } catch {
      /* noop */
    }
    if (zoneUi.open) {

      try {
        (document.getElementById('radarZoneSearch') as HTMLInputElement | null)?.focus();
      } catch {
        /* noop */
      }
    }
    return undefined;
  }, [zoneUi.open]);

  const m = mapCountry && mapCountry !== 'ALL' ? mapCountry : market && market !== 'ALL' ? market : 'ALL';
  const list = m === 'ALL' ? biz.slice() : biz.filter((b) => b && b.country === m);
  const high = list.filter((b) => isHotBiz(b)).length;

  const noRev = list.filter((b) => Number(b.reviews) < 5).length;
  const withPhone = list.filter((b) => !!b.phone).length;
  const rated = list.filter((b) => b.rating != null && b.rating > 0);
  const avg10 = rated.length ? Math.round(rated.reduce((a, b) => a + (b.rating ?? 0), 0) / rated.length * 10) / 10 : null;
  const avg1 = rated.length ? (rated.reduce((a, b) => a + (b.rating ?? 0), 0) / rated.length).toFixed(1) : null;
  
  let hasGoogle = false;
  try {
hasGoogle = !!accessKeyForDataDirect('places');
  } catch {
hasGoogle = !!(conn && conn.google && String(conn.google).trim());
  }
  const depth = (radar && radar.depth) || 10;
  const sourceSub = hasGoogle
? 'Consulta real a Google Places (New) sobre ~' + depth + ' categorías de negocio, con respaldo de OpenStreetMap y fuentes aditivas (Azure/Openmart/Outscraper si hay key). Trae reseñas, valoración, teléfono y estado real.'
: 'Consulta real a Overpass (OpenStreetMap). Conecta tu API Key de Google Places en «Conecta todo» para muchos más negocios y datos reales (reseñas, valoración, teléfono).';
  const descText = hasGoogle
? 'Barrido en vivo sobre Google Places y OpenStreetMap: detecta negocios reales sin web en la zona elegida y los vuelca a tu cartera con datos reales.'
: 'Barrido en vivo sobre OpenStreetMap: detecta comercios reales sin etiqueta «website» en la zona elegida. Conecta Google Places para mejorar mucho la detección.';
  return (
    <section className={view === 'radar' ? 'view active' : 'view'} id="view-radar">
<div className="view-head">
<h2>
Radar{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="radar"
data-help-key="radar"
aria-label="Ayuda: Radar"
aria-expanded="false"
          >
?
          </button>
</h2>
<p id="radarDesc">{descText}</p>
</div>
<div className="radar-layout">
<div className="radar-visual card" id="radarWrap">
<div className="radar-stage">
<div className="radar">
<div className="radar-ring r1"></div>
<div className="radar-ring r2"></div>
<div className="radar-ring r3"></div>
<div className="radar-cross"></div>
<div className="radar-core"></div>
<div className="sweep"></div>
<div id="radarBlips"></div>
</div>
<div className="radar-live" id="radarLiveBadge">
{useScanUi().badge}
</div>
</div>
<div className="radar-stats">
<div className="rstat">
<b id="radDetected">{fmtStat(list.length)}</b>
<span>Detected</span>
</div>
<div className="rstat">
<b id="radPriority">{fmtStat(high)}</b>
<span>High priority</span>
</div>
<div className="rstat">
<b id="radAvg">{fmtStat(avg10) + (avg10 != null ? '★' : '')}</b>
<span>Valoración media</span>
</div>
<div className="rstat">
<b id="radNoSig">{fmtStat(noRev)}</b>
<span>No reviews</span>
</div>
<div className="rstat">
<b id="radWithPhone">{fmtStat(withPhone)}</b>
<span>With phone</span>
</div>
<div className="rstat">
<b id="radAvgRating">{avg1 ?? 'N/D'}</b>
<span>Avg. rating</span>
</div>
</div>
<div className="log-scroll u-w100" id="radarLog">
{rlog.map((r, i) => (
              <div key={i} className={r.cls || undefined}>
<LogRow time={r.time} msg={r.msg} />
</div>
            ))}
</div>
</div>
<div>
<div className="card card-pad radar-ctrl u-mb16">
<div className="card-title">Scan parameters</div>
<button
type="button"
className="btn btn-mini u-mb10"
onClick={() => uiCompetenciaZona()}
title="Places Aggregate · densidad real de negocios en la zona (misma key Google)"
            >
Presión competitiva de la zona
            </button>
<div className="dim small u-m-4010" id="competenciaPanel" hidden>{competencia ? <CompetenciaCard c={competencia} /> : null}</div>
<div className="card-sub" id="radarSourceSub">
{sourceSub}
</div>

<div className="prop-field">
<label>
Zone · <span id="zoneLabel">{radarZoneLabel((radar && radar.zone) as string)}</span>
</label>
<div className="zone-dd" id="radarZoneDd">
<div className="zone-dd-row">
<button type="button" className="zone-dd-btn input" id="radarZoneBtn" onClick={(e) => callGeo('toggleZoneDd', e)}>
<span id="radarZoneBtnText">{zoneUi.btnLabel || 'Search zone / city'}</span>
<span className="lang-dd-caret">▾</span>
</button>
<button
type="button"
className="city-act city-act-loc"
id="btnZoneLocateOuter"
title="Auto-locate"
aria-label="Auto-localizar"
disabled={zoneUi.locateBusy === true}
onClick={(e) => callGeo('autoLocateZone', e)}
                  >
<svg className="ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" />
<circle cx="12" cy="11" r="2" />
</svg>
</button>
<button
type="button"
className="city-act city-act-search"
title="Open map search"
aria-label="Abrir búsqueda en mapa"
onClick={(e) => callGeo('toggleZoneDd', e)}
                  >
<svg className="ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
<circle cx="11" cy="11" r="7" />
<path d="m21 21-4.3-4.3" />
</svg>
</button>
</div>
<div className="zone-dd-panel zone-fan" id="radarZonePanel" hidden>
<div className="zfan-head">
<div className="zfan-head-row">
<div className="zfan-title">Choose zone</div>
<button type="button" className="zfan-close" data-act="closeZoneDd" title="Close" aria-label="Cerrar">
✕
                      </button>
</div>
<div className="zfan-search-wrap">
<svg className="zfan-search-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
<circle cx="11" cy="11" r="7" />
<path d="M20 20l-3-3" />
</svg>
<input
type="search"
id="radarZoneSearch"
className="zfan-search-input"
placeholder="Search: spain, madrid, italy, hubs…"
autoComplete="off"
data-input-act="debounceFilterRadarZones"
data-input-value
aria-label="Search: spain, madrid, italy, hubs…"
                      />
</div>
<div className="zfan-filters" id="radarZoneFilters">
{ZSCOPES.map((z) => (
                        <button
key={z.v}
type="button"
className={'zfan-chip' + (z.v === zscopeNow ? ' on' : '')}
data-zscope={z.v}
data-act="setZoneScope"
data-arg-this
                        >
{z.label}
</button>
                      ))}
</div>
<div className="zfan-filters zfan-filters-2" id="radarZoneSort">
{ZSORTS.map((z) => (
                        <button
key={z.v}
type="button"
className={'zfan-chip' + (z.v === zsortNow ? ' on' : '')}
data-zsort={z.v}
data-act="setZoneSort"
data-arg-this
                        >
{z.label}
</button>
                      ))}
<button
type="button"
className="zfan-chip zfan-chip-locate"
id="btnZoneLocate"
data-act="autoLocateZone"
data-arg-event
disabled={zoneUi.locateBusy === true}
                      >
<svg className="ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" />
<circle cx="12" cy="11" r="2" />
</svg>{' '}
{zoneUi.locateBusy === true ? 'Locating…' : 'Auto-locate'}
</button>
</div>
</div>
<div className="zfan-body">
<div className="zfan-side-wrap">
<div className="zfan-side-label">Countries</div>
<div id="radarZoneSide" className="zfan-side">{zoneSide ? <ZoneSide d={zoneSide} /> : null}</div>
</div>
<div className="zfan-main">
<div id="radarZoneList" className="zfan-list">{zoneBox ? <ZoneBoxView state={zoneBox} /> : null}</div>
</div>
</div>
<div className="zfan-foot">
<span id="radarZoneCount">{zoneUi.count}</span>
<button type="button" className="btn btn-mini" data-act="closeZoneDd">
Done
                    </button>
</div>
<input type="hidden" id="radarZone" defaultValue="" />
</div>
<p className="zone-map-help">
Auto-locate = GPS of this device. Search = Open-Meteo + OSM (free).{' '}
<button type="button" className="linkish" onClick={() => callGeo('openMapConnections')}>
Google Places → Connections
                  </button>
</p>
</div>
</div>

<div className="radar-sliders">
<RadiusSlider />
<DepthSlider />
<SectorSelect />
<SelectiveTypes />
</div>
<p className="dim small u-m600">Cuantas más categorías elijas, más tardará la búsqueda.</p>

<div className="prop-field">
<label htmlFor="radarSource">Source</label>
<select id="radarSource" className="input" data-change-act="setRadarSourceUI" defaultValue="auto">
<option value="auto">Automatic · Google + OSM + Azure/Openmart/Outscraper (si key)</option>
<option value="google">Google Places only</option>
<option value="osm">OpenStreetMap only</option>
<option value="foursquare">Foursquare only</option>
<option value="azuremaps">Azure Maps POI only</option>
<option value="openmart">Openmart only</option>
<option value="outscraper">Outscraper (Maps a escala) only</option>
<option value="google-manual">Google Maps manual (no API)</option>
</select>
</div>

<ScanPanel />
<div className="dim small u-mt10" id="radarSourceLabel">
FUENTE <b>{srcLabelText(radar, hasGoogle)}</b>
</div>
</div>

<div className="card card-pad rtool-card u-mb16">
<div className="card-title">Search tools</div>
<div className="card-sub">
Places · Apollo · Hunter · Stack · firmographics. Keys from <b>Connections</b>. Results can go straight
              to portfolio.
            </div>
<div className="radar-tool-tabs" id="radarToolTabs" role="group" aria-label="Fuentes de búsqueda">
{RTOOLS.map((t) => (
                <button
key={t}
type="button"
className={'scanx-tab' + (t === rtool ? ' on' : '')}
data-rtool={t}
aria-pressed={t === rtool}
data-act="setRadarTool"
data-arg={t}
data-arg-this
onClick={() => setRadarToolSlice(t)}
                >
{RTOOL_LBL[t]}
</button>
              ))}
</div>
<div className="rtool-opts" id="rtoolOpts">
<div className="rtool-opt-row" data-for="places" hidden={rtool !== 'places'}>
<select id="rtoolPlacesType" className="input" title="Business type" aria-label="Tipo de negocio" defaultValue="">
<option value="">Any type</option>
<option value="restaurant">Restaurant</option>
<option value="cafe">Cafe</option>
<option value="beauty_salon">Beauty / salon</option>
<option value="hair_care">Hair</option>
<option value="dentist">Dentist</option>
<option value="lawyer">Lawyer</option>
<option value="gym">Gym</option>
<option value="store">Store</option>
<option value="lodging">Hotel</option>
<option value="car_repair">Auto</option>
<option value="real_estate_agency">Real estate</option>
</select>
<select id="rtoolPlacesLimit" className="input" title="Max results" aria-label="Máximo de resultados" defaultValue="12">
<option value="8">8 results</option>
<option value="12">12 results</option>
<option value="20">20 results</option>
</select>
<select id="rtoolPlacesOpen" className="input" title="Open now" aria-label="Horario" defaultValue="">
<option value="">Any hours</option>
<option value="1">Open now</option>
</select>
<select id="rtoolPlacesMinRate" className="input" title="Min rating" aria-label="Valoración mínima" defaultValue="0">
<option value="0">Any rating</option>
<option value="3.5">★ ≥ 3.5</option>
<option value="4">★ ≥ 4.0</option>
<option value="4.5">★ ≥ 4.5</option>
</select>
</div>
<div className="rtool-opt-row" data-for="apollo" hidden={rtool !== 'apollo'}>
<select id="rtoolApolloMode" className="input" defaultValue="org">
<option value="org">Companies</option>
<option value="mixed">Mixed search</option>
</select>
<input type="text" id="rtoolApolloLoc" className="input" placeholder="Location (optional)" aria-label="Location (optional)" />
</div>
<div className="rtool-opt-row" data-for="email" hidden={rtool !== 'email'}>
<input type="text" id="rtoolEmailPerson" className="input" placeholder="Person name (optional)" aria-label="Person name (optional)" />
<select id="rtoolEmailProv" className="input" defaultValue="auto">
<option value="auto">Auto Hunter → Anymail</option>
<option value="hunter">Hunter only</option>
<option value="anymail">Anymail only</option>
</select>
<select id="rtoolEmailLimit" className="input" defaultValue="15">
<option value="10">10 emails</option>
<option value="15">15 emails</option>
<option value="25">25 emails</option>
</select>
<select id="rtoolEmailDept" className="input" defaultValue="">
<option value="">Any department</option>
<option value="executive">Executive</option>
<option value="it">IT</option>
<option value="marketing">Marketing</option>
<option value="sales">Sales</option>
</select>
</div>
<div className="rtool-opt-row" data-for="tech" hidden={rtool !== 'tech'}>
<select id="rtoolTechProv" className="input" defaultValue="auto">
<option value="auto">Wappalyzer → BuiltWith</option>
<option value="wappalyzer">Wappalyzer</option>
<option value="builtwith">BuiltWith</option>
</select>
</div>
<div className="rtool-opt-row" data-for="firm" hidden={rtool !== 'firm'}>
<select id="rtoolFirmProv" className="input" defaultValue="auto">
<option value="auto">Apollo → Clearbit</option>
<option value="apollo">Apollo</option>
<option value="clearbit">Clearbit</option>
</select>
</div>
<div className="rtool-opt-row" data-for="people" hidden={rtool !== 'people'}>
<input type="text" id="rtoolPeopleTitle" className="input" placeholder="Title (CEO, Marketing…)" aria-label="Title (CEO, Marketing…)" />
<input type="text" id="rtoolPeopleCo" className="input" placeholder="Company / domain" aria-label="Company / domain" />
</div>
<div className="rtool-opt-row" data-for="cartera" hidden={rtool !== 'cartera'}>
<select id="rtoolPortMin" className="input" defaultValue="0">
<option value="0">Any reviews</option>
<option value="10">≥ 10 reseñas</option>
<option value="25">≥ 25 reseñas</option>
<option value="50">≥ 50 reseñas</option>
</select>
<select id="rtoolPortSort" className="input" defaultValue="prob">
<option value="prob">Sort by reviews</option>
<option value="name">Sort by name</option>
<option value="city">Sort by city</option>
</select>
</div>
</div>
<div className="clf-row rtool-query-row">
<input
type="text"
id="radarClfQuery"
className="input"
placeholder="dentist Madrid…"
data-enter-act="runRadarToolSearch"
data-enter-stop
aria-label="dentist Madrid…"
              />
<select id="radarClfSource" className="input" hidden defaultValue="places">
<option value="places">Places</option>
<option value="apollo">Apollo</option>
<option value="cartera">Portfolio</option>
<option value="all">All</option>
</select>
<button type="button" className="btn btn-primary" data-act="runRadarToolSearch">
Search
              </button>
<button type="button" className="btn btn-mini" data-act="radarToolClear" title="Clear results">
Clear
              </button>
</div>
<div className="rtool-meta">
<p className="dim small" id="radarClfStatus">
{clfStatus || 'Places · local businesses · add to portfolio'}
</p>
<div className="rtool-keys" id="rtoolKeysHint">{keyHints ? <>{keyHints.map((b, i) => <KeyHint key={i} b={b} />)}</> : null}</div>
</div>
<div id="radarClfResults" className="clf-results rtool-results"><RadarClfResultsView /></div>
</div>

<div className="card card-pad u-mb16" id="manualCard" hidden>
<div className="card-title">Manual capture from Google Maps</div>
<div className="card-sub">
Without API: we open Google Maps search in a new tab. Copy name, phone, rating y nº de reseñas de cada
              negocio sin web, y pégalos aquí para sumarlos a tu Portfolio con los mismos campos que el resto.
            </div>
<div className="grid g2">
<div className="prop-field u-m0">
<label htmlFor="manualCat">Category to search</label>
<select id="manualCat" className="input"><ManualCatOptions opts={manualCatOpts()} /></select>
</div>
<div className="u-frow-end">
<button type="button" className="btn u-w100" id="btnOpenGmaps">
Abrir Google Maps ↗
                </button>
</div>
<div className="prop-field u-m0">
<label htmlFor="manName">Business name</label>
<input type="text" id="manName" className="input" placeholder="Nombre exacto" aria-label="Nombre exacto" />
</div>
<div className="prop-field u-m0">
<label htmlFor="manPhone">Teléfono (opcional)</label>
<input type="text" id="manPhone" className="input" placeholder="+34..." aria-label="+34..." />
</div>
<div className="prop-field u-m0">
<label htmlFor="manAddress">Dirección (opcional · se valida con Address Validation)</label>
<input type="text" id="manAddress" className="input" placeholder="Calle 1, Ciudad" aria-label="Dirección" />
</div>
<div className="prop-field u-m0">
<label htmlFor="manHasWeb">¿Tiene web?</label>
<select id="manHasWeb" className="input" defaultValue="no">
<option value="no">No tiene web (lead válido)</option>
<option value="si">Sí tiene web (descartar)</option>
</select>
</div>
<div className="prop-field u-m0">
<label htmlFor="manRating">Rating (0-5)</label>
<input type="number" id="manRating" className="input" min="0" max="5" step="0.1" placeholder="4.2" aria-label="4.2" />
</div>
<div className="prop-field u-m0">
<label htmlFor="manReviews">Nº de reseñas</label>
<input type="number" id="manReviews" className="input" min="0" placeholder="37" aria-label="37" />
</div>
<div className="u-frow-end">
<button type="button" className="btn btn-primary u-w100" id="btnManualAdd">
Add a la Portfolio
                </button>
</div>
</div>
</div>

<div className="card card-pad" id="radarResultsCard" hidden={!radarItems.length}>
<div className="card-title">Resultados de este barrido</div>
<div className="card-sub">Added to your Portfolio. Next: review them and send your first proposals.</div>
<RadarResultsCard items={radarItems} dir={radarDir} />
<div className="u-frow8-mt14w">
<button type="button" className="btn btn-mini" data-act="showView" data-arg="mapa">
Ver Portfolio completa
              </button>
<button type="button" className="btn btn-mini" data-act="showView" data-arg="analisis">
Analysis 360
              </button>
<button type="button" className="btn btn-mini" data-act="showView" data-arg="agenda">
Ir a Agenda
              </button>
<button type="button" className="btn btn-mini btn-primary" data-act="showView" data-arg="servicio">
Escalar en Self-service →
              </button>
</div>
</div>
</div>
</div>
</section>
  );
}
