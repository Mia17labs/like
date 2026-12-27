const TABS: Array<{ tab: string; label: string }> = [
  { tab: 'top', label: 'Top oportunidades' },
  { tab: 'prob', label: 'Probabilidad' },
  { tab: 'markets', label: 'Mercados' },
  { tab: 'demand', label: 'Demanda' },
  { tab: 'upsell', label: 'Upselling' },
];

import { LeadClean } from '../intel/leadclean';
import { consensusOf } from '../../lib/iascore';
import type { ActName } from '../../lib/actNames';
import { useEffect, useMemo, useRef, useState } from 'react';

import { useView } from '../../store/slices/view';

import { useBiz, type BizItem } from '../../store/slices/biz';
import { useWeek } from '../../store/slices/week';

import { useWorkMode } from '../../store/slices/workMode';
import { useMapCountry } from '../../store/slices/mapCountry';
import { useMarket } from '../../store/slices/market';
import { isHotBiz, sortByReal, hasRealWeb } from './bizpred';
import { suggest, type SuggestBiz } from '../intel/suggest';
import { SERVICES, svcById } from '../comercial/svcatalog';
import { Briefing } from './auto';

import { weekEnsureData } from './agenda-run';
import { potMRRTotal } from '../intel/suggest';
import { eur, $$, dynStyles } from '../../lib/dom';
import { stageLabel } from './stages';
import { MONDAY_PACKS } from './apps';
import { usePanelTab, setPanelTabSlice } from '../../store/slices/panelTab';
import { useGoal } from '../../store/slices/goal';
import { WeekStrip, MondayGrid, Hero, Insights, PanelKpis, PanelTop, PanelProb, PanelMarkets, PanelDemand, PanelUpsell, type HeroState, type InsightData } from './panel';
import { callHelpToggle, HelpDot } from './help';

function _suggestOf(b: BizItem): string[][] {
  const sb: SuggestBiz = { website: b.website, sector: b.sector, reviews: b.reviews ?? undefined, rating: b.rating ?? undefined };
  return suggest(sb);
}

function visibleList(biz: BizItem[], mapCountry: string, market: string): BizItem[] {
  const m = mapCountry && mapCountry !== 'ALL' ? mapCountry : market && market !== 'ALL' ? market : 'ALL';
  return m === 'ALL' ? biz.slice() : biz.filter((b) => b && b.country === m);
}

import { resolveAct } from '../../lib/events';
function callPanel(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

export function PanelView(): React.JSX.Element {
  const view = useView();
  const biz = useBiz();
  const week = useWeek();
  const workMode = useWorkMode();
  const mc = useMapCountry();
  const mk = useMarket();
useEffect(() => {
    if (view === 'panel') {

      try {
weekEnsureData();
      } catch {
        /* noop */
      }
    }
  }, [view]);

  const tab = usePanelTab() || 'top';
  const goal = useGoal();
  const derived = useMemo(() => {
  const list = visibleList(biz, mc, mk);
  const now = Date.now();
  const due = biz.filter((b) => b && (b.nextFollowAt || 0) > 0 && (b.nextFollowAt || 0) <= now && b.stage !== 'ganado' && b.stage !== 'perdido').length;
  let hero: HeroState = { kind: 'idle' };
  if (!biz.length) {
hero = { kind: 'empty' };
  } else {
    const top = list.filter((b) => isHotBiz(b)).sort((a, b) => (b.reviews || 0) - (a.reviews || 0))[0];
    if (top) {
hero = { kind: 'hot', top: top };
    } else {
      const pend = list.filter((b) => b.stage === 'propuesta' || b.stage === 'reunion')[0];
hero = pend ? { kind: 'warm', pend: pend } : { kind: 'idle' };
    }
  }

  const ccName = (cc: string) => cc || '—';
  let insights: InsightData[] = [];
  if (list.length) {
    const topI = sortByReal(list)[0] || list.slice().sort((a, b) => (b.reviews || 0) - (a.reviews || 0))[0];
    const byCc: Record<string, BizItem[]> = {};
list.forEach((b) => {
      const cc = b.country || 'OTHER';
      (byCc[cc] = byCc[cc] || []).push(b);
    });
    const avg = (a: BizItem[]) => (a.length ? Math.round((a.reduce((x: number, b: BizItem) => x + (b.reviews || 0), 0) / a.length) * 10) / 10 : 0);
    const ranked = Object.keys(byCc)
      .map((cc) => ({ cc: cc, avg: avg(byCc[cc]), n: byCc[cc].length }))
      .sort((a, b) => b.avg - a.avg);
    const hot = ranked[0] || { cc: '', avg: 0 };
    const hotReal = hot.cc && hot.cc !== 'OTHER';
    const hotDetail: string = ranked
      .slice(0, 3)
      .map((r) => ccName(r.cc) + ' ' + r.avg)
      .join(' · ');
    const counts: Record<string, number> = {};
SERVICES.forEach((s) => {
counts[String(s[0] ?? '')] = 0;
    });
list.forEach((b) => _suggestOf(b).forEach((sg) => counts[sg[0]]++));
insights = [
      {
color: '#8ed0ff', label: 'Top oportunidad', title: topI.name as string,
desc: (topI.sector as string) + ' en ' + (topI.city as string) + ' · ' + (topI.reviews || 0) + ' reseñas · ' + (hasRealWeb(topI) ? 'con web' : 'sin web detectada'),
btn: { act: 'goProposalFor', arg: topI.id as string, label: 'Lanzar propuesta', primary: true },
      },
      {
color: '#ffc864', label: 'Mercado caliente', title: ccName(hot.cc) + ' · ' + hot.avg + ' reseñas de media',
desc: hotDetail + ' (reseñas de media).',
btn: hotReal ? { act: 'setMarket', arg: hot.cc, label: 'Filtrar mercado' } : null,
      },
    ];
  }
  const mondayCards = MONDAY_PACKS.map((id: string) => {
    const sc = svcById(id) as unknown as unknown[] | null;
    if (!sc) return null;
    return { id: id, name: sc[1], desc: sc[6], price: sc[3] };
  }).filter(Boolean) as unknown as import('./panel').MondayCard[];
  const sorted = sortByReal(list);
  const topList = sorted.slice(0, 6);
  const high = list.filter((b) => isHotBiz(b)).length;
  const phone = list.filter((b) => !!b.phone).length;
  const prop = list.filter((b) => b.stage === 'propuesta' || b.stage === 'negociacion').length;
  const won = list.filter((b) => b.stage === 'ganado').length;
  const mrr = list.filter((b) => b.stage === 'ganado').reduce((a: number, b) => a + (b.mrr || 0), 0);
  const gl = goal || { target: 12000, closed: 0 };
  const pct = gl.target ? Math.min(100, Math.round(((gl.closed || 0) / gl.target) * 100)) : 0;
  const kpi = { n: list.length, high: high, phone: phone, prop: prop, won: won, mrr: mrr, pct: pct, closed: gl.closed || 0, target: gl.target, ia: list.filter((b) => consensusOf(b) != null).length };

  const ccName2 = (cc: string) =>
cc === 'OTHER' ? 'Sin país' : cc;
  const ccColor = (cc: string) => {

    void cc;
    return '#8ed0ff';
  };
  const byCc: Record<string, BizItem[]> = {};
list.forEach((b) => {
    const cc = b.country || 'OTHER';
    (byCc[cc] = byCc[cc] || []).push(b);
  });
  const avgReviews = (g: BizItem[]) => (g.length ? Math.round((g.reduce((a: number, b: BizItem) => a + (b.reviews || 0), 0) / g.length) * 10) / 10 : 0);
  const marketCards = Object.keys(byCc).map((cc: string) => {
    const g: BizItem[] = byCc[cc];
    const n = g.length;
    return {
cc: cc, name: ccName2(cc), color: cc === 'OTHER' ? '#8e9bb0' : ccColor(cc), n: n,
avg: avgReviews(g), won: g.filter((b) => b.stage === 'ganado').length,
top: n ? (sortByReal(g)[0].name || g[0].name || '—') : '—', filterable: cc !== 'OTHER',
    };
  });
  const demandCounts: Record<string, number> = {};
SERVICES.forEach((s) => {
demandCounts[String(s[0] ?? '')] = 0;
  });
list.forEach((b) => _suggestOf(b).forEach((sg) => demandCounts[sg[0]]++));
  const demandRanked = SERVICES.map((s) => [s, demandCounts[String(s[0] ?? '')]] as const).sort((a, b) => b[1] - a[1]);
  const demandMax: number = Math.max.apply(null, demandRanked.map((r) => r[1]).concat([1]));
  const demandRows = demandRanked.map((r) => ({ name: String(r[0][1] ?? ''), price: Number(r[0][4] ?? 0), count: r[1], pct: Math.round((r[1] / demandMax) * 100) }));
  const upsellItems = sortByReal(list).slice(0, 40).flatMap((b) =>
_suggestOf(b).slice(1, 3).map((sg) => ({ b: b, sg: sg })),
  ).slice(0, 8).map((it) => {
    const s = svcById(it.sg[0]);
    if (!s) return null;
    return { biz: it.b.name as string, desc: it.sg[1], svc: String(s[1] ?? ''), price: Number(s[4] ?? 0), svcId: String(s[0] ?? '') };
  }).filter((it): it is { biz: string; desc: string; svc: string; price: number; svcId: string } => !!it);
  return { list, due, hero, insights, mondayCards, sorted, topList, high, phone, prop, won, mrr, kpi, gl, marketCards, demandRows, upsellItems };
  }, [biz, mc, mk, goal]);
  const { list, due, hero, insights, mondayCards, sorted, topList, kpi, gl, marketCards, demandRows, upsellItems } = derived;
  const [brief, setBrief] = useState<string | null>(null);
  function makeBriefing(): void {
    const ls = visibleList(biz, mc, mk);
    const hot = ls.filter((b) => isHotBiz(b)).sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    const follow = ls.filter((b) => b.stage === 'propuesta' || b.stage === 'reunion');
    const weak = ls.filter((b) => !b.phone || b.reviews == null || b.reviews < 3);
    const mrr = potMRRTotal(ls);
    const d = new Date();
    const chip = d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const lines: string = [
'Briefing · ' + chip,
'• Cartera visible: ' + ls.length + ' leads · MRR potencial ' + eur(mrr),
'• Calientes para proponer hoy: ' + hot.length + (hot[0] ? ' · top: ' + String(hot[0].name) : ''),
'• Seguimientos abiertos: ' + follow.length,
'• Leads con datos incompletos: ' + weak.length + ' (usa «Enriquecer con Google»)',
'• Objetivo: ' + eur(gl.closed) + ' / ' + eur(gl.target),
hot.slice(0, 5).map((b, i: number) => i + 1 + '. ' + String(b.name) + ' · ' + String(b.city) + ' · ' + String(stageLabel(b.stage))).join('\n'),
    ].join('\n');
setBrief(lines);

    try {
toast('Briefing listo · ' + hot.length + ' calientes');
    } catch {
      /* noop */
    }
  }
  const dynRef = useRef<HTMLDivElement | null>(null);
useEffect(() => {

    if (dynRef.current) {
      try {
dynStyles(dynRef.current);
      } catch {
        /* noop */
      }
    }
  }, [view, derived]);
  return (
    <section className={view === 'panel' ? 'view active' : 'view'} id="view-panel">
<div className="panel-shell">
<div className="panel-head">
<div className="panel-head-main">
<h2>
Panel comercial{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="panel.agency"
data-help-key="panel.agency"
aria-label="Ayuda: Panel comercial"
aria-expanded="false"
              >
?
              </button>
</h2>
</div>
<div className="panel-toolbar">
<button type="button" className="btn btn-primary" id="btnBriefing" onClick={makeBriefing}>
Briefing del día
            </button>
<button type="button" className="btn btn-ghost" data-act="showView" data-arg="agenda">
Agenda
            </button>
<button type="button" className="btn btn-ghost" data-act="showView" data-arg="radar">
Radar
            </button>
<button type="button" className="btn btn-ghost" onClick={() => callPanel('dedupePortfolio')}>
Limpiar duplicados
            </button>
<LeadClean />
<button type="button" className="btn btn-accent" onClick={() => callPanel('scrollToMondaySprint')}>
Sprint lunes
            </button>
</div>
</div>

<section className="sales-summary" id="panelKpis" aria-label="Resumen comercial"><PanelKpis k={kpi} /></section>

<div id="weekStrip" className="week-strip"><WeekStrip w={week} due={due} sell={workMode === 'sell'} /></div>
<div className="panel-sprint" id="mondaySprint">
<div className="panel-sprint-head">
<div>
<div className="card-title">Sprint de cierre rápido<HelpDot hk="panel.sprint" /></div>
<div className="card-sub">Servicios de pago único</div>
</div>
<div className="panel-sprint-actions">
<button type="button" className="btn btn-primary btn-mini" data-act="showView" data-arg="servicios">
Servicios
              </button>
<button type="button" className="btn btn-mini" data-act="showView" data-arg="radar">
Radar
              </button>
<button type="button" className="btn btn-mini" data-act="showView" data-arg="propuestas">
Propuestas
              </button>
</div>
</div>
<div id="mondaySprintGrid"><MondayGrid cards={mondayCards} /></div>
</div>

<div id="briefingBox" className="card card-pad panel-briefing" hidden={!brief}>{brief ? <Briefing lines={brief} /> : null}</div>
<div ref={dynRef}>
<div id="heroAction" className="panel-hero-wrap"><Hero state={hero} /></div>
<div className="panel-insights grid g3" id="insights"><Insights cards={insights} /></div>
</div>

<div className="panel-tabs-bar">
<div className="seg panel-seg">
{TABS.map((t) => (
              <button
key={t.tab}
type="button"
className={t.tab === tab ? 'on' : undefined}
data-arg={t.tab}
onClick={() => setPanelTabSlice(t.tab)}
              >
{t.label}
</button>
            ))}
</div>
</div>
<div id="panelBody" className="panel-body">
{!list.length ? <p className="empty"><b>Aún no hay oportunidades</b>Lanza el Radar o importa desde Fuentes de datos.</p> : tab === 'top' ? <PanelTop list={topList} /> : tab === 'prob' ? <PanelProb list={sorted} /> : tab === 'markets' ? <PanelMarkets cards={marketCards} /> : tab === 'demand' ? <PanelDemand rows={demandRows} /> : <PanelUpsell items={upsellItems} emptyInner="Sin sugerencias todavía." />}
</div>
</div>
</section>
  );
}

import { topbarBadges } from './panel-run';
import { syncMarketFromS } from '../../store/slices/market';
export function renderMondaySprint(): void {
    /* */
}
export function renderTopbar(): void {
    try {
syncMarketFromS();
    }
    catch (eM) {
        if (typeof safeCatch === "function")
safeCatch(eM, "panel");
    }
    const bd = topbarBadges();

$$('.mchip').forEach((c: Element) => { const el = c as HTMLElement; el.classList.toggle('on', el.dataset.market === bd.market); });
}
export function renderPanelKpis(): void {
    /* */
}
export function renderHero(): void {
    /* */
}
export function renderInsights(): void {
    /* */
}
export function renderPanel(): void {

    try {
renderPanelKpis();
    }
    catch (e) {
safeCatch(e, "panel");
    }
renderHero();
renderInsights();
    try {
renderMondaySprint();
    }
    catch (e) {
safeCatch(e, "panel");
    }
}

publishHarness({ renderTopbar });

import { registerAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';

import { safeCatch } from '../../lib/utils';

import { toast } from '../../lib/dom';
registerAct('renderTopbar', () => { renderTopbar(); });

registerAct('renderPanel', () => { renderPanel(); });
registerAct('renderHero', () => { renderHero(); });
registerAct('renderInsights', () => { renderInsights(); });
