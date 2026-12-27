import type { BizItem } from '../../store/slices/biz';

import { svcById } from '../comercial/svcatalog';
import type { ActName } from '../../lib/actNames';

export interface ScanGap {
sev?: string;
title?: string;
why?: string;
pitch?: string;
}

export interface ScanRow {
id?: string;
name?: string;
country?: string;
lang?: string;
sector?: string;
city?: string;
rating?: number | null; 
reviews?: number | null;
phone?: string;
topPitch?: string;
gaps?: ScanGap[];
packs?: string[];
}

import { resolveAct } from '../../lib/events';
function goProposalFor(...a: unknown[]): void {
  try {

    const f = resolveAct('goProposalFor');
    if (typeof f === 'function') f(...a);
  } catch { /* sin comercial: noop */ }
}

function callBizNav(name: ActName, ...args: unknown[]): void {
  try {
    if (name === 'goProposalFor') {
goProposalFor(...args);
      return;
    }
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

function svcLabelRaw(id: unknown): string {

  const g = globalThis as unknown as { svcById?: (pid: string) => ArrayLike<unknown> | null };
  const fn = (typeof g.svcById === 'function') ? g.svcById : svcById;
  const s = fn(String(id));
  return (s ? s[1] : id) as string;
}

export function ScanRowItem({ r }: { r: ScanRow }): React.JSX.Element {
  const n = (r.gaps || []).length;
  const flag = ({ ES: 'ES', IT: 'IT', PT: 'PT', US: 'US' } as Record<string, string>)[r.country ?? ''] || r.country || '';
  return (
    <div className="scanx-row">
<div className="scanx-main">
<b>{r.name}</b> <span className="chip">{flag} · {(r.lang || '').toUpperCase()}</span>
<span className="chip">
{n} hueco{n === 1 ? '' : 's'} detectado{n === 1 ? '' : 's'}
</span>
<span className="dim">
{r.sector || ''} · {r.city || ''} · ★ {r.rating ?? 'N/D'} · {r.reviews ?? 'N/D'} reseñas
          {r.phone ? ' · tel' : ' · sin tel'}
</span>
{r.topPitch ? (
          <div className="scanx-top">
Ángulo: <b>{r.topPitch}</b>
</div>
        ) : null}
<ul className="scanx-ul">
{(r.gaps || []).map((gl, i) => (
            <li key={i} className={'scanx-iss scanx-' + gl.sev}>
<strong>{gl.title}</strong> — {gl.why}
<div className="scanx-pitch">→ {gl.pitch}</div>
</li>
          ))}
</ul>
<div className="scanx-packs">
{(r.packs || []).map((id, i: number) => (
            <button
key={i}
type="button"
className="btn btn-mini"
data-act="scanxOffer"
data-args={JSON.stringify([r.id, id])}
            >
{svcLabelRaw(id)}
</button>
          ))}
</div>
</div>
<div className="scanx-actions">
<button type="button" className="btn btn-mini btn-primary" data-arg={r.id} onClick={() => callBizNav('goProposalFor', r.id)}>
Propuesta ({(r.lang || 'es').toUpperCase()})
        </button>
<button type="button" className="btn btn-mini" data-args={JSON.stringify([r.id, 'analisis'])} onClick={() => callBizNav('showBiz', r.id, 'analisis')}>
360
        </button>
</div>
</div>
  );
}

function counts(res: ScanRow[]): { crit: number; mid: number; ok: number } {
  const crit = res.filter((r) => (r.gaps || []).some((gl) => gl.sev === 'high')).length;
  const mid = res.filter((r) => !(r.gaps || []).some((gl) => gl.sev === 'high') && (r.gaps || []).length > 0).length;
  const ok = res.filter((r) => !(r.gaps || []).length).length;
  return { crit, mid, ok };
}

export function ScanKpis({ res }: { res: ScanRow[] }): React.JSX.Element {
  if (!res.length) {
    return (
      <>
<div className="pkpi"><span className="pkpi-label">Estado</span><b>—</b><em>Elige pestaña y escanea</em></div>
<div className="pkpi"><span className="pkpi-label">Lógica</span><b>1 gap</b><em>= 1 ángulo de venta</em></div>
<div className="pkpi"><span className="pkpi-label">Idioma</span><b>auto</b><em>según país del comercio</em></div>
</>
    );
  }
  const { crit, mid, ok } = counts(res);
  return (
    <>
<div className="pkpi pkpi-hi"><span className="pkpi-label">Con hueco crítico</span><b>{crit}</b><em>≥1 fallo grave detectado</em></div>
<div className="pkpi"><span className="pkpi-label">Mejorables</span><b>{mid}</b><em>solo detalles menores</em></div>
<div className="pkpi pkpi-ok"><span className="pkpi-label">Sin huecos</span><b>{ok}</b><em>nada detectado en esta pestaña</em></div>
</>
  );
}

export function ScanBox({ res }: { res: ScanRow[] }): React.JSX.Element {
  if (!res.length) {
    return <p className="empty">Pulsa <b>Escanear ahora</b>. Verás el hueco, el porqué y el pack — no solo un número.</p>;
  }
  return (
    <>
{res.slice(0, 100).map((r, i) => (
        <ScanRowItem key={i} r={r} />
      ))}
</>
  );
}

import {
scanPool as _scanPool,
runActiveScan as _runActiveScan,
runApiScan as _runApiScan,
} from './scan-run';
import { setScannersSlice as _setScannersSlice, syncScannersFromS as _syncScannersFromS } from '../../store/slices/scanners';

export function scannersEnsure(): void {
_syncScannersFromS();
}
export function setScannerTab(tab?: string, _btn?: unknown): void {
scannersEnsure();
_setScannersSlice({ tab: tab, results: [] });
}
export function runActiveScanner(): void {
_runActiveScan();
}
export async function runApiScanner(tab?: string, list?: BizItem[]): Promise<void> {
  await _runApiScan(tab ?? '', list ?? []);
}
export function renderScanners(): void {

scannersEnsure();
}
