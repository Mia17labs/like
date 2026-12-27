const SVC_TYPES = [
  { v: 'all', label: 'Todos' },
  { v: 'oneshot', label: 'One-shot' },
  { v: 'mrr', label: 'Cuota /mes' },
  { v: 'pack', label: 'En el pack' },
];

import { useView } from '../../store/slices/view';

import { useBizOptionsView, useLecturaView } from '../../store/slices/misc';
import { BizOptions, UpsellList, Lectura, type BizOption, type LecturaData } from '../sistema/misc';
function bizOptsState(v: unknown): BizOption[] | null {
  if (!v || typeof v !== 'object') return null;
  const list = (v as { list?: unknown }).list;
  if (!Array.isArray(list)) return null;
  return list.filter((b): b is BizOption => !!b && typeof b === 'object');
}
function lecturaState(v: unknown): LecturaData | null {
  if (!v || typeof v !== 'object') return null;
  const d = (v as { d?: unknown }).d;
  if (!d || typeof d !== 'object') return null;
  const r = d as Partial<LecturaData>;
  if (typeof r.n !== 'number' || typeof r.won !== 'number' || typeof r.mrr !== 'string' || typeof r.packN !== 'number') return null;
  return { n: r.n, won: r.won, mrr: r.mrr, packN: r.packN };
}

import { useSvcFilter, getSvcFilter, setSvcFilterSlice } from '../../store/slices/commerce';
import type { SvcFilter } from '../../store/slices/commerce';

function svcFilterWith(patch: Partial<SvcFilter>) {
  const cur = getSvcFilter() || { cat: 'all', type: 'all', q: '' };
  const p: Record<string, unknown> = patch;
  return { cat: cur.cat || 'all', type: cur.type || 'all', q: cur.q || '', ...p };
}
import { usePack } from '../../store/slices/pack';
import { setPackSlice } from '../../store/slices/pack';
import { useAdmin } from '../../store/slices/admin';
import { SERVICES, svcById, svcMrr } from './svcatalog';
import { eur } from '../../lib/dom';
import { calcROICompute } from '../sistema/misc-run';
import { useState } from 'react';
import { SvcFilters, SvcCatalog, SvcEmpty, PackList } from './comercial';
import type { PackRow } from './comercial';
import { packToProposalsData } from './propuestas-run';
import { setPackBizSlice, usePackBiz } from '../../store/slices/packBiz';
import { upsellRowsFor } from '../sistema/misc-dna';
import { bizById } from '../intel/domain';

import { CAT_ORDER, CAT_META } from './services-run';
import { svcHasBuilder } from '../genera/tallerpacks';
import { callHelpToggle } from '../sistema/help';

type _SvcRow = (string | number | null)[] & {
id: string; name: string; category: string; setup: number;
mrr: number; score: number; description: string;
};

export function ServiciosView(): React.JSX.Element {
  const view = useView();
  const f = useSvcFilter();
  const pack = usePack();
  
  const packBizId = usePackBiz() || '';
  const bizOpts = bizOptsState(useBizOptionsView());
  const [upBizId, setUpBizId] = useState('');
  
  const effUpId = upBizId || (bizOpts && bizOpts.length ? String(bizOpts[0].id) : '');
  const upRows = effUpId ? upsellRowsFor(bizById(effUpId) || null) : null;
  const lectura = lecturaState(useLecturaView());
  const catalog = (useAdmin().catalog || {});
  const list = SERVICES.filter((s) => catalog[String(s[0] ?? '')] !== false);
  const q = (f.q || '').trim().toLowerCase();
  const filtered = list.filter((s) => {
    if (f.cat && f.cat !== 'all' && s[2] !== f.cat) return false;
    if (f.type === 'oneshot' && s[2] !== 'One-shot') return false;
    if (f.type === 'mrr' && !(Number(s[4] ?? 0) > 0)) return false;
    if (f.type === 'pack' && pack.indexOf(String(s[0] ?? '')) < 0) return false;
    if (q && (s[0] + ' ' + s[1] + ' ' + s[2] + ' ' + s[6]).toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
  const counts: Record<string, number> = { all: list.length };
list.forEach((s) => {
    const c = s[2] || 'Extra';
counts[c] = (counts[c] || 0) + 1;
  });
  const chips = [{ cat: 'all', label: 'Todos', count: counts.all, checked: f.cat === 'all' }].concat(
CAT_ORDER.filter((c: string) => counts[c]).map((c: string) => ({
cat: c, label: (CAT_META[c] ? CAT_META[c].title.split(' · ')[0] : c), count: counts[c], checked: f.cat === c,
    })),
  );
  const groups: Record<string, _SvcRow[]> = {};
filtered.forEach((s) => {
    const c = s[2] || 'Extra';
    if (!groups[c]) groups[c] = [];
groups[c].push(s);
  });
  const order: string[] = CAT_ORDER.filter((c: string) => groups[c] && groups[c].length);
Object.keys(groups).forEach((c: string) => {
    if (order.indexOf(c) < 0) order.push(c);
  });
  const groupsView = order.map((c: string) => {
    const meta = CAT_META[c] || { title: c, sub: '' };
    return {
cat: c, title: meta.title, sub: meta.sub,
items: groups[c].map((sv: _SvcRow) => ({
id: String(sv[0] ?? ''), name: String(sv[1] ?? ''), cat: String(sv[2] ?? ''), desc: String(sv[6] ?? ''),
setup: sv[3] ? 'Setup ' + eur(Number(sv[3] ?? 0)) : '',
mrr: sv[4] ? eur(Number(sv[4] ?? 0)) + '/mes' : c === 'One-shot' ? 'Pago único' : '—',
on: pack.indexOf(String(sv[0] ?? '')) >= 0,
buildable: typeof svcHasBuilder === 'function' && svcHasBuilder(String(sv[0] ?? '')),
      })),
    };
  });
  const packRows = pack.map((id: string) => {
    const sv = svcById(id);
    if (!sv) return null;
    return { id: id, name: sv[1], price: eur(svcMrr(id)) + '/mes' };
  }).filter((r): r is PackRow => !!r);
  const setup = pack.reduce((a: number, id: string) => {
    const s = svcById(id);
    return a + Number((s && s[3]) ?? 0);
  }, 0);
  const mrr = pack.reduce((a: number, id: string) => a + svcMrr(id), 0);
  return (
    <section className={view === 'servicios' ? 'view active' : 'view'} id="view-servicios">
<div className="view-head">
<h2>
Services{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="servicios"
data-help-key="servicios"
aria-label="Ayuda: Services"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>Catálogo completo de marketing, motor de upselling por negocio, bundler de packs y valor de vida del cliente.</p>
</div>
<div className="svc-layout">
<div className="card card-pad">
<div className="card-title">Catálogo</div>
<div className="card-sub">Pulsa para añadir al pack · filtra por categoría o busca</div>
<div className="svc-filters" id="svcFilters">
<div className="svc-search-wrap">
<input
type="search"
id="svcSearch"
className="input"
placeholder="Buscar: ficha, web, whatsapp, SEO…"
autoComplete="off"
aria-label="Buscar: ficha, web, whatsapp, SEO…"
value={f.q || ''}
onChange={(e) => setSvcFilterSlice(svcFilterWith({ q: e.target.value }))}
              />
</div>
<div className="chk-group">
<span className="chk-group-label">Categoría</span>
<div className="chk-row" id="svcCatFilters"><SvcFilters chips={chips} onPick={(cat) => setSvcFilterSlice(svcFilterWith({ cat }))} /></div>
</div>
<div className="chk-group">
<span className="chk-group-label">Tipo</span>
<div className="chk-row" id="svcTypeFilters">
{SVC_TYPES.map((t) => (
                  <label key={t.v} className="chk">
<input type="radio" name="svcType" value={t.v} checked={(f.type || 'all') === t.v} data-svc-type={t.v} onChange={() => setSvcFilterSlice(svcFilterWith({ type: t.v }))} />
<span>{t.label}</span>
</label>
                ))}
</div>
</div>
</div>
<div className="svc-catalog" id="svcCatalog">
{!list.length ? <SvcEmpty kind="disabled" /> : !filtered.length ? <SvcEmpty kind="filtered" /> : <SvcCatalog groups={groupsView} />}
</div>
</div>
<div>
<div className="card card-pad">
<div className="card-title">Engine de upselling</div>
<div className="card-sub">Sugerencias según las señales del negocio</div>
<div className="prop-field">
<label htmlFor="upBiz">Business</label>
<select id="upBiz" className="input" aria-label="Negocio para sugerencias de servicios" value={effUpId} onChange={(e) => setUpBizId((e.target as HTMLSelectElement).value)}>
{bizOpts && bizOpts.length ? <BizOptions list={bizOpts} /> : <option value="">Sin negocios en la cartera</option>}
</select>
</div>
<div id="upList"><UpsellList rows={upRows} emptyInner={upBizId ? 'Sin sugerencias para este negocio.' : 'Elige un negocio para ver sugerencias.'} /></div>
</div>
<div className="card card-pad">
<div className="card-title">Pack en construcción</div>
<div className="card-sub">Valor de vida del cliente en tiempo real</div>
<div className="prop-field">
<label htmlFor="packBizSel">Asignar a negocio</label>
<select id="packBizSel" className="input" aria-label="Negocio asignado al pack" value={packBizId} onChange={(e) => setPackBizSlice((e.target as HTMLSelectElement).value || null)}>
{bizOpts && bizOpts.length ? <BizOptions list={bizOpts} /> : <option value="">Sin negocios en la cartera</option>}
</select>
</div>
<div id="packList"><PackList rows={packRows} emptyInner="Pack vacío. Añade servicios del catálogo." /></div>
<div className="pack-totals">
<div>
<span>Setup</span>
<b id="packSetup">{eur(setup)}</b>
</div>
<div>
<span>MRR</span>
<b id="packMrr">{eur(mrr) + '/mes'}</b>
</div>
<div>
<span>Primer año</span>
<b id="packYear">{eur(setup + mrr * 12)}</b>
</div>
</div>
<div className="u-frow8">
<button type="button" className="btn btn-primary u-flex1" id="packToProp" onClick={() => { packToProposalsData(packBizId || null); }}>
Enviar a propuestas →
              </button>
<button type="button" className="btn" id="clearPack" onClick={() => { try { setPackSlice([]); } catch { /* noop */ } }}>
Vaciar
              </button>
</div>
</div>
<RoiCard />
<div className="card card-pad">
<div className="card-title">Lectura de agencia</div>
<div id="lecturaBody">{lectura ? <Lectura d={lectura} /> : null}</div>
</div>
</div>
</div>
</section>
  );
}

function RoiCard(): React.JSX.Element {
  const [closes, setCloses] = useState('8');
  const [pack, setPack] = useState('pro');
  const r = calcROICompute(closes, pack);
  return (
    <div className="card card-pad">
<div className="card-title">Calculadora de capital</div>
<div className="card-sub">Simulador (no medición): cada cliente aporta setup + 12 meses de MRR en su primer año.</div>
<div className="prop-field">
<label htmlFor="roiCloses">
Cierres al mes · <span id="roiClosesVal">{r.closes}</span>
</label>
<input type="range" className="range" id="roiCloses" min="1" max="30" value={closes} onChange={(e) => setCloses((e.target as HTMLInputElement).value)} />
</div>
<div className="prop-field">
<label htmlFor="roiPack">Pack medio</label>
<select id="roiPack" className="input" value={pack} onChange={(e) => setPack((e.target as HTMLSelectElement).value)}>
<option value="esencial">Esencial</option>
<option value="pro">Pro</option>
<option value="premium">Premium</option>
</select>
</div>
<div className="roi-grid">
<div>
<span>Ingreso mes 1</span>
<b id="roiMonth1">{r.month1}</b>
</div>
<div>
<span>MRR mes 6</span>
<b id="roiMrr6">{r.mrr6}</b>
</div>
<div>
<span>Año 1</span>
<b id="roiYear">{r.year}</b>
</div>
</div>
</div>
  );
}
