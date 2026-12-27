const GP_RADIUS = ['1 km', '2,5 km', '5 km', '10 km', '15 km', '25 km', '50 km'];
const GP_RADIUS_VALS = ['1000', '2500', '5000', '10000', '15000', '25000', '50000'];
const OV_RADIUS = ['1 km', '2,5 km', '5 km', '10 km', '25 km', '50 km'];
const OV_RADIUS_VALS = ['1000', '2500', '5000', '10000', '25000', '50000'];

import { LeadClean } from '../intel/leadclean';
import { useView } from '../../store/slices/view';

import { useBiz } from '../../store/slices/biz';
import { BizOptions } from '../sistema/misc';
import { sortByReal } from '../sistema/bizpred';
import { callHelpToggle, HelpDot } from '../sistema/help';

import { PlacesBox, type PlacesState } from '../sistema/auto';
import { usePlacesView, useDnsView } from '../../store/slices/misc';

import { useOvImport } from '../../store/slices/ovImport';

import { DnsResult, type DnsState } from '../intel/intel';
function dnsViewState(v: unknown): DnsState | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; text?: unknown; domain?: unknown; taken?: unknown; rows?: unknown };
  if (o.kind === 'checking' && typeof o.text === 'string') return { kind: 'checking', text: o.text };
  if (o.kind === 'single' && typeof o.domain === 'string') return { kind: 'single', domain: o.domain, taken: o.taken === true };
  if (o.kind === 'multi' && Array.isArray(o.rows)) {
    return {
kind: 'multi',
rows: o.rows.filter((r): r is Record<string, unknown> => !!r && typeof r === 'object')
        .map((r) => ({ d: typeof r.d === 'string' ? r.d : '', taken: r.taken === true })),
    };
  }
  return null;
}
function placesViewState(v: unknown): PlacesState | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as Partial<PlacesState>;
  if (s.kind === 'querying' && typeof s.city === 'string') return { kind: 'querying', city: s.city };
  if (s.kind === 'msg' && typeof s.msg === 'string') return { kind: 'msg', msg: s.msg };
  if (s.kind === 'done' && typeof s.added === 'number' && typeof s.city === 'string' && typeof s.radiusKm === 'number' && typeof s.onlyNoWeb === 'boolean') {
    return { kind: 'done', added: s.added, city: s.city, radiusKm: s.radiusKm, onlyNoWeb: s.onlyNoWeb };
  }
  if (s.kind === 'error' && typeof s.message === 'string') return { kind: 'error', message: s.message };
  return null;
}
function PlacesResultsView(): React.JSX.Element {
  const st = placesViewState(usePlacesView());
  if (!st) return <></>;
  return <PlacesBox state={st} />;
}

export function DatosView(): React.JSX.Element {
  const view = useView();
  const biz = useBiz();

  const dns = dnsViewState(useDnsView());

  const { busy: ovBusy, query: ovQuery } = useOvImport();
  return (
    <section className={view === 'datos' ? 'view active' : 'view'} id="view-datos">
<div className="view-head">
<h2>
Fuentes de datos{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="datos"
data-help-key="datos"
aria-label="Ayuda: Fuentes de datos"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>Import real businesses from OpenStreetMap or Google Places, dedupe, enrich weak leads and verify domains.</p>
</div>
<div className="data-grid data-import-grid">
<div className="card card-pad data-import-card u-mb16">
<div className="card-title">Importer unificado · leads locales<HelpDot hk="datos.importer" /></div>
<div className="card-sub">Como Radar: elige fuente y rango amplio. Automatic = Places si hay key, si no OSM.</div>
<div className="data-import-fields">
<div className="grid g2">
<div className="prop-field u-m0">
<label>City</label>
<div id="gpCityMount" className="city-pick-mount" data-city-uid="gp"></div>
<input type="hidden" id="gpCity" defaultValue="" />
<div id="ovCityMount" className="city-pick-mount" data-city-uid="ov" hidden></div>
<input type="hidden" id="ovCity" defaultValue="" />
</div>
<div className="prop-field u-m0">
<label htmlFor="dataImportSource">Source</label>
<select id="dataImportSource" className="input" data-change-act="onDataImportSource" defaultValue="auto">
<option value="auto">Automatic (recommended)</option>
<option value="google">Google Places only (API)</option>
<option value="osm">OpenStreetMap only</option>
</select>
</div>
</div>
<div className="grid g2 u-mt10">
<div className="prop-field u-m0">
<label htmlFor="gpRadius">Radius</label>
<select id="gpRadius" className="input" defaultValue="15000">
{GP_RADIUS.map((r, i) => (
                    <option key={r} value={GP_RADIUS_VALS[i]}>
{r}
</option>
                  ))}
</select>
<select id="ovRadius" className="input" hidden defaultValue="50000">
{OV_RADIUS.map((r, i) => (
                    <option key={r} value={OV_RADIUS_VALS[i]}>
{r}
</option>
                  ))}
</select>
</div>
<div className="prop-field u-m0">
<label htmlFor="gpDepth">Categories (depth)</label>
<input type="number" id="gpDepth" className="input" defaultValue="16" min="4" max="48" />
</div>
</div>
<div className="prop-field u-mt10">
<label className="u-frow-act">
<input type="checkbox" id="gpOnlyNoWeb" defaultChecked /> Only without website
              </label>
</div>
</div>
<div className="data-import-actions u-mt12">
<button type="button" className="btn btn-primary u-w100" id="btnUnifiedImport" data-act="runUnifiedImport" disabled={ovBusy}>
{ovBusy ? 'Importando…' : 'Importar negocios'}
</button>
<div id="gpResults" className="u-mt8"><PlacesResultsView /></div>
{ovQuery ? (<div className="query-box u-mt8" id="ovQuery">{ovQuery}</div>) : (<div className="query-box u-mt8" id="ovQuery" hidden></div>)}
</div>
</div>
<div className="grid g2 u-mt16">
<div className="card card-pad">
<div className="card-title">Limpieza y enriquecimiento</div>
<div className="card-sub">Portfolio quality tools</div>
<div className="u-row">
<button type="button" className="btn btn-primary" id="btnDedupe">
Quitar duplicados
              </button>
<LeadClean />
<button type="button" className="btn" id="btnEnrich">
<svg
className="ico"
width="14"
height="14"
viewBox="0 0 24 24"
fill="none"
stroke="currentColor"
strokeWidth="1.8"
strokeLinecap="round"
strokeLinejoin="round"
aria-hidden="true"
                >
<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
<path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
</svg>{' '}
Enriquecer débiles con Google
              </button>
<button type="button" className="btn" data-act="enrichAllGoogle">
<svg
className="ico"
width="14"
height="14"
viewBox="0 0 24 24"
fill="none"
stroke="currentColor"
strokeWidth="1.8"
strokeLinecap="round"
strokeLinejoin="round"
aria-hidden="true"
                >
<path d="M4 10a8 8 0 0 0 10 10L4 10z" />
<path d="M14 20A10 10 0 0 0 4 10" />
<path d="m13 11 4.5-4.5" />
<circle cx="19" cy="5" r="2" />
</svg>{' '}
Enriquecer todo con Google
              </button>
<button
type="button"
className="btn btn-danger btn-mini"
data-act="stopEnrichAllGoogle"
title="Detener el lote"
hidden
id="btnGoogleStop"
              >
Parar
              </button>
</div>
<div className="guide-box u-mt12">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
<circle cx="12" cy="12" r="10" />
<path d="M12 16v-4M12 8h.01" />
</svg>
<span>
<b>Duplicados:</b> fusiona por nombre+ciudad y se queda con el registro más completo. <b>Enriquecer:</b>{' '}
busca en Google Places leads sin teléfono o sin reseñas y rellena datos (máx. 12 por pasada).
              </span>
</div>
</div>
<div className="card card-pad">
<div className="card-title">Verificador de dominio · DNS<HelpDot hk="datos.dns" /></div>
<div className="card-sub">Real · sin clave · Google y Cloudflare DNS</div>
<div className="prop-field">
<label htmlFor="dnsInput">Dominio a comprobar</label>
<input type="text" id="dnsInput" className="input" placeholder="ejemplo.es" aria-label="ejemplo.es" />
</div>
<button type="button" className="btn btn-primary u-w100" id="btnDns">
Verificar
            </button>
<div className="prop-field u-mt14">
<label htmlFor="dnsBiz">Candidate domains for a business</label>
<select id="dnsBiz" className="input">
<BizOptions list={sortByReal(biz).map((b) => ({ id: b.id, name: b.name, reviews: b.reviews || 0 }))} />
</select>
</div>
<button type="button" className="btn u-w100" id="btnDnsBiz">
Verificar sugeridos
            </button>
<div id="dnsResult">{dns ? <DnsResult state={dns} /> : null}</div>
</div>
</div>
</div>
</section>
  );
}
