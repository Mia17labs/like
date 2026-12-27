import { describe, expect, it } from 'vitest';
import { getOvImport, setOvImportSlice, subscribeOvImport, __resetOvImportForTests } from './ovImport';

describe('ovImport slice', () => {
  it('nace apagado y vacío', () => {
    __resetOvImportForTests();
    expect(getOvImport()).toEqual({ busy: false, query: '' });
  });
  it('set fusiona y notifica solo si cambia', () => {
    __resetOvImportForTests();
    let n = 0;
    const off = subscribeOvImport(() => { n++; });
    const s1 = setOvImportSlice({ busy: true });
    expect(s1).toEqual({ busy: true, query: '' });
    expect(n).toBe(1);
    setOvImportSlice({ busy: true });
    expect(n).toBe(1);
    setOvImportSlice({ query: '[out:json];' });
    expect(getOvImport().query).toBe('[out:json];');
    expect(n).toBe(2);
    off();
    __resetOvImportForTests();
  });
  it('ignora tipos ajenos', () => {
    __resetOvImportForTests({ busy: true, query: 'q' });
    const s = setOvImportSlice({ busy: 'x' as unknown as boolean, query: 7 as unknown as string });
    expect(s).toEqual({ busy: true, query: 'q' });
    __resetOvImportForTests();
  });
});
