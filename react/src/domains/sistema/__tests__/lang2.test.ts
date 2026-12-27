import { describe, expect, it } from 'vitest';
import { langLabel, bizDomain } from '../lang';
import { filterGapsForTab } from '../../captura/scan';

describe('lang2 puro', () => {
it('langLabel mapa + fallback', () => {
expect(langLabel('es')).toBe('español');
expect(langLabel('xx')).toBe('xx');
  });
it('bizDomain host sin www', () => {
expect(bizDomain({ website: 'https://www.Foo.com/bar' })).toBe('foo.com');
expect(bizDomain({})).toBe('');
  });
it('filterGapsForTab por tabs', () => {
    const gaps = [{ id: 'no_phone' }, { id: 'no_reviews' }];
expect(filterGapsForTab(gaps, 'gbp').map((g: any) => g.id)).toEqual(['no_phone']);
expect(filterGapsForTab(gaps, 'repu').map((g: any) => g.id)).toEqual(['no_reviews']);
expect(filterGapsForTab(gaps, 'zz')).toHaveLength(2);
  });
});
