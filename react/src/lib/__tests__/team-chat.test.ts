import { afterEach, describe, expect, it, vi } from 'vitest';

const realtime = vi.hoisted(() => ({
  onCalls: [] as Array<{ event: string; table: string }>,
  subscribed: 0,
  unsubscribed: 0,
  handler: null as ((p: { new?: unknown }) => void) | null,
  rows: [] as Array<Record<string, unknown>>,
  inserted: [] as Array<Record<string, unknown>>,
  uploaded: [] as string[],
}));

vi.mock('../../lib/supabase', () => ({
  supabaseReady: () => true,
  supabase: () => ({
    from: (t: string) => {
      if (t === 'profiles') {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({ data: { avatar: '' } }),
            }),
          }),
        };
      }
      if (t !== 'team_messages') throw new Error('tabla ' + t);
      return {
        select: () => ({
          order: () => ({
            limit: async () => ({ data: realtime.rows, error: null }),
          }),
        }),
        insert: async (row: Record<string, unknown>) => {
          realtime.inserted.push(row);
          return { error: null };
        },
      };
    },
    channel: () => {
      const api: { on: (...a: never[]) => unknown; subscribe: () => unknown } = {
        on: (_ev: never, f: never, cb: never) => {
          realtime.onCalls.push({ event: String((f as { event: string }).event), table: String((f as { table: string }).table) });
          realtime.handler = cb as (p: { new?: unknown }) => void;
          return api;
        },
        subscribe: () => {
          realtime.subscribed++;
          return { unsubscribe: () => { realtime.unsubscribed++; } };
        },
      };
      return api;
    },
    storage: {
      from: (bucket: string) => {
        if (bucket !== 'team-files') throw new Error('bucket ' + bucket);
        return {
          upload: async (path: string, _f: unknown, _o?: unknown) => {
            realtime.uploaded.push(String(path));
            return { data: { path }, error: null };
          },
          createSignedUrl: async (path: string) => ({ data: { signedUrl: 'https://signed/' + path }, error: null }),
        };
      },
    },
  }),
  __resetSupabaseForTests: () => {},
}));

import {
  loadTeamChatHistory,
  mapChatRow,
  mergeTeamMsgs,
  newChatId,
  sendTeamChatSb,
  sessionUid,
  startTeamChatFeed,
  teamFileUrl,
  uploadTeamFile,
} from '../team-chat';
import { __resetAuthForTests } from '../../store/slices/auth';
import { __resetTeamChatForTests, getTeamChat, setTeamChatSlice } from '../../store/slices/teamChat';
import { seedS } from '../../store/testSeed';

function resetAll() {
  seedS({});
  __resetAuthForTests({ loggedIn: false, userId: '' });
  __resetTeamChatForTests([]);
  realtime.onCalls = [];
  realtime.subscribed = 0;
  realtime.unsubscribed = 0;
  realtime.handler = null;
  realtime.rows = [];
  realtime.inserted = [];
  realtime.uploaded = [];
}

afterEach(resetAll);

describe('team-chat', () => {
  it('mapChatRow traduce fila SB a TeamMsg', () => {
    const m = mapChatRow({ id: 'u1', sender_id: 's1', display: 'Ana', body: 'hola', created_at: '2026-10-11T10:00:00.000Z' });
    expect(m).toMatchObject({ id: 'u1', userId: 's1', userName: 'Ana', text: 'hola' });
    expect(m.ts).toBeGreaterThan(0);
  });
  it('merge dedupe por id, ordena y topa', () => {
    resetAll();
    const base = [
      { id: 'b', userId: 'u', userName: 'U', text: 'B', ts: 200 },
      { id: 'a', userId: 'u', userName: 'U', text: 'A', ts: 100 },
    ];
    expect(mergeTeamMsgs(base)).toBe(2);
    expect(getTeamChat().map((m) => m.id)).toEqual(['a', 'b']);
    expect(mergeTeamMsgs([{ id: 'a', userId: 'u', userName: 'U', text: 'A2', ts: 300 }])).toBe(0);
    expect(getTeamChat().find((m) => m.id === 'a')?.text).toBe('A');
    const many = Array.from({ length: 250 }, (_, i) => ({ id: 'm' + i, userId: 'u', userName: 'U', text: 't', ts: i }));
    mergeTeamMsgs(many);
    expect(getTeamChat().length).toBe(200);
  });
  it('newChatId es único con formato uuid o fallback', () => {
    const a = newChatId();
    const b = newChatId();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThan(8);
  });
  it('sin sesión no hay red', async () => {
    resetAll();
    expect(sessionUid()).toBe('');
    await expect(sendTeamChatSb('x', 'hola', 'Yo')).resolves.toMatchObject({ ok: false, error: 'nosession' });
    await expect(loadTeamChatHistory()).resolves.toBe(0);
  });
  it('uid por defecto sin login no es sesión (trampa u-admin)', () => {
    resetAll();
    __resetAuthForTests({ loggedIn: false, userId: 'u-admin' });
    expect(sessionUid()).toBe('');
    __resetAuthForTests({ loggedIn: true, userId: 'u-admin' });
    expect(sessionUid()).toBe('u-admin');
  });
  it('enviar inserta con el mismo uuid y cargar fusiona historial', async () => {
    resetAll();
    __resetAuthForTests({ loggedIn: true, userId: 'u9' });
    seedS({ users: [{ id: 'u9', name: 'Yo', email: 'y@x.io', role: 'admin', active: true }] });
    const id = newChatId();
    await expect(sendTeamChatSb(id, 'hola equipo', 'Yo')).resolves.toMatchObject({ ok: true });
    expect(realtime.inserted).toEqual([{ id, sender_id: 'u9', display: 'Yo', avatar: '', body: 'hola equipo' }]);
    realtime.rows = [{ id, sender_id: 'u9', display: 'Yo', body: 'hola equipo', created_at: new Date().toISOString() }];
    expect(await loadTeamChatHistory()).toBe(1);
    expect(getTeamChat().length).toBe(1);
  });
  it('feed suscribe INSERT y stop desuscribe', async () => {
    resetAll();
    const stop = startTeamChatFeed();
    expect(realtime.subscribed).toBe(1);
    expect(realtime.onCalls).toEqual([{ event: 'INSERT', table: 'team_messages' }]);
    realtime.handler?.({ new: { id: 'live1', sender_id: 'u2', display: 'Ana', body: 'en vivo', created_at: new Date().toISOString() } });
    expect(getTeamChat().some((m) => m.id === 'live1')).toBe(true);
    stop();
    expect(realtime.unsubscribed).toBe(1);
    setTeamChatSlice([]);
  });
  it('valida tipo/tamaño, sube y firma (sin red real)', async () => {
    resetAll();
    __resetAuthForTests({ loggedIn: true, userId: 'u9' });
    const badType = { name: 'x.exe', type: 'application/x-msdownload', size: 100 } as File;
    await expect(uploadTeamFile(badType)).resolves.toMatchObject({ ok: false, error: 'tipo' });
    const big = { name: 'g.png', type: 'image/png', size: 11 * 1024 * 1024 } as File;
    await expect(uploadTeamFile(big)).resolves.toMatchObject({ ok: false, error: 'tamaño' });
    const good = { name: 'foto 1.png', type: 'image/png', size: 5000 } as File;
    const up = await uploadTeamFile(good);
    expect(up.ok).toBe(true);
    expect(up.file?.path).toContain('u9/');
    expect(up.file?.mime).toBe('image/png');
    expect(realtime.uploaded.length).toBe(1);
    const r = await sendTeamChatSb(newChatId(), '', 'Yo', up.file);
    expect(r).toMatchObject({ ok: true });
    expect((realtime.inserted[0] as Record<string, unknown>).file_path).toBe(up.file?.path);
    expect(await teamFileUrl(up.file?.path || '')).toContain('https://signed/');
    expect(await teamFileUrl('')).toBe('');
  });
  it('map conserva adjunto y merge no lo pierde', () => {
    resetAll();
    const m = mapChatRow({ id: 'f1', sender_id: 'u1', display: 'A', body: '', created_at: new Date().toISOString(), file_path: 'u1/x.png', file_name: 'x.png', file_mime: 'image/png', file_size: 12 });
    expect(m.file).toMatchObject({ path: 'u1/x.png', name: 'x.png' });
    expect(mergeTeamMsgs([m])).toBe(1);
    expect(getTeamChat()[0].file?.path).toBe('u1/x.png');
    setTeamChatSlice([]);
  });
});
