import { describe, expect, it, beforeEach } from 'vitest';
import {
getRadar, setRadarSlice, subscribeRadar, syncRadarFromS, __resetRadarForTests,
} from './radar';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('radar slice', () => {
beforeEach(() => {
seedS({});
__resetRadarForTests();
  });
it('default vacío sin S', () => {
expect(getRadar()).toEqual({});
  });
it('patch fusiona + espejo', () => {
seedS({});
setRadarSlice({ tool: 'places' });
setRadarSlice({ depth: 10 });
expect(getRadar()).toEqual({ tool: 'places', depth: 10 });
expect(mirrorS()?.radar).toEqual({ tool: 'places', depth: 10 });
  });
it('sync adopta S + notifica', () => {
seedS({ radar: {} });
    let n = 0;
    const off = subscribeRadar(() => { n++; });
seedSField('radar', { zone: 'C1' });
expect(syncRadarFromS()).toEqual({ zone: 'C1' });
expect(n).toBe(1);
off();
  });
it('runtime handles por ref', () => {
    const ac = { abort: 1 } as unknown as AbortController;
setRadarSlice({ _ac: ac });
expect(getRadar()._ac).toBe(ac);
  });
it('reemplaza _ac aunque su JSON sea idéntico (fix 2º scan tras stop)', () => {
    const a = new AbortController();
    const b = new AbortController();
setRadarSlice({ _ac: a });
expect(getRadar()._ac).toBe(a);
setRadarSlice({ _ac: b });
expect(getRadar()._ac).toBe(b);
a.abort();
    const c = new AbortController();
setRadarSlice({ _ac: c });
expect(getRadar()._ac).toBe(c);
expect(c.signal.aborted).toBe(false);
  });
it('limpia _ac a null en finally (rescan parte fresco)', () => {
setRadarSlice({ _ac: new AbortController(), scanning: true });
setRadarSlice({ scanning: false, stop: false, _ac: null });
expect(getRadar()._ac).toBeNull();
expect(getRadar().scanning).toBe(false);
  });
});
