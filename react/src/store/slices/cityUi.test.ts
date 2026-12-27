import { describe, expect, it } from 'vitest';
import { getCityUi, setCityUiSlice, subscribeCityUi, __resetCityUiForTests } from './cityUi';

describe('cityUi slice', () => {
  it('openUid + q con notify al cambiar', () => {
    __resetCityUiForTests();
    expect(getCityUi().openUid).toBe(null);
    expect(getCityUi().q).toBe('');
    let n = 0;
    const off = subscribeCityUi(() => { n++; });
    setCityUiSlice({ openUid: 'ov', q: 'mad' });
    const s = getCityUi();
    expect(s.openUid).toBe('ov');
    expect(s.q).toBe('mad');
    expect(n).toBe(1);
    setCityUiSlice({ openUid: 'ov', q: 'mad' });
    expect(n).toBe(1);
    setCityUiSlice({ openUid: null });
    expect(getCityUi().openUid).toBe(null);
    expect(getCityUi().q).toBe('mad');
    expect(n).toBe(2);
    off();
    __resetCityUiForTests();
  });
});
