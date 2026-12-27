import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getChain,
getAna,
getAppsExport,
setChainSlice,
setAnaSlice,
getApps,
setAppsSlice,
setAppsExportSlice,
syncAppsFromS,
__resetAppstateForTests,
} from './appstate';
import type { ChainState } from './appstate';

beforeEach(() => {
seedS({});
__resetAppstateForTests({});
});

describe('appstate slice', () => {
it('chain/ana objeto espejan', () => {
setChainSlice({ network: 'polygon' });
expect((getChain() as ChainState).network).toBe('polygon');
expect(getChain()?.network).toBe('polygon');
setAnaSlice({ modelCount: 3 });
expect(getAna()?.modelCount).toBe(3);
  });

it('apps trae defaults y fusiona; appsExport sustituye', () => {
expect(getApps().canva).toEqual({});
setAppsSlice({ canva: { on: true } });
expect(getApps().canva).toEqual({ on: true });
setAppsExportSlice({ title: 'X' });
expect(getAppsExport()?.title).toBe('X');
  });

it('sync adopta asignaciones directas a S (load)', () => {
seedSField('apps', { canva: { on: true } });
syncAppsFromS();
expect(getApps().canva).toEqual({ on: true });
  });

it('ana parcial hace merge (unify no borra models)', () => {
setAnaSlice({ modelCount: 2, models: ['a', 'b'] });
setAnaSlice({ unify: true });
expect(getAna()).toMatchObject({ modelCount: 2, models: ['a', 'b'], unify: true });
  });
});
