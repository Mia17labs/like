import { supabase, supabaseReady } from './supabase';

export type BackupPurpose = 'export' | 'import';

export type GrantFailCode = 'no-sb' | 'sin-sesion' | 'solo-admin' | 'reauth' | 'error';

export type GrantResult = { ok: true; hash: string } | { ok: false; code: GrantFailCode };

function randomToken(): string {
  try {
    const c = globalThis.crypto;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID() + '-' + c.randomUUID();
    if (c && typeof c.getRandomValues === 'function') {
      const b = c.getRandomValues(new Uint8Array(24));
      return Array.prototype.map.call(b, (x?: unknown) => Number(x).toString(16).padStart(2, '0')).join('');
    }
  } catch {
    /* */
  }
  return String(Date.now()) + '-' + String(Math.random()).slice(2) + String(Math.random()).slice(2);
}

async function sha256Hex(s: string): Promise<string> {
  const d = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.prototype.map.call(new Uint8Array(d), (x?: unknown) => Number(x).toString(16).padStart(2, '0')).join('');
}

function failCode(msg: string): GrantFailCode {
  const m = String(msg || '');
  if (m.indexOf('reauth_required') >= 0) return 'reauth';
  if (m.indexOf('solo admin') >= 0) return 'solo-admin';
  if (m.indexOf('sin sesi') >= 0) return 'sin-sesion';
  return 'error';
}

export async function requestBackupGrant(purpose: BackupPurpose): Promise<GrantResult> {
  try {
    if (!supabaseReady()) return { ok: false, code: 'no-sb' };
    const sb = supabase();
    if (!sb) return { ok: false, code: 'no-sb' };
    const hash = await sha256Hex('mialike-backup-' + purpose + '-' + randomToken());
    const { error } = await sb.rpc('request_backup_grant', { p_purpose: purpose, p_token_hash: hash });
    if (error) return { ok: false, code: failCode(String((error as { message?: unknown }).message || error)) };
    return { ok: true, hash };
  } catch {
    return { ok: false, code: 'error' };
  }
}

export async function consumeBackupGrant(hash: string, purpose: BackupPurpose): Promise<boolean> {
  try {
    if (!supabaseReady() || !hash) return false;
    const sb = supabase();
    if (!sb) return false;
    const { data, error } = await sb.rpc('consume_backup_grant', { p_token_hash: hash, p_purpose: purpose });
    if (error) return false;
    return data === true;
  } catch {
    return false;
  }
}
