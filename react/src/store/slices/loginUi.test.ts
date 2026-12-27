import { describe, expect, it } from 'vitest';
import { getLoginErr, setLoginErrSlice, subscribeLoginErr, __resetLoginErrForTests } from './loginUi';

describe('loginUi slice', () => {
  it('nace vacío y notifica al cambiar', () => {
    __resetLoginErrForTests();
    expect(getLoginErr()).toBe('');
    let n = 0;
    const off = subscribeLoginErr(() => { n++; });
    expect(setLoginErrSlice('mal')).toBe('mal');
    expect(n).toBe(1);
    setLoginErrSlice('mal');
    expect(n).toBe(1);
    setLoginErrSlice('');
    expect(n).toBe(2);
    off();
    __resetLoginErrForTests();
  });
});
