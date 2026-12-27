import { proxyCall } from './ai-edge';
import { supabaseReady } from './supabase';

export function sbOn(): boolean {
  try {
    return supabaseReady();
  } catch {
    return false;
  }
}

export interface ProvFetchOpts {
  provider: string;
  method?: 'GET' | 'POST';
  path: string;
  query?: Record<string, unknown>;
  data?: unknown;
}

export interface ProvFetchOut {
  status: number;
  data: unknown;
}

export async function provFetch(o: ProvFetchOpts): Promise<ProvFetchOut> {
  const p = String((o && o.provider) || '').toLowerCase();
  const path = String((o && o.path) || '/');
  const method = (o && o.method) === 'POST' ? 'POST' : 'GET';
  const q: Record<string, unknown> = {};
  try {
    const src = (o && o.query) || {};
    for (const k of Object.keys(src).slice(0, 20)) q[k] = (src as Record<string, unknown>)[k];
  } catch { /* */ }
  const j = await proxyCall({ action: 'prov-fetch', provider: p, method, path, query: q, data: (o && o.data) ?? null });
  if (!j || j.ok !== true) {
    const code = String((j && j.error) || 'Edge error');
    if (/^acci.n$/.test(code)) throw new Error('edge-vieja');
    throw new Error(code);
  }
  return { status: Number((j as { status?: unknown }).status) || 200, data: (j as { data?: unknown }).data ?? null };
}

export async function provJson(o: ProvFetchOpts): Promise<unknown> {
  const r = await provFetch(o);
  return (r && r.data) ?? null;
}

export async function provText(o: ProvFetchOpts): Promise<string> {
  const q: Record<string, unknown> = {};
  try {
    const src = (o && o.query) || {};
    for (const k of Object.keys(src).slice(0, 20)) q[k] = (src as Record<string, unknown>)[k];
  } catch { /* */ }
  q._text = '1';
  const j = await proxyCall({ action: 'prov-fetch', provider: String((o && o.provider) || '').toLowerCase(), method: (o && o.method) === 'POST' ? 'POST' : 'GET', path: String((o && o.path) || '/'), query: q, data: (o && o.data) ?? null });
  if (!j || j.ok !== true) {
    const code = String((j && j.error) || 'Edge error');
    if (/^acci.n$/.test(code)) throw new Error('edge-vieja');
    throw new Error(code);
  }
  return String((j as { text?: unknown }).text ?? '');
}
export async function provBlob(o: ProvFetchOpts, mime?: string): Promise<Blob> {
  const q: Record<string, unknown> = {};
  try {
    const src = (o && o.query) || {};
    for (const k of Object.keys(src).slice(0, 20)) q[k] = (src as Record<string, unknown>)[k];
  } catch { /* */ }
  q._b64 = '1';
  const j = await proxyCall({ action: 'prov-fetch', provider: String((o && o.provider) || '').toLowerCase(), method: (o && o.method) === 'POST' ? 'POST' : 'GET', path: String((o && o.path) || '/'), query: q, data: (o && o.data) ?? null });
  if (!j || j.ok !== true) {
    const code = String((j && j.error) || 'Edge error');
    if (/^acci.n$/.test(code)) throw new Error('edge-vieja');
    throw new Error(code);
  }
  const b64 = String((j as { b64?: unknown }).b64 || '');
  if (!b64) throw new Error('Audio vacío del proveedor');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: String((j as { mime?: unknown }).mime || mime || 'audio/mpeg') });
}

export interface ProvB64Out {
  b64: string;
  mime: string;
}
export async function provB64(o: ProvFetchOpts): Promise<ProvB64Out> {
  const q: Record<string, unknown> = {};
  try {
    const src = (o && o.query) || {};
    for (const k of Object.keys(src).slice(0, 20)) q[k] = (src as Record<string, unknown>)[k];
  } catch { /* */ }
  q._b64 = '1';
  const j = await proxyCall({ action: 'prov-fetch', provider: String((o && o.provider) || '').toLowerCase(), method: (o && o.method) === 'POST' ? 'POST' : 'GET', path: String((o && o.path) || '/'), query: q, data: (o && o.data) ?? null });
  if (!j || j.ok !== true) {
    const code = String((j && j.error) || 'Edge error');
    if (/^acci.n$/.test(code)) throw new Error('edge-vieja');
    throw new Error(code);
  }
  return { b64: String((j as { b64?: unknown }).b64 || ''), mime: String((j as { mime?: unknown }).mime || '') };
}

export async function listModelsServer(provider: string, path: string, query?: Record<string, unknown>): Promise<unknown[]> {
  const r = await provFetch({ provider, method: 'GET', path, query });
  const d = (r && r.data) || {};
  const rec = d as { data?: unknown; models?: unknown };
  const list = rec.data ?? rec.models ?? null;
  return Array.isArray(list) ? (list as unknown[]) : [];
}

export async function chatViaProv(
  provider: string,
  path: string,
  bodyObj: Record<string, unknown>,
  parse: (data: unknown) => string,
  query?: Record<string, unknown>,
): Promise<string> {
  const r = await provFetch({ provider, method: 'POST', path, query, data: bodyObj });
  const txt = parse((r && r.data) ?? null);
  if (!txt) throw new Error('Respuesta vacía del proveedor');
  return txt;
}

export function parseOpenAIChat(data: unknown): string {
  try {
    const d = (data || {}) as { choices?: Array<{ message?: { content?: unknown } }> };
    const c = d.choices && d.choices[0] && d.choices[0].message;
    const t = c && c.content;
    if (typeof t === 'string') return t;
    if (Array.isArray(t)) {
      return t.map((p) => String((p as { text?: unknown }).text || '')).join('');
    }
    return '';
  } catch {
    return '';
  }
}
