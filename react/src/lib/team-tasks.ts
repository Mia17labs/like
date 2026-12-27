
import { useSyncExternalStore } from 'react';
import { supabase, supabaseReady } from './supabase';
import { registerFeed, unregisterFeed } from './feed-registry';
import { getAuth } from '../store/slices/auth';
import type { TaskItem } from '../store/slices/tasks';
import { safeCatch } from './utils';
import { auditServerFire } from './audit-log';

export interface SbTaskRow {
  id?: unknown;
  title?: unknown;
  to_user_id?: unknown;
  from_user_id?: unknown;
  from_name?: unknown;
  biz_id?: unknown;
  due?: unknown;
  notes?: unknown;
  status?: unknown;
  created_at?: unknown;
}

const POLL_MS = 15000;
const LIST_LIMIT = 200;

function sbOrNull() {
  try {
    if (!supabaseReady()) return null;
    return supabase();
  } catch {
    return null;
  }
}

export function mapTaskRow(r: SbTaskRow): TaskItem {
  let ts = Date.now();
  try {
    const t = Date.parse(String((r as { created_at?: unknown }).created_at || ''));
    if (Number.isFinite(t)) ts = t;
  } catch { /* noop */ }
  return {
    id: String(r.id || ''),
    title: String(r.title || ''),
    toUserId: String(r.to_user_id || ''),
    fromUserId: String(r.from_user_id || ''),
    fromName: String(r.from_name || ''),
    bizId: String(r.biz_id || ''),
    due: String(r.due || ''),
    notes: String(r.notes || ''),
    status: String(r.status || 'open'),
    ts,
    srv: true,
  };
}

let value: TaskItem[] = [];
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch { /* noop */ }
  });
}

export function subscribeTeamTasks(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getTeamTasks(): TaskItem[] {
  return value;
}

export function useTeamTasks(): TaskItem[] {
  return useSyncExternalStore(subscribeTeamTasks, getTeamTasks, getTeamTasks);
}

export function mergeTeamTasks(list: TaskItem[]): number {
  try {
    const open = (Array.isArray(list) ? list : []).filter((t) => t && t.id && t.status !== 'done');
    const seen = new Set<string>();
    const merged: TaskItem[] = [];
    for (const t of open) {
      const id = String(t.id);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      merged.push(t);
    }
    merged.sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
    const next = merged.slice(0, LIST_LIMIT);
    const before = value.length;
    if (sameTasks(value, next)) return 0;
    value = next;
    notify();
    return Math.max(0, value.length - before);
  } catch (e) {
    safeCatch(e, 'team-tasks:merge');
    return 0;
  }
}

function sameTasks(a: TaskItem[], b: TaskItem[]): boolean {
  try {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      const x = a[i] || {};
      const y = b[i] || {};
      if (String(x.id) !== String(y.id)) return false;
      if (String(x.title || '') !== String(y.title || '')) return false;
      if (String(x.toUserId || '') !== String(y.toUserId || '')) return false;
      if (String(x.status || '') !== String(y.status || '')) return false;
      if (String(x.due || '') !== String(y.due || '')) return false;
      if (String(x.notes || '') !== String(y.notes || '')) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function dropTeamTask(id: string): void {
  try {
    const sid = String(id || '');
    if (!sid || !value.some((t) => String(t.id) === sid)) return;
    value = value.filter((t) => String(t.id) !== sid);
    notify();
  } catch (e) {
    safeCatch(e, 'team-tasks:drop');
  }
}

export async function loadTeamTasks(): Promise<number> {
  const sb = sbOrNull();
  if (!sb) return 0;
  try {
    const { data, error } = await sb.from('team_tasks').select('id,title,to_user_id,from_user_id,from_name,biz_id,due,notes,status,created_at').neq('status', 'done').order('created_at', { ascending: false }).limit(LIST_LIMIT);
    if (error || !Array.isArray(data)) return 0;
    return mergeTeamTasks((data as SbTaskRow[]).map(mapTaskRow));
  } catch (e) {
    safeCatch(e, 'team-tasks:load');
    return 0;
  }
}

export interface AssignTeamTask {
  title: string;
  toId: string;
  bizId?: string;
  due?: string;
  notes?: string;
}

export async function assignTeamTask(f: AssignTeamTask): Promise<{ ok: boolean; error?: string }> {
  const sb = sbOrNull();
  if (!sb) return { ok: false, error: 'Sin servidor' };
  try {
    const a = getAuth() || {};
    const fromId = String((a as { userId?: unknown }).userId || '');
    if (!fromId) return { ok: false, error: 'Sin sesión' };
    const row = {
      title: String(f.title || '').trim().slice(0, 200),
      to_user_id: String(f.toId || '').trim(),
      from_user_id: fromId,
      from_name: '',
      biz_id: String(f.bizId || '').trim().slice(0, 80),
      due: String(f.due || '').trim().slice(0, 20),
      notes: String(f.notes || '').trim().slice(0, 500),
      status: 'open',
    };
    if (!row.title || !row.to_user_id) return { ok: false, error: 'Faltan datos' };
    const { data, error } = await sb.from('team_tasks').insert(row).select('id,title,to_user_id,from_user_id,from_name,biz_id,due,notes,status,created_at').maybeSingle();
    if (error) return { ok: false, error: String(error.message || error).slice(0, 160) };
    if (data) mergeTeamTasks([mapTaskRow(data as SbTaskRow), ...getTeamTasks()]);
    try {
      auditServerFire('team', 'Tarea asignada: ' + row.title.slice(0, 80));
    } catch { /* noop */ }
    return { ok: true };
  } catch (e) {
    safeCatch(e, 'team-tasks:assign');
    return { ok: false, error: 'red' };
  }
}

export async function completeTeamTask(id: string): Promise<{ ok: boolean; error?: string }> {
  const sb = sbOrNull();
  if (!sb) return { ok: false, error: 'Sin servidor' };
  try {
    const { error } = await sb.from('team_tasks').update({ status: 'done' }).eq('id', String(id || ''));
    if (error) return { ok: false, error: String(error.message || error).slice(0, 160) };
    dropTeamTask(String(id || ''));
    try {
      auditServerFire('team', 'Tarea completada');
    } catch { /* noop */ }
    return { ok: true };
  } catch (e) {
    safeCatch(e, 'team-tasks:complete');
    return { ok: false, error: 'red' };
  }
}

export async function deleteTeamTask(id: string): Promise<{ ok: boolean; error?: string }> {
  const sb = sbOrNull();
  if (!sb) return { ok: false, error: 'Sin servidor' };
  try {
    const { error } = await sb.from('team_tasks').delete().eq('id', String(id || ''));
    if (error) return { ok: false, error: String(error.message || error).slice(0, 160) };
    dropTeamTask(String(id || ''));
    try {
      auditServerFire('team', 'Tarea eliminada');
    } catch { /* noop */ }
    return { ok: true };
  } catch (e) {
    safeCatch(e, 'team-tasks:delete');
    return { ok: false, error: 'red' };
  }
}

type StopFn = () => void;

export function startTeamTasksFeed(): StopFn {
  let stopped = false;
  let timer: ReturnType<typeof setInterval> | null = null;
  let channel: { unsubscribe?: () => void } | null = null;
  const stop = () => {
    stopped = true;
    try { if (timer) clearInterval(timer); } catch { /* noop */ }
    timer = null;
    try { if (channel && typeof channel.unsubscribe === 'function') channel.unsubscribe(); } catch { /* noop */ }
    channel = null;
  };
  const stopWrapped = (): void => {
    try { unregisterFeed(stopWrapped); } catch { /* noop */ }
    stop();
  };
  try {
    const sb = sbOrNull();
    if (!sb) return registerFeed(stopWrapped);
    const onChange = (payload: { new?: SbTaskRow }) => {
      try {
        if (stopped || !payload || !payload.new) return;
        const row = mapTaskRow(payload.new);
        if (row.status === 'done') dropTeamTask(String(row.id));
        else mergeTeamTasks([row, ...getTeamTasks()]);
      } catch (e) {
        safeCatch(e, 'team-tasks:live');
      }
    };
    try {
      const ch = sb.channel('team-tasks');
      if (ch && typeof ch.on === 'function' && typeof ch.subscribe === 'function') {
        channel = ch.on('postgres_changes', { event: '*', schema: 'public', table: 'team_tasks' }, onChange).subscribe() as unknown as { unsubscribe?: () => void };
      }
    } catch (e) {
      safeCatch(e, 'team-tasks:subscribe');
    }
    timer = setInterval(() => {
      try {
        if (stopped || (typeof document !== 'undefined' && document.hidden)) return;
        void loadTeamTasks();
      } catch { /* noop */ }
    }, POLL_MS);
  } catch (e) {
    safeCatch(e, 'team-tasks:feed');
  }
  return registerFeed(stopWrapped);
}
