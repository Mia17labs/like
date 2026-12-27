export interface ComRow {
name?: string;
zone?: string;
phone?: string;
n?: number;
}

export interface LogRow {
kind?: string;
ts?: string | number;
msg?: string;
}

export type PlacesState =
  | { kind: 'querying'; city: string }
  | { kind: 'msg'; msg: string }
  | { kind: 'done'; added: number; city: string; radiusKm: number; onlyNoWeb: boolean }
  | { kind: 'error'; message: string };

export function ComRows({ coms }: { coms: ComRow[] }): React.JSX.Element {
  if (!coms.length) {
    return <p className="dim small">Crea comerciales en Usuarios para asignar leads en round-robin.</p>;
  }
  return (
    <>
{coms.map((u, i) => (
        <div key={i} className="auto-com-row">
<b>{u.name}</b>
<span>{u.zone || 'ALL'}{' · ' + (u.phone || 'sin tlf')}</span>
<em>{u.n} leads</em>
</div>
      ))}
</>
  );
}

export function AutoLogList({ log }: { log: LogRow[] }): React.JSX.Element {
  return (
    <>
{log.map((l, i) => (
        <div key={i} className={'log-row' + (l.kind ? ' ' + l.kind : '')}>
<span className="mono dim">{l.ts}</span>
{' '}
<span>{l.msg}</span>
</div>
      ))}
</>
  );
}

export function PlacesBox({ state }: { state: PlacesState }): React.JSX.Element {
  if (state.kind === 'querying') {
    return <p className="empty">Consultando Google Places en {state.city}…</p>;
  }
  if (state.kind === 'msg') {
    return <p className="empty">{state.msg}</p>;
  }
  if (state.kind === 'error') {
    return <p className="empty">Error: {state.message}</p>;
  }
  return (
    <div className="guide-box u-m0">
<span><b>+{state.added} negocios</b> añadidos a la Cartera desde Google Places · {state.city} · radio {state.radiusKm} km. {state.onlyNoWeb ? 'Solo sin web.' : 'Incluye los que tenían websiteUri filtrados en el barrido estándar.'}</span>
</div>
  );
}

export function Briefing({ lines }: { lines: string }): React.JSX.Element {
  return (
    <>
<div className="card-title">Briefing del día</div>
<pre className="u-premono">{lines}</pre>
<div className="u-frow8-mt12w">
<button className="btn btn-mini btn-primary" data-act="showView" data-arg="agenda">
Ir a Agenda
        </button>
<button className="btn btn-mini" data-act="enrichWeakLeads">
Enriquecer débiles
        </button>
<button type="button" className="btn btn-mini" data-act="copyBriefingText">
Copiar
        </button>
</div>
</>
  );
}

export function EnrichBtnLabel(): React.JSX.Element {
  return (
    <>
<svg className="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
<path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
</svg>{' '}
Enriquecer débiles con Google
    </>
  );
}

import type { BizItem } from '../../store/slices/biz';

import { setPlacesViewSlice as _setPlacesView } from '../../store/slices/misc';

import { setOvImportSlice as _setOvImport } from '../../store/slices/ovImport';
import {
scheduleOnProposal as _scheduleOnProposalRun,
locateErrorText as _locateErrorText,
resolveGpsRow as _resolveGpsRow,
dispatchLead as _dispatchLeadRun,
autoLogData as _autoLogData,
toggleAutoData as _toggleAutoData,
runAutoCycleData as _runAutoCycleData,
scanOneZoneData as _scanOneZoneData,
importDatosCore as _importDatosCore,
enrichWeakCore as _enrichWeakCore,
briefingData as _briefingData,
} from './auto-run';

function _qs(sel: string): HTMLInputElement | null {
  try {
    return typeof document !== 'undefined' ? document.querySelector(sel) : null;
  } catch {
    return null;
  }
}

import { toast as _toastDirect, copyText as _copyTextDirect } from '../../lib/dom';

import { safeCatch as _safeCatchDirect } from '../../lib/utils';

function _toast(msg: string, type?: string): void {
  try {
_toastDirect(msg, type);
  } catch {
    /* noop */
  }
}

function showPlacesView(state: PlacesState): void {
_setPlacesView(state);
}

export function autoScheduleOnProposal(b: BizItem): void {
_scheduleOnProposalRun(b);
}
export interface DispatchOpts {
packIds?: string[];
channel?: string;
}
export async function autoDispatchLead(b: BizItem, opts?: DispatchOpts): Promise<unknown> {
  return await _dispatchLeadRun(b, opts);
}
export function autoLog(msg?: string, kind?: string): void {
_autoLogData(msg, kind);
}
export function toggleAuto(): void {
_toggleAutoData();
}
export function runAutoCycle(manual?: boolean): void {
_runAutoCycleData(manual);
}
export function renderAuto(): void {
  /* */
}
export async function scanOneZone(zone: string, radius: number, useGoogle: boolean, useOSM: boolean, depth: number, onProgress?: ((done: number, total: number) => void) | null): Promise<unknown> {
  return await _scanOneZoneData(zone, radius, useGoogle, useOSM, depth, onProgress);
}

import { autoLocateZone } from '../captura/gps-locate';

export async function importGoogleDatos(): Promise<void> {
  const cityEl = _qs('#gpCity');
  const city = cityEl ? cityEl.value : '';
  const radiusEl = _qs('#gpRadius');
  const radius = parseInt(radiusEl ? radiusEl.value : '5000', 10) || 5000;
  const depthEl = _qs('#gpDepth');
  const depth = parseInt(depthEl ? depthEl.value : '10', 10) || 10;
  const noWebEl = _qs('#gpOnlyNoWeb');
  const onlyNoWeb = noWebEl ? noWebEl.checked : true;

_setOvImport({ busy: true });
showPlacesView({ kind: 'querying', city: city });
  try {
    const r = await _importDatosCore({
city: city,
radius: radius,
depth: depth,
onlyNoWeb: onlyNoWeb,
onMsg: function (msg: string) {
showPlacesView({ kind: 'msg', msg: msg });
      },
    });
    if (r.fatal === 'nokey' || r.fatal === 'nocity') return;
showPlacesView(r.ok
? { kind: 'done', added: r.added || 0, city: city, radiusKm: radius / 1000, onlyNoWeb: onlyNoWeb }
: { kind: 'error', message: r.fatal ?? 'error' });
  } finally {
_setOvImport({ busy: false });
  }
}

let __enriching = false;
export async function enrichWeakLeads(): Promise<void> {
  if (__enriching) {
_toast('Ya hay un enriquecimiento en curso', 'warn');
    return;
  }
__enriching = true;
  const btn = (() => {
    try {
      return document.getElementById('btnEnrich') as HTMLButtonElement | null;
    } catch {
      return null;
    }
  })();
  if (btn) {
btn.disabled = true;
  }
  try {
    await _enrichWeakCore();
  } finally {
__enriching = false;
    if (btn) {
btn.disabled = false;
    }
  }
}

export function copyBriefingText(): void {
  const box = _qs('#briefingBox');
  const pre = box && box.querySelector('pre');
  if (pre) _copyTextDirect(pre.textContent).then(function () {
_toast('Briefing copiado');
    }, function (e: unknown) {
_safeCatchDirect(e, 'auto:clip');
    });
}

import { registerAct } from '../../lib/events';
registerAct('enrichWeakLeads', enrichWeakLeads);
registerAct('copyBriefingText', copyBriefingText);

registerAct('autoLocateZone', (a) => autoLocateZone(a as Event | undefined));
