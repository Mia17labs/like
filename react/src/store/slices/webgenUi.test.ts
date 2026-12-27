import { describe, expect, it } from 'vitest';
import { getWebGenUi, setWebGenUiSlice, subscribeWebGenUi, __resetWebGenUiForTests } from './webgenUi';

describe('webgenUi slice', () => {
  it('stop + panel con notify al cambiar', () => {
    __resetWebGenUiForTests();
    expect(getWebGenUi()).toEqual({ stop: null, panel: false, skillPanel: null, scoreBadge: null, briefOpen: false, multiPanel: false, analyzeBusy: false, genPct: 0, multiPct: 0, briefNames: '' });
    let n = 0;
    const off = subscribeWebGenUi(() => { n++; });
    setWebGenUiSlice({ stop: 'main', panel: true });
    expect(getWebGenUi().stop).toBe('main');
    expect(getWebGenUi().panel).toBe(true);
    expect(n).toBe(1);
    setWebGenUiSlice({ stop: 'main', panel: true });
    expect(n).toBe(1);
    setWebGenUiSlice({ stop: null });
    expect(getWebGenUi().stop).toBe(null);
    expect(n).toBe(2);
    off();
    __resetWebGenUiForTests();
  });
});
