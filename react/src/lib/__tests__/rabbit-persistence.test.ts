// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
  __resetSupabaseForTests: () => {},
}));

import { S, freshState } from '../../core/state';
import { seedS } from '../../store/testSeed';
import { hydrateSnapshot, load, persist, serializeState, setPersistLoaded } from '../persist';
import { validateSnapshot } from '../snapshot-validation';
import { beginSnapshotTransaction } from '../snapshot-transaction';

beforeEach(() => {
  const items = new Map<string, string>();
vi.stubGlobal('localStorage', {
getItem: (key: string) => items.get(key) ?? null,
setItem: (key: string, value: string) => { items.set(key, value); },
removeItem: (key: string) => { items.delete(key); },
clear: () => items.clear(), key: (index: number) => [...items.keys()][index] ?? null,
    get length() { return items.size; },
  });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });
describe('RABBIT: datos durables', () => {
it('una cuota agotada no recurre ni recorta memoria; hidrata sin depender de caché', () => {
seedS({ ...freshState(), biz: [{ id: 'old' }], tasks: Array.from({ length: 160 }, (_, i) => ({ id: String(i) })) });
setPersistLoaded();
    const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
persist();
expect(write).toHaveBeenCalledTimes(1);
expect(S.tasks).toHaveLength(160);
hydrateSnapshot({ schemaVersion: 9, biz: [{ id: 'new' }], tasks: [{ id: 'remote' }] });
expect(S.biz?.[0].id).toBe('new');
expect(S.tasks).toEqual([{ id: 'remote' }]);
expect(write).toHaveBeenCalledTimes(2);
  });
it('backup y recarga conservan tareas, prototipos y adjuntos sin truncar', () => {
    const html = 'x'.repeat(180500);
    const tasks = Array.from({ length: 151 }, (_, i) => ({ id: String(i) }));
seedS({ ...freshState(), tasks, biz: [{ id: 'b', webProtos: [{ html }] }], term: { msgs: [{ role: 'user', content: 'x', files: [{ name: 'a', data: 'data:text/plain;base64,YQ==' }] }] } });
    const snapshot = serializeState({ forBackup: true, withSecrets: false });
expect(snapshot?.tasks).toHaveLength(151);
expect(JSON.stringify(snapshot)).toContain(html);
expect(JSON.stringify(snapshot)).toContain('data:text/plain;base64,YQ==');
hydrateSnapshot(snapshot);
expect(serializeState({ forBackup: true })?.tasks).toHaveLength(151);
  });
it('cuenta vacía borra datos y claves heredadas; payload inválido no cambia el estado', () => {
seedS({ ...freshState(), biz: [{ id: 'old' }], aiKeys: { openai: 'synthetic' } });
expect(() => hydrateSnapshot({ biz: [], tasks: 'bad' })).toThrow('tasks');
expect(S.biz?.[0].id).toBe('old');
hydrateSnapshot({});
expect(S.biz).toEqual([]);
expect(S.aiKeys).toEqual({});
  });
it('validación completa y rollback restauran cambios anidados', () => {
expect(() => validateSnapshot({ biz: [], term: { msgs: 'bad' } })).toThrow('term.msgs');
expect(() => validateSnapshot(JSON.parse('{"biz":[],"conn":{"__proto__":{}}}'))).toThrow('insegura');
seedS({ ...freshState(), conn: { google: 'before' } });
    const rollback = beginSnapshotTransaction();
S.conn!.google = 'after';
rollback();
expect(S.conn?.google).toBe('before');
  });
it('campo legítimo «prototype» del BizItem no bloquea la restauración (regresión)', () => {
expect(() => validateSnapshot({ biz: [{ id: 'x', prototype: 'Editorial', recPack: ['p1'] }] })).not.toThrow();
expect(() => validateSnapshot({ biz: [], misc: { constructor: 1 } })).toThrow('insegura');
  });
});

it('una caché corrupta bloquea nuevas escrituras y conserva el original', () => {
seedS(freshState());
localStorage.setItem('mialike.state.v7', '{broken');
load();
  const write = vi.spyOn(localStorage, 'setItem');
persist();
expect(write).not.toHaveBeenCalled();
expect(localStorage.getItem('mialike.state.v7')).toBe('{broken');
});

it('una cuenta vacía borra también slices opcionales ausentes de la semilla', () => {
seedS({ ...freshState(), chat: { learning: { version: 1, entries: [{ id: 'PRIVATE_OLD_ACCOUNT', text: 'PRIVATE_OLD_ACCOUNT' }] } }, taller: { hist: [{ id: 'PRIVATE_OLD_ACCOUNT' }] } });
expect(JSON.stringify(serializeState({ withSecrets: true }))).toContain('PRIVATE_OLD_ACCOUNT');
hydrateSnapshot({});
expect(JSON.stringify(serializeState({ withSecrets: true }))).not.toContain('PRIVATE_OLD_ACCOUNT');
});
