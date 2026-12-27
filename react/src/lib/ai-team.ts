import { edgeCall, SES_CADUCADA_TXT, isSesionCaducadaError } from './ai-edge';
import { sleep } from './dom';
import { supabase, supabaseReady } from './supabase';
import { safeCatch } from './utils';
import { auditServerFire } from './audit-log';
import { getUsers, patchUserSlice } from '../store/slices/users';

export interface TeamUser {
id: string;
email: string;
role: string;
display: string;
avatar: string;
active: boolean;
created: string;
}

type TeamResult = { ok: boolean; error?: string };

function isRateErr(e: unknown): boolean {
  const m = e instanceof Error ? e.message : String(e || '');
  return /\b429\b|rate|demasiadas/i.test(m);
}
async function teamCallRetry(body: Record<string, unknown>): Promise<{ ok?: unknown; [k: string]: unknown }> {
  try {
    return await teamCall(body);
  } catch (e) {
    if (!isRateErr(e)) throw e;
    await sleep(1200); 
    return await teamCall(body);
  }
}

async function teamCall(body: Record<string, unknown>): Promise<{ ok?: unknown; [k: string]: unknown }> {
  return edgeCall(body);
}

function errOf(j: { ok?: unknown; [k: string]: unknown }): string {
  return String((j && j.error) || 'error');
}

function errNet(e: unknown): string {
  const m = e instanceof Error ? e.message : String(e || '');
  if (m === 'Sin sesión' || m === 'Supabase no configurado') return m;
  if (/^HTTP \d{3}$/.test(m)) return m;
  const detail = m
    ? m.replace(/(eyJ[A-Za-z0-9_-]{10,}|sk-[A-Za-z0-9_-]{8,}|sbp_[A-Za-z0-9]+)/g, '…').slice(0, 140)
    : '';
  return detail && detail !== 'red' ? 'red · ' + detail : 'red';
}

export function teamErrText(code?: unknown): string {
  const c = String(code || 'error');
  
  if (c === 'Sin sesión' || isSesionCaducadaError(c)) return SES_CADUCADA_TXT;
  if (c === 'Supabase no configurado') return 'Servidor no configurado en este build.';
  if (/^HTTP \d{3}$/.test(c)) return 'El servidor devolvió ' + c.slice(5) + '. Reintenta en un momento.';
  if (c === 'red') return 'Sin conexión con el servidor (red). Revisa tu conexión y reintenta.';
  if (c.indexOf('red · ') === 0) return 'Sin conexión con el servidor. Detalle: ' + c.slice(6);
  return c;
}

function emitAudit(cat: string, msg: string): void {
  try {
    auditServerFire(cat, msg);
  } catch { /* noop: auditar jamás rompe el flujo */ }
}

function shortId(id: string): string {
  const s = String(id || '');
  return s.length > 8 ? '…' + s.slice(-6) : s;
}

export async function teamList(): Promise<{ ok: boolean; users?: TeamUser[]; error?: string }> {
  try {
    const j = await teamCallRetry({ action: 'team-list' });
    if (j && j.ok === true) return { ok: true, users: (j.users as TeamUser[]) || [] };
    return { ok: false, error: errOf(j) };
  } catch (e) {
    safeCatch(e, 'ai-team:list', { forceLog: false });
    return { ok: false, error: errNet(e) };
  }
}

export interface TeamRosterRow {
  id: string;
  display: string;
  role: string;
  active: boolean;
}

export async function teamRoster(): Promise<{ ok: boolean; users?: TeamRosterRow[]; error?: string }> {
  try {
    const j = await teamCallRetry({ action: 'team-roster' });
    if (j && j.ok === true) {
      const raw = (j.users as Array<{ id?: unknown; display?: unknown; role?: unknown; active?: unknown }>) || [];
      return {
        ok: true,
        users: raw.filter((u) => u && u.id).map((u) => ({
          id: String(u.id),
          display: String(u.display || ''),
          role: String(u.role || 'comercial'),
          active: u.active !== false,
        })),
      };
    }
    return { ok: false, error: errOf(j) };
  } catch (e) {
    safeCatch(e, 'ai-team:roster', { forceLog: false });
    return { ok: false, error: errNet(e) };
  }
}

export async function teamInvite(email: string, password: string, role: string, display: string): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    const j = await teamCall({ action: 'team-invite', email, password, role, display });
    if (j && j.ok === true) {
      emitAudit('team', 'Alta: ' + String(display || email || '').slice(0, 80) + ' · rol ' + String(role || ''));
      return { ok: true, id: String((j as { id?: unknown }).id || '') };
    }
    return { ok: false, error: errOf(j) };
  } catch (e) {
    safeCatch(e, 'ai-team:invite', { forceLog: false });
    return { ok: false, error: errNet(e) };
  }
}

export async function teamSetRole(id: string, role: string): Promise<TeamResult> {
  try {
    const j = await teamCall({ action: 'team-role', id, role });
    if (j && j.ok === true) {
      emitAudit('team', 'Rol → ' + String(role || '') + ' (' + shortId(id) + ')');
      return { ok: true };
    }
    return { ok: false, error: errOf(j) };
  } catch (e) {
    safeCatch(e, 'ai-team:role', { forceLog: false });
    return { ok: false, error: errNet(e) };
  }
}

export async function teamSetActive(id: string, active: boolean): Promise<TeamResult> {
  try {
    const j = await teamCall({ action: 'team-active', id, active });
    if (j && j.ok === true) {
      emitAudit('team', (active ? 'Activado ' : 'Desactivado ') + shortId(id));
      return { ok: true };
    }
    return { ok: false, error: errOf(j) };
  } catch (e) {
    safeCatch(e, 'ai-team:active', { forceLog: false });
    return { ok: false, error: errNet(e) };
  }
}

export async function teamDelete(id: string): Promise<TeamResult> {
  try {
    const j = await teamCall({ action: 'team-delete', id });
    if (j && j.ok === true) {
      emitAudit('team', 'Baja (' + shortId(id) + ')');
      return { ok: true };
    }
    return { ok: false, error: errOf(j) };
  } catch (e) {
    safeCatch(e, 'ai-team:delete', { forceLog: false });
    return { ok: false, error: errNet(e) };
  }
}

export async function teamKeySet(provider: string, key: string): Promise<TeamResult> {
  try {
    if (!key || key.length < 8) return { ok: false, error: 'clave demasiado corta' };
    const j = await teamCall({ action: 'team-key-set', provider, key });
    if (j && j.ok === true) {
      emitAudit('connect', 'Clave de equipo subida: ' + String(provider || ''));
      return { ok: true };
    }
    return { ok: false, error: errOf(j) };
  } catch (e) {
    safeCatch(e, 'ai-team:keyset', { forceLog: false });
    return { ok: false, error: errNet(e) };
  }
}

export async function teamKeyDel(provider: string): Promise<TeamResult> {
  try {
    const j = await teamCall({ action: 'team-key-del', provider });
    if (j && j.ok === true) {
      emitAudit('connect', 'Clave de equipo quitada: ' + String(provider || ''));
      return { ok: true };
    }
    return { ok: false, error: errOf(j) };
  } catch (e) {
    safeCatch(e, 'ai-team:keydel', { forceLog: false });
    return { ok: false, error: errNet(e) };
  }
}

export async function renameUserData(targetId: string, display: string, me?: { id?: string; admin?: boolean }): Promise<TeamResult> {
  try {
    const tid = String(targetId || '');
    const name = String(display || '').trim().slice(0, 80);
    if (!tid || !name) return { ok: false, error: 'Nombre vacío' };
    const uid = String((me && me.id) || '');
    const admin = !!(me && me.admin);
    if (!admin && tid !== uid) return { ok: false, error: 'Solo puedes cambiar tu nombre' };
    if (!supabaseReady()) return { ok: false, error: 'Supabase no configurado' };
    const sb = supabase();
    if (!sb) return { ok: false, error: 'Supabase no configurado' };
    const { error } = await sb.from('profiles').update({ display: name }).eq('id', tid);
    if (error) return { ok: false, error: String(error.message || error).slice(0, 160) };
    emitAudit('team', 'Nombre → ' + name + ' (' + shortId(tid) + ')');
    return { ok: true };
  } catch (e) {
    safeCatch(e, 'ai-team:rename', { forceLog: false });
    return { ok: false, error: errNet(e) };
  }
}

const AVATAR_PRESET_RE = /^assets\/avatars\/pfp-(0[1-9]|10)\.svg$/;

export function avatarPresetSrc(n: number): string {
  return 'assets/avatars/pfp-' + String(n).padStart(2, '0') + '.svg';
}

export function avatarSrcOk(src: string): boolean {
  return AVATAR_PRESET_RE.test(String(src || ''));
}

export async function myAvatarData(): Promise<string> {
  try {
    if (!supabaseReady()) return '';
    const sb = supabase();
    if (!sb) return '';
    const { data: sess } = await sb.auth.getSession();
    const uid = String((sess && sess.session && sess.session.user && sess.session.user.id) || '');
    if (!uid) return '';
    const { data: prof } = await sb.from('profiles').select('avatar').eq('id', uid).maybeSingle();
    const a = String((prof as { avatar?: unknown } | null)?.avatar || '');
    return avatarSrcOk(a) ? a : '';
  } catch {
    return '';
  }
}

export async function setAvatarData(src: string): Promise<TeamResult> {
  try {
    const s = String(src || '');
    if (!avatarSrcOk(s)) return { ok: false, error: 'Avatar no válido (usa uno de la lista)' };
    if (!supabaseReady()) return { ok: false, error: 'Supabase no configurado' };
    const sb = supabase();
    if (!sb) return { ok: false, error: 'Supabase no configurado' };
    const { data: sess } = await sb.auth.getSession();
    const uid = String((sess && sess.session && sess.session.user && sess.session.user.id) || '');
    if (!uid) return { ok: false, error: 'Sin sesión' };
    const { error } = await sb.from('profiles').update({ avatar: s }).eq('id', uid);
    if (error) return { ok: false, error: String(error.message || error).slice(0, 160) };
    emitAudit('team', 'Avatar actualizado');
    return { ok: true };
  } catch (e) {
    safeCatch(e, 'ai-team:avatar', { forceLog: false });
    return { ok: false, error: errNet(e) };
  }
}

export async function changeOwnPasswordData(pass: string): Promise<TeamResult> {
  try {
    const p = String(pass || '');
    if (p.length < 8) return { ok: false, error: 'Mínimo 8 caracteres' };
    if (!supabaseReady()) return { ok: false, error: 'Supabase no configurado' };
    const sb = supabase();
    if (!sb) return { ok: false, error: 'Supabase no configurado' };
    const { error } = await sb.auth.updateUser({ password: p });
    if (error) return { ok: false, error: String(error.message || error).slice(0, 160) };
    emitAudit('auth', 'Contraseña propia cambiada');
    return { ok: true };
  } catch (e) {
    safeCatch(e, 'ai-team:pass', { forceLog: false });
    return { ok: false, error: errNet(e) };
  }
}

const SELF_ROLES = ['admin', 'jefe', 'comercial', 'agent', 'viewer'];

export async function refreshSelfRoleData(): Promise<{ ok: boolean; changed: boolean; role?: string }> {
  try {
    if (!supabaseReady()) return { ok: false, changed: false };
    const sb = supabase();
    if (!sb) return { ok: false, changed: false };
    const { data: sess } = await sb.auth.getSession();
    const uid = String((sess && sess.session && sess.session.user && sess.session.user.id) || '');
    if (!uid) return { ok: false, changed: false };
    const { data: prof, error } = await sb.from('profiles').select('role,display,active').eq('id', uid).maybeSingle();
    if (error || !prof) return { ok: false, changed: false };
    const pr = prof as { role?: unknown; display?: unknown; active?: unknown };
    const raw = String(pr.role || '').trim();
    const role = SELF_ROLES.indexOf(raw) >= 0 ? raw : 'comercial';
    const row = (getUsers() || []).find((u) => u && String(u.id) === uid);
    if (!row) return { ok: true, changed: false, role };
    const patch: { role?: string; name?: string; active?: boolean } = {};
    if (String(row.role || '') !== role) patch.role = role;
    const disp = String(pr.display || '').trim().slice(0, 80);
    if (disp && String(row.name || '') !== disp) patch.name = disp;
    const active = pr.active !== false;
    if (row.active !== active) patch.active = active;
    if (!Object.keys(patch).length) return { ok: true, changed: false, role };
    patchUserSlice(uid, patch);
    emitAudit('team', 'Rol propio sincronizado: ' + role);
    return { ok: true, changed: true, role };
  } catch (e) {
    safeCatch(e, 'ai-team:selfrole', { forceLog: false });
    return { ok: false, changed: false };
  }
}
