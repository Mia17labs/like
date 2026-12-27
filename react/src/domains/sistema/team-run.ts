import { getPipeApprovals, addPipeApprovalSlice, decidePipeApprovalSlice, syncPipeApprovalsFromS } from '../../store/slices/pipeApprovals';
import type { PipeApproval } from '../../store/slices/pipeApprovals';
import { getTasks, addTaskSlice, patchTaskSlice, deleteTaskSlice, syncTasksFromS } from '../../store/slices/tasks';
import type { TaskItem } from '../../store/slices/tasks';
import { getUsers, syncUsersFromS } from '../../store/slices/users';
import type { UserItem } from '../../store/slices/users';
import { getAuto, setAutoSlice } from '../../store/slices/auto';
import { addGoalClosed } from '../../store/slices/goal';
import { getServ, setServSlice } from '../../store/slices/serv';
import { GOOGLE_TYPES, typeEs } from '../captura/geotypes';

import { weekBumpData } from './agenda-run';

import { renderPipeline } from '../comercial/comercial';

import { toast as toastDirect, eur as eurDirect, hms as hmsDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { logAppActivity as logActivityDirect } from './admin-run';
import { supabaseReady as supabaseReadyDirect } from '../../lib/supabase';
import { assignTeamTask as assignTeamTaskSrv, completeTeamTask as completeTeamTaskSrv, deleteTeamTask as deleteTeamTaskSrv, getTeamTasks as getTeamTasksSrv } from '../../lib/team-tasks';
import { bizById as bizByIdDirect } from '../intel/domain';
import type { BizItem } from '../../store/slices/biz';
import { currentUser as currentUserDirect, canManageTeam as canManageTeamDirect } from './auth-run';
import { stageLabel as stageLabelDirect } from './stages';

import { deliveryEnsure as deliveryEnsureDirect } from '../comercial/deliveryview';

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

function logPipe(msg: string): void {
  try {
logActivityDirect(msg, 'pipeline');
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
}

function renderPipelineGuard(): void {
  try {

renderPipeline();
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
}

function bizByIdGuard(id?: string): BizItem | null {
  try {
    return bizByIdDirect(id ?? '') || null;
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
  return null;
}

function currentUserGuard() {
  try {
    return currentUserDirect();
  } catch (e) {
safeCatchDirect(e, 'views-team');
    return null;
  }
}

export interface PipeBiz {
id?: string;
name?: string;
stage?: string;
updated?: number;
setup?: number;
wonAt?: number; 
}

export function applyPipeStageData(b?: PipeBiz | null, nextStage?: string, prev?: string): { ok: boolean } {
  if (!b) return { ok: false };
  const p = prev || b.stage || 'nuevo';
b.stage = nextStage;
b.updated = Date.now();
logPipe('Pipeline · ' + (b.name || b.id) + ' · ' + p + ' → ' + nextStage);
  if (b.stage === 'ganado' && p !== 'ganado') {

    if (!b.wonAt) {
b.wonAt = Date.now();
      try {
addGoalClosed(b.setup || 0);
      } catch (e) {
safeCatchDirect(e, 'views-team');
      }
    }
    try {

weekBumpData('won');

deliveryEnsureDirect(b as unknown as Parameters<typeof deliveryEnsureDirect>[0]);
    } catch (e) {
      try {
safeCatchDirect(e, 'views-misc');
      } catch {
        /* noop */
      }
    }
    let eurS = '';
    try {
eurS = eurDirect(b.setup || 0);
    } catch (e) {
safeCatchDirect(e, 'views-team');
    }
toastDirect(b.name + ' ganado · +' + eurS + ' · abre Entrega');
  }

  if (p === 'ganado' && b.stage !== 'ganado' && b.wonAt) {
    try {
addGoalClosed(-(b.setup || 0));
b.wonAt = undefined;
    } catch (e) {
safeCatchDirect(e, 'views-team');
    }
  }
  return { ok: true };
}

export function requestPipeMove(b: PipeBiz | null, nextStage: string, prev?: string): { ok: boolean; requested?: boolean } {
  if (!b) return { ok: false };
syncPipeApprovalsFromS();
  const exists = getPipeApprovals().some(
    (r?) => r && r.status === 'pending' && String(r.bizId) === String(b.id) && r.toStage === nextStage,
  );
  if (exists) {
toastDirect('Ya hay una solicitud pendiente para este cambio', 'warn');
    return { ok: false };
  }
  const u = currentUserGuard();
addPipeApprovalSlice({
id: 'pa_' + Date.now(),
bizId: b.id,
bizName: b.name || '',
fromStage: prev,
toStage: nextStage,
by: u ? u.id || u.name : 'comercial',
byName: u ? u.name || u.email || 'Comercial' : 'Comercial',
status: 'pending',
ts: Date.now() });
persistNow();
logPipe('Pipeline solicitud · ' + (b.name || '') + ' · ' + prev + ' → ' + nextStage);
toastDirect('Solicitud enviada a admin/jefe: ' + stageLabelDirect(prev) + ' → ' + stageLabelDirect(nextStage), 'warn');
renderPipelineGuard();
  return { ok: true, requested: true };
}

export function approvePipeMoveData(reqId?: string): { ok: boolean } {
  try {
    if (!canManageTeamDirect()) {      toastDirect('Solo admin o jefe comercial', 'warn');
      return { ok: false };
    }
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
syncPipeApprovalsFromS();
  const req = getPipeApprovals().find((r: PipeApproval) => String(r.id) === String(reqId));
  if (!req || req.status !== 'pending') {
toastDirect('Solicitud no encontrada', 'warn');
    return { ok: false };
  }
  const b = bizByIdGuard(req.bizId);
  if (!b) {
toastDirect('Lead no encontrado', 'warn');
    return { ok: false };
  }
applyPipeStageData(b, req.toStage, req.fromStage || b.stage);
  const u = currentUserGuard();
decidePipeApprovalSlice(reqId ?? '', 'approved', (u && (u.name || u.id)) || 'admin');
persistNow();
logPipe('Pipeline aprobado · ' + (b.name || ''));
toastDirect('Movimiento aprobado · ' + (b.name || ''));
renderPipelineGuard();
  return { ok: true };
}

export function rejectPipeMoveData(reqId?: string): { ok: boolean } {
  try {
    if (!canManageTeamDirect()) {      toastDirect('Solo admin o jefe comercial', 'warn');
      return { ok: false };
    }
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
syncPipeApprovalsFromS();
  const req = getPipeApprovals().find((r: PipeApproval) => String(r.id) === String(reqId));
  if (!req || req.status !== 'pending') {
toastDirect('Solicitud no encontrada', 'warn');
    return { ok: false };
  }
  const u = currentUserGuard();
decidePipeApprovalSlice(reqId ?? '', 'rejected', (u && (u.name || u.id)) || 'admin');
persistNow();
logPipe('Pipeline rechazado · ' + (req.bizName || ''));
toastDirect('Movimiento rechazado');
renderPipelineGuard();
  return { ok: true };
}

export function ensureTasksData(): TaskItem[] {
syncTasksFromS();
  const t = getTasks();
  return Array.isArray(t) ? t : [];
}

export function assignTaskData(form?: { title?: string; toId?: string; bizId?: string; due?: string; notes?: string }): { ok: boolean; warn?: string } {
  try {
    if (!canManageTeamDirect()) {      toastDirect('Solo admin o jefe comercial pueden asignar', 'warn');
      return { ok: false };
    }
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
  const title = String((form && form.title) || '').trim();
  const toId = String((form && form.toId) || '').trim();
  const bizId = String((form && form.bizId) || '').trim();
  const due = String((form && form.due) || '').trim();
  const notes = String((form && form.notes) || '').trim();
  if (!title) {
toastDirect('Escribe el título de la tarea', 'warn');
    return { ok: false, warn: 'title' };
  }
  if (!toId) {
toastDirect('Elige comercial', 'warn');
    return { ok: false, warn: 'assignee' };
  }
  const u = currentUserGuard();
  
  try {
    if (supabaseReadyDirect()) {
      void assignTeamTaskSrv({ title, toId, bizId, due, notes }).then((r) => {
        if (!r.ok) {
          toastDirect('No se asignó en equipo: ' + String(r.error || 'error'), 'err');
          return;
        }
        if (bizId) {
          try {
            const bb = bizByIdGuard(bizId);
            if (bb) {
              bb.ownerId = toId;
              bb.updated = Date.now();
            }
          } catch { /* noop */ }
        }
        persistNow();
        toastDirect('Tarea asignada en equipo' + (bizId ? ' · lead asignado aquí' : ''));
        renderPipelineGuard();
      });
      return { ok: true };
    }
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
ensureTasksData();
addTaskSlice({
id: 't_' + Date.now(),
title,
toUserId: toId,
fromUserId: u ? u.id || '' : '',
fromName: u ? u.name || 'Admin' : 'Admin',
bizId: bizId || '',
due: due || '',
notes,
status: 'open',
ts: Date.now() });
  if (bizId) {
    const bb = bizByIdGuard(bizId);
    if (bb) {
bb.ownerId = toId;
bb.updated = Date.now();
    }
  }
persistNow();
toastDirect('Tarea asignada' + (bizId ? ' · lead asignado' : ''));
renderPipelineGuard();
  return { ok: true };
}

export function deleteTaskData(id?: string): { ok: boolean } {
  
  try {
    if (supabaseReadyDirect()) {
      const srv = getTeamTasksSrv().find((t) => String(t.id) === String(id));
      if (srv) {
        void deleteTeamTaskSrv(String(id)).then((r) => {
          toastDirect(r.ok ? 'Tarea eliminada del equipo' : 'No se borró: ' + String(r.error || 'error'), r.ok ? 'ok' : 'err');
          renderPipelineGuard();
        });
        return { ok: true };
      }
    }
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
  try {
    if (!canManageTeamDirect()) {      toastDirect('Solo admin o jefe', 'warn');
      return { ok: false };
    }
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
ensureTasksData();
deleteTaskSlice(id ?? '');
persistNow();
toastDirect('Tarea eliminada');
renderPipelineGuard();
  return { ok: true };
}

export function completeTaskData(id?: string): { ok: boolean } {
  
  try {
    if (supabaseReadyDirect()) {
      const srv = getTeamTasksSrv().find((t) => String(t.id) === String(id));
      if (srv) {
        void completeTeamTaskSrv(String(id)).then((r) => {
          toastDirect(r.ok ? 'Tarea completada' : 'No se completó: ' + String(r.error || 'error'), r.ok ? 'ok' : 'err');
          renderPipelineGuard();
        });
        return { ok: true };
      }
    }
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
ensureTasksData();
  const t = getTasks().find((x: TaskItem) => String(x.id) === String(id));
  if (!t) return { ok: false };
  const u = currentUserGuard();
  const uid = u ? String(u.id || '') : '';
  let can = String(t.toUserId) === uid;
  try {
    if (canManageTeamDirect()) can = true;
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
  if (!can) {
toastDirect('No puedes cerrar esta tarea', 'warn');
    return { ok: false };
  }
patchTaskSlice(id ?? '', { status: 'done', doneAt: Date.now() });
persistNow();
toastDirect('Tarea completada');
renderPipelineGuard();
  return { ok: true };
}

export function teamAssignees(): UserItem[] {
syncUsersFromS();
  const users = getUsers() || [];
  return users.filter((u) => u && u.active && (u.role === 'comercial' || u.role === 'agent' || u.role === 'jefe' || u.role === 'jefe_comercial'));
}

export function comercialesList(): UserItem[] {
syncUsersFromS();
  const users = getUsers() || [];
  return users.filter((u) => u && u.active && (u.role === 'comercial' || u.role === 'agent'));
}

export function pickComercialForBiz(b?: { country?: string } | null) {
  const list = comercialesList();
  if (!list.length) return null;
  const zone = (b && b.country) || 'ES';
  const prefer = list.filter((u: UserItem) => !u.zone || u.zone === 'ALL' || u.zone === zone);
  const pool = prefer.length ? prefer : list;
  let idx = 0;
  try {
    const auto = getAuto() || {};
idx = (auto.assignIdx || 0) % pool.length;
setAutoSlice({ assignIdx: (auto.assignIdx || 0) + 1 });
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
  return pool[idx];
}

export function manualCatOpts(): Array<{ v: string; label: string }> {
  return GOOGLE_TYPES.map((t: string) => ({ v: t, label: typeEs(t) }));
}

export function servLogData(msg: string, kind: string): void {
  let ts = '';
  try {
ts = hmsDirect();
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
  try {
    const cur = getServ() || {};
setServSlice({ log: [{ msg, kind, ts }, ...(cur.log || [])].slice(0, 80) });
  } catch (e) {
safeCatchDirect(e, 'views-team');
  }
}
