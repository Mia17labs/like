import type { AnaDeep, AnaService, BizReview, DeepData, DnsState, DossierBiz, EmailState, MultiResult, ScoreCascBrand, ScoreCascRow } from './intel-base';
import { attrUrl } from './intel-score-view';
export { ScoreDist, ScoreTable, ScoreFichas, ScoreBizBox, ScoreAgentLoading, ScoreBrand, ScoreConsensus } from './intel-score-view';
export type { ScoreBizItem, ConsensusData } from './intel-score-view';
import { uiCompetenciaBiz, uiOpenmartEnrich, uiVisionPhoto, uiYelpReviews, uiYoutubeBiz } from './intel-ui';
import { Fragment } from 'react';
import { esc, eur, safeSrc, safeUrl } from '../../lib/dom';
import { FlagCc } from './flagcc';
import { AnaHero, AnaChannels, AnaPlan, AnaIdentity } from './ana360';
import type { BizItem } from '../../store/slices/biz';
import { normalizeProviderRecord, aggregateReputation, opportunitySignals, sourceChips } from './bizintel';
import { setClfLastResultsSlice as _setClfLastResultsSlice, setScoreDistViewSlice as _setScoreDistViewSlice, setScoreTableViewSlice as _setScoreTableViewSlice, setScoreAgentViewSlice as _setScoreAgentViewSlice, setScoreCascViewSlice as _setScoreCascViewSlice, getScoreCascView as _getScoreCascView, setAnaResultsViewSlice as _setAnaResultsViewSlice, setAnaReportViewSlice as _setAnaReportViewSlice, setAnaMultiViewSlice as _setAnaMultiViewSlice, useAnaReportView as _useAnaReportView, useAnaMultiView as _useAnaMultiView, setEmailViewSlice as _setEmailViewSlice, setDnsViewSlice as _setDnsViewSlice, setBizProfileViewSlice as _setBizProfileViewSlice, setDossierViewSlice as _setDossierViewSlice, setCompetenciaViewSlice as _setCompetenciaViewSlice } from '../../store/slices/misc';

export interface BizContact { email?: string; name?: string; position?: string; source?: string }

export interface SigReason { id?: string; label?: string }

export interface BizProf extends BizItem { reputation?: Record<string, { rating?: unknown; reviews?: unknown }>; contacts?: BizContact[]; social?: Record<string, string>; employees?: unknown; domain?: string; linkedin?: string; logo?: string; sources?: Record<string, unknown> }

export function sanitizeAiReportHtml(html?: unknown): string {
  let s = String(html || '');
s = s.replace(/<script[\s\S]*?<\/script\s*>/gi, '');
s = s.replace(/<style[\s\S]*?<\/style\s*>/gi, '');

s = s.replace(/[\s"'`/=]on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');

s = s.replace(/&(?=#\d|#x)/gi, '&amp;');

s = s.replace(/j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t\s*:/gi, '');
s = s.replace(/data\s*:\s*text\/html/gi, '');
s = s.replace(/<\/?(iframe|object|embed|link|meta|base|form|svg|math|animate|set)(\s[^>]*)?>/gi, '');
  return s;
}

function aiReportDoc(inner: string): string {
  return (
'<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
'body{margin:12px 14px;font:13px/1.65 system-ui,sans-serif;color:#d8dee9;background:#0a0e18;}' +
'h1,h2,h3{color:#e8f9ff;margin:0.8em 0 0.35em}a{color:#5ce8ff}' +
'code{background:rgba(255,255,255,.08);padding:1px 4px;border-radius:4px}' +
'</style></head><body>' + inner + '</body></html>'
  );
}

export function AiReport({ title, bodyHtml }: { title: string; bodyHtml: string }): React.JSX.Element {
  const raw = String(bodyHtml || '');
  const inner = /<[a-z][\s\S]*>/i.test(raw)
? sanitizeAiReportHtml(raw)
: '<pre class="u-prereset">' + raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</pre>';
  return (
    <>
<div className="micro-label">{title || 'Informe IA'}</div>
<div className="ai-report-frame-wrap u-mt8-carddark">
<iframe className="ai-report-frame u-frame-tall-dark" sandbox="allow-scripts" title="Informe IA" srcDoc={aiReportDoc(inner)} />
</div>
</>
  );
}

export interface DeepChannel {
key?: string;
status?: string;
value?: unknown;
}

export function LocalReport({ b, d }: { b?: BizItem | null; d: DeepData }): React.JSX.Element {
  if (!b) {
    return <p className="empty">Sin negocio.</p>;
  }
  if (!d || !d.v) {
    return <p className="empty">Relanza el análisis 360 para generar el resumen con datos reales.</p>;
  }
  const ch = (k: string): string => {
    const c = (d.channels || []).find((x) => x.key === k);
    return esc(c ? c.status : 'n/d');
  };
  const rep3 = esc((d.channels || [])[2] && (d.channels || [])[2].value ? (d.channels || [])[2].value : 'sin reseñas registradas');
  return (
    <>
<div className="micro-label">Resumen de hechos observados · sin IA (motor no disponible)</div>
<p className="u-fs125-sec-lh165">
<b>{b.name}</b> ({b.sector} · {b.city}{' '}
<FlagCc cc={b.country} />)
        <br />
Web: {ch('web')} · Ficha Google: {ch('gbp')} · Reputación: {rep3}
<br />
Redes verificadas: {d.socialVerified ? Object.keys(d.social || {}).filter((k) => (d.social || {})[k]).join(', ') : 'ninguna — sin herramienta de redes conectada'}
. Dominio sugerido: <span className="mono">{d.domain}</span> (verificar DNS). Coste del pack recomendado:{' '}
<b>{eur(d.packCost || 0)}/mes</b> (tarifas publicadas).
      </p>
<p className="dim u-fs115-mt6">Con un motor de IA configurado puedes generar el informe narrativo completo.</p>
</>
  );
}

export function AnalisisResults({ deep, services, reportB }: { deep: AnaDeep; services: AnaService[]; reportB?: (BizItem & { deep?: DeepData }) | null }): React.JSX.Element {
  const d = deep;
  return (
    <div className="a3">
<AnaHero b={reportB} deep={d} services={services} />
<AnaChannels channels={d.channels || []} services={services} />
<div className="a3-split u-mb16">
<AnaPlan services={services} />
<AnaIdentity deep={d} />
</div>
<div className="card card-pad a3-card">
<div className="card-title">Informe narrativo IA</div>
<div className="card-sub">Generado por el motor elegido arriba razonando SOLO sobre los datos observados. Sin motor disponible: n/d.</div>
<div id="anaReport">
<AnaReportHost reportB={reportB} />
</div>
</div>
{(d.multi && d.multi.length) || d.unifiedReport ? <MultiCard multi={d.multi || null} unified={!!d.unifiedReport} /> : null}
</div>
  );
}

export function MultiCard({ multi, unified }: { multi: MultiResult[] | null; unified: boolean }): React.JSX.Element {
  const nOk = (multi || []).filter((r) => r.ok).length;
  const nJson = (multi || []).filter((r) => r.jsonOk).length;
  const n = (multi || []).length;
  return (
    <div className="card card-pad u-mt16">
<div className="card-title">Informe multi-modelo</div>
<div className="card-sub">
{n ? nOk + '/' + n + ' modelos respondieron · JSON válido: ' + nJson : 'solo informe unificado'} · ESCENARIO de síntesis entre modelos.
      </div>
{unified ? <div id="anaMultiReport"><AnaMultiHost /></div> : null}
{n ? (
        <details className="u-mt10">
<summary className="dim u-cursor-ptr">Respuestas crudas por modelo</summary>
{(multi || []).map((r, i) => (
            <div key={i} className="u-mt8">
<b className="mono u-fs11">{r.model || ''}{r.ok ? '' : ' · ERROR'}</b>
<pre className="mono u-codebox">{String(r.text || '').slice(0, 2000)}</pre>
</div>
          ))}
</details>
      ) : null}
</div>
  );
}

export function EmailResults({ state }: { state: EmailState }): React.JSX.Element {
  if (state.kind === 'empty') {
    return <p className="dim">Sin emails.{state.errors.length ? ' ' + state.errors.join(' · ') : ''}</p>;
  }
  if (state.kind === 'error') {
    return <p className="dim">{state.message}</p>;
  }
  return (
    <>
<div className="email-find-meta dim small">{state.provider}{state.organization ? ' · ' + state.organization : ''}{state.pattern ? ' · patrón ' + state.pattern : ''}</div>
<ul className="email-find-list">
{state.emails.map((e, i) => (
          <li key={i}>
<button type="button" className="btn btn-mini" data-em={e.email} data-act="copyDataEm">
Copiar
            </button>{' '}
<b>{e.email}</b>
{e.name ? (
              <>
{' '}
<span className="dim">{e.name}</span>
</>
            ) : null}
{e.position ? <span> · {e.position}</span> : null}
{e.confidence != null ? <span> · {String(e.confidence)}</span> : null}
</li>
        ))}
</ul>
</>
  );
}

export function DnsResult({ state }: { state: DnsState }): React.JSX.Element {
  if (state.kind === 'checking') {
    return <p className="empty">Comprobando {state.text}…</p>;
  }
  const card = (domain: string, taken: boolean): React.JSX.Element => (
    <div className={'dns-card ' + (taken ? 'bad' : 'good')}>
<b className="mono">{domain}</b>
<span className={'pill ' + (taken ? 'pill-baja' : 'pill-alta')}>{taken ? 'Ocupado' : 'Libre'}</span>
{state.kind === 'single' ? (
        <p>{taken ? 'El dominio ya resuelve a un servidor: probablemente está en uso.' : 'No se encontraron registros A: el dominio parece estar libre para registrar.'}</p>
      ) : null}
</div>
  );
  if (state.kind === 'single') {
    return card(state.domain, state.taken);
  }
  return (
    <>
{state.rows.map((x, i) => (
        <Fragment key={i}>{card(x.d, x.taken)}</Fragment>
      ))}
</>
  );
}

export function BizProfile({ rec }: { rec?: unknown }): React.JSX.Element {

  const b: BizProf = normalizeProviderRecord(rec) as unknown as BizProf;
  const sig = opportunitySignals(b);
  const rep = aggregateReputation(b);
  const chips: string[] = sourceChips(b);
  const repRows: { k: string; rating: unknown; reviews: unknown }[] = [];
  ['google', 'yelp', 'tripadvisor'].forEach(function (k) {
    const s = (b.reputation && b.reputation[k]) || (rep.sources && rep.sources[k]);
    if (!s || s.rating == null) return;
repRows.push({ k, rating: s.rating, reviews: s.reviews });
  });
  const contacts: BizContact[] = (b.contacts || []).slice(0, 8);
  const reasons: SigReason[] = sig.reasons || [];
  const social: Record<string, string> = b.social || {};
  const socialKeys = ['instagram', 'facebook', 'linkedin', 'tiktok', 'youtube'].filter((k) => social[k]);
  return (
    <>
<div className="bi-profile-head">
{b.logo ? <img className="bi-logo" src={safeSrc(b.logo) || undefined} width="48" height="48" alt="" data-img-fallback /> : null}
<div>
<b>{b.name || '—'}</b>
<div className="dim small">{b.sector || ''}{b.city ? ' · ' + b.city : ''}</div>
<div className="bi-chips">
{chips.map((c, i: number) => (
              <Fragment key={i}>
{i > 0 ? ' ' : null}
<span className="chip">{c}</span>
</Fragment>
            ))}
</div>
</div>
<div className="pill pill-media" title="Señales observadas en las fuentes conectadas">
Señales: {(sig.reasons || []).length}
</div>
</div>
<div className="bi-grid">
<div className="bi-block">
<div className="bi-block-title">Reputación</div>
{repRows.length ? (
            <>
{repRows.map((s, i) => (
                <div key={i} className="bi-rep-row">
<b>{s.k}</b> <span>{String(s.rating)}★</span>{' '}
<span className="dim">{String(s.reviews != null ? s.reviews : '—')} rev</span>
</div>
              ))}
</>
          ) : (
            <div className="dim small">Sin reputación multi-fuente aún</div>
          )}
{rep.consistency !== 'unknown' ? (
            <div className="dim small">Consistencia: {rep.consistency}</div>
          ) : null}
</div>
<div className="bi-block">
<div className="bi-block-title">Empresa</div>
<div className="dim small">{b.employees != null ? String(b.employees) + ' empleados · ' : ''}{b.domain ? b.domain : 'sin dominio'}</div>
{b.linkedin ? (
            <div>
<a href={attrUrl(safeUrl(b.linkedin))} target="_blank" rel="noopener">
LinkedIn
              </a>
</div>
          ) : null}
</div>
<div className="bi-block">
<div className="bi-block-title">Contactos</div>
{contacts.length ? (
            <>
{contacts.map((c, i: number) => (
                <div key={i} className="bi-contact">
<b>{c.email || ''}</b>{' '}
<span className="dim">{c.name || ''}{c.position ? ' · ' + c.position : ''}{' · ' + (c.source || '')}</span>
</div>
              ))}
</>
          ) : (
            <div className="dim small">Sin contactos</div>
          )}
</div>
<div className="bi-block">
<div className="bi-block-title">Marca / social</div>
{socialKeys.length ? (
            <>
{socialKeys.map((k, i) => (
                <Fragment key={k}>
{i > 0 ? ' ' : null}
<a className="chip" href={attrUrl(safeUrl(social[k]))} target="_blank" rel="noopener">{k}</a>
</Fragment>
              ))}
</>
          ) : (
            <div className="dim small">Sin URLs verificadas</div>
          )}
</div>
<div className="bi-block bi-block-wide">
<div className="bi-block-title">Señales detectadas</div>
<ul className="bi-reasons">
{reasons.length ? (
              <>
{reasons.map((r, i: number) => (
                  <li key={i}>{r.label || r.id}</li>
                ))}
</>
            ) : (
              <li className="dim">Sin señales extra</li>
            )}
</ul>
</div>
</div>
</>
  );
}

export function Dossier({ b }: { b?: DossierBiz | null }): React.JSX.Element {
  if (!b) {
    return <p className="empty">Negocio no encontrado</p>;
  }
  const g = b.google || {};
  const huecos: string[] = [];
  if (!b.phone) huecos.push('sin teléfono');
  if (!b.website) huecos.push('sin web');
  if (!b.photoUrl) huecos.push('sin foto de fachada');
  if (!g.hours) huecos.push('sin horarios');
  if (!g.reviews) huecos.push('sin reviews capturadas');
  if (b.website && !b.pagespeed) huecos.push('sin PageSpeed');
  const angulos: string[] = [];
  if (!b.website) angulos.push('Landing + WhatsApp urgente (captura tráfico de Maps sin web)');
  if (b.pagespeed && b.pagespeed.score != null && b.pagespeed.score < 50) angulos.push('Web lenta (' + b.pagespeed.score + '/100): rediseño de velocidad');
  if ((b.rating ?? 0) < 4.2 && (b.reviews ?? 0) > 10) angulos.push('Reputación mejorable (' + b.rating + '★): pack reseñas');
  if (!b.photoUrl) angulos.push('Fotografía profesional de fachada/local');
  if (g.hours) angulos.push('Ficha Google optimizada (horarios ya completos: buen cliente digital)');
  if (!angulos.length) angulos.push('Perfil sólido: propuesta de pack recurrente (SMM/SEO local)');
  return (
    <div className="card-pad dossier-google">
<div className="card-title">Dossier de inteligencia · {b.name}</div>
<p className="dim small">
Fuentes: {g.source || 'Radar/OSM'}
{g.enrichedAt ? ' · capturado ' + g.enrichedAt : ' · sin enriquecer aún'}
</p>
{b.photoUrl ? (
        <img className="dossier-foto" src={attrUrl(safeUrl(b.photoUrl))} alt="Fachada" width="240" height="160" loading="lazy" data-img-fallback data-fallback-label={(b.name || '?').slice(0, 2)} />
      ) : null}
<h4>Identidad</h4>
<ul>
<li>Dirección: {b.address || b.city || 'N/D'}</li>
<li>Teléfono: {b.phone ? b.phone : 'N/D'}</li>
<li>Web: {b.website ? b.website : 'N/D'}</li>
{g.editorial ? <li>Resumen Google: {g.editorial}</li> : null}
</ul>
{g.hours ? (
        <>
<h4>Horarios</h4>
<ul>
{g.hours.map((x: string, i: number) => (
              <li key={i}>{x}</li>
            ))}
</ul>
</>
      ) : null}
<h4>Reputación</h4>
<ul>
<li>{b.rating != null ? b.rating + '★ · ' + (b.reviews || 0) + ' reseñas' : 'N/D'}</li>
</ul>
{g.reviews && g.reviews.length ? (
        <>
<h4>Reviews recientes</h4>
{g.reviews.map((rv: BizReview, i: number) => (
            <blockquote key={i} className="dossier-review">
{rv.texto || '(sin texto)'} — {rv.autor}
{rv.rating ? ' · ' + rv.rating + '★' : null}
</blockquote>
          ))}
</>
      ) : null}
{b.pagespeed ? (
        <>
<h4>Rendimiento web (PageSpeed móvil)</h4>
<ul>
<li>
Score: {b.pagespeed.score != null ? b.pagespeed.score + '/100' : 'N/D'}
{b.pagespeed.lcp ? ' · LCP ' + b.pagespeed.lcp : null}
{b.pagespeed.fcp ? ' · FCP ' + b.pagespeed.fcp : null}
</li>
</ul>
</>
      ) : null}
{b.presence && b.presence.links && b.presence.links.length ? (
        <>
<h4>Presencia web (Custom Search)</h4>
<ul>
{b.presence.links.slice(0, 5).map((l: { title?: string }, i: number) => (
              <li key={i}>{l.title}</li>
            ))}
</ul>
</>
      ) : null}
{b.addressQuality ? (
        <>
<h4>Dirección validada (Address Validation)</h4>
<ul>
<li>
{b.addressQuality.formatted || b.address}
{b.addressQuality.complete ? ' · completa' : ' · incompleta'}
</li>
</ul>
</>
      ) : null}
<h4>Competencia en la zona</h4>
<p className="small dim">Densidad real vía Places Aggregate (misma key Google).</p>
<div className="u-row">
<button type="button" className="btn btn-mini" data-args={'["' + b.id + '",5000,0]'} onClick={() => uiCompetenciaBiz(b.id, 5000, 0)}>
Contar negocios ≤5 km
        </button>
<button type="button" className="btn btn-mini" data-args={'["' + b.id + '",5000,4]'} onClick={() => uiCompetenciaBiz(b.id, 5000, 4)}>
Competidores 4★+ en 5 km
        </button>
</div>
{b.youtube ? (
        <>
<h4>Canal de YouTube</h4>
<ul>
<li>
{b.youtube.title || 'N/D'} · {b.youtube.subs != null ? b.youtube.subs + ' subs' : 'subs N/D'} ·{' '}
{b.youtube.videos != null ? b.youtube.videos + ' vídeos' : 'vídeos N/D'}
</li>
</ul>
</>
      ) : null}
{b.openmart && (b.openmart.email || b.openmart.phone || b.openmart.ownerName) ? (
        <>
<h4>Enriquecimiento Openmart</h4>
<ul>
{b.openmart.ownerName ? <li>Decisor: {b.openmart.ownerName}</li> : null}
{b.openmart.email ? <li>Email: {b.openmart.email}</li> : null}
{b.openmart.phone ? <li>Teléfono: {b.openmart.phone}</li> : null}
</ul>
</>
      ) : null}
{b.yelp && b.yelp.reviewsText && b.yelp.reviewsText.length ? (
        <>
<h4>Reseñas Yelp (texto)</h4>
{b.yelp.reviewsText.map((rv: BizReview, i: number) => (
            <blockquote key={i} className="dossier-review">
{rv.texto || '(sin texto)'} — {rv.autor}
{rv.rating ? ' · ' + rv.rating + '★' : null}
</blockquote>
          ))}
</>
      ) : null}
<h4>Huecos detectados</h4>
{huecos.length ? (
        <ul>
{huecos.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
</ul>
      ) : (
        <p className="small">Ninguno — ficha completa.</p>
      )}
<h4>Ángulo de venta sugerido</h4>
<ul>
{angulos.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
</ul>
<div className="u-row-my10">
{b.photoUrl ? (
          <button type="button" className="btn btn-mini" data-arg={b.id} onClick={() => uiVisionPhoto(b.id)}>
Vision: analizar foto
          </button>
        ) : null}
<button type="button" className="btn btn-mini" data-arg={b.id} onClick={() => uiYoutubeBiz(b.id)}>
YouTube del negocio
        </button>
<button type="button" className="btn btn-mini" data-arg={b.id} onClick={() => uiYelpReviews(b.id)}>
Reseñas Yelp
        </button>
{b.placeId ? (
          <button type="button" className="btn btn-mini" data-arg={b.id} onClick={() => uiOpenmartEnrich(b.id)}>
Enriquecer con Openmart
          </button>
        ) : null}
</div>
</div>
  );
}

export function CompetenciaCard({ c }: { c: { count: number; zone: string; radiusM: number; minRating: number } }): React.JSX.Element {
  return (
    <>
<b>{c.count}</b> negocios · <b>{c.zone}</b> ≤{Math.round(c.radiusM / 1000)} km con rating ≥{c.minRating}★
    </>
  );
}

export function AnalisisEmpty({ kind }: { kind: 'none' | 'legacy' }): React.JSX.Element {
  if (kind === 'none') {
    return (
      <div className="card card-pad">
<p className="empty">
<b>Sin análisis todavía</b>Elige un negocio y lanza el análisis 360.
        </p>
</div>
    );
  }
  return (
    <div className="card card-pad">
<p className="empty">
<b>Análisis generado con la versión anterior</b>Relanza el análisis 360 para regenerarlo solo con datos reales.
      </p>
</div>
  );
}

export function AnalisisGenerating({ model }: { model: string }): React.JSX.Element {
  return <p className="empty">Generando informe con {model}…</p>;
}

type AnaReportState =
  | { kind: 'generating'; model: string }
  | { kind: 'local'; b: (BizItem & { deep?: DeepData }) | null }
  | { kind: 'ai'; title: string; bodyHtml: string };
function anaReportState(v: unknown): AnaReportState | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; model?: unknown; b?: unknown; title?: unknown; bodyHtml?: unknown };
  if (o.kind === 'generating') return { kind: 'generating', model: typeof o.model === 'string' ? o.model : '' };
  if (o.kind === 'local') return { kind: 'local', b: (o.b && typeof o.b === 'object' ? o.b : null) as (BizItem & { deep?: DeepData }) | null };
  if (o.kind === 'ai') return { kind: 'ai', title: typeof o.title === 'string' ? o.title : '', bodyHtml: typeof o.bodyHtml === 'string' ? o.bodyHtml : '' };
  return null;
}
function AnaReportHost({ reportB }: { reportB?: (BizItem & { deep?: DeepData }) | null }): React.JSX.Element {
  const r = anaReportState(_useAnaReportView());
  if (!r) return <LocalReport b={reportB} d={(reportB && reportB.deep) || {}} />;
  if (r.kind === 'generating') return <AnalisisGenerating model={r.model} />;
  if (r.kind === 'local') return <LocalReport b={r.b} d={(r.b && r.b.deep) || {}} />;
  return <AiReport title={r.title} bodyHtml={r.bodyHtml} />;
}
function AnaMultiHost(): React.JSX.Element | null {
  const v = _useAnaMultiView() as { title?: unknown; bodyHtml?: unknown } | null;
  if (!v || typeof v !== 'object') return null;
  return <AiReport title={typeof v.title === 'string' ? v.title : ''} bodyHtml={typeof v.bodyHtml === 'string' ? v.bodyHtml : ''} />;
}

export function ScoreCascList({ rows }: { slot: string | number; rows: ScoreCascRow[] | null }): React.JSX.Element {
  if (!rows || !rows.length) {
    return (
      <>
<p className="empty">Sin modelos disponibles</p>
</>
    );
  }
  return (
    <>
{rows.map((x) => (
        <button key={x.name + '#' + x.rank} type="button" className={'score-casc-item' + (x.on ? ' on' : '')} data-act="scorePickCasc" data-args={x.argsJson}>
<span className="score-casc-row">
<span className="score-casc-name">{x.name}</span>
<span className="score-casc-meta">{x.meta}</span>
<span className="score-casc-badge">
#{x.rank}
</span>
</span>
</button>
      ))}
</>
  );
}

export function ScoreCasc({ slot, brands, rows }: { slot: string | number; brands: ScoreCascBrand[]; rows: ScoreCascRow[] | null }): React.JSX.Element {
  return (
    <>
<div className="score-casc-inner">
<div className="score-casc-hint">Ordenado por encaje para análisis · puesto ordinal, no un % medido</div>
<div className="score-casc-brands">
{brands.map((b) => (
            <button key={b.b + b.slot} type="button" className={'score-casc-brand' + (b.on ? ' on' : '')} data-brand={b.b} data-act="scoreCascShowBrand" data-arg={b.slot} data-arg-this>
{b.logo ? <img src={safeSrc(b.logo) || undefined} width={14} height={14} alt="" /> : null}
<span>{b.b}</span>
<em data-dyn={'color:' + b.fg}>{b.label}</em>
</button>
          ))}
</div>
<div className="score-casc-list" id={'scoreCascList' + slot}>
<ScoreCascList slot={slot} rows={rows} />
</div>
</div>
</>
  );
}

export * from './intel-base';
export * from './intel-enrich';
export * from './intel-score';
export * from './intel-net';
export * from './intel-osint';
export * from './intel-ui';
