const SCOPES = [
  'Top negocios (más reseñas)',
  'Solo calientes (≥ umbral de reseñas)',
  'Full portfolio',
  'Solo un país (mismo del negocio top)',
];
const SCOPE_VALS = ['top', 'calientes', 'todos', 'pais'];
const CHANNELS = ['WhatsApp', 'Email', 'Telegram', 'Auto: WA → Email'];
const CHANNEL_VALS = ['wa', 'email', 'tg', 'auto'];

const STEPS = [
  { id: 'servAna', label: 'Analysis 360 profundo' },
  { id: 'servWeb', label: 'Identidad + web (ADN)' },
  { id: 'servPack', label: 'Mejor pack de servicios' },
  { id: 'servProp', label: 'Propuesta' },
  { id: 'servEnvia', label: 'Contactar + asignar comercial' },
];
const STEP_KEYS: Record<string, string> = { servAna: 'analizar', servWeb: 'web', servPack: 'pack', servProp: 'propuesta', servEnvia: 'enviar' };

function nameOf(cc: string): string {
  return String(cc || '');
}

const STATS = [
  { id: 'servStatAna', key: 'ana', label: 'Analizados 360' },
  { id: 'servStatWeb', key: 'web', label: 'Webs generadas' },
  { id: 'servStatPack', key: 'pack', label: 'Packs aplicados' },
  { id: 'servStatProp', key: 'prop', label: 'Propuestas en cola' },
] as const;

import { useEffect, useRef, useState } from 'react';
import { useView } from '../../store/slices/view';
import { useServRunUi } from '../../store/slices/servRunUi';
import { dynStyles } from '../../lib/dom';

import { useServ, setServSlice } from '../../store/slices/serv';
import { useBiz } from '../../store/slices/biz';
import { ServResults, ServLog } from '../sistema/team';
import { callHelpToggle } from '../sistema/help';

export function ServicioView(): React.JSX.Element {
  const view = useView();
  const serv = useServ();
  const biz = useBiz();
  const steps = serv.steps || {};

  const [ccs, setCcs] = useState<string[]>([]);

useEffect(() => {
    if (view !== 'servicio') return;
    const list: string[] = [];
biz.forEach((b) => {
      if (b && b.country && list.indexOf(b.country) < 0) list.push(b.country);
    });
    if (serv.country && list.indexOf(serv.country) < 0) list.push(serv.country);
list.sort((a: string, b: string) => String(a).localeCompare(String(b)));
setCcs(list);
  }, [view, biz, serv.country]);

  const run = useServRunUi();
  const barRef = useRef<HTMLDivElement | null>(null);
useEffect(() => {
    if (barRef.current) {
      try {
dynStyles(barRef.current);
      } catch {
        /* noop */
      }
    }
  }, [run.done, run.total]);
  const st = serv.lastStats || { ana: 0, web: 0, pack: 0, prop: 0 };
  const log = (serv.log || []).map((l) => ({ kind: l.kind, t: l.ts, msg: l.msg }));
  
  const rows = (serv.lastRun || []).map((r) => {
    const b = biz.find((x) => x && (x.name || '') === r.name && (x.city || '') === r.city);
    return { name: r.name, city: r.city, pack: r.pack, mrr: r.mrr, estado: r.estado, rating: b ? b.rating : null, cc: b ? b.country : undefined, score: b ? b.score : undefined, scoreSource: b ? b.scoreSource : undefined };
  });
  
  const visList = biz.filter((b) => !!b);
  const inScope = (serv.scope === 'pais' ? visList.filter((b) => (b.country || '') === (serv.country || '')) : serv.scope === 'calientes' ? visList.filter((b) => (b.reviews || 0) >= (serv.threshold || 0)) : visList).slice(0, serv.limit || 10);
  return (
    <section className={view === 'servicio' ? 'view active' : 'view'} id="view-servicio">
<div className="view-head">
<h2>
Self-service{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="servicio"
data-help-key="servicio"
aria-label="Ayuda: Self-service"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>
Pipeline real: Analysis 360 → Web → Pack → Propuesta → <b>contacto por mensaje</b> y asignación a comercial.
          Sin llamadas en frío.
        </p>
</div>
<div className="grid g2 u-mb16">
<div className="card card-pad">
<div className="card-title">Configuración del pipeline</div>
<div className="card-sub">Los pasos se ejecutan en orden sobre cada negocio del alcance elegido.</div>
{}
<div className="serv-scope-strip" role="status">
<span className="serv-scope-n">{inScope.length}</span>
<span className="serv-scope-txt">
{inScope.length
  ? 'negocios en el alcance actual · tope ' + (serv.limit || 10) + ' por ejecución' + (inScope.length <= 3 ? ' · ' + inScope.map((b) => b.name).join(' · ') : ' · primero: ' + inScope[0].name)
  : 'sin negocios en este alcance: cambia país/umbral o importa leads'}
</span>
</div>
<div className="prop-field">
<label htmlFor="servScope">Alcance</label>
<select id="servScope" className="input" value={serv.scope || 'top'} onChange={(e) => setServSlice({ scope: (e.target as HTMLSelectElement).value })}>
{SCOPES.map((s, i) => (
                <option key={s} value={SCOPE_VALS[i]}>
{s}
</option>
              ))}
</select>
<select id="servCountry" className="input u-mt8" value={serv.country || ''} onChange={(e) => setServSlice({ country: (e.target as HTMLSelectElement).value })}>
<option value="">— País —</option>
{ccs.map((c: string) => (
                <option key={c} value={c}>{nameOf(c)}</option>
              ))}
</select>
</div>
<div className="micro-label">Pasos del pipeline</div>
<div className="ops-steps">
{STEPS.map((s, i) => (
              <label key={s.id} className="ops-step">
<span className="ops-step-n" aria-hidden="true">{i + 1}</span>
<span className="ops-step-t">{s.label}</span>
<input type="checkbox" id={s.id} checked={!!steps[STEP_KEYS[s.id]]} onChange={(e) => setServSlice({ steps: { ...steps, [STEP_KEYS[s.id]]: (e.target as HTMLInputElement).checked } })} />
<span className="ops-step-sw" aria-hidden="true" />
</label>
            ))}
</div>
<div className="prop-field">
<label htmlFor="servChannel">Canal de envío (paso 5)</label>
<select id="servChannel" className="input" value={serv.channel || 'wa'} onChange={(e) => setServSlice({ channel: (e.target as HTMLSelectElement).value })}>
{CHANNELS.map((c, i) => (
                <option key={c} value={CHANNEL_VALS[i]}>
{c}
</option>
              ))}
</select>
</div>
<div className="micro-label">Ritmo y límites</div>
<div className="grid g3">
<div className="prop-field u-m0">
<div className="ops-ranger-top">
<label htmlFor="servThreshold">Reseñas mínimas</label>
<span className="ops-ranger-val" id="servThresholdVal">{serv.threshold}</span>
</div>
<input type="range" className="range" id="servThreshold" min="5" max="200" value={serv.threshold} onChange={(e) => setServSlice({ threshold: parseInt((e.target as HTMLInputElement).value, 10) || 0 })} />
</div>
<div className="prop-field u-m0">
<label htmlFor="servLimit">Máximo por ejecución</label>
<input type="number" id="servLimit" className="input" value={serv.limit} min="1" max="200" onChange={(e) => setServSlice({ limit: parseInt((e.target as HTMLInputElement).value, 10) || 10 })} />
</div>
<div className="prop-field u-m0">
<label htmlFor="servDelay">Pausa (ms)</label>
<input type="number" id="servDelay" className="input" value={serv.delay} min="100" step="100" onChange={(e) => setServSlice({ delay: parseInt((e.target as HTMLInputElement).value, 10) || 600 })} />
</div>
</div>
<div className="u-frow10-mt14b">
<button type="button" className="btn btn-primary u-flex1" id="btnServRun" disabled={!!serv.running}>
▶ Ejecutar pipeline
            </button>
<button type="button" className="btn btn-danger" id="btnServStop">
Detener
            </button>
</div>
</div>
<div className="card card-pad ops-col ops-run-card">
<div className="card-title">Ejecución en curso</div>
<div className="card-sub">Progreso y contadores en tiempo real.</div>
<div className="micro-label">
Progreso · <span id="servDone">{run.done}</span> / <span id="servTotal">{run.total}</span>
</div>
<div className="scan-progress u-mb14" ref={barRef}>
<i id="servBar" data-dyn={run.total > 0 ? 'width:' + Math.round((run.done / run.total) * 100) + '%' : undefined}></i>
</div>
{}
<div className="ops-kpis ops-kpis--2">
{STATS.map((s) => (
              <div key={s.id} className="pkpi">
<span className="pkpi-label">{s.label}</span>
<b id={s.id}>{(st)[s.key] ?? 0}</b>
</div>
            ))}
</div>
<div className="log-scroll ops-log-grow" id="servLogBox">
{log.length ? <ServLog log={log} /> : <p className="empty">Sin actividad todavía: el registro de la ejecución aparecerá aquí en cuanto lances el pipeline.</p>}
</div>
</div>
</div>
<div className="card card-pad">
<div className="card-title">Registro</div>
<div className="card-sub">
Resultado de la última ejecución. Cada fila resume lo que el Self-service hizo por negocio. Desde aquí puedes
          revisar el análisis o lanzar la propuesta individual.
        </div>
<div className="tbl-scroll" tabIndex={0} role="region" aria-label="Resultados del Self-service">
<table className="tbl">
<thead>
<tr>
<th>Negocio</th>
<th>Ciudad</th>
<th>IA / rating</th>
<th>Services</th>
<th>MRR pot.</th>
<th>Estado</th>
</tr>
</thead>
<tbody id="servResults"><ServResults rows={rows} /></tbody>
</table>
</div>
</div>
</section>
  );
}
