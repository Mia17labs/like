
import { supabase, supabaseReady } from './supabase';
import { registerFeed, unregisterFeed } from './feed-registry';
import { getAuth } from '../store/slices/auth';
import { getTeamChat, setTeamChatSlice, type TeamMsg } from '../store/slices/teamChat';
import { safeCatch } from './utils';

export interface SbChatRow {
  id?: unknown;
  sender_id?: unknown;
  display?: unknown;
  avatar?: unknown;
  body?: unknown;
  created_at?: unknown;
  file_path?: unknown;
  file_name?: unknown;
  file_mime?: unknown;
  file_size?: unknown;
}

export interface ChatFile {
  path: string;
  name: string;
  mime: string;
  size: number;
}

const CHAT_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
const CHAT_FILE_MAX = 10 * 1024 * 1024;

const HISTORY_LIMIT = 100;
const POLL_MS = 10000;
const SLICE_CAP = 200;

export function newChatId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch { /* noop */ }
  return 'tm_' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
}

export function sessionUid(): string {
  try {
    const a = getAuth() || {};
    const st = a as { loggedIn?: unknown; userId?: unknown };
    if (!st.loggedIn) return '';
    return String(st.userId || '');
  } catch {
    return '';
  }
}

export function mapChatRow(r: SbChatRow): TeamMsg {
  let ts = Date.now();
  try {
    const t = Date.parse(String(r.created_at || ''));
    if (Number.isFinite(t)) ts = t;
  } catch { /* noop */ }
  const path = String(r.file_path || '');
  let file: TeamMsg['file'];
  if (path) {
    file = {
path,
name: String(r.file_name || 'adjunto'),
mime: String(r.file_mime || ''),
size: Number(r.file_size) || 0,
    };
  }
  return {
    id: String(r.id || ''),
    userId: String(r.sender_id || ''),
    userName: String(r.display || ''),
    avatar: String(r.avatar || ''),
    text: String(r.body || ''),
    ts,
file,
  };
}

export function mergeTeamMsgs(list: TeamMsg[]): number {
  try {
    const cur = getTeamChat() || [];
    const seen = new Set(cur.map((m) => m.id));
    let added = 0;
    const next = cur.slice();
    for (const m of list || []) {
      if (!m || !m.id || seen.has(m.id)) continue;
      seen.add(m.id);
      next.push(m);
      added++;
    }
    if (!added) return 0;
    next.sort((a, b) => (a.ts || 0) - (b.ts || 0));
    setTeamChatSlice(next.length > SLICE_CAP ? next.slice(-SLICE_CAP) : next);
    return added;
  } catch (e) {
    safeCatch(e, 'team-chat:merge');
    return 0;
  }
}

function sbOrNull() {
  try {
    if (!supabaseReady()) return null;
    return supabase();
  } catch {
    return null;
  }
}

export async function loadTeamChatHistory(): Promise<number> {
  const sb = sbOrNull();
  if (!sb) return 0;
  try {
    const { data, error } = await sb.from('team_messages').select('id,sender_id,display,avatar,body,created_at,file_path,file_name,file_mime,file_size').order('created_at', { ascending: false }).limit(HISTORY_LIMIT);
    if (error || !Array.isArray(data)) return 0;
    return mergeTeamMsgs((data as SbChatRow[]).map(mapChatRow).reverse());
  } catch (e) {
    safeCatch(e, 'team-chat:history');
    return 0;
  }
}

export async function sendTeamChatSb(id: string, text: string, display: string, file?: ChatFile): Promise<{ ok: boolean; error?: string }> {
  const sb = sbOrNull();
  const uid = sessionUid();
  if (!sb || !uid) return { ok: false, error: 'nosession' };
  const body = String(text || '').trim().slice(0, 2000);
  if (!body && !file) return { ok: false, error: 'empty' };
  try {
    
    let avatar = '';
    try {
      const { data: prof } = await sb.from('profiles').select('avatar').eq('id', uid).maybeSingle();
      const a = String((prof as { avatar?: unknown } | null)?.avatar || '');
      if (/^assets\/avatars\/pfp-(0[1-9]|10)\.svg$/.test(a)) avatar = a;
    } catch { /* sin avatar: iniciales */ }
    const row: Record<string, unknown> = { id, sender_id: uid, display: String(display || '').slice(0, 120), avatar, body };
    if (file && file.path) {
      row.file_path = file.path;
      row.file_name = file.name.slice(0, 160);
      row.file_mime = file.mime.slice(0, 80);
      row.file_size = Math.max(0, Math.floor(file.size) || 0);
    }
    const { error } = await sb.from('team_messages').insert(row);
    if (error) return { ok: false, error: String(error.message || error).slice(0, 160) };
    return { ok: true };
  } catch (e) {
    safeCatch(e, 'team-chat:send');
    return { ok: false, error: 'red' };
  }
}

export async function uploadTeamFile(f: File): Promise<{ ok: boolean; file?: ChatFile; error?: string }> {
  const sb = sbOrNull();
  const uid = sessionUid();
  if (!sb || !uid) return { ok: false, error: 'nosession' };
  try {
    const mime = String((f && f.type) || '');
    const size = Number((f && f.size) || 0);
    if (CHAT_FILE_TYPES.indexOf(mime) < 0) return { ok: false, error: 'tipo' };
    if (!size || size > CHAT_FILE_MAX) return { ok: false, error: 'tamaño' };
    const safe = String((f && f.name) || 'adjunto').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 100) || 'adjunto';
    const path = uid + '/' + newChatId() + '-' + safe;
    const { error } = await sb.storage.from('team-files').upload(path, f, { contentType: mime, upsert: false });
    if (error) return { ok: false, error: String(error.message || error).slice(0, 160) };
    return { ok: true, file: { path, name: String((f && f.name) || 'adjunto'), mime, size } };
  } catch (e) {
    safeCatch(e, 'team-chat:upload');
    return { ok: false, error: 'red' };
  }
}

const _signedCache: Record<string, { url: string; at: number }> = {};
const SIGNED_TTL = 45 * 60 * 1000;

export async function teamFileUrl(path: string): Promise<string> {
  try {
    const p = String(path || '');
    if (!p) return '';
    const hit = _signedCache[p];
    if (hit && Date.now() - hit.at < SIGNED_TTL) return hit.url;
    const sb = sbOrNull();
    if (!sb) return '';
    const { data, error } = await sb.storage.from('team-files').createSignedUrl(p, 3600);
    if (error || !data || !data.signedUrl) return '';
    _signedCache[p] = { url: data.signedUrl, at: Date.now() };
    return data.signedUrl;
  } catch (e) {
    safeCatch(e, 'team-chat:url');
    return '';
  }
}

type StopFn = () => void;

export function startTeamChatFeed(): StopFn {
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
    const onInsert = (payload: { new?: SbChatRow }) => {
      try {
        if (stopped || !payload || !payload.new) return;
        mergeTeamMsgs([mapChatRow(payload.new)]);
      } catch (e) {
        safeCatch(e, 'team-chat:live');
      }
    };
    try {
      const ch = sb.channel('team-chat');
      if (ch && typeof ch.on === 'function' && typeof ch.subscribe === 'function') {
        channel = ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'team_messages' }, onInsert).subscribe() as unknown as { unsubscribe?: () => void };
      }
    } catch (e) {
      safeCatch(e, 'team-chat:subscribe');
    }
    timer = setInterval(() => {
      try {
        if (stopped || (typeof document !== 'undefined' && document.hidden)) return;
        void loadTeamChatHistory();
      } catch { /* noop */ }
    }, POLL_MS);
  } catch (e) {
    safeCatch(e, 'team-chat:feed');
  }
  return registerFeed(stopWrapped);
}
