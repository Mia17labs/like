import { describe, expect, it, beforeEach, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));
import { discoverBusinessesData, enrichBusinessesData, enrichPool } from '../bizintel-run';
import { __resetConnForTests } from '../../../store/slices/conn';
import { __resetBizForTests } from '../../../store/slices/biz';
import { __resetMiscForTests, setClfLastResultsSlice } from '../../../store/slices/misc';

const seen = vi.hoisted(() => ({
gtsImpl: null as null | ((...a: any[]) => any),
yelpImpl: null as null | ((...a: any[]) => any),
toasts: [] as string[],
}));

vi.mock('../../sistema/misc', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
googleTextSearch: (...a: any[]) => (seen.gtsImpl ? seen.gtsImpl(...a) : []),
  };
});

import { registerAct } from '../../../lib/events';
import * as adaptersMod from '../adapters';
import { seedS } from '../../../store/testSeed';
vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});

function resetAll() {
seedS({});
seen.gtsImpl = null;
seen.yelpImpl = null;
seen.toasts = [];
__resetConnForTests({} as any);
__resetBizForTests([]);
__resetMiscForTests();

registerAct('searchFoursquare', (...a: any[]) => (adaptersMod as any).searchFoursquare(...a));
registerAct('searchYelp', (...a: any[]) => (seen.yelpImpl ? seen.yelpImpl(...a) : []));
registerAct('searchTripadvisor', (...a: any[]) => (adaptersMod as any).searchTripadvisor(...a));
registerAct('enrichBrandfetch', (...a: any[]) => (adaptersMod as any).enrichBrandfetch(...a));
registerAct('enrichTripadvisorDetails', (...a: any[]) => (adaptersMod as any).enrichTripadvisorDetails(...a));
registerAct('biCacheGet', (...a: any[]) => (adaptersMod as any).biCacheGet(...a));
registerAct('biCacheSet', (...a: any[]) => (adaptersMod as any).biCacheSet(...a));
registerAct('biCacheKey', (...a: any[]) => (adaptersMod as any).biCacheKey(...a));
registerAct('biRateWait', (...a: any[]) => (adaptersMod as any).biRateWait(...a));

  delete (globalThis as any)._gcMi;
  (globalThis as any)._gcMi = {
googleTextSearch: (...a: any[]) => (seen.gtsImpl ? seen.gtsImpl(...a) : []),
  };
}

beforeEach(resetAll);

describe('discoverBusinessesData', () => {
it('sin proveedores vivos → vacío honesto + report (1:1)', async () => {
    const r = await discoverBusinessesData({ query: 'bar', city: 'C1', providers: ['google'] });
expect(r.results).toEqual([]);

expect(r.report.google).toMatchObject({ ok: false });
expect(r.totalRaw).toBe(0);
  });
it('fan-out con parcial de errores + orden reseñas (1:1)', async () => {

__resetConnForTests({ google: 'k' } as any);
seen.gtsImpl = async () => [{ displayName: { text: 'A' }, rating: 1, userRatingCount: 2 }];
seen.yelpImpl = async () => { throw new Error('down'); };
    const r = await discoverBusinessesData({ query: 'bar', city: 'C1', providers: ['google', 'yelp'] });
expect(r.results.map((x: any) => x.name)).toEqual(['A']);
expect(r.report.google).toMatchObject({ ok: true, count: 1 });
expect(r.report.yelp.ok).toBe(false);
expect(r.totalUnique).toBe(1);
  });
it('caché hit devuelve sin correr (1:1)', async () => {
    let calls = 0;
__resetConnForTests({ google: 'k' } as any);
seen.gtsImpl = async () => { calls++; return [{ displayName: { text: 'A' } }]; };
    (globalThis as any).biCacheKey = (p: any[]) => p.join('|');
    const store: any = {};
    (globalThis as any).biCacheGet = (k: string) => store[k] || null;
    (globalThis as any).biCacheSet = (k: string, v: any) => { store[k] = v; };
    await discoverBusinessesData({ query: 'bar', providers: ['google'] });
    await discoverBusinessesData({ query: 'bar', providers: ['google'] });
expect(calls).toBe(1);
  });
});

describe('enrichBusinessesData', () => {
it('sin capas pedidas = normalize + signals (1:1)', async () => {
    const r = await enrichBusinessesData([{ name: 'Bar', city: 'C1' }], {});
expect(r.errors).toEqual([]);
expect(r.results.length).toBe(1);
expect(r.results[0].opportunityReasons).toBeDefined();
  });
it('yelp enriquece reputación con fake (1:1)', async () => {
__resetConnForTests({ yelp: 'k' } as any);
seen.yelpImpl = async () => [{ name: 'Bar', city: 'C1', address: 'Calle 1', rating: 4, reviews: 20 }];
    const r = await enrichBusinessesData([{ name: 'Bar', city: 'C1', address: 'Calle 1' }], { reputation: true, yelp: true });
expect(r.results[0].reputation.yelp).toMatchObject({ rating: 4, reviews: 20, source: 'yelp' });
  });
it('fallo de API agrega error, no tumba (1:1)', async () => {
__resetConnForTests({ yelp: 'k' } as any);
seen.yelpImpl = async () => { throw new Error('429'); };
    const r = await enrichBusinessesData([{ name: 'Bar' }], { reputation: true, yelp: true });
expect(r.errors.join('|')).toContain('Yelp: 429');
  });
});

describe('enrichPool', () => {
it('vacío avisa; clf manda; tope maxN (1:1)', () => {
expect(enrichPool(10).pool).toEqual([]);
expect(seen.toasts.join('|')).toContain('Busca primero');
setClfLastResultsSlice([{ name: 'A' }, { name: 'B' }]);
expect(enrichPool(1).pool.length).toBe(1);
expect(enrichPool(0).pool.length).toBe(2);
  });
it('fallback a marcados de cartera (1:1)', () => {
__resetBizForTests([{ id: 'x', name: 'X', _enrichSel: true }] as any);
expect(enrichPool(10).pool.map((b: any) => b.id)).toEqual(['x']);
  });
});
