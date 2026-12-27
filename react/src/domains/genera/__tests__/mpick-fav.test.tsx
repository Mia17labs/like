// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { __resetModelFavsForTests, setModelFavsSlice } from '../../../store/slices/modelFavs';
import { mpickFavData } from '../models-mpick';
import type { AipRow } from '../../../store/types';

function row(id: string): AipRow {
  const r = [id, 'openrouter', 'E2E', 'Model ' + id, 0, 0, '—', 'free'] as unknown as AipRow;
  return r;
}

describe('grupo primero, orden de marcado', () => {
  it('solo favoritos del matched, en orden de marcado', () => {
    __resetModelFavsForTests();
    const matched = [row('a'), row('b'), row('c')];
    expect(mpickFavData(matched, '')).toEqual([]);
    setModelFavsSlice(['c', 'a', 'zzz']);
    const items = mpickFavData(matched, '');
    expect(items.map((i) => String(i.id))).toEqual(['c', 'a']);
    expect(items.every((i) => i.fav)).toBe(true);
    __resetModelFavsForTests();
  });
});
