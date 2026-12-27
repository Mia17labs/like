const MODEL_OPTS = ['2 modelos', '3 modelos', '4 modelos', '5 modelos'];

import { useEffect, useRef, useState } from 'react';
import { useView } from '../../store/slices/view';

import { useBiz } from '../../store/slices/biz';
import { ScoreBizBox } from './intel';

import { dynStyles } from '../../lib/dom';

import { useScoreDistView, useScoreTableView, useScoreAgentView } from '../../store/slices/misc';
import { useScore } from '../../store/slices/score';
import { ScoreDist, ScoreTable, ScoreFichas, ScoreAgentLoading, ScoreConsensus, type ScoreBiz, type AgentResult, type BrandData, type ConsensusData } from './intel';

function scoreRows(v: unknown): ScoreBiz[] {
  if (!v || typeof v !== 'object') return [];
  const list = (v as { list?: unknown }).list;
  if (!Array.isArray(list)) return [];
  return list.filter((b): b is ScoreBiz => !!b && typeof b === 'object');
}
type ScoreAgentState = { kind: 'loading' } | { kind: 'consensus'; d: ConsensusData };

type ScoreAgentRun = { status?: string; busy?: boolean; progOn?: boolean; progPct?: number; progLab?: string };
function scoreAgentRun(v: unknown): ScoreAgentRun {
  if (!v || typeof v !== 'object') return {};
  const o = v as Record<string, unknown>;
  return {
status: typeof o.status === 'string' ? o.status : undefined,
busy: o.busy === true,
progOn: o.progOn === true,
progPct: typeof o.progPct === 'number' ? o.progPct : undefined,
progLab: typeof o.progLab === 'string' ? o.progLab : undefined,
  };
}
function scoreAgentState(v: unknown): ScoreAgentState | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; brand?: unknown; consensus?: unknown; results?: unknown };
  if (o.kind === 'loading') return { kind: 'loading' };
  if (o.kind !== 'consensus') return null;
  const results = Array.isArray(o.results) ? o.results.filter((r): r is AgentResult => !!r && typeof r === 'object') : [];
  return {
kind: 'consensus',
d: {
brand: (o.brand && typeof o.brand === 'object' ? o.brand : null) as BrandData | null,
consensus: typeof o.consensus === 'number' ? o.consensus : null,
results,
    },
  };
}
import { callHelpToggle, HelpDot } from '../sistema/help';

import { bizContextText } from './score-run';

export function ScoreView(): React.JSX.Element {
  const view = useView();
  const biz = useBiz();

  const distV = useScoreDistView();
  const tableV = useScoreTableView();
  const dist = scoreRows(distV);
  const table = scoreRows(tableV);
  const agentV = useScoreAgentView();
  const agent = scoreAgentState(agentV);
  const run = scoreAgentRun(agentV);

  const scoreN = Number((useScore() as { nModels?: unknown }).nModels ?? 5);
  const runLabel = '1 · Lanzar análisis con ' + (scoreN >= 2 && scoreN <= 5 ? scoreN : 5) + ' modelos';
  const distRef = useRef<HTMLDivElement | null>(null);
  const progRef = useRef<HTMLDivElement | null>(null);
useEffect(() => {

    if (distRef.current) {
      try {
dynStyles(distRef.current);
      } catch {
        /* noop */
      }
    }

    if (progRef.current) {
      try {
dynStyles(progRef.current);
      } catch {
        /* noop */
      }
    }
  }, [dist, run.progPct, run.progOn]);
  const [q, setQ] = useState('');
  const [ctx, setCtx] = useState('');
  const [sel, setSel] = useState('');
  const [open, setOpen] = useState(false);
  const ql = q.trim().toLowerCase();
  const filtered = biz.map((b, idx: number) => ({ b: b, idx: idx })).filter((x) => {
    if (!ql) return true;
    const bb = x.b;
    const blob: string = ((bb.name || bb.n || '') + ' ' + (bb.city || '') + ' ' + (bb.sector || bb.category || bb.type || '') + ' ' + (bb.phone || '')).toLowerCase();
    return blob.indexOf(ql) >= 0;
  });
  const items = filtered.map((x) => {
    const b = x.b;
    const name = b.name || b.n || ('Lead ' + x.idx);
    const sub: string = [b.city || '', b.sector || b.category || '', b.score != null ? String(b.score) + '%' : ''].filter(Boolean).join(' · ');
    return { idx: x.idx, name: name, sub: sub, on: String(x.idx) === sel };
  });
  function pick(idx: number): void {
    const b = biz[idx] || null;
setSel(String(idx));
    if (b) setQ(b.name || b.n || '');
setOpen(false);

    try {
      const t = bizContextText(idx);
      if (t != null) setCtx(t);
    } catch {
      /* noop */
    }
  }
  return (
    <section className={view === 'score' ? 'view active' : 'view'} id="view-score">
<div className="view-head">
<h2>
Puntuación de leads{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="score"
data-help-key="score"
aria-label="Ayuda: Score"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>
El agente multi-modelo lanza cinco IAs y devuelve una puntuación de consenso en dos clics. Resultados de
          motores reales.
        </p>
</div>

<div className="card card-pad score-agent u-mb16">
<div className="card-title">Agente multi-modelo<HelpDot hk="score.agent" /></div>
<div className="card-sub">
Elige cuántos modelos (2–5), selecciónalos, un negocio (o contexto) y lanza. Resultados reales de API — sin
          scores inventados.
        </div>
<div className="prop-field u-mt10-maxw220">
<label htmlFor="scoreModelCount">Nº de modelos</label>
<select id="scoreModelCount" className="input" data-change-act="scoreSetModelCount" defaultValue="5">
{MODEL_OPTS.map((o, i) => (
              <option key={o} value={String(i + 2)}>
{o}
</option>
            ))}
</select>
</div>
<div className="grid g2 u-mt10">
<div className="prop-field u-m0" id="scoreBizHost">
<label htmlFor="scoreBizFilter">Negocio de la cartera</label>
<input
type="search"
id="scoreBizFilter"
className="input"
placeholder="Buscar negocio en cartera o pegar nombre…"
autoComplete="off"
aria-label="Buscar negocio en cartera o pegar nombre…"
role="combobox"
aria-autocomplete="list"
aria-controls="scoreBizList"
aria-expanded={open && !!q}
value={q}
onChange={(e) => { setQ((e.target as HTMLInputElement).value); setOpen(true); }}
onFocus={() => setOpen(true)}
            />
<div className={'score-biz-list' + (open && q ? '' : ' collapsed')} id="scoreBizList" role={open && q && items.length ? 'listbox' : undefined} aria-label="Negocios de la cartera" hidden={!open || !q}>
<ScoreBizBox items={open && q ? items : []} empty={biz.length ? 'Sin coincidencias' : 'Cartera vacía — lanza Radar'} onPick={pick} />
</div>
<input type="hidden" id="scoreBizSel" value={sel} readOnly />
<span className="dim small" id="scoreBizFilterMeta">
{q ? filtered.length + ' / ' + biz.length + ' negocios' : '—'}
</span>
</div>
<div className="prop-field u-m0">
<label htmlFor="scoreBizCtx">O pega un contexto breve</label>
<input
type="text"
id="scoreBizCtx"
className="input"
placeholder="Nombre · ciudad · nicho · reseñas · web…"
aria-label="Nombre · ciudad · nicho · reseñas · web…"
value={ctx}
onChange={(e) => setCtx((e.target as HTMLInputElement).value)}
            />
</div>
</div>
<div className="score-models-grid u-mt12" id="scoreModelSlots"></div>
<div className="u-frow8-mt12c">
<button type="button" className="btn btn-primary" id="scoreAgentBtn" data-act="scoreRunAgent" disabled={run.busy === true}>
{runLabel}
</button>
<button type="button" className="btn" data-act="scoreApplyConsensus">
2 · Aplicar consenso a la cartera
          </button>
<button type="button" className="btn btn-primary" data-act="scoreImportToWebs">
3 · Importar score → Webs
          </button>
<span className="dim small" id="scoreAgentStatus">
{run.status || '—'}
</span>
</div>
<div id="scoreProgress" ref={progRef} className={'score-progress' + (run.progOn ? ' on' : '')}>
<div className="score-progress-bar">
<i id="scoreProgressBar" data-dyn={run.progPct != null ? 'width:' + run.progPct + '%' : undefined}></i>
</div>
<div className="score-progress-lab" id="scoreProgressLab">
{run.progLab || '—'}
</div>
</div>
<div id="scoreAgentOut" className="score-agent-out u-mt14">{agent ? (agent.kind === 'loading' ? <ScoreAgentLoading /> : <ScoreConsensus d={agent.d} />) : null}</div>
</div>
{}
<div className="card card-pad u-mb16" id="scoreFichasCard">
<div className="card-title">Fichas IA del portfolio</div>
<div className="card-sub">Negocios con consenso aplicado (dato real de los agentes; «Analizar» abre su análisis 360)</div>
{(tableV ? <ScoreFichas list={table} /> : <p className="empty">Carga la cartera para ver las fichas.</p>)}
</div>

<div className="weights-layout">
<div className="card card-pad">
<div className="card-title">Distribución de cartera</div>
<div className="card-sub">Negocios por volumen de reseñas observado</div>
<div id="scoreDist" ref={distRef}>{distV ? <ScoreDist list={dist} /> : null}</div>
</div>
</div>
<div className="card card-pad">
<div className="tbl-scroll" tabIndex={0} role="region" aria-label="Tabla de puntuaciones">
<table className="tbl">
<thead>
<tr>
<th>#</th>
<th>Negocio</th>
<th>Reseñas</th>
<th>Dist.</th>
<th>Estado</th>
<th>Probabilidad</th>
<th>IA</th>
<th>Ficha</th>
</tr>
</thead>
<tbody id="scoreTable">{tableV ? <ScoreTable list={table} /> : null}</tbody>
</table>
</div>
</div>
</section>
  );
}
