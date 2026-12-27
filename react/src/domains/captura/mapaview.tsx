const SOURCES = [
'Automática (multi-fuente)',
'Discovery · Places + Foursquare',
'Google Places',
'Foursquare',
'Yelp',
'TripAdvisor',
'Apollo (B2B)',
'Solo cartera',
'Todas las fuentes',
];
const SOURCE_VALS = ['auto', 'discovery', 'places', 'foursquare', 'yelp', 'tripadvisor', 'apollo', 'cartera', 'all'];

import { useEffect, useRef } from 'react';

import { resolveAct } from '../../lib/events';
import type { ActName } from '../../lib/actNames';
import { useView } from '../../store/slices/view';

import { useBiz, syncBizFromS, getBiz } from '../../store/slices/biz';
import { useConn } from '../../store/slices/conn';
import { useMapCountry, setMapCountrySlice } from '../../store/slices/mapCountry';
import { useMapQuery, setMapQuerySlice } from '../../store/slices/mapQuery';
import { useMapSelected } from '../../store/slices/sysstate';
import { useMarket } from '../../store/slices/market';

import { onMapCountryFilter } from '../sistema/misc';
import { bizById } from '../intel/domain';
import { BizList, BizDetail, MapCountryOpts } from './mapviews';

import { FinderResults, type FinderState } from './finder';
import { useClfView, useBizProfileView } from '../../store/slices/misc';
import { useClfStatus } from '../../store/slices/misc';

import { BizProfile } from '../intel/intel';
function clfViewState(v: unknown): FinderState | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as Partial<FinderState>;
  if (s.kind === 'querying') return { kind: 'querying' };
  if (s.kind === 'error') return { kind: 'error', message: typeof s.message === 'string' ? s.message : '' };
  if (s.kind === 'results' && Array.isArray(s.rows)) return { kind: 'results', rows: s.rows, errors: Array.isArray(s.errors) ? s.errors.filter((e): e is string => typeof e === 'string') : [] };
  return null;
}

import { callHelpToggle } from '../sistema/help';

function onCountryFilter(v: string): void {
  const val = v || 'ALL';

  try {
onMapCountryFilter(val); return;
  } catch {
    /* noop */
  }
setMapCountrySlice(val);
}

import { goProposalFor } from '../comercial/comercial';

import { renderBizSidebarList, selectBiz } from './mapviews';
import { countText } from './map-run';
function callMapNav(name: string, ...args: unknown[]): void {
  try {
    if (name === 'goProposalFor') {
      (goProposalFor as unknown as (...a: unknown[]) => void)(...args);
      return;
    }

    const r = resolveAct(name as ActName);
    if (typeof r === 'function') (r as (...a: unknown[]) => void)(...args);
  } catch {
    /* noop */
  }
}

function ClfResultsView(): React.JSX.Element {
  const st = clfViewState(useClfView());
  if (!st) return <></>;
  return <FinderResults state={st} />;
}

export function MapaView(): React.JSX.Element {
  const view = useView();
  const biz = useBiz();

  const clfStatus = useClfStatus();

  const bizProfileV = useBizProfileView();
  const mapCountry = useMapCountry();
  const market = useMarket();
  const mapQuery = useMapQuery();
  const mapSelected = useMapSelected();
  const mkt = mapCountry && mapCountry !== 'ALL' ? mapCountry : market && market !== 'ALL' ? market : 'ALL';
  const vis = mkt === 'ALL' ? biz.slice() : biz.filter((b) => b && b.country === mkt);
  const q = (mapQuery || '').toLowerCase();
  const marked = vis.filter((b) => !q || (((b.name || '') + (b.sector || '') + (b.city || '')).toLowerCase().indexOf(q) >= 0));
  const ordered = vis.slice().sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
  const codes: Record<string, number> = {};
biz.forEach((b) => {
    if (b && b.country) codes[b.country] = 1;
  });
  const cur = codes[mapCountry] || mapCountry === 'ALL' ? mapCountry : 'ALL';
  const clfRef = useRef<HTMLSelectElement | null>(null);
useEffect(() => {

    const selEl = clfRef.current;
    if (selEl) {
      const curOpt = selEl.options[selEl.selectedIndex];
      if (curOpt && (curOpt as HTMLOptionElement).disabled) selEl.value = 'auto';
    }
syncBizFromS();
    const fresh = getBiz();    const hasCountry = fresh.some((b) => b && b.country === mapCountry);
    if (mapCountry !== 'ALL' && !hasCountry) setMapCountrySlice('ALL');
  });
  const sel = mapSelected ? biz.find((x) => x && String(x.id) === String(mapSelected)) || null : null;
  const conn = useConn();
  const has = (k: string) => String((conn)[k] || '').trim() !== '';
  const avail: Record<string, boolean> = {
auto: true, cartera: true, all: true,
discovery: has('google') || has('foursquare') || has('yelp'),
places: has('google'), foursquare: has('foursquare'), yelp: has('yelp'),
tripadvisor: has('tripadvisor'), apollo: has('apollo'),
  };
  return (
    <section className={view === 'mapa' ? 'view active' : 'view'} id="view-mapa">
<div className="view-head">
<h2>
Business portfolio{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="portfolio"
data-help-key="portfolio"
aria-label="Ayuda: Business portfolio"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>Client base: Radar, client finder (Places / Apollo / portfolio) and side profile para vender.</p>
</div>
<div className="card card-pad clf-box u-mb14">
<div className="card-title">Client finder</div>
<div className="card-sub">
Construye la cartera para vender MiaLike a terceros: local (Google Places), B2B (Apollo) o filtrar lo que ya
          tienes.
        </div>
<div className="clf-row">
<input
type="text"
id="clfQuery"
className="input"
placeholder="peluquería Madrid · clínica dental · empresa SaaS…"
data-enter-act="runClientFinder"
data-enter-stop
aria-label="peluquería Madrid · clínica dental · empresa SaaS…"
          />
<input
type="text"
id="clfCity"
className="input u-maxw160"
placeholder="City (opcional)"
aria-label="City (opcional)"
          />
<select id="clfSource" className="input u-maxw220" aria-label="Fuente de datos" defaultValue="auto" ref={clfRef}>
{SOURCES.map((s, i) => {
              const v = SOURCE_VALS[i];
              const ok = avail[v] === undefined ? true : avail[v];
              return (
                <option key={s} value={v} hidden={!ok} disabled={!ok}>
{s}
</option>
              );
            })}
</select>
<button type="button" className="btn btn-primary" data-act="runClientFinder">
Search
          </button>
</div>
<p className="dim small u-mt8" id="clfStatus">
{clfStatus || 'Places usa la key de Conectar · Apollo la de Datos · Portfolio es gratis.'}
</p>

<div className="clf-enrich card card-pad u-mt12" id="clfEnrichBox">
<div className="card-title">Enriquecer resultados</div>
<div className="card-sub">Segundo paso · consume créditos solo de lo que marques. Máx. negocios por pasada.</div>
<div className="clf-enrich-opts">
<label className="chk">
<input type="checkbox" id="enrichOptRep" defaultChecked />
<span>Reputación (Yelp · TripAdvisor)</span>
</label>
<label className="chk">
<input type="checkbox" id="enrichOptCompany" />
<span>Company (Apollo · Clearbit)</span>
</label>
<label className="chk">
<input type="checkbox" id="enrichOptContacts" />
<span>Contactos (Hunter)</span>
</label>
<label className="chk">
<input type="checkbox" id="enrichOptBrand" />
<span>Marca (Brandfetch)</span>
</label>
<label className="prop-field u-m0-mw90">
<span className="dim small">Máx.</span>
<select id="enrichMaxN" className="input" defaultValue="10">
<option>5</option>
<option>10</option>
<option>20</option>
</select>
</label>
<button type="button" className="btn btn-primary" data-act="runEnrichSelected">
Enriquecer
            </button>
</div>
</div>
<div id="bizIntelProfile" className="biz-intel-profile card card-pad u-mt12" hidden>{bizProfileV ? <BizProfile rec={(bizProfileV as { rec?: unknown }).rec} /> : null}</div>

<div id="clfResults" className="clf-results"><ClfResultsView /></div>
</div>
<div className="map-layout">
<div>
<div className="map-tools">
<span className="dim small" id="mapCount">
{countText(marked.length)}
</span>
<select
id="mapCountryFilter"
className="input u-maxw180"
title="Filter portfolio by country"
aria-label="Filtrar cartera por país"
value={cur}
onChange={(e) => onCountryFilter((e.target as HTMLSelectElement).value)}
            >
<MapCountryOpts codes={codes} cur={cur} />
</select>
<div className="map-city-wrap" id="mapCityPickerMount"></div>
<button type="button" className="btn btn-mini" id="btnExport">
Exportar CSV
            </button>
<input type="text" className="input" id="mapQuery" placeholder="Filtrar en mapa…" aria-label="Filtrar en mapa…" value={mapQuery || ''} onChange={(e) => setMapQuerySlice((e.target as HTMLInputElement).value)} />
</div>
<div id="mapa"></div>
</div>
<div className="card card-pad" id="bizCard">
{sel ? (
            <BizDetail
b={sel}
onBack={() => renderBizSidebarList()}
onWebs={(id) => callMapNav('goWebsFor', id)}
onAnalisis={(id) => callMapNav('showBiz', id, 'analisis')}
onProposal={(id) => callMapNav('goProposalFor', id)}
onFicha={(id) => {
  
  const biz = bizById(id);
  if (!biz) return;
  const f = resolveAct('openPlaceCard');
  if (typeof f === 'function') f(biz);
}}
            />
          ) : (
            <BizList list={ordered} onSelect={(id) => selectBiz(id)} />
          )}
</div>
</div>
</section>
  );
}
