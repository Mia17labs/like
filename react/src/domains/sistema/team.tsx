import { eur, $ } from '../../lib/dom';

import { needsPipeApproval } from './auth-run';

import { bizById } from '../intel/domain';

import { propToggleAllObj } from '../comercial/comercial';
import { consensusOf } from '../../lib/iascore';

export function DnsOptions({ list }: { list: { id: string; name: string }[] }): React.JSX.Element {
  if (!list.length) {
    return <option value="">No businesses</option>;
  }
  return (
    <>
{list.map((b) => (
        <option key={b.id} value={b.id}>
{b.name}
</option>
      ))}
</>
  );
}

export interface Objection {
q: string;
a: string;
}

export function Objections({ items }: { items: Objection[] }): React.JSX.Element {
  return (
    <>
<div className="obj-toolbar">
<button type="button" className="btn btn-mini" data-arg="1" onClick={() => propToggleAllObj(1)}>
Expandir todo
          </button>
<button type="button" className="btn btn-mini" data-arg="0" onClick={() => propToggleAllObj(0)}>
Contraer todo
          </button>
</div>
{items.map((o, idx) => (
        <details key={idx} className="obj-item" data-obj={idx}>
<summary className="obj-sum">{o.q}</summary>
<div className="obj-body">
<p>{o.a}</p>
<button type="button" className="btn btn-mini" data-act="copyObjText" data-arg={idx}>
Copiar respuesta
            </button>
</div>
</details>
      ))}
</>
  );
}

export function CallScript({ lines }: { lines: string[] }): React.JSX.Element {
  return (
    <>
{lines.map((line, i) => (
        <div key={i} className="script-row">
<span className="script-num">{i + 1}</span>
<p>{line}</p>
<button type="button" className="btn btn-mini" data-act="copyCallLine" data-arg={i}>
Copiar
          </button>
</div>
      ))}
</>
  );
}

export function ManualCatOptions({ opts }: { opts: { v: string; label: string }[] }): React.JSX.Element {
  return (
    <>
<option value="">Negocios en general</option>
{opts.map((t) => (
        <option key={t.v} value={t.v}>
{t.label}
</option>
      ))}
</>
  );
}

export interface ServRow {
name?: string;
city?: string;
pack?: string | number;
mrr?: number;
estado?: string;

rating?: number | null;
cc?: string;
score?: unknown;
scoreSource?: unknown;
}

export function ServResults({ rows }: { rows: ServRow[] }): React.JSX.Element {
  if (!rows.length) {
    return (
      <tr>
<td colSpan={6}>
<p className="empty">Todavía no hay ejecuciones. Configura el pipeline y pulsa «Ejecutar».</p>
</td>
</tr>
    );
  }
  return (
    <>
{rows.map((r, i) => {
        const ia = consensusOf(r as { score?: unknown; scoreSource?: unknown });
        return (
          <tr key={i}>
<td>
<b>{r.name}</b>
</td>
<td>
{r.city || ''}
{r.cc ? <span className="flag">{r.cc}</span> : null}
{r.rating != null ? <span className="kan-rate" title="Rating real medido">{r.rating} ★</span> : null}
</td>
<td>
{ia ? <span className="pill pill-ia" title={'Consenso IA' + (ia.src ? ' (' + ia.src + ')' : '')}>{ia.n % 1 ? ia.n.toFixed(1) : ia.n}/100</span> : null}
</td>
<td className="mono">{String(r.pack)}</td>
<td className="mono">{eur(r.mrr)}/mes</td>
<td>
<span className={'pill ' + ((r.estado || '').indexOf('cola') >= 0 ? 'pill-alta' : 'pill-media')}>{r.estado}</span>
</td>
</tr>
        );
      })}
</>
  );
}

export interface ServLogRow {
kind?: string;
t?: string;
msg?: string;
}

export function ServLog({ log }: { log: ServLogRow[] }): React.JSX.Element {
  return (
    <>
{log.map((l, i) => (
        <div key={i} className={'log-row' + (l.kind ? ' ' + l.kind : '')}>
<span className="mono dim">{String(l.t || '')}</span>{' '}
<span>{String(l.msg || '')}</span>
</div>
      ))}
</>
  );
}

import { applyPipeStageData, requestPipeMove, approvePipeMoveData, rejectPipeMoveData, ensureTasksData, assignTaskData, deleteTaskData, completeTaskData, teamAssignees, comercialesList, pickComercialForBiz as pickComercialForBizRun, servLogData } from './team-run';
import type { PipeBiz } from './team-run';

import { cityPickerMount } from '../captura/city-parts';
import { filterRadarZones } from '../captura/zonefan';

import { getRadar, syncRadarFromS } from '../../store/slices/radar';
import { renderPipeline } from '../comercial/comercial';
import { getServ, setServSlice } from '../../store/slices/serv';
export function buildKanbanDnD() {
    const board = $('#kanban') as HTMLElement | null;
    if (!board || board.dataset.dndBound)
        return;
board.dataset.dndBound = '1';
board.addEventListener('dragstart', (e: DragEvent) => {
        const t = e.target as Element | null;
        if (t && t.closest && t.closest('.kan-owner-assign, select, input, button, a')) {
e.preventDefault();
            return;
        }
        const card = t && (t.closest('.kan-card') as HTMLElement | null);
        if (!card)
            return;
card.classList.add('dragging');
        (e.dataTransfer as DataTransfer).setData('text/plain', card.dataset.id as string);
        (e.dataTransfer as DataTransfer).effectAllowed = 'move';
    });
board.addEventListener('mousedown', (e: MouseEvent) => {
        const t = e.target as Element | null;
        if (t && t.closest && t.closest('.kan-owner-assign, select, input')) {
e.stopPropagation();
        }
    }, true);
board.addEventListener('dragend', (e: DragEvent) => {
        const card = (e.target as Element | null);
        const c = card && card.closest('.kan-card');
        if (c)
c.classList.remove('dragging');
    });
board.addEventListener('dragover', (e: DragEvent) => {
        const col = (e.target as Element | null);
        const c = col && col.closest('.kan-col');
        if (!c)
            return;
e.preventDefault();
c.classList.add('over');
    });
board.addEventListener('dragleave', (e: DragEvent) => {
        const col = (e.target as Element | null);
        const c = col && col.closest('.kan-col');
        if (c)
c.classList.remove('over');
    });
board.addEventListener('drop', (e: DragEvent) => {
        const t = e.target as Element | null;
        const col = t && (t.closest('.kan-col') as HTMLElement | null);
        if (!col)
            return;
e.preventDefault();
col.classList.remove('over');
        const id = (e.dataTransfer as DataTransfer).getData('text/plain');
        const b = bizById(id);
        if (!b)
            return;
        const nextStage = col.dataset.stage as string;
        const prev = b.stage || 'nuevo';
        if (nextStage === prev)
            return;

        if (typeof needsPipeApproval === 'function' && needsPipeApproval()) {

requestPipeMove(b, nextStage, prev);
            return;
        }
applyPipeStage(b, nextStage, prev);
persistDebounced();
        try {

            { const f = resolveAct('renderAll'); if (typeof f === 'function') f(); }
        }
        catch {
            try {
renderPipeline();
            }
            catch (e2) {
                if (typeof safeCatch === "function")
safeCatch(e2, "views-misc");
            }
        }
    });
}

export function applyPipeStage(b?: PipeBiz | null, nextStage?: string, prev?: string) {
applyPipeStageData(b, nextStage, prev);
}
export function approvePipeMove(reqId?: string) {
approvePipeMoveData(reqId);
}
export function rejectPipeMove(reqId?: string) {
rejectPipeMoveData(reqId);
}

export function ensureTasks() {
    return ensureTasksData();
}
export function assignTask() {
    const title = (((($('#taskTitle') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value)) || '').trim();
    const toId = (((($('#taskAssignee') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value)) || '').trim();
    const bizId = (((($('#taskBiz') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value)) || '').trim();
    const due = (((($('#taskDue') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value)) || '').trim();
    const notes = (((($('#taskNotes') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value)) || '').trim();
    const r = assignTaskData({ title: title, toId: toId, bizId: bizId, due: due, notes: notes });
    if (!r.ok)
        return;
    if (($('#taskTitle') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null))
        (($('#taskTitle') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value = '');
    if (($('#taskNotes') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null))
        (($('#taskNotes') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value = '');
}
export function deleteTask(id?: string) {
deleteTaskData(id);
}
export function completeTask(id?: string) {
completeTaskData(id);
}

export function listTeamAssignees() {
    return teamAssignees();
}
export function listComerciales() {
    return comercialesList();
}
export function pickComercialForBiz(b?: { country?: string } | null) {
    return pickComercialForBizRun(b);
}
export function setIplTab(_id?: unknown, _btn?: unknown) {
    /* */
}
export function buildStaticSelectors() {
    const rz = $('#radarZone') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    if (rz) {
        let zone = '';
        try {
syncRadarFromS();
zone = (getRadar() || {}).zone || '';
        } catch { /* noop */ }
rz.value = zone;
    }
    try {
filterRadarZones('');
    }
    catch (e) {
safeCatch(e, "views-misc");
    }
    try {
cityPickerMount('ov', ((($('#ovCity') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value)) || '');
    }
    catch (e) {
safeCatch(e, "views-misc");
    }
    try {
cityPickerMount('gp', ((($('#gpCity') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value)) || '');
    }
    catch (e) {
safeCatch(e, "views-misc");
    }

}

export function servLog(msg: string, kind: string) {
servLogData(msg, kind);
}
export function renderServStats(_st?: unknown) {
    /* */
}
export function renderServResults() {
    /* */
}
export function renderServicio() {

    if (getServ().scope === 'es' || getServ().scope === 'it')
setServSlice({ scope: 'pais' });
}

import { registerAct, resolveAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';

import { safeCatch } from '../../lib/utils';

import { persistDebounced } from '../../lib/persist';
registerAct('pickComercialForBiz', (...a: unknown[]) => pickComercialForBiz((a[0] ?? null) as { country?: string } | null));
registerAct('servLog', (...a: unknown[]) => { servLog(typeof a[0] === 'string' ? a[0] : '', typeof a[1] === 'string' ? a[1] : ''); });
publishHarness({ approvePipeMove });
registerAct('renderServResults', () => { renderServResults(); });
registerAct('renderServicio', () => { renderServicio(); });

registerAct('assignTask', () => { assignTask(); });
registerAct('completeTask', (...a: unknown[]) => { completeTask(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('deleteTask', (...a: unknown[]) => { deleteTask(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('rejectPipeMove', (...a: unknown[]) => { rejectPipeMove(typeof a[0] === 'string' ? a[0] : undefined); });

registerAct('approvePipeMove', (...a: unknown[]) => { approvePipeMove(typeof a[0] === 'string' ? a[0] : undefined); });
