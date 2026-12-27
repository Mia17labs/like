import { describe, expect, it, beforeEach, vi } from 'vitest';
import { scanPool, scanVisibleList, runActiveScan } from '../scan-run';
import { __resetScannersForTests, setScannersSlice, getScanners } from '../../../store/slices/scanners';
import { __resetBizForTests } from '../../../store/slices/biz';
import { __resetMapCountryForTests } from '../../../store/slices/mapCountry';
import { __resetMarketForTests } from '../../../store/slices/market';
import { seedS } from '../../../store/testSeed';
import { mirrorS } from '../../../lib/utils';

const BIZ = [
  { id: 'a', name: 'A', country: 'ES', website: '', phone: '600111222', stage: 'nuevo', reviews: 5 },
  { id: 'b', name: 'B', country: 'IT', website: 'https://b.it', phone: '', stage: 'nuevo', reviews: 9 },
];

const seen = vi.hoisted(() => ({ toasts: [] as string[] }));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});

beforeEach(() => {
seedS({});
seen.toasts = [];
__resetScannersForTests();
__resetBizForTests(BIZ as any);
__resetMapCountryForTests('ALL');
__resetMarketForTests('ALL');
});

describe('scanVisibleList', () => {
it('filtra por país/mercado como el legacy', () => {
expect(scanVisibleList(BIZ, 'ALL', 'ALL').length).toBe(2);
expect(scanVisibleList(BIZ, 'ES', 'ALL').map((b: any) => b.id)).toEqual(['a']);
expect(scanVisibleList(BIZ, 'ALL', 'IT').map((b: any) => b.id)).toEqual(['b']);
  });
});

describe('scanPool', () => {
it('scopes all/visible/hot', () => {
expect(scanPool('all').length).toBe(2);
expect(scanPool('visible').length).toBe(2);

expect(scanPool('hot').map((b: any) => b.id)).toEqual(['a']);
  });
it('scope por defecto del slice', () => {
setScannersSlice({ scope: 'hot' });
expect(scanPool().map((b: any) => b.id)).toEqual(['a']);
  });
});

describe('runActiveScan', () => {
it('busy bloquea con aviso (sin doble run)', () => {
setScannersSlice({ busy: true });
runActiveScan();
expect(seen.toasts.join('|')).toContain('Escáner en curso');
  });
it('pool vacío avisa y no corre', () => {
__resetBizForTests([]);
runActiveScan();
expect(seen.toasts.join('|')).toContain('No hay negocios');
expect(getScanners().busy).toBe(false);
  });
it('gbp corre local (sin red) y deja status + resultados', () => {
setScannersSlice({ tab: 'gbp' });
runActiveScan();
    const st = getScanners();
expect(st.busy).toBe(false);
expect(st.results.length).toBe(2);
expect(st.status).toContain('con hueco crítico');
expect(seen.toasts.join('|')).toContain('Escáner listo');
  });
it('tab api sin claves deja gaps honestos (sin red)', async () => {
    const { runApiScan } = await import('../scan-run');
seedS(mirrorS() || {});
setScannersSlice({ tab: 'tech' });
    await runApiScan('tech', [{ id: 'a', name: 'A', website: 'https://a.test', reviews: 1 }]);
    const st = getScanners();
expect(st.busy).toBe(false);
expect(st.results.length).toBe(1);
expect((st.results[0].gaps || [])[0].id).toBe('no_tech_key');
expect(st.status).toContain('API tech');
  });
});
