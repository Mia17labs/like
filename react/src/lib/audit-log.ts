
import { supabase, supabaseReady } from './supabase';
import { getAuth } from '../store/slices/auth';
import { getUsers } from '../store/slices/users';
import { safeCatch } from './utils';

export interface ServerAuditRow {
  id?: unknown;
  actor_id?: unknown;
  display?: unknown;
  role?: unknown;
  cat?: unknown;
  msg?: unknown;
  created_at?: unknown;
}

export interface AuditEntryLike {
  ts: number | string;
  by?: string;
  role?: string;
  userId?: string;
  cat?: string;
  msg?: string;
}

const AUDIT_LIMIT = 300;

function sessionIdentity(): { id: string; display: string; role: string } | null {
  try {
    const a = getAuth() || {};
    const st = a as { loggedIn?: unknown; userId?: unknown };
    if (!st.loggedIn || !st.userId) return null;
    const id = String(st.userId);
    let display = id;
    let role = '';
    try {
      const row = (getUsers() || []).find((u) => u && u.id === id);
      if (row) {
        display = String((row as { name?: unknown }).name || (row as { email?: unknown }).email || id);
        role = String((row as { role?: unknown }).role || '');
      }
    } catch { /* noop */ }
    return { id, display, role };
  } catch {
    return null;
  }
}

export function auditServerFire(cat: string, msg: string): void {
  try {
    if (!supabaseReady()) return;
    const me = sessionIdentity();
    if (!me) return;
    const sb = supabase();
    if (!sb) return;
    const text = String(msg || '').trim().slice(0, 500);
    if (!text) return;
    void sb.from('audit_log').insert({
      actor_id: me.id,
      display: me.display.slice(0, 120),
      role: me.role.slice(0, 30),
      cat: String(cat || 'admin').slice(0, 30),
      msg: text,
    }).then((r: { error?: unknown }) => {
      if (r && r.error) safeCatch(r.error, 'audit:insert', { forceLog: false });
    });
  } catch (e) {
    safeCatch(e, 'audit:fire');
  }
}

export function mapAuditRow(r: ServerAuditRow): AuditEntryLike {
  let ts: number | string = Date.now();
  try {
    const t = Date.parse(String(r.created_at || ''));
    if (Number.isFinite(t)) ts = t;
  } catch { /* noop */ }
  return {
    ts,
    by: String(r.display || ''),
    role: String(r.role || ''),
    userId: String(r.actor_id || ''),
    cat: String(r.cat || 'admin'),
    msg: String(r.msg || ''),
  };
}

export async function loadAuditServer(limit?: number): Promise<AuditEntryLike[]> {
  try {
    if (!supabaseReady()) return [];
    const sb = supabase();
    if (!sb) return [];
    const n = Math.max(1, Math.min(500, Number(limit) || AUDIT_LIMIT));
    const { data, error } = await sb.from('audit_log').select('id,actor_id,display,role,cat,msg,created_at').order('created_at', { ascending: false }).limit(n);
    if (error || !Array.isArray(data)) return [];
    return (data as ServerAuditRow[]).map(mapAuditRow);
  } catch (e) {
    safeCatch(e, 'audit:load');
    return [];
  }
}
