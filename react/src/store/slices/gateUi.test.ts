import { describe, expect, it } from 'vitest';
import { getGateUi, setGateUiSlice, subscribeGateUi, __resetGateUiForTests } from './gateUi';

describe('gateUi slice', () => {
  it('gates + credenciales con notify al cambiar', () => {
    __resetGateUiForTests();
    expect(getGateUi().loginHidden).toBe(false);
    expect(getGateUi().hubHidden).toBe(true);
    let n = 0;
    const off = subscribeGateUi(() => { n++; });
    setGateUiSlice({ loginHidden: true, hubHidden: false, user: 'admin', pass: 'x' });
    const s = getGateUi();
    expect(s.loginHidden).toBe(true);
    expect(s.hubHidden).toBe(false);
    expect(s.user).toBe('admin');
    expect(n).toBe(1);
    setGateUiSlice({ loginHidden: true, hubHidden: false, user: 'admin', pass: 'x' });
    expect(n).toBe(1);
    off();
    __resetGateUiForTests();
  });
  it('la fase del arranque viaja y notifica', () => {
    __resetGateUiForTests();
    expect(getGateUi().phase).toBe('idle');
    let n = 0;
    const off = subscribeGateUi(() => { n++; });
    setGateUiSlice({ phase: 'session' });
    expect(getGateUi().phase).toBe('session');
    expect(n).toBe(1);
    setGateUiSlice({ phase: 'data' });
    expect(getGateUi().phase).toBe('data');
    expect(n).toBe(2);
    setGateUiSlice({ phase: 'idle' });
    expect(getGateUi().phase).toBe('idle');
    expect(n).toBe(3);
    off();
    __resetGateUiForTests();
  });
  it('restoring viaja y notifica (puerta honesta)', () => {
    __resetGateUiForTests();
    expect(getGateUi().restoring).toBe(false);
    let n = 0;
    const off = subscribeGateUi(() => { n++; });
    setGateUiSlice({ restoring: true });
    expect(getGateUi().restoring).toBe(true);
    expect(n).toBe(1);
    setGateUiSlice({ restoring: true });
    expect(n).toBe(1);
    setGateUiSlice({ restoring: false });
    expect(getGateUi().restoring).toBe(false);
    expect(n).toBe(2);
    off();
    __resetGateUiForTests();
  });
});
