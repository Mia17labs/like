import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getMapQuery, setMapQuerySlice, subscribeMapQuery,
syncMapQueryFromS, __resetMapQueryForTests,
} from './mapQuery';

describe('mapQuery slice', () => {
beforeEach(() => {
seedS({});
__resetMapQueryForTests();
  });
it('default vacío sin S', () => {
expect(getMapQuery()).toBe('');
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setMapQuerySlice('bar')).toBe('bar');
expect(mirrorS()?.mapQuery).toBe('bar');
  });
it('sync adopta S tras load + notifica', () => {
seedS({ mapQuery: '' });
setMapQuerySlice('bar');
    let n = 0;
    const off = subscribeMapQuery(() => { n++; });
seedSField('mapQuery', 'foo');
expect(syncMapQueryFromS()).toBe('foo');
expect(n).toBe(1);
off();
  });
it('no-string conserva', () => {
setMapQuerySlice('bar');
expect(setMapQuerySlice(undefined)).toBe('bar');
  });
});
