import { describe, expect, it, vi } from 'vitest';
import { getMpickFilters, setMpickFilters, subscribeMpickUi, getMpickNav, setMpickNav, getMpickSaved, flashMpickSaved, __resetMpickUiForTests } from './mpickUi';

describe('mpickUi slice', () => {
  it('filtros por uid con notify al cambiar', () => {
    __resetMpickUiForTests();
    expect(getMpickFilters('term')).toEqual({ work: [], tier: [], brand: [] });
    let n = 0;
    const off = subscribeMpickUi(() => { n++; });
    setMpickFilters('term', 'work', ['biz']);
    expect(getMpickFilters('term').work).toEqual(['biz']);
    expect(getMpickFilters('shops').work).toEqual([]);
    expect(n).toBe(1);
    setMpickFilters('term', 'work', ['biz']);
    expect(n).toBe(1);
    setMpickFilters('term', 'tier', ['free', '']);
    expect(getMpickFilters('term').tier).toEqual(['free']);
    expect(n).toBe(2);
    off();
    __resetMpickUiForTests();
  });
  it('nav por uid con notify al cambiar', () => {
    __resetMpickUiForTests();
    expect(getMpickNav('term')).toEqual({ prov: '', fam: '' });
    let n = 0;
    const off = subscribeMpickUi(() => { n++; });
    setMpickNav('term', { prov: 'openai', fam: 'gpt' });
    expect(getMpickNav('term')).toEqual({ prov: 'openai', fam: 'gpt' });
    expect(getMpickNav('shops')).toEqual({ prov: '', fam: '' });
    expect(n).toBe(1);
    setMpickNav('term', { prov: 'openai', fam: 'gpt' });
    expect(n).toBe(1);
    setMpickNav('term', { fam: '' });
    expect(getMpickNav('term')).toEqual({ prov: 'openai', fam: '' });
    expect(n).toBe(2);
    off();
    __resetMpickUiForTests();
  });
  it('saved por uid con timer propio (re-flash reinicia, reset limpia)', () => {
    vi.useFakeTimers();
    try {
      __resetMpickUiForTests();
      let n = 0;
      const off = subscribeMpickUi(() => { n++; });
      flashMpickSaved('anaAi');
      expect(getMpickSaved('anaAi')).toBe(true);
      expect(getMpickSaved('term')).toBe(false);
      expect(n).toBe(1);
      vi.advanceTimersByTime(1000);
      flashMpickSaved('anaAi');
      expect(n).toBe(1);
      vi.advanceTimersByTime(1000);
      expect(getMpickSaved('anaAi')).toBe(true);
      vi.advanceTimersByTime(600);
      expect(getMpickSaved('anaAi')).toBe(false);
      expect(n).toBe(2);
      off();
      flashMpickSaved('term');
      __resetMpickUiForTests();
      expect(getMpickSaved('term')).toBe(false);
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});
