import { describe, expect, it } from 'vitest';

import { __resetFeedsForTests, registerFeed, stopAllFeeds, unregisterFeed } from '../feed-registry';

describe('feed-registry', () => {
  it('stopAllFeeds mata todos y devuelve el conteo', () => {
    __resetFeedsForTests();
    let a = 0;
    let b = 0;
    registerFeed(() => { a++; });
    const sb = (): void => { b++; };
    registerFeed(sb);
    expect(stopAllFeeds()).toBe(2);
    expect(a).toBe(1);
    expect(b).toBe(1);
    expect(stopAllFeeds()).toBe(0);
  });
  it('unregister evita el stop (vistas que ya limpiaron)', () => {
    __resetFeedsForTests();
    let a = 0;
    const s = (): void => { a++; };
    registerFeed(s);
    unregisterFeed(s);
    expect(stopAllFeeds()).toBe(0);
    expect(a).toBe(0);
  });
  it('un stop que lanza no frena al resto', () => {
    __resetFeedsForTests();
    let b = 0;
    registerFeed(() => { throw new Error('x'); });
    registerFeed(() => { b++; });
    expect(stopAllFeeds()).toBe(1);
    expect(b).toBe(1);
  });
});
