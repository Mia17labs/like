import { describe, expect, it } from 'vitest';
import { getHubMeta, setHubMetaSlice, subscribeHubMeta, __resetHubMetaForTests } from './hubMeta';

describe('hubMeta slice', () => {
  it('nace apagado y fusiona por campo', () => {
    __resetHubMetaForTests();
    expect(getHubMeta().on).toBe(false);
    let n = 0;
    const off = subscribeHubMeta(() => { n++; });
    setHubMetaSlice({ show: true, on: true, name: 'Admin' });
    expect(getHubMeta().name).toBe('Admin');
    expect(n).toBe(1);
    setHubMetaSlice({ show: true, on: true, name: 'Admin' });
    expect(n).toBe(1);
    off();
    __resetHubMetaForTests();
  });
});
