import { describe, expect, it, beforeEach, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));
import {
runLocal, runPlaces, runApollo, dedupeRows, sortRowsReal, statusText,
runFinder, radarCityGuess, openProfile,
} from '../finder-run';
import { __resetBizForTests } from '../../../store/slices/biz';
import { __resetConnForTests } from '../../../store/slices/conn';
import { __resetRadarForTests, setRadarSlice, getRadar } from '../../../store/slices/radar';
import { __resetCommerceForTests } from '../../../store/slices/commerce';
import {
__resetMiscForTests, getClfResults, getClfLastResults, getClfGen,
setClfGenSlice, setClfLastResultsSlice,
} from '../../../store/slices/misc';

const BIZ = [
  { id: 'a', placeId: 'pid1', name: 'B1', city: 'C1', sector: 'Bar', phone: '600111222', website: '', country: 'ES', reviews: 5 },
  { id: 'b', name: 'Café Roma', city: 'Roma', sector: 'Café', phone: '', website: 'https://roma.it', country: 'IT', reviews: 9 },
];

const seen = vi.hoisted(() => ({
gts: [] as any[][],
apollo: [] as any[][],
done: [] as any[][],
gtsImpl: null as null | ((...a: any[]) => any),
}));

vi.mock('../../sistema/misc', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
googleTextSearch: (...a: any[]) => {
seen.gts.push(a);
      if (seen.gtsImpl) return seen.gtsImpl(...a);
      return [];
    },
  };
});

import { registerAct } from '../../../lib/events';
import { seedS } from '../../../store/testSeed';
vi.mock('../../../lib/jobs', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
jobStart: () => ({ id: 1 }),
jobDone: (j: any, msg: string) => { seen.done.push([j, msg]); },
  };
});

function resetAll() {
seedS({});

registerAct('apiApolloOrgSearch', async (...a: unknown[]) => {
    const q = typeof a[0] === 'string' ? a[0] : '';
    const k = typeof a[1] === 'string' ? a[1] : '';
seen.apollo.push([q, k]);
    return [{ source: 'apollo' }];
  });
  delete (globalThis as any)._gcMi;
seen.gts = [];
seen.apollo = [];
seen.done = [];
seen.gtsImpl = null;
__resetBizForTests(BIZ as any);
__resetConnForTests({} as any);
__resetRadarForTests({} as any);
__resetCommerceForTests({ customCities: [] } as any);
__resetMiscForTests();
}

beforeEach(resetAll);

describe('runLocal', () => {
it('filtra por q+ciudad, tope 30, shape cartera (1:1)', () => {
    const all = runLocal('', '');
expect(all.length).toBe(2);
expect(all[0]).toMatchObject({ source: 'cartera', inPortfolio: true, prob: null });
expect(runLocal('b1', '').map((b: any) => b.id)).toEqual(['a']);
expect(runLocal('', 'roma').map((b: any) => b.id)).toEqual(['b']);
expect(runLocal('zzz', '').length).toBe(0);
    const many = Array.from({ length: 40 }, (_, i) => ({ id: 'x' + i, name: 'N', city: 'C' }));
expect(runLocal('', '', many as any).length).toBe(30);
  });
});

describe('runPlaces', () => {
it('sin key → error honesto (sin red)', async () => {
    await expect(runPlaces('bar', 'C1')).rejects.toThrow('Sin Google Places');
  });
it('mapea places y comprueba identidad de proveedor para inPortfolio', async () => {
__resetConnForTests({ google: 'k' } as any);
seen.gtsImpl = async () => ([
      {
displayName: { text: 'B1' }, nationalPhoneNumber: '600111222',
websiteUri: '', formattedAddress: 'Calle 1', id: 'pid1', rating: 4,
userRatingCount: 10, googleMapsUri: 'https://m', location: { latitude: 1, longitude: 2 },
primaryType: 'bar',
      },
      { name: 'places/xyz', formattedAddress: 'Via 2' },
    ]);
    const rows = await runPlaces('bar', 'C1');
expect(rows[0]).toMatchObject({ source: 'places', city: 'C1', inPortfolio: true, reviews: 10 });
expect(rows[1]).toMatchObject({ placeId: 'xyz', inPortfolio: false, rating: null });
  });
});

describe('runApollo', () => {
it('sin key → error honesto', async () => {
    await expect(runApollo('bar')).rejects.toThrow('Sin Apollo');
  });
it('delega en apollo con la query', async () => {
__resetConnForTests({ apollo: 'k' } as any);
    const rows = await runApollo('bar C1');
expect(seen.apollo).toEqual([['bar C1', 'k']]);
expect(rows.length).toBe(1);
  });
});

describe('dedupeRows / sortRowsReal / statusText', () => {
it('dedupe real + orden por reseñas', () => {
    const rows = [
      { name: 'A', city: 'X', reviews: 1 },
      { name: 'a', city: 'x', reviews: 9 },
      { name: 'B', city: 'Y', reviews: 5 },
    ];
expect(dedupeRows(rows).length).toBeLessThanOrEqual(3);
expect(sortRowsReal(rows).map((r: any) => r.reviews)).toEqual([9, 5, 1]);
expect(statusText([1, 2], ['Places: x'])).toBe('2 resultados · avisos: Places: x');
expect(statusText([1], [])).toBe('1 resultados');
  });
});

describe('runFinder', () => {
it('cartera sin red: filas + slices + gen (1:1)', async () => {
    const out = await runFinder('b1', '', 'cartera');
expect(out.stale).toBe(false);

expect(out.rows.map((r: any) => r.id)).toEqual(['nc:b1|c1']);
expect(out.rows[0]).toMatchObject({ name: 'B1', phone: '600111222' });
expect(out.errors).toEqual([]);
expect(getClfResults().length).toBe(1);
expect((getClfLastResults() || []).length).toBe(1);
expect(getClfGen()).toBe(1);
  });
it('errores por fuente se agregan, no tumban (sin red)', async () => {
    const out = await runFinder('bar', '', 'places');
expect(out.stale).toBe(false);
expect(out.rows).toEqual([]);
expect(out.errors.join('|')).toContain('Places:');
  });
it('stale no pinta (Audit 3.1)', async () => {
__resetConnForTests({ google: 'k' } as any);
    const p = runFinder('bar', '', 'places');

setClfGenSlice(getClfGen() + 1);
    const out = await p;
expect(out.stale).toBe(true);
expect(getClfResults()).toEqual([]);
  });
it('jobDone con conteo de únicos', async () => {
    await runFinder('b1', '', 'cartera');
expect(seen.done).toEqual([[{ id: 1 }, '1 únicos']]);
  });
});

describe('radarCityGuess', () => {
it('zona → tal cual (sin zonas nacionales); vacía → ""', () => {
expect(radarCityGuess()).toBe('');
setRadarSlice({ zone: 'C1' } as any);
expect(radarCityGuess()).toBe('C1');
expect(getRadar().zone).toBe('C1');
  });
});

describe('openProfile', () => {
it('índice válido → ficha intel; inválido/sin guard → false', () => {
expect(openProfile(0)).toBe(false);

setClfLastResultsSlice([{ name: 'A' }]);
expect(openProfile(0)).toBe(true);
expect(openProfile(9)).toBe(false);
  });
});
