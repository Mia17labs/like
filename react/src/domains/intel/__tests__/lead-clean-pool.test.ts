import { beforeEach, describe, expect, it, vi } from 'vitest';

import { cleanPoolNuevo } from '../lead-clean';
const seen = vi.hoisted(() => ({
  toasts: [] as Array<{ msg: string; kind?: string }>,
  rows: [] as Array<{ key: string; stage?: string }>,
  purgeRet: 0,
  purgeCalls: 0,
  server: true,
  feed: true,
  saidNo: false,
}));

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => seen.server,
}));

vi.mock('../../../lib/team-leads', async (importOriginal) => {
  const m: Record<string, unknown> = await importOriginal();
  return {
    ...m,
    getTeamLeads: () => seen.rows,
    teamFeedLoaded: () => seen.feed,
    purgePoolNuevo: async () => {
      seen.purgeCalls += 1;
      
      if (seen.purgeRet > 0) {
        let left = seen.purgeRet;
        seen.rows = seen.rows.filter((r) => {
          if ((r.stage || 'nuevo') === 'nuevo' && left > 0) {
            left -= 1;
            return false;
          }
          return true;
        });
      }
      return seen.purgeRet;
    },
  };
});

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: Record<string, unknown> = await importOriginal();
  return {
    ...m,
    toast: (msg?: unknown, kind?: string) => {
      seen.toasts.push({ msg: String(msg), kind });
    },
  };
});

function resetRows(rows: Array<{ key: string; stage?: string }>): void {
  seen.toasts = [];
  seen.rows = rows;
  seen.purgeRet = 0;
  seen.purgeCalls = 0;
  seen.server = true;
  seen.feed = true;
  seen.saidNo = false;
}

beforeEach(() => {
  resetRows([]);
  (globalThis as { confirm?: unknown }).confirm = () => !seen.saidNo;
});

describe('cleanPoolNuevo (trash del equipo)', () => {
  it('vacía el pool nuevo y avisa limpio', async () => {
    resetRows([
      { key: 'k1', stage: 'nuevo' },
      { key: 'k2', stage: 'nuevo' },
      { key: 'k3', stage: 'contactado' },
    ]);
    seen.purgeRet = 2;
    await expect(cleanPoolNuevo()).resolves.toBe(2);
    expect(seen.purgeCalls).toBe(1);
    expect(seen.toasts.map((t) => t.msg)).toContain('2 leads del pool quitados');
  });

  it('quedan filas sin permiso → aviso con el recuento residual', async () => {
    resetRows([
      { key: 'k1', stage: 'nuevo' },
      { key: 'k2', stage: 'nuevo' },
    ]);
    seen.purgeRet = 1;
    await expect(cleanPoolNuevo()).resolves.toBe(1);
    const warns = seen.toasts.filter((t) => t.kind === 'warn').map((t) => t.msg);
    expect(warns.some((m) => m.indexOf('queda 1') >= 0 || m.indexOf('quedan 1') >= 0)).toBe(true);
  });

  it('el servidor niega el borrado (-1) → aviso de permisos sin restar nada', async () => {
    resetRows([{ key: 'k1', stage: 'nuevo' }]);
    seen.purgeRet = -1;
    await expect(cleanPoolNuevo()).resolves.toBe(0);
    expect(seen.toasts.map((t) => t.msg).some((m) => m.indexOf('no permitió') >= 0)).toBe(true);
  });

  it('nada que vaciar (0) → aviso info', async () => {
    resetRows([{ key: 'k1', stage: 'contactado' }]);
    seen.purgeRet = 0;
    await expect(cleanPoolNuevo()).resolves.toBe(0);
    expect(seen.toasts.map((t) => t.msg).some((m) => m.indexOf('No hay leads nuevos') >= 0)).toBe(true);
  });

  it('declina el confirm → no llama a la purga', async () => {
    resetRows([{ key: 'k1', stage: 'nuevo' }]);
    seen.saidNo = true;
    await expect(cleanPoolNuevo()).resolves.toBe(0);
    expect(seen.purgeCalls).toBe(0);
  });

  it('sin servidor: aviso y no purga', async () => {
    resetRows([{ key: 'k1', stage: 'nuevo' }]);
    seen.server = false;
    await expect(cleanPoolNuevo()).resolves.toBe(0);
    expect(seen.purgeCalls).toBe(0);
    expect(seen.toasts.map((t) => t.msg).some((m) => m.indexOf('Sin servidor') >= 0)).toBe(true);
  });

  it('feed sin cargar: guardia y no purga (borrado a ciegas prohibido)', async () => {
    resetRows([{ key: 'k1', stage: 'nuevo' }]);
    seen.feed = false;
    await expect(cleanPoolNuevo()).resolves.toBe(0);
    expect(seen.purgeCalls).toBe(0);
    expect(seen.toasts.map((t) => t.msg).some((m) => m.indexOf('cargando') >= 0)).toBe(true);
  });
});
