import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseCfg {
url: string;
key: string;
}

export function supabaseCfg(): SupabaseCfg | null {
  try {
    const env = import.meta.env || {};
    const url = String(env.VITE_SUPABASE_URL || '').trim();
    const key = String(env.VITE_SUPABASE_ANON_KEY || '').trim();
    if (!url || !key) return null;
    return { url, key };
  } catch {
    return null;
  }
}

let _client: SupabaseClient | null = null;

export function supabase(): SupabaseClient | null {
  try {
    if (_client) return _client;
    const cfg = supabaseCfg();
    if (!cfg) return null;
    _client = createClient(cfg.url, cfg.key);
    return _client;
  } catch {
    return null;
  }
}

export function supabaseReady(): boolean {
  return supabaseCfg() !== null;
}

export function __resetSupabaseForTests(): void {
  _client = null;
}
