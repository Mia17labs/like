import { describe, expect, it, beforeEach } from 'vitest';
import {
getScanners, setScannersSlice, subscribeScanners, syncScannersFromS, __resetScannersForTests,
} from './scanners';
import type { ScanRow, ScannersState } from './scanners';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('scanners slice', () => {
beforeEach(() => {
seedS({});
__resetScannersForTests();
  });
it('defaults sin S', () => {

expect(getScanners()).toEqual({ tab: 'gbp', results: [], busy: false, status: 'Ready', scope: 'visible', cache: {} });
  });
it('patch fusiona + espejo', () => {
seedS({});
setScannersSlice({ tab: 'tech', busy: true });
expect(getScanners()).toEqual({ tab: 'tech', results: [], busy: true, status: 'Ready', scope: 'visible', cache: {} });
expect((mirrorS()?.scanners as Record<string, unknown> | undefined)?.tab).toBe('tech');
  });
it('sync adopta S + notifica', () => {
seedS({ scanners: { tab: 'gbp', results: [], busy: false } });
    let n = 0;
    const off = subscribeScanners(() => { n++; });
seedSField('scanners', { tab: 'tech', results: [1], busy: false });
expect(syncScannersFromS().tab).toBe('tech');
expect(n).toBe(1);
off();
  });
it('normaliza parciales', () => {
expect(setScannersSlice({} as any)).toEqual({ tab: 'gbp', results: [], busy: false, status: 'Ready', scope: 'visible', cache: {} });
  });

it('cambiar de pestaña conserva resultados por tab (caché)', () => {
seedS({});
    setScannersSlice({ tab: 'gbp', results: [{ id: 'a1', name: 'Pizza Roma' }] });
    setScannersSlice({ tab: 'repu', results: [{ id: 'r1', name: 'Clínica Sur' }] });
    expect(getScanners().results.map((r) => r.id)).toEqual(['r1']);
    setScannersSlice({ tab: 'gbp' });
    expect(getScanners().results.map((r) => r.id)).toEqual(['a1']);
    setScannersSlice({ tab: 'repu' });
    expect(getScanners().results.map((r) => r.id)).toEqual(['r1']);
  });
it('hydrate con cache en el MISMO patch', () => {
seedS({});
    
    setScannersSlice({ tab: 'gbp', results: [{ id: 'a1' }], busy: false, cache: { repu: [{ id: 'r1' }] } } as Partial<ScannersState>);
    expect(getScanners().results.map((r) => r.id)).toEqual(['a1']);
    setScannersSlice({ tab: 'repu' });
    expect(getScanners().results.map((r) => r.id)).toEqual(['r1']);
  });
it('caché saneada (12 tabs × 120) y basura fuera', () => {
seedS({});
    const junk = Object.fromEntries(Array.from({ length: 16 }, (_, i) => ['t' + i, [{ id: 'x' }]]));
    setScannersSlice({ tab: 't0', results: [] });
    const st = setScannersSlice({ ...junk, tab: 'gbp' } as unknown as ScannersState);
    expect(Object.keys(st.cache as Record<string, ScanRow[]>).length).toBeLessThanOrEqual(12);
    setScannersSlice({ tab: 'gbp', results: [null, { id: 'v1' }, 42] as unknown as ScanRow[] });
    expect(getScanners().results.filter((r) => r && typeof r === 'object').map((r) => r.id)).toContain('v1');
  });
});
