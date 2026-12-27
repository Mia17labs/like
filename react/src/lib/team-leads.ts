
import { useSyncExternalStore } from 'react';
import { supabase, supabaseReady, supabaseCfg } from './supabase';
import { registerFeed, unregisterFeed } from './feed-registry';
import { safeCatch, fetchWithTimeout } from './utils';
import { registerFlushHook } from './flush-hooks';

export interface BizLike {
  id?: unknown;
  name?: unknown;
  sector?: unknown;
  city?: unknown;
  country?: unknown;
  reviews?: unknown;
  phone?: unknown;
  placeId?: unknown;
  ownerId?: unknown;
  ownerName?: unknown;
  stage?: unknown;
  source?: unknown;
  updated?: unknown;
  ts?: unknown;
}
type BizItem = BizLike;

export interface TeamLead {
  key: string;
  
  id?: string;
  ownerId: string;
  ownerName: string;
  
  foundBy: string;
  stage: string;
  updated: number;
  
  snap: { name: string; sector: string; city: string; country: string; phone: string; reviews: number | null; source: string };
}

export interface SbLeadRow {
  id?: unknown;
  place_key?: unknown;
  owner_id?: unknown;
  found_by?: unknown;
  stage?: unknown;
  updated_at?: unknown;
  payload?: unknown;
}

const POLL_MS = 15000;
const LIST_LIMIT = 1000;
const UPSERT_CHUNK = 100;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sbOrNull() {
  try {
    if (!supabaseReady()) return null;
    return supabase();
  } catch {
    return null;
  }
}

async function readSessionUid(): Promise<string> {
  try {
    const sb = sbOrNull();
    if (!sb) return '';
    const auth = (sb as { auth?: { getSession?: () => Promise<{ data: { session?: { user?: { id?: unknown } } | null } }> } }).auth;
    if (!auth || typeof auth.getSession !== 'function') return '';
    const { data } = await auth.getSession();
    const uid = data && data.session && data.session.user ? String(data.session.user.id || '') : '';
    return UUID_RE.test(uid) ? uid : '';
  } catch {
    return '';
  }
}

export function leadKeyOf(b: BizItem | null | undefined): string {
  try {
    if (!b || typeof b !== 'object') return '';
    const pid = String((b as BizItem).placeId || '').trim();
    if (pid) return 'pid:' + pid.toLowerCase();
    const norm = (v: unknown) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const name = norm((b as BizItem).name);
    if (!name) return '';
    return 'n:' + name + '|' + norm((b as BizItem).city) + '|' + norm((b as BizItem).country) + '|' + norm((b as BizItem).phone);
  } catch {
    return '';
  }
}

function numTs(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function numOrNull(v: unknown): number | null {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function mapLeadRow(r: SbLeadRow): TeamLead | null {
  try {
    const key = String(r.place_key || '');
    if (!key) return null;
    const p = (r.payload && typeof r.payload === 'object' ? r.payload : {}) as Record<string, unknown>;
    return {
      key,
      id: String(r.id || ''),
      ownerId: String(r.owner_id || (p.ownerId as unknown) || ''),
      ownerName: String((p.ownerName as unknown) || ''),
      stage: String(r.stage || (p.stage as unknown) || 'nuevo'),
      foundBy: String(r.found_by || (p.foundBy as unknown) || ''),
      updated: numTs((p.updated as unknown) || (p.ts as unknown)) || Date.parse(String(r.updated_at || '')) || 0,
      snap: {
        name: String((p.name as unknown) || ''),
        sector: String((p.sector as unknown) || ''),
        city: String((p.city as unknown) || ''),
        country: String((p.country as unknown) || ''),
        phone: String((p.phone as unknown) || ''),
        reviews: numOrNull(p.reviews),
        source: String((p.source as unknown) || ''),
      },
    };
  } catch (e) {
    safeCatch(e, 'team-leads:map');
    return null;
  }
}

const store = new Map<string, TeamLead>();
let loadedOnce = false;
const listeners = new Set<() => void>();

let snap: TeamLead[] = [];

function notify(): void {
  snap = Array.from(store.values());
  listeners.forEach((fn) => {
    try {
      fn();
    } catch { /* noop */ }
  });
}

export function subscribeTeamLeads(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function teamFeedLoaded(): boolean {
  return loadedOnce;
}

export function getTeamLeads(): TeamLead[] {
  return snap;
}

export function useTeamLeads(): TeamLead[] {
  return useSyncExternalStore(subscribeTeamLeads, getTeamLeads, getTeamLeads);
}

function sameLeads(a: TeamLead[], b: TeamLead[]): boolean {
  try {
    if (a.length !== b.length) return false;
    const m = new Map<string, TeamLead>();
    for (const t of a) m.set(t.key, t);
    for (const t of b) {
      const o = m.get(t.key);
      if (!o) return false;
      if (o.ownerId !== t.ownerId || o.ownerName !== t.ownerName || o.stage !== t.stage || o.updated !== t.updated) return false;
      if ((o.id || '') !== (t.id || '')) return false;
      if ((o.snap && o.snap.name) !== (t.snap && t.snap.name)) return false;
    }
    return true;
  } catch {
    return false;
  }
}

function snapOf(b: BizItem): TeamLead['snap'] {
  try {
    return {
      name: String((b as BizItem).name || ''),
      sector: String((b as BizItem).sector || ''),
      city: String((b as BizItem).city || ''),
      country: String((b as BizItem).country || ''),
      phone: String((b as BizItem).phone || ''),
      reviews: numOrNull((b as BizItem).reviews),
      source: String((b as BizItem).source || ''),
    };
  } catch {
    return { name: '', sector: '', city: '', country: '', phone: '', reviews: null, source: '' };
  }
}

export function mergeTeamLeads(list: TeamLead[]): number {
  try {
    const clean = (Array.isArray(list) ? list : []).filter((t) => t && t.key);
    const before = getTeamLeads();
    const next = new Map<string, TeamLead>();
    for (const t of clean) {
      const o = next.get(t.key);
      if (!o || (t.updated || 0) > (o.updated || 0)) next.set(t.key, t);
    }
    const arr = Array.from(next.values()).slice(0, LIST_LIMIT);
    if (sameLeads(before, arr)) return 0;
    store.clear();
    for (const t of arr) store.set(t.key, t);
    loadedOnce = true;
    notify();
    return Math.max(0, arr.length - before.length);
  } catch (e) {
    safeCatch(e, 'team-leads:merge');
    return 0;
  }
}

export function dropTeamLead(key: string): void {
  try {
    const k = String(key || '');
    if (!k || !store.has(k)) return;
    store.delete(k);
    notify();
  } catch (e) {
    safeCatch(e, 'team-leads:drop');
  }
}

export function dropTeamLeadByServerId(id: string): boolean {
  try {
    const sid = String(id || '');
    if (!sid) return false;
    for (const [k, t] of store) {
      if (t.id === sid) {
        dropTeamLead(k);
        return true;
      }
    }
  } catch (e) {
    safeCatch(e, 'team-leads:drop-id');
  }
  return false;
}

export async function deleteTeamLeads(keys: readonly string[]): Promise<number> {
  const sb = sbOrNull();
  const clean = Array.from(new Set((Array.isArray(keys) ? keys : []).map((k) => String(k || '').trim()).filter(Boolean)));
  if (!sb || !clean.length) return 0;
  let n = 0;
  for (let i = 0; i < clean.length; i += UPSERT_CHUNK) {
    const chunk = clean.slice(i, i + UPSERT_CHUNK);
    try {
      const { error } = await sb.from('team_leads').delete().in('place_key', chunk);
      if (error) continue;
      for (const k of chunk) dropTeamLead(k);
      n += chunk.length;
    } catch { /* */ }
  }
  return n;
}

export async function purgePoolNuevo(): Promise<number> {
  const sb = sbOrNull();
  if (!sb) return 0;
  const before = store.size;
  try {
    
    const res = await sb.from('team_leads').delete({ count: 'exact' }).or('stage.eq.nuevo,payload->>stage.is.null,payload->>stage.eq.nuevo');
    if (res.error) {
      safeCatch(res.error, 'team-leads:purge');
      return -1;
    }
    for (const [k, t] of store) if ((t.stage || 'nuevo') === 'nuevo') dropTeamLead(k);
    await loadTeamLeads();
    return typeof res.count === 'number' ? res.count : Math.max(0, before - store.size);
  } catch (e) {
    safeCatch(e, 'team-leads:purge');
    return -1;
  }
}

export async function loadTeamLeads(): Promise<number> {
  const sb = sbOrNull();
  if (!sb) return 0;
  try {
    const { data, error } = await sb.from('team_leads').select('id,place_key,owner_id,found_by,stage,updated_at,payload').order('updated_at', { ascending: false }).limit(LIST_LIMIT);
    if (error || !Array.isArray(data)) return 0;
    loadedOnce = true;
    if (!data.length && store.size) return 0;
    const out: TeamLead[] = [];
    for (const r of (data as SbLeadRow[])) {
      const t = mapLeadRow(r);
      if (t) out.push(t);
    }
    return mergeTeamLeads(out);
  } catch (e) {
    safeCatch(e, 'team-leads:load');
    return 0;
  }
}

function bizUpdated(b: BizItem): number {
  try {
    return numTs((b as BizItem & { updated?: unknown }).updated) || numTs((b as BizItem).ts) || 0;
  } catch {
    return 0;
  }
}

function ownerUuid(v: unknown): string | null {
  const s = String(v || '').trim();
  return UUID_RE.test(s) ? s : null;
}

function buildPoolRows(list: BizItem[], scannerUid: string, now: number): { rows: Array<Record<string, unknown>>; marks: Array<TeamLead> } {
  const rows: Array<Record<string, unknown>> = [];
  const marks: Array<TeamLead> = [];
  for (const b of (list as BizItem[])) {
    try {
      const key = leadKeyOf(b);
      if (!key) continue;
      const upd = bizUpdated(b) || now;
      const prev = store.get(key);
      if (prev && (prev.updated || 0) >= upd) continue;
      const ownerId = String((b as BizItem).ownerId || '');
      const stage = String((b as BizItem).stage || 'nuevo');
      
      const row: Record<string, unknown> = {
        place_key: key,
        owner_id: ownerUuid(ownerId) || scannerUid || null,
        stage: stage.slice(0, 40),
        updated_at: new Date(upd).toISOString(),
        payload: { ...(b as Record<string, unknown>), updated: upd },
      };
      const foundBy = String((prev && prev.foundBy) || scannerUid || '');
      if (!prev && scannerUid) row.found_by = scannerUid;
      rows.push(row);
      marks.push({ key, id: String((prev && prev.id) || ''), ownerId: String(ownerUuid(ownerId) || scannerUid || ''), ownerName: String((b as BizItem).ownerName || ''), foundBy, stage, updated: upd, snap: snapOf(b) });
    } catch { /* */ }
  }
  return { rows, marks };
}

export async function pushBizToServer(items: BizItem[]): Promise<number> {
  const sb = sbOrNull();
  const list = Array.isArray(items) ? items.filter((b) => b && (b as BizItem).name) : [];
  if (!sb || !list.length) return 0;
  try {
    if (!loadedOnce) await loadTeamLeads();
    const scannerUid = await readSessionUid();
    const built = buildPoolRows(list, scannerUid, Date.now());
    for (const m of built.marks) {
      store.set(m.key, { key: m.key, id: m.id, ownerId: m.ownerId, ownerName: m.ownerName, foundBy: m.foundBy, stage: m.stage, updated: m.updated, snap: m.snap });
    }
    const rows = built.rows;
    let n = 0;
    for (let i = 0; i < rows.length; i += UPSERT_CHUNK) {
      try {
        const chunk = rows.slice(i, i + UPSERT_CHUNK);
        const { error } = await (sb.from('team_leads') as unknown as { upsert: (r: unknown, o: unknown) => Promise<{ error: unknown }> }).upsert(chunk, { onConflict: 'place_key' });
        if (!error) n += chunk.length;
      } catch { /* */ }
    }
    if (n > 0) notify();
    return n;
  } catch (e) {
    safeCatch(e, 'team-leads:push');
    return 0;
  }
}

export async function setLeadOwner(key: string, ownerId: string, ownerName: string): Promise<{ ok: boolean; error?: string }> {
  const sb = sbOrNull();
  const k = String(key || '');
  if (!sb) return { ok: false, error: 'Sin servidor' };
  if (!k) return { ok: false, error: 'Sin clave' };
  try {
    const prev = store.get(k);
    const upd = Date.now();
    const stage = (prev && prev.stage) || 'nuevo';
    
    store.set(k, { key: k, id: String((prev && prev.id) || ''), ownerId: String(ownerId || ''), ownerName: String(ownerName || ''), foundBy: String((prev && prev.foundBy) || ''), stage, updated: upd, snap: (prev && prev.snap) || snapOf({} as BizItem) });
    notify();
    const { error } = await sb.from('team_leads').update({
      owner_id: ownerUuid(ownerId),
      updated_at: new Date(upd).toISOString(),
    }).eq('place_key', k);
    if (error) return { ok: false, error: String((error as { message?: unknown }).message || error).slice(0, 160) };
    return { ok: true };
  } catch (e) {
    safeCatch(e, 'team-leads:owner');
    return { ok: false, error: 'red' };
  }
}

export function overlayLead(b: BizItem | null | undefined): { ownerId: string; ownerName: string; stage: string } | null {
  try {
    if (!b) return null;
    const t = store.get(leadKeyOf(b));
    if (!t || (!t.ownerId && !t.ownerName && !t.stage)) return null;
    if ((b as BizItem).ownerId) {
      if ((t.updated || 0) <= bizUpdated(b) || t.ownerId === String((b as BizItem).ownerId)) return null;
    }
    return { ownerId: t.ownerId, ownerName: t.ownerName, stage: t.stage };
  } catch {
    return null;
  }
}

export function leadStageOf(b: BizItem | null | undefined): string | null {
  try {
    if (!b || typeof b !== 'object') return null;
    const t = store.get(leadKeyOf(b));
    if (!t || !t.stage) return null;
    if ((t.updated || 0) <= bizUpdated(b)) return null;
    return t.stage;
  } catch {
    return null;
  }
}

export function noteBizMove(b: BizItem | null | undefined): void {
  if (!b || typeof b !== 'object') return;
  try {
    (b as { updated?: number }).updated = Date.now();
  } catch { /* noop */ }
  try {
    markBizDirty(b as BizItem);
  } catch { /* noop */ }
}

type StopFn = () => void;

export function startTeamLeadsFeed(): StopFn {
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
    const onChange = (payload: { eventType?: string; new?: SbLeadRow; old?: SbLeadRow }) => {
      try {
        if (stopped || !payload) return;
        if (payload.eventType === 'DELETE' && payload.old) {
          const oldKey = String(payload.old.place_key || '');
          if (oldKey) {
            dropTeamLead(oldKey);
            return;
          }
          
          if (dropTeamLeadByServerId(String(payload.old.id || ''))) return;
          void loadTeamLeads();
          return;
        }
        if (!payload.new) return;
        const t = mapLeadRow(payload.new);
        if (!t) return;
        const prev = store.get(t.key);
        if (!prev || (t.updated || 0) >= (prev.updated || 0)) {
          store.set(t.key, t);
          notify();
        }
      } catch (e) {
        safeCatch(e, 'team-leads:live');
      }
    };
    try {
      const ch = sb.channel('team-leads');
      if (ch && typeof ch.on === 'function' && typeof ch.subscribe === 'function') {
        channel = ch.on('postgres_changes', { event: '*', schema: 'public', table: 'team_leads' }, onChange).subscribe() as unknown as { unsubscribe?: () => void };
      }
    } catch (e) {
      safeCatch(e, 'team-leads:subscribe');
    }
    timer = setInterval(() => {
      try {
        if (stopped || (typeof document !== 'undefined' && document.hidden)) return;
        void loadTeamLeads();
      } catch { /* noop */ }
    }, POLL_MS);
  } catch (e) {
    safeCatch(e, 'team-leads:feed');
  }
  return registerFeed(stopWrapped);
}

export function __resetTeamLeadsForTests(): void {
  store.clear();
  snap = [];
  loadedOnce = false;
  listeners.clear();
  dirty.clear();
  if (flushTimer) {
    try {
      clearTimeout(flushTimer);
    } catch { /* noop */ }
    flushTimer = null;
  }
  authMemo = null; 
}

const dirty = new Map<string, BizItem>();
const DIRTY_CAP = 2000;
const FLUSH_MS = 8000;
let flushTimer: ReturnType<typeof setTimeout> | null = null;

export function markBizDirty(items: BizItem | BizItem[] | null | undefined): void {
  try {
    void readSessionAuth(); 
    const list = (Array.isArray(items) ? items : [items]).filter((b) => b && typeof b === 'object') as BizItem[];
    for (const b of list) {
      try {
        const key = leadKeyOf(b);
        if (!key) continue;
        const prev = dirty.get(key);
        if (!prev || bizUpdated(b) >= bizUpdated(prev)) dirty.set(key, b);
        if (dirty.size > DIRTY_CAP) break;
      } catch { /* */ }
    }
    if (!dirty.size || flushTimer) return;
    flushTimer = setTimeout(() => {
      flushTimer = null;
      void flushDirty();
    }, FLUSH_MS);
  } catch { /* noop */ }
}

async function flushDirty(): Promise<void> {
  try {
    const batch = Array.from(dirty.values());
    dirty.clear();
    if (!batch.length) return;
    await pushBizToServer(batch);
  } catch (e) {
    safeCatch(e, 'team-leads:flush');
  }
}

let authMemo: { uid: string; token: string } | null = null;
async function readSessionAuth(): Promise<{ uid: string; token: string }> {
  if (authMemo) return authMemo;
  const sb = sbOrNull();
  if (!sb) return { uid: '', token: '' };
  try {
    const auth = (sb as { auth?: { getSession?: () => Promise<{ data: { session?: { user?: { id?: unknown }; access_token?: unknown } | null } }> } }).auth;
    if (!auth || typeof auth.getSession !== 'function') return { uid: '', token: '' };
    const { data } = await auth.getSession();
    const sess = data && data.session;
    const uid = sess && sess.user ? String(sess.user.id || '') : '';
    authMemo = { uid: UUID_RE.test(uid) ? uid : '', token: String((sess && sess.access_token) || '') };
    return authMemo;
  } catch {
    return { uid: '', token: '' };
  }
}

function chunkRowsForExit(rows: Array<Record<string, unknown>>): Array<Array<Record<string, unknown>>> {
  const out: Array<Array<Record<string, unknown>>> = [];
  let cur: Array<Record<string, unknown>> = [];
  let size = 2;
  const MAX = 55000;
  for (const r of rows) {
    let sz = 0;
    try {
      sz = JSON.stringify(r).length;
    } catch {
      sz = 0; 
    }
    if (sz <= 0 || sz > MAX) continue;
    if (size + sz + 1 > MAX) {
      out.push(cur);
      cur = [];
      size = 2;
    }
    cur.push(r);
    size += sz + 1;
  }
  if (cur.length) out.push(cur);
  return out;
}

export function flushDirtyExit(): void {
  try {
    if (!dirty.size) return;
    const auth = authMemo;
    if (!auth || !auth.token) {
      void (async () => {
        try {
          const a = await readSessionAuth();
          if (a.token) fireDirtyExitFetches(a);
        } catch { /* noop */ }
      })();
      return;
    }
    fireDirtyExitFetches(auth);
  } catch { /* noop */ }
}

function fireDirtyExitFetches(auth: { uid: string; token: string }): void {
  try {
    const cfg = supabaseCfg();
    if (!cfg || !cfg.url || !cfg.key) return;
    const batch = Array.from(dirty.values());
    if (!batch.length) return;
    const built = buildPoolRows(batch, auth.uid, Date.now());
    if (!built.rows.length) return;
    const url = cfg.url + '/rest/v1/team_leads?on_conflict=place_key';
    for (const chunk of chunkRowsForExit(built.rows)) {
      let body = '';
      try {
        body = JSON.stringify(chunk);
      } catch {
        continue; 
      }
      if (!body || body.length > 62000) continue;
      try {
        void fetchWithTimeout(url, {
          method: 'POST',
          headers: {
            apikey: cfg.key,
            Authorization: 'Bearer ' + auth.token,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates',
          },
          body,
          keepalive: true,
        }, 8000).catch(function () { /* noop: la vía normal reintenta si la página sobrevive */ });
      } catch { /* noop */ }
    }
  } catch (e) {
    safeCatch(e, 'team-leads:exit');
  }
}

try {
  registerFlushHook(function () {
    flushDirtyExit();
  });
} catch { /* noop */ }
