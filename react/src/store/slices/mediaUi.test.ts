import { describe, expect, it } from 'vitest';
import { getMediaUi, setMediaUiSlice, subscribeMediaUi, __resetMediaUiForTests } from './mediaUi';

describe('mediaUi slice', () => {
  it('nace vacío y fusiona por campo', () => {
    __resetMediaUiForTests();
    expect(getMediaUi()).toEqual({ status: '', busy: false, modelLabel: '' });
    let n = 0;
    const off = subscribeMediaUi(() => { n++; });
    setMediaUiSlice({ status: 'Detectando…', busy: true });
    expect(getMediaUi().busy).toBe(true);
    expect(n).toBe(1);
    setMediaUiSlice({ status: 'Detectando…', busy: true });
    expect(n).toBe(1);
    off();
    __resetMediaUiForTests();
  });
});
