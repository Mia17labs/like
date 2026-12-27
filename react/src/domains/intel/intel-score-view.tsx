import type { AgentResult, BrandData, ScoreBiz } from './intel-base';
import { safeSrc, safeUrl } from '../../lib/dom';
import { consensusOf } from '../../lib/iascore';
import { stageLabel } from '../sistema/stages';
import { FlagCc } from './flagcc';
import { resolveAct } from '../../lib/events';
import type { ActName } from '../../lib/actNames';

export function attrUrl(escaped: string): string {
  return String(escaped)
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

const BANDS: { key: string; label: string; color: string }[] = [
  { key: 'alta', label: '≥ 25 reseñas', color: '#30d158' },
  { key: 'media', label: '10–24 reseñas', color: '#ff9f0a' },
  { key: 'desconocida', label: 'N/D · sin reseñas conocidas', color: '#8e8e93' },
  { key: 'baja', label: '< 10 reseñas', color: '#ff453a' },
];

export function ScoreDist({ list }: { list: ScoreBiz[] }): React.JSX.Element {
  const max = Math.max(1, list.length);
  const n = (key: string) =>
list.filter((b) =>
key === 'desconocida' ? b.reviews == null : b.reviews != null && (key === 'alta' ? b.reviews >= 25 : key === 'media' ? b.reviews >= 10 && b.reviews < 25 : b.reviews < 10),
    ).length;
  return (
    <>
{BANDS.map((bd) => (
        <div key={bd.key} className="dist-row">
<span>
<i className="dot" data-dyn={'background:' + bd.color}></i>
{bd.label}
</span>
<div className="bar">
<i data-dyn={'width:' + Math.round(n(bd.key) / max * 100) + '%;background:' + bd.color}></i>
</div>
<em>{n(bd.key)}</em>
</div>
      ))}
</>
  );
}

function callBizNav(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch { /* sin comercial: noop */ }
}

export function ScoreTable({ list }: { list: ScoreBiz[] }): React.JSX.Element {
  if (!list.length) {
    return (
      <tr>
<td colSpan={7}>
<p className="empty">No businesses en la cartera todavía.</p>
</td>
</tr>
    );
  }
  return (
    <>
{list.map((b, i) => {
        const ia = consensusOf(b);
        return (
        <tr key={i}>
<td className="mono">{i + 1}</td>
<td>
<b>{b.name}</b>
<br />
<span className="dim small">{b.city} <FlagCc cc={b.country} /></span>
</td>
<td className="mono">{b.reviews}</td>
<td className="mono">{b.dist} km</td>
<td>
<span className="stage-chip">{stageLabel(b.stage)}</span>
</td>
<td>{ia ? <span className="pill pill-ia" title={'Consenso IA' + (ia.src ? ' (' + ia.src + ')' : '')}>{ia.n % 1 ? ia.n.toFixed(1) : ia.n}/100</span> : <span className="pill pill-nd" title="Sin medición real disponible">N/A</span>}</td>
<td>
{b.id ? <button type="button" className="btn btn-mini" onClick={() => callBizNav('showBiz', b.id, 'analisis')} aria-label={'Abrir análisis 360 de ' + (b.name || 'negocio')}>Ficha</button> : <span className="dim small" title="El negocio ya no está en la cartera">—</span>}
</td>
</tr>
        );
      })}
</>
  );
}

export function ScoreFichas({ list }: { list: ScoreBiz[] }): React.JSX.Element {
  const fichas = list.filter((b) => !!b.id && consensusOf(b) != null);
  if (!fichas.length) {
    return <p className="empty">Aún no hay consenso aplicado al portfolio — lanza el análisis y pulsa «Apply consensus».</p>;
  }
  return (
    <div className="sc-fichas">
{fichas.map((b) => {
        const ia = consensusOf(b) as { n: number; src: string };
        const tone = ia.n >= 70 ? 'ok' : ia.n >= 40 ? 'mid' : 'low';
        return (
          <div key={b.id} className="sc-ficha">
<div className={'sc-ficha-score sc-ficha-score--' + tone}>{ia.n % 1 ? ia.n.toFixed(1) : ia.n}</div>
<div className="sc-ficha-meta">
<b>{b.name || '—'}</b>
<span>{[b.city, b.country].filter(Boolean).join(' · ') || '—'}</span>
{ia.src ? <span className="dim small">{ia.src}</span> : null}
</div>
<button type="button" className="btn btn-mini" onClick={() => callBizNav('showBiz', b.id, 'analisis')} aria-label={'Abrir análisis 360 de ' + (b.name || 'negocio')}>
Analizar
            </button>
</div>
        );
      })}
</div>
  );
}

export interface ScoreBizItem {
idx: number;
name: string | undefined;
sub: string | undefined;
on: boolean;
}

export function ScoreBizBox({ items, empty, onPick }: { items: ScoreBizItem[]; empty: string; onPick?: (idx: number) => void }): React.JSX.Element {
  if (!items.length) {
    return <div className="score-biz-empty">{empty}</div>;
  }
  return (
    <>
{items.map((x) => (
        <button key={x.idx} type="button" className={'score-biz-item' + (x.on ? ' on' : '')} role="option" aria-selected={!!x.on} {...(onPick ? { onClick: () => onPick(x.idx) } : { 'data-act': 'scorePickBiz', 'data-arg': x.idx })}>
<b>{x.name}</b>
<span>{x.sub}</span>
</button>
      ))}
</>
  );
}

export function ScoreAgentLoading(): React.JSX.Element {
  return <div className="score-agent-loading">Iniciando barrido profundo…</div>;
}

export interface ConsensusData {
brand: BrandData | null;
consensus: number | null;
results: AgentResult[];
}

export function ScoreBrand({ d }: { d: BrandData | null }): React.JSX.Element | null {
  if (!d || !(d.logoUrl || (d.b && d.b.name))) return null;
  const b = d.b || {};
  const rateBits: string[] = [];
  if (b.rating != null) rateBits.push(b.rating + '★');
  if (b.reviews != null) rateBits.push(b.reviews + ' reseñas');
  if (b.phone || b.nationalPhoneNumber) rateBits.push(String(b.phone || b.nationalPhoneNumber));

  const sOk = d.site ? attrUrl(safeUrl(d.site) || '') : '';
  return (
    <div className="score-brand-card">
{d.logoUrl ? (
        <img src={safeSrc(d.logoUrl) || undefined} alt="logo" width="56" height="56" loading="lazy" data-img-fallback />
      ) : (
        <div className="score-brand-fallback">{((b && b.name) || '?').slice(0, 2).toUpperCase()}</div>
      )}
<div className="score-brand-meta">
<b>{(b && b.name) || 'Negocio'}</b>
<span>{[b && b.city, b && b.country, b && (b.sector || b.category), d.host].filter(Boolean).join(' · ')}</span>
{rateBits.length ? <span className="score-brand-stats">{rateBits.join(' · ')}</span> : null}
{d.site ? (
          <span>
<a href={sOk} target="_blank" rel="noopener">{d.site}</a>
</span>
        ) : null}
{b.address || b.formattedAddress ? (
          <span className="dim">{b.address || b.formattedAddress}</span>
        ) : null}
</div>
</div>
  );
}

export function ScoreConsensus({ d }: { d: ConsensusData }): React.JSX.Element {
  return (
    <>
<ScoreBrand d={d.brand} />
<div className="score-consensus">{d.consensus != null ? <><b>{d.consensus}</b><span>/100 consensus</span></> : <span>No consensus</span>}</div>
<div className="score-agent-grid">
{d.results.map((r, i) => (
          <div key={i} className={'score-agent-card ' + (r.ok ? 'ok' : 'err')}>
<div className="score-agent-h">
<b>{r.label}</b>
<span>{r.score != null ? r.score : '—'}</span>
</div>
<pre>{(r.text || '').slice(0, 700)}</pre>
</div>
        ))}
</div>
</>
  );
}
