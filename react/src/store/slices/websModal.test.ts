import { describe, expect, it } from 'vitest';
import { getWebsModal, setWebsModalSlice, subscribeWebsModal, __resetWebsModalForTests } from './websModal';

describe('websModal slice', () => {
  it('proto/wchat/apple/preview con notify al cambiar', () => {
    __resetWebsModalForTests();
    expect(getWebsModal().proto.open).toBe(false);
    let n = 0;
    const off = subscribeWebsModal(() => { n++; });
    setWebsModalSlice({ proto: { open: true, title: 'T', html: '<p>x</p>' } });
    expect(getWebsModal().proto.title).toBe('T');
    expect(n).toBe(1);
    setWebsModalSlice({ proto: { open: true, title: 'T', html: '<p>x</p>' } });
    expect(n).toBe(1);
    setWebsModalSlice({ apple: { open: true, min: false } });
    expect(getWebsModal().apple.open).toBe(true);
    expect(n).toBe(2);
    off();
    __resetWebsModalForTests();
  });
});
