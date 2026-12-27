// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { importFullState } from '../io-import';
import { seedS } from '../../../store/testSeed';
import { S, freshState } from '../../../core/state';

afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });
async function importPayload(payload: unknown): Promise<void> {
  const click = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
Object.defineProperty(this, 'files', { value: [new File([JSON.stringify(payload)], 'backup.json', { type: 'application/json' })] });
this.dispatchEvent(new Event('change'));
  });
importFullState();
  await new Promise((resolve) => setTimeout(resolve, 30));
click.mockRestore();
}
it('archivo inválido se rechaza entero y uno válido restaura sin recortes', async () => {
seedS({ ...freshState(), biz: [{ id: 'before' }], tasks: [{ id: 'kept' }] });
  await importPayload({ biz: [{ id: 'after' }], term: { msgs: 'invalid' } });
expect(S.biz?.[0].id).toBe('before');
expect(S.tasks).toEqual([{ id: 'kept' }]);
  const tasks = Array.from({ length: 151 }, (_, i) => ({ id: String(i) }));
  await importPayload({ schemaVersion: 9, biz: [{ id: 'after' }], tasks });
expect(S.biz?.[0].id).toBe('after');
expect(S.tasks).toHaveLength(151);
});
it('versión futura se rechaza sin modificar datos', async () => {
seedS({ ...freshState(), biz: [{ id: 'before' }], tasks: [{ id: 'kept' }] });
  await importPayload({ schemaVersion: 10, biz: [] });
expect(S.biz?.[0].id).toBe('before');
expect(S.tasks).toEqual([{ id: 'kept' }]);
});
