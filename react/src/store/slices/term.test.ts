import { describe, expect, it, beforeEach } from 'vitest';
import {
getTerm, setTermSlice, subscribeTerm, syncTermFromS, __resetTermForTests,
} from './term';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('term slice', () => {
beforeEach(() => {
seedS({});
__resetTermForTests();
  });
it('default vacío sin S', () => {
expect(getTerm()).toEqual({});
  });
it('patch fusiona + espejo (arrays por copia)', () => {
seedS({});
setTermSlice({ mode: 'agency' });
setTermSlice({ msgs: [{ id: 'a' }] });
expect(getTerm()).toEqual({ mode: 'agency', msgs: [{ id: 'a' }] });
expect(mirrorS()?.term).toEqual({ mode: 'agency', msgs: [{ id: 'a' }] });
expect((mirrorS()?.term as Record<string, unknown> | undefined)?.msgs).not.toBe(getTerm().msgs);
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeTerm(() => { n++; });
setTermSlice({});
expect(mirrorS()?.term).toEqual({});
expect(n).toBe(0);
off();
  });
it('sync adopta S + notifica', () => {
seedS({ term: {} });
setTermSlice({ mode: 'x' });
    let n = 0;
    const off = subscribeTerm(() => { n++; });
seedSField('term', { mode: 'y' });
expect(syncTermFromS()).toEqual({ mode: 'y' });
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
setTermSlice({ a: 1 });
    const o = getTerm();
o.a = 2;
expect(getTerm().a).toBe(1);
  });
it('reemplaza _ctrl aunque su JSON sea idéntico (misma clase que radar _ac)', () => {
    const a = new AbortController();
    const b = new AbortController();
setTermSlice({ _ctrl: a });
expect(getTerm()._ctrl).toBe(a);
setTermSlice({ _ctrl: b });
expect(getTerm()._ctrl).toBe(b);
a.abort();
    const c = new AbortController();
setTermSlice({ _ctrl: c });
expect(getTerm()._ctrl).toBe(c);
expect(c.signal.aborted).toBe(false);
  });
it('resto igual sin tocar _ctrl no notifica', () => {
seedS({});
    const a = new AbortController();
setTermSlice({ _ctrl: a, mode: 'x' });
    let n = 0;
    const off = subscribeTerm(() => { n++; });
setTermSlice({ _ctrl: a, mode: 'x' });
expect(n).toBe(0);
expect(getTerm()._ctrl).toBe(a);
off();
  });
it('release en finally: park a null + el siguiente controlador no hereda aborto', () => {
    const a = new AbortController();
setTermSlice({ _ctrl: a });
    a.abort();
    expect(a.signal.aborted).toBe(true);
    
setTermSlice({ _ctrl: null });
expect(getTerm()._ctrl).toBe(null);
    expect(mirrorS()?.term).toEqual({ _ctrl: null });
    const b = new AbortController();
setTermSlice({ _ctrl: b });
expect(getTerm()._ctrl).toBe(b);
expect(b.signal.aborted).toBe(false);
  });
});
