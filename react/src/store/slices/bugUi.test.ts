import { describe, expect, it } from 'vitest';
import { getBugUi, setBugUiSlice, subscribeBugUi, __resetBugUiForTests } from './bugUi';

describe('bugUi slice', () => {
  it('open con notify al cambiar', () => {
    __resetBugUiForTests();
    expect(getBugUi().open).toBe(false);
    let n = 0;
    const off = subscribeBugUi(() => { n++; });
    setBugUiSlice({ open: true });
    expect(getBugUi().open).toBe(true);
    expect(n).toBe(1);
    setBugUiSlice({ open: true });
    expect(n).toBe(1);
    setBugUiSlice({ open: false });
    expect(getBugUi().open).toBe(false);
    expect(n).toBe(2);
    off();
    __resetBugUiForTests();
  });
});
