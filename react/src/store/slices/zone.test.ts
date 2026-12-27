import { describe, expect, it, beforeEach } from 'vitest';
import { getZone, setZoneSlice, __resetZoneForTests } from './zone';

beforeEach(() => {
__resetZoneForTests();
});

describe('slice zona', () => {
it('defaults', () => {
expect(getZone()).toEqual({ activeCc: '__recent', scope: 'all', sort: 'name', forceSrc: false, count: '0 zones', open: false, locateBusy: false, btnLabel: '' });
  });
it('set parcial no pisa el resto', () => {
setZoneSlice({ scope: 'eu', sort: 'count', activeCc: '__saved' });
expect(getZone()).toEqual({ activeCc: '__saved', scope: 'eu', sort: 'count', forceSrc: false, count: '0 zones', open: false, locateBusy: false, btnLabel: '' });
setZoneSlice({ scope: 'nat' });
expect(getZone()).toEqual({ activeCc: '__saved', scope: 'nat', sort: 'count', forceSrc: false, count: '0 zones', open: false, locateBusy: false, btnLabel: '' });
  });
it('reset con seed aísla casos', () => {
setZoneSlice({ scope: 'am' });
__resetZoneForTests({ scope: 'eu' });
expect(getZone()).toEqual({ activeCc: '__recent', scope: 'eu', sort: 'name', forceSrc: false, count: '0 zones', open: false, locateBusy: false, btnLabel: '' });
  });
it('forceSrc/count/open', () => {
setZoneSlice({ forceSrc: true, count: '3 results', open: true, locateBusy: false });
expect(getZone()).toEqual({ activeCc: '__recent', scope: 'all', sort: 'name', forceSrc: true, count: '3 results', open: true, locateBusy: false, btnLabel: '' });
__resetZoneForTests();
  });
});
