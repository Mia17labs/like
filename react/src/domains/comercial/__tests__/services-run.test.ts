import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
serviceEnabledData, enabledServicesData, mondayUsePackData, tallerPackData,
svcSetCatData, svcSetTypeData, svcSetQData, svcClearFiltersData,
toggleServiceData, packRowsData, clearPackData, applyAnaPackData,
runServiceBatch, stopServiceData,
} from '../services-run';
import { __resetAdminForTests } from '../../../store/slices/admin';
import { __resetPackForTests, getPack } from '../../../store/slices/pack';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetTallerForTests } from '../../../store/slices/taller';
import { __resetServForTests, getServ } from '../../../store/slices/serv';
import { getSvcFilter } from '../../../store/slices/commerce';

const seen = vi.hoisted(() => ({ toasts: [] as string[], writable: true }));

import '../../intel/intel';

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});

vi.mock('../../sistema/auth-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, canWrite: () => seen.writable };
});
import * as miscMod from '../../sistema/misc';
import { seedS } from '../../../store/testSeed';
vi.mock('../../intel/domain', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
bizById: (id: string) => getBiz().find((b: any) => b.id === id) || null,
visible: () => getBiz(),
  };
});

function resetAll() {
seedS({});
seen.toasts = [];
seen.writable = true;
  delete (globalThis as any)._gcAu;
  delete (globalThis as any)._gcMi;
  (globalThis as any)._gcMi = { genDnaFor: (...a: any[]) => (miscMod as any).genDnaFor(...a) };

__resetAdminForTests({ catalog: {} } as any);
__resetPackForTests([]);
__resetBizForTests([]);
__resetTallerForTests({ pack: 'pack-ficha' } as any);
__resetServForTests({ scope: 'todos', steps: {}, limit: 50 } as any);
}

beforeEach(resetAll);

describe('catálogo y filtros', () => {
it('enabled por admin + filtros (1:1)', () => {
expect(serviceEnabledData('web-es')).toBe(true);
expect(enabledServicesData().length).toBeGreaterThan(0);
svcSetCatData('Web');
expect(getSvcFilter().cat).toBe('Web');

svcSetTypeData('x');
expect(getSvcFilter()).toMatchObject({ type: 'x' });
svcSetQData('q');
expect(getSvcFilter()).toMatchObject({ q: 'q' });
svcClearFiltersData();
expect(getSvcFilter()).toMatchObject({ cat: 'all', type: 'all', q: '' });
  });
it('mondayUsePack/tallerPack (1:1)', () => {
mondayUsePackData('web-es');
expect(getPack()).toEqual(['web-es']);
expect(tallerPackData().id).toBe('pack-ficha');
  });
it('toggleService rol/catálogo/pack (1:1)', () => {
seen.writable = false;
expect(toggleServiceData('web-es')).toMatchObject({ ok: false });
seen.writable = true;
expect(toggleServiceData('web-es')).toMatchObject({ ok: true });
expect(getPack()).toEqual(['web-es']);
expect(toggleServiceData('web-es')).toMatchObject({ ok: true });
expect(getPack()).toEqual([]);
  });
it('packRowsData totales (1:1)', () => {
__resetPackForTests(['web-es'] as any);
    const d = packRowsData();
expect(d.rows[0]).toMatchObject({ id: 'web-es' });
expect(d.rows[0].price).toContain('/mes');
  });
it('clearPack/applyAnaPack (1:1)', () => {
    (globalThis as any).confirm = () => true;
__resetPackForTests(['web-es'] as any);
expect(clearPackData()).toMatchObject({ ok: true });
expect(getPack()).toEqual([]);
expect(applyAnaPackData('zz')).toMatchObject({ ok: false });
expect(seen.toasts.join('|')).toContain('Lanza primero');
  });
});

describe('runServiceBatch', () => {
it('vacío avisa (1:1)', async () => {
    const r = await runServiceBatch();
expect(r).toMatchObject({ ok: false, warn: 'empty' });
  });
it('lote con progreso y stop (1:1)', async () => {
__resetBizForTests([{ id: 'a', name: 'A', stage: 'nuevo', country: 'ES', reviews: 1 }] as any);
    const prog: any[] = [];
    const r = await runServiceBatch((p) => prog.push(p));
expect(r.ok).toBe(true);
expect(r.stats).toMatchObject({ ana: 0, web: 0, pack: 0, prop: 0 });
expect(prog[0]).toMatchObject({ done: 0, total: 1 });
expect(getServ().running).toBe(false);
expect(getServ().lastRun.length).toBe(1);
  });
it('stopServiceData frena (1:1)', () => {
stopServiceData();
expect(getServ().stop).toBe(true);
  });
});
