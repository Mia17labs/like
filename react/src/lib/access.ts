
import { getAdmin, syncAdminFromS } from '../store/slices/admin';
import { getAuth, syncAuthFromS } from '../store/slices/auth';
import { getAiKeys, syncAiKeysFromS } from '../store/slices/aiKeys';
import { getConn, syncConnFromS } from '../store/slices/conn';
import { getBiz, setBizSlice, syncBizFromS } from '../store/slices/biz';
import { hasServerKey } from './ai-edge';
import { supabaseReady } from './supabase';
import { resolveAct } from './events';
import { safeCatch } from './utils';

function auFn(name: string): ((...a: unknown[]) => unknown) | null {
  try {
    const f = resolveAct(name as never);
    if (typeof f === 'function') return f as (...a: unknown[]) => unknown;
  } catch { /* sin vista */ }
  return null;
}

interface _AccessUser { id?: unknown; name?: unknown; role?: unknown }

function currentUserDirect(...a: unknown[]): unknown {
  const f = auFn('currentUser');
  return f ? f(...a) : undefined;
}

export function currentIdentityData(): { id: string; name: string; role: string } {
  try {
    syncAuthFromS();
  } catch { /* noop */ }
  let a: { userId?: unknown; role?: unknown } = {};
  try {
    a = (getAuth() as { userId?: unknown; role?: unknown }) || {};
  } catch { /* noop */ }
  try {
    const u = currentUserDirect() as _AccessUser | null | undefined;
    if (u) return { id: String(u.id || ''), name: String(u.name || a.userId || 'local'), role: String(u.role || a.role || '—') };
  } catch (e) {
    safeCatch(e, 'access');
  }
  return { id: String(a.userId || ''), name: String(a.userId || 'local'), role: String(a.role || '—') };
}

export function apiCanUseData(id?: string, userId?: string, role?: string): boolean {
  try {
    if (!id) return false;
    syncAdminFromS();
    const adm = getAdmin() || {};
    const me = currentIdentityData();
    const uid = userId !== undefined ? String(userId) : me.id;
    const rol = String(role !== undefined ? role : me.role || '').toLowerCase();
    if (rol === 'admin') return true;
    const m = (adm as { apiEnabled?: Record<string, unknown> }).apiEnabled || {};
    if (Object.prototype.hasOwnProperty.call(m, id) && !m[id]) return false;
    const ov = ((adm as { apiUsers?: Record<string, Record<string, unknown>> }).apiUsers || {})[id];
    if (ov && Object.prototype.hasOwnProperty.call(ov, uid)) return !!ov[uid];
    const roles = ((adm as { apiRoles?: Record<string, unknown> }).apiRoles || {})[id];
    if (Array.isArray(roles) && roles.length) return roles.indexOf(rol) >= 0;
    return true;
  } catch (e) {
    safeCatch(e, 'access');
    return false;
  }
}

const VAULT_ALIAS: Record<string, string> = { gemini: 'google', azuremaps: 'azure' };

function sbVault(pid: string): string {
  try {
    if (!supabaseReady()) return '';
    if (hasServerKey(VAULT_ALIAS[pid] || pid)) return 'vault';
  } catch { /* noop */ }
  return '';
}

export function isVaultSentinel(v?: unknown): boolean {
  try {
    return String(v || '') === 'vault';
  } catch {
    return false;
  }
}
export function accessKeyForData(prov?: string | number): string {
  try {
    const pid = String(prov || '');
    if (!pid || !apiCanUseData(pid)) return '';
    try { syncAiKeysFromS(); } catch { /* noop */ }
    try { syncConnFromS(); } catch { /* noop */ }
    const keys = (getAiKeys() || {}) as Record<string, unknown>;
    const conn = (getConn() || {}) as Record<string, unknown>;
    const str = (v: unknown): string => (v == null ? '' : String(v).trim());
    
    if (pid === 'places') return str(keys.places || conn.places || conn.google) || sbVault(pid);
    if (pid === 'qwen') return str(keys.qwen || conn.qwen) || sbVault(pid);
    if (pid === 'mistral') return str(keys.mistral || conn.mistral) || sbVault(pid);
    if (pid === 'openrouter') return str(keys.openrouter || conn.openrouter) || sbVault(pid);
    if (pid === 'orcarouter') return str(keys.orcarouter || conn.orcarouter) || sbVault(pid);
    if (pid === 'google' || pid === 'gemini') return str(keys.google || conn.gemini) || sbVault(pid);
    return str(keys[pid] || conn[pid]) || sbVault(pid);
  } catch (e) {
    safeCatch(e, 'access');
    return '';
  }
}

export function effectiveLeadLimit(kind: 'maxPerCycle', userId?: string, role?: string): number {
  try {
    if (kind !== 'maxPerCycle') return 20;
    syncAdminFromS();
    const adm = getAdmin() || {};
    const lim = (adm as { limits?: { maxPerCycle?: unknown; leadRoles?: Record<string, { maxPerCycle?: unknown }>; leadUsers?: Record<string, { maxPerCycle?: unknown }> } }).limits || {};
    const clamp = (v: unknown, fb: number): number => {
      const n = typeof v === 'number' ? v : parseInt(String(v ?? ''), 10);
      if (!Number.isFinite(n)) return fb;
      return Math.min(50000, Math.max(1, n));
    };
    const global = clamp(lim.maxPerCycle, 20);
    const me = currentIdentityData();
    const uid = userId !== undefined ? String(userId) : me.id;
    const rol = String(role !== undefined ? role : me.role || '').toLowerCase();
    const byUser = uid ? (lim.leadUsers || {})[uid] : undefined;
    if (byUser && byUser.maxPerCycle != null && String(byUser.maxPerCycle) !== '') return clamp(byUser.maxPerCycle, global);
    const byRole = rol ? (lim.leadRoles || {})[rol] : undefined;
    if (byRole && byRole.maxPerCycle != null && String(byRole.maxPerCycle) !== '') return clamp(byRole.maxPerCycle, global);
    return global;
  } catch (e) {
    safeCatch(e, 'access');
    return 20;
  }
}

export function enforceCarteraLimitData(): { limit: number; trimmed: number } {
  try {
    syncAdminFromS();
    const adm = getAdmin() || {};
    const lim = (adm as { limits?: { maxLeads?: unknown } }).limits || {};
    const n = typeof lim.maxLeads === 'number' ? lim.maxLeads : parseInt(String(lim.maxLeads ?? ''), 10);
    const limit = Number.isFinite(n) ? Math.min(50000, Math.max(50, n)) : 2000;
    try { syncBizFromS(); } catch { /* noop */ }
    const biz = getBiz() || [];
    if (biz.length <= limit) return { limit, trimmed: 0 };
    const trimmed = biz.length - limit;
    try { setBizSlice(biz.slice(0, limit)); } catch (e) { safeCatch(e, 'access'); return { limit, trimmed: 0 }; }
    return { limit, trimmed };
  } catch (e) {
    safeCatch(e, 'access');
    return { limit: 2000, trimmed: 0 };
  }
}
