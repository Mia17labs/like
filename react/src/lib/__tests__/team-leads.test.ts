import { beforeEach, describe, expect, it, vi } from 'vitest';

const insCalls: Array<Record<string, unknown>> = [];
let updCalls: Array<Record<string, unknown>> = [];
let delError: unknown = null;
let delKeys: string[] = [];
let purgeError: unknown = null;
let purgeCount: number | null = 0;
let purgeCalls = 0;

const SESS_UID_BASE = '11111111-2222-3333-4444-555555555555';
let sessUid: string = SESS_UID_BASE;

let sessToken: string = 'tok-e2e';

const exitCalls = vi.hoisted(function () {
  return { list: [] as Array<{ url: string; init: Record<string, unknown> }> };
});

vi.mock('../../lib/supabase', () => ({
  supabaseReady: () => true,
  __resetSupabaseForTests: () => {},
  supabaseCfg: () => ({ url: 'https://sb-test.supabase.co', key: 'anon-test-key' }),
  supabase: () => ({
    auth: { getSession: async () => ({ data: { session: { user: { id: sessUid }, access_token: sessToken } } }) },
    from: (t: string) => {
      if (t !== 'team_leads') throw new Error('tabla ' + t);
      return {
        select: () => ({
          order: () => ({
            limit: async () => ({ data: [], error: null }),
          }),
        }),
        upsert: async (rows: Array<Record<string, unknown>>) => {
          for (const r of rows) insCalls.push(r);
          return { error: null };
        },
        update: (row: Record<string, unknown>) => ({
          eq: async () => {
            updCalls.push(row);
            return { error: null };
          },
        }),
        delete: () => ({
          in: async (_col: string, keys: string[]) => {
            for (const k of keys) if (k) delKeys.push(k);
            return { error: delError };
          },
          eq: async (_col: string, _v: string) => {
            purgeCalls += 1;
            return { error: purgeError, count: purgeCount };
          },
          or: async (_s: string) => {
            purgeCalls += 1;
            return { error: purgeError, count: purgeCount };
          },
        }),
      };
    },
    channel: () => ({
      on: () => ({
        subscribe: () => ({}),
      }),
    }),
  }),
}));

vi.mock('../../lib/utils', async (importOriginal) => {
  const m = await importOriginal() as Record<string, unknown>;
  return {
    ...m,
    fetchWithTimeout: async (url: string, init?: Record<string, unknown>, ms?: number) => {
      exitCalls.list.push({ url: String(url), init: { ...(init || {}), ms } });
      return { ok: true, status: 201 };
    },
  };
});

import { __resetTeamLeadsForTests, deleteTeamLeads, dropTeamLead, dropTeamLeadByServerId, flushDirtyExit, getTeamLeads, leadKeyOf, leadStageOf, loadTeamLeads, mapLeadRow, markBizDirty, mergeTeamLeads, noteBizMove, overlayLead, purgePoolNuevo, pushBizToServer, setLeadOwner, startTeamLeadsFeed } from '../../lib/team-leads';
import type { BizItem } from '../../store/slices/biz';

beforeEach(() => {
  vi.clearAllMocks();
  insCalls.length = 0;
  updCalls = [];
  delKeys = [];
  delError = null;
  purgeError = null;
  purgeCount = 0;
  purgeCalls = 0;
  sessUid = SESS_UID_BASE;
  sessToken = 'tok-e2e';
  exitCalls.list.length = 0;
  __resetTeamLeadsForTests();
});

describe('overlay + subida + dueño', () => {
  it('leadKeyOf: placeId manda; si no, nombre+ciudad normalizados', () => {
    expect(leadKeyOf({ placeId: 'ABC123' })).toBe('pid:abc123');
    expect(leadKeyOf({ name: 'Café León', city: 'León' })).toBe(leadKeyOf({ name: 'cafe leon', city: 'leon' }));
    expect(leadKeyOf({ name: '' })).toBe('');
    expect(leadKeyOf(null)).toBe('');
  });
  it('deleteTeamLeads borra por lotes, dedupe y drop optimista; con error 0', async () => {
    await deleteTeamLeads(['k1', 'k2', 'k1', '', '  ']);
    expect([...delKeys]).toEqual(['k1', 'k2']);
    await expect(deleteTeamLeads([])).resolves.toBe(0);
    expect(delKeys).toHaveLength(2);
    delError = 'permiso';
    await expect(deleteTeamLeads(['k9'])).resolves.toBe(0);
  });
  it('purgePoolNuevo borra stage=nuevo server-side y recarga; error -1', async () => {
    purgeCount = 12;
    await expect(purgePoolNuevo()).resolves.toBe(12);
    expect(purgeCalls).toBe(1);
    purgeCount = null;
    await expect(purgePoolNuevo()).resolves.toBe(0);
    purgeError = 'rls';
    await expect(purgePoolNuevo()).resolves.toBe(-1);
  });
  it('mapLeadRow traduce columnas + snap, sin fila sin key', () => {
    expect(mapLeadRow({})).toBeNull();
    const t = mapLeadRow({ id: 'row-1', place_key: 'n:x', owner_id: 'u1', stage: 'nuevo', updated_at: '2026-01-01', payload: { name: 'X', ownerName: 'Marco', updated: 5 } });
    expect(t).toMatchObject({ key: 'n:x', id: 'row-1', ownerId: 'u1', ownerName: 'Marco', stage: 'nuevo', updated: 5 });
    expect(t && t.snap.name).toBe('X');
  });
  it('merge dedupe por key (gana reciente) y no notifica sin cambios', async () => {
    const a = { key: 'k1', ownerId: '', ownerName: '', foundBy: '', stage: 'nuevo', updated: 1, snap: { name: 'A', sector: '', city: '', country: '', phone: '', reviews: null, source: '' } };
    expect(mergeTeamLeads([a, { ...a, updated: 2, ownerName: 'Marco' }])).toBe(1);
    expect(getTeamLeads()[0]).toMatchObject({ ownerName: 'Marco', updated: 2 });
    let n = 0;
    const un = (await import('../../lib/team-leads')).subscribeTeamLeads(() => { n++; });
    expect(mergeTeamLeads([{ ...a, updated: 2, ownerName: 'Marco' }])).toBe(0);
    expect(n).toBe(0);
    un();
  });
  it('overlayLead rellena dueño ausente y respeta local más reciente', () => {
    mergeTeamLeads([{ key: 'n:b|madrid||', ownerId: 'u2', ownerName: 'Marco', foundBy: '', stage: 'nuevo', updated: 10, snap: { name: 'B', sector: '', city: 'Madrid', country: '', phone: '', reviews: null, source: '' } }]);
    expect(overlayLead({ name: 'B', city: 'Madrid' })).toMatchObject({ ownerName: 'Marco' });
    expect(overlayLead({ name: 'B', city: 'Madrid', ownerId: 'u9', updated: 20 })).toBeNull();
    expect(overlayLead({ name: 'B', city: 'Madrid', ownerId: 'u9', updated: 5 })).toMatchObject({ ownerName: 'Marco' });
  });
  it('pushBizToServer sube en lote: owner del item (uuid) y, si no hay, el escáner; D2 found_by ya en el otro test', async () => {
    const n = await pushBizToServer([
      { name: 'A', city: 'Madrid', ownerId: 'u9', updated: 7 },
      { name: 'B', city: 'Lima', updated: 8 },
    ]);
    expect(n).toBe(2);
    expect(insCalls.length).toBe(2);
    expect(insCalls[0]).toMatchObject({ owner_id: '11111111-2222-3333-4444-555555555555' });
    expect(insCalls[1]).toMatchObject({ owner_id: '11111111-2222-3333-4444-555555555555' });
    expect(String(insCalls[1].place_key)).toContain('n:b');
  });
  it('push no re-sube lo ya visto y setLeadOwner escribe optimista', async () => {
    await pushBizToServer([{ name: 'A', city: 'Madrid', updated: 7 }]);
    expect(insCalls.length).toBe(1);
    await pushBizToServer([{ name: 'A', city: 'Madrid', updated: 7 }]);
    expect(insCalls.length).toBe(1);
    const r = await setLeadOwner(leadKeyOf({ name: 'A', city: 'Madrid' }), 'u2', 'Marco');
    expect(r).toMatchObject({ ok: true });
    expect(updCalls.length).toBe(1);
    expect(overlayLead({ name: 'A', city: 'Madrid' })).toMatchObject({ ownerName: 'Marco' });
  });
  it('load sin filas no rompe y feed devuelve stop', async () => {
    await expect(loadTeamLeads()).resolves.toBe(0);
    const stop = startTeamLeadsFeed();
    expect(typeof stop).toBe('function');
    stop();
  });
  it('dropTeamLead quita del mapa', () => {
    mergeTeamLeads([{ key: 'k9', ownerId: '', ownerName: '', foundBy: '', stage: 'nuevo', updated: 1, snap: { name: 'Z', sector: '', city: '', country: '', phone: '', reviews: null, source: '' } }]);
    dropTeamLead('k9');
    expect(getTeamLeads().length).toBe(0);
  });
  it('dropTeamLeadByServerId mapea old.id → place_key', () => {
    mergeTeamLeads([{ key: 'k-id', id: 'srv-1', ownerId: '', ownerName: '', foundBy: '', stage: 'nuevo', updated: 1, snap: { name: 'Z', sector: '', city: '', country: '', phone: '', reviews: null, source: '' } }]);
    expect(dropTeamLeadByServerId('srv-x')).toBe(false);
    expect(getTeamLeads().length).toBe(1);
    expect(dropTeamLeadByServerId('srv-1')).toBe(true);
    expect(getTeamLeads().length).toBe(0);
  });
  it('merge conserva el id de servidor y detecta su cambio', () => {
    const base = { key: 'k-id2', ownerId: '', ownerName: '', foundBy: '', stage: 'nuevo', updated: 1, snap: { name: 'Z', sector: '', city: '', country: '', phone: '', reviews: null, source: '' } };
    mergeTeamLeads([base]);
    expect(getTeamLeads()[0].id).toBeUndefined();
    mergeTeamLeads([{ ...base, id: 'srv-2' }]);
    expect(getTeamLeads()[0].id).toBe('srv-2');
  });
  it('markBizDirty existe y no lanza sin servidor', () => {
    expect(() => markBizDirty([{ name: 'Q' }])).not.toThrow();
  });

  it('push nuevo lleva found_by (uid sesión); push de fila existente la omite; mapLeadRow la traduce', async () => {
    
    await pushBizToServer([{ name: 'Found Tres', city: 'M', updated: 90 }]);
    expect(insCalls.length).toBe(1);
    expect(insCalls[0].found_by).toBe('11111111-2222-3333-4444-555555555555');
    
    await pushBizToServer([{ name: 'Found Tres', city: 'M', updated: 95 }]);
    expect(insCalls.length).toBe(2);
    expect(Object.prototype.hasOwnProperty.call(insCalls[1], 'found_by')).toBe(false);
    
    updCalls = [];
    const r = await setLeadOwner(leadKeyOf({ name: 'Found Tres', city: 'M' }), '9a9b9c9d-0000-0000-0000-000000000009', 'Otro');
    expect(r).toMatchObject({ ok: true });
    expect(updCalls.length).toBe(1);
    expect(Object.prototype.hasOwnProperty.call(updCalls[0], 'found_by')).toBe(false);
    
    sessUid = '';
    await pushBizToServer([
      { name: 'Found Cuatro', city: 'M', updated: 50 },
      { name: 'Found Tres', city: 'M', updated: 96 },
    ]);
    const added = insCalls.find((x) => String(x.place_key).startsWith('n:found cuatro'));
    expect(added).toBeTruthy();
    expect(Object.prototype.hasOwnProperty.call(added, 'found_by')).toBe(false);
    
    const t = mapLeadRow({ place_key: 'n:y', found_by: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', payload: { foundBy: 'zzz' } });
    expect(t && t.foundBy).toBe('aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee');
  });
});

describe('pagehide keepalive del pool dirty', () => {
  it('flushDirtyExit sube el batch dirty por REST upsert keepalive con mapeo', async () => {
    markBizDirty([
      { name: 'Exit Uno', city: 'M', updated: 100 },
      { name: 'Exit Dos', city: 'M', updated: 110 },
      { name: 'Exit Tres', city: 'M', updated: 120 },
    ]);
    flushDirtyExit();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(exitCalls.list.length).toBe(1);
    const c = exitCalls.list[0];
    expect(c.url).toBe('https://sb-test.supabase.co/rest/v1/team_leads?on_conflict=place_key');
    expect(String(c.init.method)).toBe('POST');
    const headers = c.init.headers as Record<string, string>;
    expect(headers.apikey).toBe('anon-test-key');
    expect(headers.Authorization).toBe('Bearer tok-e2e');
    expect(headers.Prefer).toBe('resolution=merge-duplicates');
    expect(c.init.keepalive).toBe(true);
    const rows = JSON.parse(String(c.init.body)) as Array<Record<string, unknown>>;
    expect(rows.length).toBe(3);
    for (const r of rows) expect(r.found_by).toBe(SESS_UID_BASE);
    expect(rows.every((r) => String(r.place_key || '').startsWith('n:exit '))).toBe(true);
  });

  it('flushDirtyExit trocea para el cap de keepalive (~55 KB) y no vacía dirty', async () => {
    markBizDirty([
      { name: 'Exit Grando', city: 'M', stage: 'x'.repeat(30000), updated: 10 },
      { name: 'Exit Chico', city: 'M', stage: 'y'.repeat(30000), updated: 11 },
    ]);
    flushDirtyExit();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(exitCalls.list.length).toBe(2);
    for (const c of exitCalls.list) {
      const body = String(c.init.body);
      expect(body.length).toBeLessThanOrEqual(62000);
    }
    
    flushDirtyExit();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(exitCalls.list.length).toBe(4);
  });

  it('sin token no sale nada (modo sin sesión)', () => {
    sessToken = '';
    markBizDirty([{ name: 'Exit Sin', city: 'M', updated: 100 }]);
    flushDirtyExit();
    expect(exitCalls.list.length).toBe(0);
    sessToken = 'tok-e2e';
  });

  it('sin dirty ni config: exit no hace llamadas', () => {
    flushDirtyExit();
    expect(exitCalls.list.length).toBe(0);
  });
});

describe('la etapa del pool del equipo manda — propuestas cruzadas', () => {
  it('noteBizMove sube updated y encola el item: el flush keepalive lo lleva con su etapa nueva', async () => {
    const b: BizItem = { name: 'Move Uno', city: 'M', stage: 'nuevo' };
    expect(() => noteBizMove(null)).not.toThrow();
    noteBizMove(b);
    
    expect(Number(b.updated || 0)).toBeGreaterThan(0);
    flushDirtyExit();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(exitCalls.list.length).toBe(1);
    const rows = JSON.parse(String(exitCalls.list[0].init.body)) as Array<Record<string, unknown>>;
    expect(rows[0]).toMatchObject({ stage: 'nuevo' });
  });

  it('leadStageOf: la etapa del server manda solo si su updated es más fresco que la copia local', () => {
    const key = leadKeyOf({ name: 'Ste Uno', city: 'Madrid' });
    mergeTeamLeads([{ key, ownerId: 'u2', ownerName: 'Marco', foundBy: '', stage: 'propuesta', updated: 50, snap: { name: 'Ste Uno', sector: '', city: 'Madrid', country: '', phone: '', reviews: null, source: '' } }]);
    
    expect(leadStageOf({ name: 'Ste Uno', city: 'Madrid', stage: 'nuevo' })).toBe('propuesta');
    
    expect(leadStageOf({ name: 'Ste Uno', city: 'Madrid', stage: 'ganado', updated: 100 })).toBeNull();
    
    expect(leadStageOf({ name: 'Ste Dos', city: 'M', stage: 'nuevo' })).toBeNull();
    expect(leadStageOf(null)).toBeNull();
  });
});
