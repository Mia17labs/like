import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getPipeFilter,
setPipeFilterSlice,
getMapSelected,
setMapSelectedSlice,
getHubCache,
setHubCacheSlice,
getMistralQuota,
getGeminiQuota,
setMistralQuotaSlice,
setGeminiQuotaSlice,
syncHubCacheFromS,
__resetSysstateForTests,
} from './sysstate';

beforeEach(() => {
seedS({});
__resetSysstateForTests({});
});

describe('sysstate slice', () => {
it('pipeFilter/mapSelected escalares espejan', () => {
setPipeFilterSlice('mine');
expect(getPipeFilter()).toBe('mine');
expect(getPipeFilter()).toBe('mine');
setMapSelectedSlice('b1');
expect(getMapSelected()).toBe('b1');
expect(getMapSelected()).toBe('b1');
  });

it('dicts espejan por copia', () => {
setHubCacheSlice({ Madrid: ['ES', 40, -3] });
expect(getHubCache().Madrid).toEqual(['ES', 40, -3]);
setMistralQuotaSlice({ mistral: 'ok' });
expect(getMistralQuota().mistral).toBe('ok');
setGeminiQuotaSlice({ m1: 'ok' });
expect(getGeminiQuota().m1).toBe('ok');
  });

it('sync adopta asignaciones directas a S', () => {
seedSField('hubCache', { Toledo: ['ES', 39, -4] });
syncHubCacheFromS();
expect(getHubCache().Toledo).toEqual(['ES', 39, -4]);
  });
});
