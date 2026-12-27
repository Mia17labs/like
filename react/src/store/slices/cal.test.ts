import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getCal, setCalSlice, subscribeCal, syncCalFromS, __resetCalForTests,
} from './cal';
import { mirrorS } from '../../lib/utils';

describe('cal slice', () => {
beforeEach(() => {
seedS({});
__resetCalForTests();
  });
it('defaults sin S', () => {
expect(getCal()).toEqual({ ym: null, day: null, events: [] });
  });
it('set/get + espejo (copias, no refs)', () => {
seedS({});
    const evs = [{ id: 'a' }];
    const v = setCalSlice({ ym: '2026-09', day: '2026-09-05', events: evs });
expect(v.events).toEqual(evs);
expect((mirrorS()?.cal as Record<string, unknown> | undefined)?.events).not.toBe(evs);
expect(mirrorS()?.cal).toEqual({ ym: '2026-09', day: '2026-09-05', events: evs });
  });
it('normaliza parciales', () => {
expect(setCalSlice({ ym: '', day: null, events: 'x' } as any)).toEqual({ ym: null, day: null, events: [] });
  });
it('sync adopta S + notifica', () => {
seedS({ cal: { ym: null, day: null, events: [] } });
    let n = 0;
    const off = subscribeCal(() => { n++; });
seedSField('cal', { ym: '2026-10', day: '2026-10-01', events: [] });
expect(syncCalFromS()).toEqual({ ym: '2026-10', day: '2026-10-01', events: [] });
expect(n).toBe(1);
off();
  });
it('getCal devuelve copia', () => {
    const a = getCal();
a.events.push({ id: 'x' });
expect(getCal().events).toEqual([]);
  });
});
