import { describe, expect, it } from 'vitest';
import { __resetModelFavsForTests, getModelFavs, isModelFav, setModelFavsSlice, toggleModelFav } from './modelFavs';

describe('modelFavs slice', () => {
  it('toggle marca y desmarca (sin duplicados)', () => {
    __resetModelFavsForTests();
    expect(toggleModelFav('m1')).toMatchObject({ on: true });
    expect(toggleModelFav('m1')).toMatchObject({ on: false });
    expect(getModelFavs()).toEqual([]);
    expect(isModelFav('m1')).toBe(false);
    toggleModelFav('m1');
    expect(isModelFav('m1')).toBe(true);
    __resetModelFavsForTests();
  });
  it('sanea y topa a 24', () => {
    __resetModelFavsForTests();
    const many = Array.from({ length: 30 }, (_, i) => 'm' + i);
    setModelFavsSlice(['ok', '', '  ', 'ok', 7, ...many]);
    const favs = getModelFavs();
    expect(favs.length).toBe(24);
    expect(favs[0]).toBe('ok');
    expect(favs).not.toContain('');
    __resetModelFavsForTests();
  });
  it('vacío rechaza', () => {
    __resetModelFavsForTests();
    expect(toggleModelFav('')).toMatchObject({ on: false, favs: [] });
    expect(toggleModelFav(null)).toMatchObject({ on: false });
    __resetModelFavsForTests();
  });
});
