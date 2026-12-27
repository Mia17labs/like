import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getHubMode, setHubModeSlice, subscribeHubMode,
syncHubModeFromS, __resetHubModeForTests,
} from './hubMode';

describe('hubMode slice', () => {
beforeEach(() => {
seedS({});
__resetHubModeForTests();
  });
it('default marketing sin S', () => {
expect(getHubMode()).toBe('marketing');
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setHubModeSlice('smm')).toBe('smm');
expect(mirrorS()?.hubMode).toBe('smm');
  });
it('sync adopta S tras load directo + notifica', () => {
seedS({ hubMode: 'marketing' });
setHubModeSlice('smm');
    let n = 0;
    const off = subscribeHubMode(() => { n++; });
seedSField('hubMode', 'blockchain');
expect(syncHubModeFromS()).toBe('blockchain');
expect(n).toBe(1);
off();
  });
it('entrada inválida conserva', () => {
setHubModeSlice('smm');
expect(setHubModeSlice('')).toBe('smm');
  });
});
