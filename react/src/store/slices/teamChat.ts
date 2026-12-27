import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export type TeamFile = { path: string; name: string; mime: string; size: number };
export type TeamMsg = { id: string; userId: string; userName: string; text: string; ts: number; avatar?: string; file?: TeamFile };

function normFile(f: unknown): TeamFile | undefined {
  if (!f || typeof f !== 'object') return undefined;
  const r = f as Record<string, unknown>;
  const path = String(r.path || '');
  if (!path) return undefined;
  return {
path,
name: String(r.name || 'adjunto'),
mime: String(r.mime || ''),
size: Number(r.size) || 0,
  };
}

function norm(list: unknown): TeamMsg[] {
  if (!Array.isArray(list)) return [];
  return list.filter((m) => m && typeof m === 'object').map((m) => {
    const raw = m as Record<string, unknown>;
    const t: TeamMsg = {
id: String(raw.id || ''),
userId: String(raw.userId || ''),
userName: String(raw.userName || ''),
text: String(raw.text || ''),
ts: Number(raw.ts) || 0,
file: normFile(raw.file),
    };
    
    if (typeof raw.avatar === 'string' && raw.avatar) t.avatar = raw.avatar;
    return t;
  });
}

function readInitial(): TeamMsg[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.teamChat)) return norm(s.teamChat);
  } catch {
    /* noop */
  }
  return [];
}

let value: TeamMsg[] = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.teamChat = value.map((m) => ({ ...m }));
  } catch {
    /* noop */
  }
}

function notify(): void {
listeners.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}

function same(a: TeamMsg[], b: TeamMsg[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getTeamChat(): TeamMsg[] {
  return value.map((m) => ({ ...m }));
}

export function setTeamChatSlice(list: TeamMsg[]): TeamMsg[] {
  const v = norm(list);
  if (same(v, value)) { mirror(); return getTeamChat(); }
value = v;
mirror();
notify();
  return getTeamChat();
}

export function pushTeamMsgSlice(msg: TeamMsg): TeamMsg[] {
  const v = [...value, {
id: String(msg.id || ''),
userId: String(msg.userId || ''),
userName: String(msg.userName || ''),
text: String(msg.text || ''),
ts: Number(msg.ts) || Date.now(),
file: normFile(msg.file),
  }];
  const capped = v.length > 200 ? v.slice(-200) : v;
value = capped;
mirror();
notify();
  return getTeamChat();
}

export function syncTeamChatFromS(): TeamMsg[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.teamChat)) {
      const cur = norm(s.teamChat);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getTeamChat();
    }
    if (s && !s.teamChat) {
mirror();
      return getTeamChat();
    }
  } catch {
    /* noop */
  }
  return getTeamChat();
}

export function subscribeTeamChat(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: TeamMsg[] | undefined = undefined;

export function getTeamChatSnapshot(): TeamMsg[] {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getTeamChat();
  }
  return snapRef as TeamMsg[];
}

export function useTeamChat(): TeamMsg[] {
  return useSyncExternalStore(subscribeTeamChat, getTeamChatSnapshot, getTeamChatSnapshot);
}

export function __resetTeamChatForTests(seed?: TeamMsg[]): void {
value = norm(seed || []);
listeners.clear();
mirror();
}
