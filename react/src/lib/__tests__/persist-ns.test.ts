// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest';
import { clearNamespaceCache, keysKey, persistNamespace, setPersistNamespace } from '../persist';

afterEach(() => {
setPersistNamespace('');
localStorage.clear();
});

describe('namespace de persistencia', () => {
it('sin namespace (local/demo) usa las claves de siempre', () => {
expect(persistNamespace()).toBe('');
expect(keysKey()).toBe('mialike.keys.v7');
  });
it('cada cuenta HTTP tiene su clave y el borrado solo afecta a la suya', () => {
localStorage.setItem('mialike.state.v7', 'demo');
localStorage.setItem('mialike.state.v7@http:a', 'A');
localStorage.setItem('mialike.state.v7@http:b', 'B');
setPersistNamespace('http:b');
expect(keysKey()).toBe('mialike.keys.v7@http:b');
clearNamespaceCache();
expect(localStorage.getItem('mialike.state.v7@http:b')).toBe(null);
expect(localStorage.getItem('mialike.state.v7@http:a')).toBe('A');
expect(localStorage.getItem('mialike.state.v7')).toBe('demo');
  });
});
