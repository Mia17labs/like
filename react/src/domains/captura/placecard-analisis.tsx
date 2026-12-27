
import { useState } from 'react';
import type { BizItem } from '../../store/slices/biz';
import { bizById } from '../intel/domain';
import { consensusOf } from '../../lib/iascore';
import { runAnalisisCore } from '../intel/analisis-run';
import { showBiz } from '../sistema/misc';
import { eur } from '../../lib/dom';
import { UiIcon } from '../sistema/ui-icons';

interface DeepView {
  ts?: unknown;
  services?: unknown;
  unifiedReport?: unknown;
  multi?: unknown[] | null;
}

function deepView(b: BizItem): DeepView | null {
  const d = b.deep;
  return d && typeof d === 'object' ? (d as DeepView) : null;
}

export function PlaceAnalisisPanel({ biz }: { biz: BizItem | null }): React.JSX.Element {
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);
  void tick; 

  
  const local = biz && biz.id ? bizById(String(biz.id)) : null;
  const src: BizItem | null = local || biz;
  const deep = src ? deepView(src) : null;
  const ia = src ? consensusOf(src) : null;
  const canRun = !!(local && local.id);

  const tsNum = deep && typeof deep.ts === 'number' ? deep.ts : 0;
  const tsLbl = tsNum > 0 ? new Date(tsNum).toLocaleDateString() : '';
  const rawRows = deep && Array.isArray(deep.services) ? (deep.services as Array<Record<string, unknown>>) : [];
  const svcRows = rawRows
    .map((r) => ({
      name: r && typeof r.name === 'string' ? r.name : '',
      mrr: r && typeof r.mrr === 'number' ? r.mrr : 0,
      reason: r && typeof r.reason === 'string' ? r.reason : '',
    }))
    .filter((r) => r.name)
    .slice(0, 4);
  const nModels = deep && Array.isArray(deep.multi) ? deep.multi.length : 0;
  const report = deep && typeof deep.unifiedReport === 'string' ? deep.unifiedReport : '';
  const reportShort = report.length > 280 ? report.slice(0, 280) + '…' : report;

  const run = (): void => {
    if (busy || !local || !local.id) return;
    const idRun = String(local.id);
    setBusy(true);
    void (async (): Promise<void> => {
      try {
        await runAnalisisCore({ bizId: idRun });
      } catch { /* */ }
      setBusy(false);
      setTick((v) => v + 1);
    })();
  };

  const emptyNote = canRun
    ? 'Sin análisis todavía. Ejecuta el Análisis 360 para cruzar señales reales: web, reseñas, presencia local.'
    : 'Sin análisis. Es una ficha del pool del equipo: dale entrada en Cartera (Leads → A Cartera) para poder ejecutar el Análisis 360.';

  return (
    <div className="pc-analisis">
      {ia ? (
        <div className="pc-ia">
          <span className="pill pill-ia" title={'Consenso IA' + (ia.src ? ' (' + ia.src + ')' : '')}>
            {(ia.n % 1 ? ia.n.toFixed(1) : ia.n)}/100
          </span>
        </div>
      ) : null}
      {!deep ? <p className="pc-empty">{emptyNote}</p> : (
        <>
          <ul className="pc-rows">
            <li><UiIcon name="clock" /><span>{tsLbl ? 'Último análisis · ' + tsLbl : 'Análisis disponible'}</span></li>
            {nModels > 0 ? <li><UiIcon name="grid" /><span>Modelos IA consultados · {nModels}</span></li> : null}
          </ul>
          {svcRows.length ? (
            <ul className="pc-rows">
              {svcRows.map((r) => (
                <li key={r.name}>
                  <UiIcon name="chart" />
                  <span>
                    {r.name + (r.mrr ? ' · ' + eur(r.mrr) : '')}
                    {r.reason ? <span className="dim small"> — {r.reason}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {reportShort ? <p className="dim small">{reportShort}</p> : null}
        </>
      )}
      {canRun ? (
        <div className="pc-cands">
          <button type="button" className="pc-cand" onClick={run} disabled={busy} aria-label={'Ejecutar Análisis 360 de ' + String((local && local.name) || 'el negocio')}>
            <b>{busy ? 'Analizando…' : 'Ejecutar Análisis 360'}</b>
            <span>Cruza señales reales y propone servicios con MRR</span>
          </button>
          <button type="button" className="pc-cand" onClick={() => { showBiz(String(local.id), 'analisis'); }} aria-label="Abrir el informe completo en Análisis 360">
            <b>Abrir Análisis 360</b>
            <span>Informe completo y multi-modelo</span>
          </button>
          <button type="button" className="pc-cand" onClick={() => { showBiz(String(local.id), 'web'); }} aria-label="Generar prototipo web en Webs">
            <b>Prototipo web</b>
            <span>Se abre en Webs con el modo estándar</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
