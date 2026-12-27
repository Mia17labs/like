import { showJobs } from '../domains/sistema/misc';

import { safeCatch } from './utils';

import { dynStyles } from './dom';

import { showView } from '../domains/sistema/hub-run';

import { registerAct } from './events';
export interface Job { id: string; label?: string; status?: 'run' | 'done' | 'err'; pct?: number; detail?: string; t0?: number; view?: string | null; act?: string | null; }

import { setJobsUiSlice } from '../store/slices/jobsUi';
let jobs: Job[] = [];
let seq = 0;
function jobRender() {

    const active = jobs.filter(function (j: Job) { return j.status === 'run'; });
    const n = active.length;
    let label = '0 tareas';
    if (n === 1)
label = '1 en curso · ' + String(active[0].label || 'Tarea').slice(0, 28);
    else if (n > 1)
label = n + ' en curso';
setJobsUiSlice({ label: label, count: n });
    if (typeof document === 'undefined') return;

    const panel = (document.getElementById('bgJobsPanel') as HTMLElement);

    const show = jobs.filter(function (j: Job) { return j.status === 'run' || j.status === 'err'; }).slice().reverse();
showJobs(panel, show.length ? show.map(function (j: Job) {
        const pct = j.pct != null ? Math.round(j.pct) : (j.status === 'err' ? 0 : 10);
        const st = j.status === 'run' ? 'run' : 'err';
        return {
st: st,
title: String(j.label || 'Tarea'),
detail: j.detail ? String(j.detail) : '',
pct: pct,
pctText: j.status === 'err' ? 'Error' : (pct + '%'),
view: j.view ? String(j.view).replace(/"/g, '') : ''
        };
    }) : null);

    if (panel)
dynStyles(panel);
}

export function jobStart(label: string, opts?: { view?: string; act?: string }) {
opts = opts || {};
    const id = 'j' + (++seq) + '_' + Date.now();
jobs.push({
id: id,
label: label || 'Tarea',
status: 'run',
pct: 5,
detail: '',
t0: Date.now(),
view: opts.view || null,
act: opts.act || null
    });
    if (jobs.length > 12)
jobs = jobs.slice(-12);
jobRender();
    return id;
}
export function jobProgress(id: string, pct?: number | null, detail?: string) {
    const j = jobs.find(function (x: Job) { return x.id === id; });
    if (!j)
        return;
    if (pct != null)
j.pct = Math.max(0, Math.min(100, pct));
    if (detail != null)
j.detail = detail;
jobRender();
}
export function jobDone(id: string, detail?: string) {
    const j = jobs.find(function (x: Job) { return x.id === id; });
    if (!j)
        return;
j.status = 'done';
j.pct = 100;
    if (detail != null)
j.detail = detail;
jobRender();
setTimeout(function () {
jobs = jobs.filter(function (x: Job) { return x.id !== id || x.status === 'run'; });
jobRender();
    }, 8000);
}
export function jobFail(id: string, detail?: string) {
    const j = jobs.find(function (x: Job) { return x.id === id; });
    if (!j)
        return;
j.status = 'err';
j.pct = 100;
    if (detail != null)
j.detail = detail;
jobRender();
setTimeout(function () {
jobs = jobs.filter(function (x: Job) { return x.id !== id || x.status === 'run'; });
jobRender();
    }, 12000);
}

import { setJobsUiSlice as _setJobsUiOpen, getJobsUi as _getJobsUi } from '../store/slices/jobsUi';
export function toggleBgJobsPanel() {
    let open = true;
    try {
open = !(_getJobsUi().open === true);
    } catch {
open = true;
    }
    try {
_setJobsUiOpen({ open: open });
    } catch (eO) {
        if (typeof safeCatch === "function")
safeCatch(eO, "jobs");
    }
}

function jobGoView(view?: string) {
    if (!view)
        return;

    try {
_setJobsUiOpen({ open: false });
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "jobs");
    }
    if (typeof showView === 'function')
showView(view);
}

registerAct('jobGoView', (a) => { jobGoView(typeof a === 'string' ? a : undefined); });

let __jobsOutsideBound = 0;
export function bindJobsOutsideOnce(): void {
  try {
    if (typeof document === 'undefined' || __jobsOutsideBound) return;
__jobsOutsideBound = 1;
document.addEventListener('click', function (e: Event) {
      try {
        let open = false;
        try {
open = _getJobsUi().open === true;
        } catch {
open = false;
        }
        if (!open)
          return;
        const tgt = e.target as Element;
        if (tgt.closest && (tgt.closest('#bgJobsRoot') || tgt.closest('#bgJobsPanel') || tgt.closest('#bgJobsChip')))
          return;
        try {
_setJobsUiOpen({ open: false });
        } catch (eC) {
          if (typeof safeCatch === "function")
safeCatch(eC, 'jobs-outside');
        }
      }
      catch (err) {
        if (typeof safeCatch === 'function')
safeCatch(err, 'jobs-outside');
      }
    });
  } catch {
    /* noop */
  }
}
export {};
