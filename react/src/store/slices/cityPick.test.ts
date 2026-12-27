import { describe, expect, it } from 'vitest';
import { getCityPick, setCityPickSlice, subscribeCityPick, __resetCityPickForTests } from './cityPick';

describe('cityPick slice (T18c)', () => {
  it('nace vacío y fusiona por campo', () => {
    __resetCityPickForTests();
    expect(getCityPick()).toEqual({ ov: '', gp: '' });
    let n = 0;
    const off = subscribeCityPick(() => { n++; });
    setCityPickSlice({ ov: 'Madrid, España' });
    expect(getCityPick()).toEqual({ ov: 'Madrid, España', gp: '' });
    expect(n).toBe(1);
    setCityPickSlice({ ov: 'Madrid, España' });
    expect(n).toBe(1);
    off();
    __resetCityPickForTests();
  });
});
